// The ClearDP purposes this site asks consent for. Create them in your ClearDP
// console with EXACTLY these keys (legal basis: Consent) and publish them in the
// property's notice. Booking a trip itself is a legitimate use: explain it in
// the notice, but it is never a consent switch.
export const PURPOSES = {
  analytics: { title: "Site analytics", description: "Count page views so we know which trips people look at." },
  personalisation: { title: "Personalised recommendations", description: "Remember trips you viewed to suggest similar ones." },
  marketing: { title: "Offers and trip announcements", description: "Email you about new offsites and early-bird prices." },
  partner_sharing: { title: "Share with airline and hotel partners", description: "Send your loyalty number to partners so you earn points." },
} as const;

export type PurposeKey = keyof typeof PURPOSES;
export const PURPOSE_KEYS = Object.keys(PURPOSES) as PurposeKey[];
