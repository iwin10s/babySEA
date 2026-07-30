"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Stepper } from "@/components/ui/Stepper";

function stepForPath(pathname: string): number | null {
  if (pathname.startsWith("/wizard")) return 0;
  if (pathname.startsWith("/results")) return 1;
  if (pathname.startsWith("/compare")) return 2;
  if (pathname.startsWith("/market")) return 3;
  return null;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const step = stepForPath(pathname ?? "");

  return (
    <div className="min-h-screen">
      <header className="bg-marine text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-tight">BabySEA</span>
            <span className="hidden text-xs text-white/60 sm:inline">ASEAN Market Expansion Intelligence</span>
          </Link>
          {step !== null && <Stepper currentStep={step} />}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
