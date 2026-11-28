"use client";

export function SignOut() {
  return (
    <button
      onClick={async () => {
        await fetch("/api/session", { method: "DELETE" });
        // Full reload so the ClearDP SDK restarts as an anonymous visitor.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = "/";
      }}
      className="text-sm text-slate-500 hover:text-slate-900"
    >
      Sign out
    </button>
  );
}
