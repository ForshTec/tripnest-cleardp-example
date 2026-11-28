# TripNest: adding ClearDP to an app, one commit at a time

TripNest is a small office-offsite booking site (Next.js). It shows how to add
[ClearDP](https://cleardp.in) consent management for India's DPDP Act, 2023.

**Read the history.** The first commit is the app *without* ClearDP. Each
commit after it adds one ClearDP feature: its message starts with `[ClearDP]`
and it carries a git tag.

```sh
git log --oneline --reverse          # the integration, step by step
git show cleardp/03-server-and-sign-in   # one step's diff
git diff base-app main                   # everything ClearDP added
```

| Tag | What it adds | ClearDP API |
| --- | --- | --- |
| `base-app` | The app with no consent management | none |
| `cleardp/01-banner` | Consent banner, Privacy preferences, English / हिन्दी | Web SDK `init`, `openPreferences`, `setLanguage` |
| `cleardp/02-gating` | Analytics tag and recommendations run only with consent | `data-cleardp-purpose`, `getState`, `on('change')` |
| `cleardp/03-server-and-sign-in` | Server client; banner choices follow the user after sign-in | `GET /v1/principals/ext:{id}/consents`, `POST /v1/portal-links`, SDK `principal` |
| `cleardp/04-server-checks` | Consent checked on the server when data is used | `GET /v1/principals/ext:{id}/consents`, SDK `grant` / `withdraw` |
| `cleardp/05-privacy-centre` | Consents, receipts, the ClearDP privacy portal | `GET /v1/artifacts/{id}`, `POST /v1/portal-links` |
| `cleardp/06-rights-requests` | Privacy requests from your own support desk | `POST /v1/rights-requests`, `GET /v1/principals/ext:{id}/rights-requests` |
| `cleardp/07-webhooks-erasure` | Signed webhooks; delete data on erasure | `X-ClearDP-Signature`, `erasure.requested`, `principal.erased` |
| `cleardp/08-children` | Under-18 users and guardian verification | SDK `isChild` / `guardianUrl`, `POST /v1/guardian-links`, `/verify` |

## Run it

1. In the ClearDP console create a property, then:
   - purposes with legal basis **Consent** and these exact keys: `analytics`,
     `personalisation`, `marketing`, `partner_sharing` (see `lib/purposes.ts`);
     explain booking the trip itself as a **legitimate use**;
   - publish the notice (English and Hindi);
   - copy the publishable key (`pk_…`) and create a secret key (`sk_…`);
   - add the webhook endpoint `https://<your-site>/api/webhooks/cleardp` and copy its signing secret;
   - for the children flow, allow manual guardian declaration (or configure DigiLocker).
2. Then:

```sh
cp .env.example .env.local   # fill in the four values
npm install
npm run dev                  # http://localhost:3000
```

Data is kept in `data/db.json`. Sign-in is a demo (name and email, no password).

## Where things are

| File | Role |
| --- | --- |
| `components/ClearDP.tsx` | Loads the Web SDK, shares consent with React (`useConsent`, `<Gate>`) |
| `lib/cleardp.ts` | Server-only client (secret key): every REST call this app makes |
| `app/api/cleardp/token` | Mints the portal token the SDK needs for a signed-in user |
| `app/api/webhooks/cleardp` | Verifies and handles webhooks (erasure) |
| `app/privacy`, `app/support`, `app/guardian` | Privacy centre, support desk requests, guardian step |
