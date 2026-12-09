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
  // The Vercel ↔ Supabase integration sets SUPABASE_URL and NEXT_PUBLIC_SUPABASE_URL.
  const raw = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)?.trim();
  // Prefer a real server key; a publishable/anon key is only used as a last resort
  // (it will be rejected by RLS, and /api/health reports it).
  const candidates = [process.env.SUPABASE_SECRET_KEY, process.env.SUPABASE_SERVICE_ROLE_KEY]
    .map((k) => k?.trim())
    .filter((k): k is string => !!k);
  const key = candidates.find((k) => !k.startsWith("sb_publishable_")) ?? candidates[0];
  if (!raw || !key) return null;
  // Accept "https://x.supabase.co", ".../rest/v1/", or with a trailing slash: keep only the origin.
  let url = raw.replace(/\/+$/, "");
  try {
    url = new URL(raw).origin;
  } catch {
    /* leave as is; dbHealth reports an invalid URL */
  }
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

/**
 * Diagnostics for /api/health: is the DB configured and can the server read the
 * bookings table? Returns only status codes / Supabase error codes, never secrets.
 */
export async function dbHealth(): Promise<Record<string, unknown>> {
  const cfg = config();
  if (!cfg) return { configured: false };
  let host = "";
  try {
    host = new URL(cfg.url).host;
  } catch {
    return { configured: true, ok: false, problem: "SUPABASE_URL is not a valid URL" };
  }
  const keyType = cfg.key.startsWith("eyJ")
    ? "jwt"
    : cfg.key.startsWith("sb_secret_")
      ? "sb_secret"
      : cfg.key.startsWith("sb_publishable_")
        ? "sb_publishable (wrong key: use service_role / secret)"
        : "unknown";
  try {
    const response = await fetch(`${cfg.url}/rest/v1/bookings?select=id&limit=1`, {
      headers: headers(cfg.key),
    });
    const text = await response.text();
    let code: string | undefined;
    let message: string | undefined;
    try {
      const parsed = JSON.parse(text);
      if (parsed && !Array.isArray(parsed)) {
        code = parsed.code;
        message = parsed.message;
      }
    } catch {
      /* not JSON */
    }
    return {
      configured: true,
      host,
      keyType,
      ok: response.ok,
      httpStatus: response.status,
      ...(code ? { code } : {}),
      ...(message ? { message: String(message).slice(0, 200) } : {}),
    };
  } catch (error: unknown) {
    return {
      configured: true,
      host,
      keyType,
      ok: false,
      problem: error instanceof Error ? error.message : "request failed",
    };
  }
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
