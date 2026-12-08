// Bookings storage in Supabase (Postgres) through its REST API (PostgREST),
// so no extra npm dependency is needed. Table: supabase/schema.sql.
// Files starting with "_" are not exposed as routes by Vercel.
//
// Env (server only, never exposed to the browser):
//   SUPABASE_URL               — https://<project>.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY  — service_role key (or SUPABASE_SECRET_KEY, sb_secret_...)
// If they are not set, the site keeps working and simply does not store bookings.

export type BookingStatus = "confirmed" | "pending_payment" | "paid";

export interface BookingRow {
  reference: string;
  service_id: string | null;
  service_title: string;
  name: string;
  phone: string;
  email: string | null;
  booking_date: string;
  booking_time: string;
  notes: string | null;
  lang: "ru" | "tr";
  status: BookingStatus;
  amount_try: number | null;
  stripe_session_id: string | null;
}

function config(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)?.trim();
  if (!url || !key) return null;
  return { url, key };
}

export function isDbConfigured(): boolean {
  return config() !== null;
}

function headers(key: string): Record<string, string> {
  const h: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };
  // Legacy service_role keys are JWTs and go in Authorization too;
  // new sb_secret_ keys must only be sent as "apikey".
  if (key.startsWith("eyJ")) h.Authorization = `Bearer ${key}`;
  return h;
}

/** Inserts a booking. Returns true on success; never throws. */
export async function insertBooking(row: BookingRow): Promise<boolean> {
  const cfg = config();
  if (!cfg) return false;
  try {
    const response = await fetch(`${cfg.url}/rest/v1/bookings`, {
      method: "POST",
      headers: headers(cfg.key),
      body: JSON.stringify(row),
    });
    if (!response.ok) {
      console.error("Supabase insert failed:", response.status, await response.text());
      return false;
    }
    return true;
  } catch (error: unknown) {
    console.error("Supabase insert error:", error instanceof Error ? error.message : error);
    return false;
  }
}

/** Marks the booking created for a Stripe Checkout session as paid. Never throws. */
export async function markBookingPaid(
  stripeSessionId: string,
  fields: { amount_try: number | null; email: string | null }
): Promise<boolean> {
  const cfg = config();
  if (!cfg) return false;
  try {
    const patch: Record<string, unknown> = {
      status: "paid",
      paid_at: new Date().toISOString(),
    };
    if (fields.amount_try !== null) patch.amount_try = fields.amount_try;
    if (fields.email) patch.email = fields.email;

    const response = await fetch(
      `${cfg.url}/rest/v1/bookings?stripe_session_id=eq.${encodeURIComponent(
        stripeSessionId
      )}&status=neq.paid`,
      { method: "PATCH", headers: headers(cfg.key), body: JSON.stringify(patch) }
    );
    if (!response.ok) {
      console.error("Supabase update failed:", response.status, await response.text());
      return false;
    }
    return true;
  } catch (error: unknown) {
    console.error("Supabase update error:", error instanceof Error ? error.message : error);
    return false;
  }
}
