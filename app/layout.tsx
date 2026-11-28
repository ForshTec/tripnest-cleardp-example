import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import { ClearDPProvider } from "@/components/ClearDP";
import { LanguageSwitch, PreferencesButton } from "@/components/PrivacyButtons";
import { SignOut } from "@/components/SignOut";
import { read } from "@/lib/db";
import { getUser } from "@/lib/session";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TripNest · Office offsites",
  description: "Book team offsites for your whole office.",
};

// The analytics tag, written INERT: type="text/plain" stops the browser running it.
// The ClearDP SDK turns it into a real script once the visitor grants "analytics"
// (data-cleardp-purpose), and never runs it otherwise. Raw HTML so React does
// not re-render the node the SDK replaces.
const analyticsTag = `<script type="text/plain" data-cleardp-purpose="analytics" data-src="/tracker.js"></script>`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  const isChild = user ? (await read()).users.find((u) => u.id === user.id)?.isChild === true : false;
  // Read on the server so the key comes from the environment, not the bundle.
  const apiBase = process.env.CLEARDP_API_BASE || "";
  const propertyKey = process.env.CLEARDP_PUBLISHABLE_KEY || "";
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-slate-50 font-sans text-slate-900">
        <ClearDPProvider apiBase={apiBase} propertyKey={propertyKey} signedIn={!!user} isChild={isChild}>
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="text-lg font-extrabold tracking-tight">
              Trip<span className="text-orange-500">Nest</span>
            </Link>
            <Link href="/" className="text-sm text-slate-600 hover:text-slate-900">Trips</Link>
            <Link href="/my-trips" className="text-sm text-slate-600 hover:text-slate-900">My trips</Link>
            <Link href="/privacy" className="text-sm text-slate-600 hover:text-slate-900">Privacy</Link>
            <Link href="/support" className="text-sm text-slate-600 hover:text-slate-900">Support</Link>
            <Link href="/admin" className="text-sm text-slate-600 hover:text-slate-900">Admin</Link>
            <span className="ml-auto flex items-center gap-4">
              <LanguageSwitch />
              {user ? (
                <>
                  <span className="text-sm">Hi, {user.name.split(" ")[0]}</span>
                  <SignOut />
                </>
              ) : (
                <Link href="/login" className="rounded-lg bg-orange-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-orange-400">
                  Sign in
                </Link>
              )}
            </span>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-4 text-sm text-slate-500">
            <span>TripNest: an example booking site</span>
            <PreferencesButton className="font-medium text-slate-700 underline" />
            <Link href="/privacy" className="underline">Privacy</Link>
          </div>
        </footer>
        <div hidden dangerouslySetInnerHTML={{ __html: analyticsTag }} />
        </ClearDPProvider>
      </body>
    </html>
  );
}
