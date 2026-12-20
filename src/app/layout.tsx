import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { createClient } from "@/lib/supabase/serverClient";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BabySEA — ASEAN Market Expansion Intelligence",
  description: "Decision-support platform for SME founders expanding into ASEAN markets.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  // TEMPORARY: Supabase is down upstream — don't let a failed auth check crash every page.
  // Remove this try/catch once Supabase is back.
  let userEmail: string | null = null;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;
  } catch (err) {
    console.warn("[layout] Supabase auth check failed — rendering as logged out:", err);
  }

  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <AppShell userEmail={userEmail}>{children}</AppShell>
      </body>
    </html>
  );
}
