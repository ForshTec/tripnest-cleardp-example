"use client";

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
