import { dbHealth } from "./_db.js";

// Setup diagnostics: shows which services are configured. Never returns secret values.
export async function GET(): Promise<Response> {
  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  const resendKey = process.env.RESEND_API_KEY?.trim() ?? "";
  return Response.json({
    status: "ok",
    stripe: {
      configured: stripeKey.length > 0,
      testKey: stripeKey.startsWith("sk_test_"),
    },
    resend: {
      configured: resendKey.length > 0,
      keyLooksValid: resendKey.startsWith("re_"),
      customFrom: Boolean(process.env.RESEND_FROM?.trim()),
      studioCopy: Boolean(process.env.RESEND_NOTIFY_EMAIL?.trim()),
    },
    db: await dbHealth(),
  });
}
