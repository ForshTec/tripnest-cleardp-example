import "server-only";
import { promises as fs } from "fs";
import path from "path";

// A tiny JSON-file store: enough for a demo, nothing to install or migrate.
// Writes go through one promise chain so they never interleave (single Node process).

export type User = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  // ClearDP's id for this person (prn_…). Erasure webhooks name only this id,
  // so we remember it (see app/api/cleardp/token and the webhook handler).
  principalId?: string;
  // Under 18 at sign-up: a parent or guardian must be verified before any consent.
  isChild?: boolean;
  guardianEmail?: string;
};

export type Booking = {
  id: string;
  userId: string;
  tripId: string;
  travellers: number;
  startDate: string;
  dietary: string;
  emergencyContact: string;
  loyaltyNumber: string | null;
  total: number;
  createdAt: string;
};

export type PageView = { path: string; visitor: string; at: string };
export type Ticket = { id: string; userId: string; topic: string; message: string; at: string };
// Webhook events we received, and what we deleted when ClearDP asked us to.
export type EventLog = { id: string; type: string; at: string; summary: string };
export type ErasureLog = { id: string; at: string; who: string; reason: string; purposes: string[]; removed: string[] };

type Data = { users: User[]; bookings: Booking[]; pageviews: PageView[]; tickets: Ticket[]; events: EventLog[]; erasures: ErasureLog[] };

const file = path.join(process.env.DATA_DIR || "./data", "db.json");
const empty = (): Data => ({ users: [], bookings: [], pageviews: [], tickets: [], events: [], erasures: [] });

let chain: Promise<unknown> = Promise.resolve();

export async function read(): Promise<Data> {
  try {
    return { ...empty(), ...JSON.parse(await fs.readFile(file, "utf8")) };
  } catch {
    return empty();
  }
}

export function update<T>(fn: (d: Data) => T): Promise<T> {
  const next = chain.then(async () => {
    const d = await read();
    const result = fn(d);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file + ".tmp", JSON.stringify(d, null, 2));
    await fs.rename(file + ".tmp", file);
    return result;
  });
  chain = next.catch(() => undefined);
  return next;
}
