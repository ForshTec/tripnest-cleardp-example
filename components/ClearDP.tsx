"use client";

import Script from "next/script";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

// ClearDP Web SDK: loads the consent banner and shares the visitor's choices with React.
//
// The SDK is one script tag: ${apiBase}/sdk/cleardp.js. After it loads we call
// ClearDP.init({ propertyKey, apiBase }) with the PUBLISHABLE key (pk_…).
// It shows the notice + banner, records each choice, and keeps the current
// state in getState(); on("change") fires whenever a choice changes.
//
// Signed-in users: init also gets principal { externalId, portalToken }. The SDK
// then links this browser to the account, so choices made before sign-in belong
// to the user and later choices follow them to other devices.
//
// Children: init also gets isChild: true and guardianUrl. The banner then never
// offers purposes not allowed for children, and keeps the rest locked until a
// guardian is verified (it links the child to guardianUrl).

type Entry = { status: "GRANTED" | "DENIED" | "WITHDRAWN" | "EXPIRED"; stale: boolean };
type SDK = {
  init(o: {
    propertyKey: string;
    apiBase: string;
    language?: string;
    principal?: { externalId: string; portalToken: string };
    isChild?: boolean;
    guardianUrl?: string;
  }): {
    ready(cb: () => void): void;
    getState(): Record<string, Entry>;
    on(e: "change", cb: (s: Record<string, Entry>) => void): () => void;
    on(e: "error", cb: (p: { type?: string }) => void): () => void;
  };
  grant(keys: string[]): void;
  withdraw(keys: string[]): void;
  openPreferences(): void;
  setLanguage(lang: string): Promise<void>;
};
declare global {
  interface Window {
    ClearDP?: SDK;
  }
}

type Ctx = {
  ready: boolean;
  state: Record<string, Entry>;
  granted: (purpose: string) => boolean;
  grant: (purposes: string[]) => void;
  withdraw: (purposes: string[]) => void;
  openPreferences: () => void;
  language: string;
  setLanguage: (lang: string) => void;
};
const ConsentContext = createContext<Ctx | null>(null);
const LANG_KEY = "tn_lang"; // the notice language this visitor picked

export function useConsent(): Ctx {
  const c = useContext(ConsentContext);
  if (!c) throw new Error("useConsent must be used inside <ClearDPProvider>");
  return c;
}

export function ClearDPProvider({
  apiBase,
  propertyKey,
  signedIn,
  isChild = false,
  children,
}: {
  apiBase: string;
  propertyKey: string;
  signedIn: boolean;
  isChild?: boolean;
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<Record<string, Entry>>({});
  const [language, setLang] = useState("en");
  const started = useRef(false);

  const start = useCallback(async () => {
    const sdk = window.ClearDP;
    if (!sdk || started.current || !propertyKey) return;
    started.current = true;
    const lang = localStorage.getItem(LANG_KEY) || "en";
    setLang(lang);
    // Signed in: get a fresh portal token from our server (secret key stays there).
    let principal: { externalId: string; portalToken: string } | undefined;
    if (signedIn) {
      const res = await fetch("/api/cleardp/token", { cache: "no-store" });
      if (res.ok) principal = await res.json();
    }
    const cdp = sdk.init({
      propertyKey,
      apiBase,
      language: lang,
      principal,
      ...(isChild ? { isChild: true, guardianUrl: "/guardian" } : {}),
    });
    cdp.ready(() => {
      setState({ ...cdp.getState() });
      setReady(true);
    });
    cdp.on("change", (s) => setState({ ...s }));
    // An expired portal token (the tab stayed open past its lifetime): reload once for a new one.
    cdp.on("error", (p) => {
      if (p.type?.includes("portal_token") && !sessionStorage.getItem("tn_reloaded")) {
        sessionStorage.setItem("tn_reloaded", "1");
        location.reload();
      }
    });
  }, [apiBase, propertyKey, signedIn, isChild]);

  // Client-side navigation: the script is already there, so start directly.
  useEffect(() => {
    if (window.ClearDP) void start();
  }, [start]);

  const value: Ctx = {
    ready,
    state,
    // A stale consent (the purpose's wording changed) counts as not granted until the visitor confirms again.
    granted: (p) => state[p]?.status === "GRANTED" && !state[p]?.stale,
    grant: (p) => window.ClearDP?.grant(p),
    withdraw: (p) => window.ClearDP?.withdraw(p),
    openPreferences: () => window.ClearDP?.openPreferences(),
    language,
    setLanguage: (l) => {
      setLang(l);
      localStorage.setItem(LANG_KEY, l);
      void window.ClearDP?.setLanguage(l); // banner and preferences switch without a reload
    },
  };

  return (
    <ConsentContext value={value}>
      {children}
      <Script src={`${apiBase}/sdk/cleardp.js`} strategy="afterInteractive" onReady={() => void start()} />
    </ConsentContext>
  );
}

/** Renders children only when the purpose is granted; otherwise the fallback. */
export function Gate({ purpose, children, fallback }: { purpose: string; children: React.ReactNode; fallback?: React.ReactNode }) {
  const { ready, granted } = useConsent();
  if (!ready) return null;
  return <>{granted(purpose) ? children : fallback}</>;
}
