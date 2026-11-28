# Notes for AI coding agents

This repository shows how to integrate ClearDP (DPDP Act consent management)
into a web app. Use it as a worked example when integrating ClearDP into
another codebase.

## How to read it

- `git log --oneline --reverse`: `base-app` is the app before ClearDP; each
  `[ClearDP] n/8` commit adds one capability, tagged `cleardp/NN-…`.
  Replay the steps in that order in the target app.
- `lib/cleardp.ts` holds every server call, each with a short comment.
- `components/ClearDP.tsx` is the whole browser side.

## Rules to keep

1. Publishable key (`pk_…`) in the browser only; secret key (`sk_…`) on the server only, never sent to the client.
2. A signed-in user's SDK needs a portal token minted by the server (`POST /v1/portal-links`); mint a fresh one per page load.
3. Treat a consent with `stale: true` as not granted.
4. Check consent on the server at the moment you use the data (`hasConsent`), not from a flag stored earlier.
5. Scripts that need consent are written inert: `<script type="text/plain" data-cleardp-purpose="…" data-src="…">`.
6. Webhooks: verify `X-ClearDP-Signature` over the raw body (HMAC-SHA256 of `t + "." + body`, 5-minute window), answer 2xx quickly, and make handlers safe to run twice (dedupe by event id).
7. On `erasure.requested` delete what the listed `purposeKeys` produced (all personal data when `reason` is `RIGHTS_REQUEST`). Erasure events name the ClearDP `principalId`, so store it per user.
8. Children: start the SDK with `isChild: true` and a `guardianUrl`; verify the guardian with `/v1/guardian-links` before any consent.
9. Withdrawal must be as easy as consent: keep a "Privacy preferences" control (`openPreferences`) on every page.

## Demo-only shortcuts (do NOT copy into production)

- Sign-in has no password (`lib/session.ts`); use your real authentication.
- Data lives in a JSON file (`lib/db.ts`); use your database.
- The guardian confirms on the child's own device (`app/guardian`); send the guardian their own link, or use DigiLocker.
