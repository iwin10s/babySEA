import "server-only";
import { lookup } from "node:dns/promises";

const TIMEOUT_MS = 8000;
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_CHARS = 12000;

export type WebsiteFetchResult =
  | { ok: true; text: string; finalUrl: string }
  | {
      ok: false;
      reason: "invalid_url" | "blocked_address" | "unreachable" | "timeout" | "too_large" | "unsupported_content_type" | "redirect_blocked";
    };

/** First `https://...` URL found in free text, or null. Used to detect a pasted website link mid-chat. */
export function extractFirstUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s<>"')]+/i);
  return match ? match[0] : null;
}

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let result = 0;
  for (const part of parts) {
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    result = (result << 8) | n;
  }
  return result >>> 0;
}

const IPV4_BLOCKED_RANGES: [string, number][] = [
  ["0.0.0.0", 8], // "this" network
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // CGNAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local (covers the 169.254.169.254 cloud metadata endpoint)
  ["172.16.0.0", 12], // private
  ["192.168.0.0", 16], // private
];

export function isBlockedIpv4(ip: string): boolean {
  const value = ipv4ToInt(ip);
  if (value === null) return true; // fail closed on anything unparseable
  return IPV4_BLOCKED_RANGES.some(([network, prefixLen]) => {
    const networkValue = ipv4ToInt(network)!;
    const mask = prefixLen === 0 ? 0 : (0xffffffff << (32 - prefixLen)) >>> 0;
    return (value & mask) === (networkValue & mask);
  });
}

function ipv6ToBigInt(rawIp: string): bigint | null {
  // A trailing dotted-quad (e.g. "::ffff:127.0.0.1") is valid IPv6 shorthand for an
  // embedded IPv4 address — rewrite it to two hex groups before the normal parse below.
  let ip = rawIp;
  const dotIndex = ip.lastIndexOf(":");
  if (ip.includes(".") && dotIndex !== -1) {
    const v4Part = ip.slice(dotIndex + 1);
    const v4Value = ipv4ToInt(v4Part);
    if (v4Value === null) return null;
    const hi = ((v4Value >>> 16) & 0xffff).toString(16);
    const lo = (v4Value & 0xffff).toString(16);
    ip = `${ip.slice(0, dotIndex + 1)}${hi}:${lo}`;
  }

  // Expand "::" shorthand, then parse each 16-bit group.
  const sides = ip.split("::");
  if (sides.length > 2) return null;
  const head = sides[0] ? sides[0].split(":").filter(Boolean) : [];
  const tail = sides.length === 2 && sides[1] ? sides[1].split(":").filter(Boolean) : [];
  const missing = 8 - head.length - tail.length;
  if (sides.length === 1 && missing !== 0) return null;
  if (missing < 0) return null;
  const groups = [...head, ...(sides.length === 2 ? Array(missing).fill("0") : []), ...tail];
  if (groups.length !== 8) return null;
  let value = 0n;
  for (const group of groups) {
    const n = parseInt(group, 16);
    if (Number.isNaN(n) || n < 0 || n > 0xffff) return null;
    value = (value << 16n) | BigInt(n);
  }
  return value;
}

// [network address, prefix length] pairs, checked via top-`prefixLen`-bits comparison.
const IPV6_BLOCKED_RANGES: [string, number][] = [
  ["fe80::", 10], // link-local
  ["fc00::", 7], // unique local
];

function topBits(value: bigint, prefixLen: number): bigint {
  return value >> (128n - BigInt(prefixLen));
}

export function isBlockedIpv6(ip: string): boolean {
  const value = ipv6ToBigInt(ip);
  if (value === null) return true; // fail closed
  if (value === 1n) return true; // ::1 loopback
  if (value === 0n) return true; // :: (unspecified)

  // IPv4-mapped ::ffff:0:0/96 — extract the embedded IPv4 and re-check against IPv4 ranges.
  if (value >> 32n === 0xffffn) {
    const v4 = Number(value & 0xffffffffn);
    const dotted = [(v4 >>> 24) & 255, (v4 >>> 16) & 255, (v4 >>> 8) & 255, v4 & 255].join(".");
    return isBlockedIpv4(dotted);
  }

  return IPV6_BLOCKED_RANGES.some(([network, prefixLen]) => {
    const networkValue = ipv6ToBigInt(network);
    return networkValue !== null && topBits(value, prefixLen) === topBits(networkValue, prefixLen);
  });
}

async function isSafeHostname(hostname: string): Promise<boolean> {
  let addresses: { address: string; family: number }[];
  try {
    addresses = await lookup(hostname, { all: true });
  } catch {
    return false;
  }
  if (addresses.length === 0) return false;
  return addresses.every(({ address, family }) => (family === 4 ? !isBlockedIpv4(address) : !isBlockedIpv6(address)));
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Fetches a founder-supplied company website server-side so it can be summarized into the
 * onboarding conversation. Hardened against SSRF: https-only, DNS-resolved address checked
 * against loopback/private/link-local/CGNAT ranges (every resolved record, to defend against
 * DNS rebinding), redirects are not followed, content-type is allowlisted, and the response
 * body is capped in both bytes and final character count before ever reaching a prompt.
 */
export async function fetchWebsiteText(rawUrl: string): Promise<WebsiteFetchResult> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return { ok: false, reason: "invalid_url" };
  }
  if (url.protocol !== "https:") {
    return { ok: false, reason: "invalid_url" };
  }

  const safe = await isSafeHostname(url.hostname);
  if (!safe) {
    return { ok: false, reason: "blocked_address" };
  }

  let response: Response;
  try {
    response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "user-agent": "BabySEA-Onboarding/1.0" },
    });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      return { ok: false, reason: "timeout" };
    }
    return { ok: false, reason: "unreachable" };
  }

  if (response.status >= 300 && response.status < 400) {
    return { ok: false, reason: "redirect_blocked" };
  }
  if (!response.ok) {
    return { ok: false, reason: "unreachable" };
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html") && !contentType.includes("text/plain")) {
    return { ok: false, reason: "unsupported_content_type" };
  }

  if (!response.body) {
    return { ok: false, reason: "unreachable" };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let html = "";
  let bytesRead = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytesRead += value.byteLength;
      if (bytesRead > MAX_BYTES) {
        await reader.cancel();
        return { ok: false, reason: "too_large" };
      }
      html += decoder.decode(value, { stream: true });
    }
  } catch {
    return { ok: false, reason: "unreachable" };
  }

  const text = stripHtml(html).slice(0, MAX_CHARS);
  return { ok: true, text, finalUrl: url.toString() };
}
