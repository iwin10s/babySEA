"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Stepper } from "@/components/ui/Stepper";

function stepForPath(pathname: string): number | null {
  if (pathname.startsWith("/wizard")) return 0;
  if (pathname.startsWith("/results")) return 1;
  if (pathname.startsWith("/compare")) return 2;
  if (pathname.startsWith("/market")) return 3;
  return null;
}

export function AppShell({ children, userEmail }: { children: React.ReactNode; userEmail: string | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const step = stepForPath(pathname ?? "");

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen">
      <header className="bg-marine text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-tight">BabySEA</span>
            <span className="hidden text-xs text-white/60 sm:inline">ASEAN Market Expansion Intelligence</span>
          </Link>
          <div className="flex items-center gap-4">
            {step !== null && <Stepper currentStep={step} />}
            <Link href="/singapore" className="hidden text-xs font-medium text-white/80 underline underline-offset-2 hover:text-white sm:inline">
              Singapore Overview
            </Link>
            <Link href="/advisor" className="hidden text-xs font-medium text-white/80 underline underline-offset-2 hover:text-white sm:inline">
              AI Advisor
            </Link>
            {userEmail ? (
              <div className="flex items-center gap-3 text-xs">
                <Link href="/dashboard" className="font-medium text-white/80 underline underline-offset-2 hover:text-white">
                  Dashboard
                </Link>
                <span className="hidden text-white/70 sm:inline">{userEmail}</span>
                <button type="button" onClick={handleLogout} className="font-medium text-white/80 underline underline-offset-2 hover:text-white">
                  Log out
                </button>
              </div>
            ) : (
              <Link href="/login" className="text-xs font-medium text-white/80 underline underline-offset-2 hover:text-white">
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
