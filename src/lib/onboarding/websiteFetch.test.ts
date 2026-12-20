import { describe, expect, it } from "vitest";
import { extractFirstUrl, fetchWebsiteText, isBlockedIpv4, isBlockedIpv6 } from "./websiteFetch";

describe("isBlockedIpv4", () => {
  it("rejects loopback, private, and CGNAT addresses", () => {
    expect(isBlockedIpv4("127.0.0.1")).toBe(true);
    expect(isBlockedIpv4("10.0.0.1")).toBe(true);
    expect(isBlockedIpv4("192.168.1.1")).toBe(true);
    expect(isBlockedIpv4("172.16.0.5")).toBe(true);
  });

  it("rejects the cloud-metadata link-local address", () => {
    expect(isBlockedIpv4("169.254.169.254")).toBe(true);
  });

  it("accepts a known-public address", () => {
    expect(isBlockedIpv4("93.184.216.34")).toBe(false);
  });
});

describe("isBlockedIpv6", () => {
  it("rejects loopback, link-local, and unique-local addresses", () => {
    expect(isBlockedIpv6("::1")).toBe(true);
    expect(isBlockedIpv6("fe80::1")).toBe(true);
    expect(isBlockedIpv6("fc00::1")).toBe(true);
  });

  it("rejects an IPv4-mapped loopback address", () => {
    expect(isBlockedIpv6("::ffff:127.0.0.1")).toBe(true);
  });

  it("accepts a known-public address", () => {
    expect(isBlockedIpv6("2606:2800:220:1:248:1893:25c8:1946")).toBe(false);
  });
});

describe("fetchWebsiteText", () => {
  it("rejects non-https URLs before any network access", async () => {
    const result = await fetchWebsiteText("http://example.com");
    expect(result).toEqual({ ok: false, reason: "invalid_url" });
  });

  it("rejects malformed URLs", async () => {
    const result = await fetchWebsiteText("not-a-url");
    expect(result).toEqual({ ok: false, reason: "invalid_url" });
  });
});

describe("extractFirstUrl", () => {
  it("finds a URL embedded in free text", () => {
    expect(extractFirstUrl("check out https://acme.example.com/about please")).toBe("https://acme.example.com/about");
  });

  it("returns null when there's no URL", () => {
    expect(extractFirstUrl("we are a logistics company")).toBeNull();
  });
});
