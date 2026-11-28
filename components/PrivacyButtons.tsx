"use client";

import { useState } from "react";
import { useConsent } from "./ClearDP";

// Reopens the visitor's choices: withdrawing must be as easy as giving consent.
export function PreferencesButton({ className = "" }: { className?: string }) {
  const { openPreferences } = useConsent();
  return (
    <button onClick={openPreferences} className={className}>
      Privacy preferences
    </button>
  );
}

// The notice is published in English and Hindi; switch the banner's language.
export function LanguageSwitch() {
  const { language, setLanguage } = useConsent();
  return (
    <span className="flex overflow-hidden rounded-lg border border-slate-300 text-xs" role="group" aria-label="Privacy notice language">
      {[
        ["en", "English"],
        ["hi", "हिन्दी"],
      ].map(([code, label]) => (
        <button
          key={code}
          onClick={() => setLanguage(code)}
          aria-pressed={language === code}
          className={`px-2 py-1 ${language === code ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-50"}`}
        >
          {label}
        </button>
      ))}
    </span>
  );
}

// Opens the ClearDP privacy portal with a one-time link from our server.
export function PortalButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div>
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          const res = await fetch("/api/cleardp/portal-link", { method: "POST" });
          if (res.ok) window.location.href = (await res.json()).url;
          else {
            setError("Could not open the privacy portal. Try again.");
            setBusy(false);
          }
        }}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
      >
        {busy ? "Opening…" : "Open my privacy portal"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
