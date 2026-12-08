// Stripe Checkout (sandbox / test mode only) for paying a booked service online.
// Uses the Stripe REST API directly, so no extra npm dependency is needed.
// Files starting with "_" are not exposed as routes by Vercel.
import type { ApiResult } from "./_lib.js";
import { sendPaidBookingEmails, type EmailResult } from "./_email.js";
import { insertBooking, markBookingPaid } from "./_db.js";

type Lang = "ru" | "tr";

// Server-side price list: the amount charged never comes from the browser.
// Keep in sync with SERVICES in src/data/content.ts.
const SERVICE_PRICES: Record<string, { priceTry: number; title: Record<Lang, string> }> = {
  "signature-fade": {
    priceTry: 900,
    title: { ru: "Фирменная стрижка и Skin Fade", tr: "İmza Saç Kesimi & Skin Fade" },
  },
  "beard-sculpt": {
    priceTry: 600,
    title: { ru: "Моделирование бороды и горячее полотенце", tr: "Sakal Tasarımı & Sıcak Havlu" },
  },
  "royal-shave": {
    priceTry: 700,
    title: { ru: "Королевское бритьё опасной бритвой", tr: "Geleneksel Ustura Tıraşı & Buhar" },
  },
  "vip-suite": {
    priceTry: 1950,
    title: { ru: "VIP-комплекс «Mehmet Katlanc»", tr: "Mehmet Katlanc VIP Bakım Paketi" },
  },
  "scalp-detox": {
    priceTry: 750,
    title: { ru: "Детокс-уход и массаж головы", tr: "Saç & Cilt Detoks Terapisi" },
  },
  "father-son": {
    priceTry: 1500,
    title: { ru: "Стрижка «Отец и сын»", tr: "Baba & Oğul Özel Kesim" },
  },
};

interface CheckoutRequestBody {
  serviceId?: string;
  name?: string;
  phone?: string;
  email?: string;
  date?: string;
  time?: string;
  notes?: string;
  lang?: Lang;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function msg(lang: Lang, ru: string, tr: string): string {
  return lang === "tr" ? tr : ru;
}

function getTestKey(): string | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  // Sandbox only: refuse live keys so no real card is ever charged.
  if (!key || !key.startsWith("sk_test_")) return null;
  return key;
}

async function stripeRequest(
  key: string,
  method: "GET" | "POST",
  path: string,
  params?: URLSearchParams
): Promise<{ ok: boolean; data: Record<string, any> }> {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      ...(params ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: params ? params.toString() : undefined,
  });
  const data = (await response.json()) as Record<string, any>;
  return { ok: response.ok, data };
}

export async function createCheckout(raw: unknown, origin: string): Promise<ApiResult> {
  const body = (raw || {}) as CheckoutRequestBody;
  const lang: Lang = body.lang === "tr" ? "tr" : "ru";
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 40) : "";
  const emailRaw = typeof body.email === "string" ? body.email.trim().slice(0, 200) : "";
  const email = EMAIL_RE.test(emailRaw) ? emailRaw : "";
  const date = typeof body.date === "string" ? body.date.trim().slice(0, 20) : "";
  const time = typeof body.time === "string" ? body.time.trim().slice(0, 10) : "";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 400) : "";
  const service = typeof body.serviceId === "string" ? SERVICE_PRICES[body.serviceId] : undefined;

  if (name.length < 2 || phone.length < 6 || !service || !date || !time) {
    return {
      status: 400,
      body: {
        error: msg(
          lang,
          "Пожалуйста, заполните имя, телефон, услугу, дату и время.",
          "Lütfen adınızı, telefon numaranızı, hizmeti, tarihi ve saati eksiksiz doldurun."
        ),
      },
    };
  }

  const key = getTestKey();
  if (!key) {
    return {
      status: 503,
      body: {
        error: msg(
          lang,
          "Онлайн-оплата пока не настроена. Вы можете записаться без оплаты и оплатить в студии.",
          "Online ödeme henüz yapılandırılmadı. Ödemesiz randevu alıp salonda ödeyebilirsiniz."
        ),
      },
    };
  }

  const reference = `MK-${Math.floor(1000 + Math.random() * 9000)}`;
  const params = new URLSearchParams();
  params.set("mode", "payment");
  params.set("locale", lang);
  params.set("line_items[0][quantity]", "1");
  params.set("line_items[0][price_data][currency]", "try");
  params.set("line_items[0][price_data][unit_amount]", String(service.priceTry * 100));
  params.set("line_items[0][price_data][product_data][name]", service.title[lang]);
  params.set(
    "line_items[0][price_data][product_data][description]",
    `${date} · ${time} · Mehmet Katlanc Barbershop`
  );
  params.set(
    "success_url",
    `${origin}/?payment=success&session_id={CHECKOUT_SESSION_ID}#booking`
  );
  params.set("cancel_url", `${origin}/?payment=cancelled#booking`);
  params.set("client_reference_id", reference);
  params.set("metadata[reference]", reference);
  params.set("metadata[serviceId]", body.serviceId as string);
  params.set("metadata[name]", name);
  params.set("metadata[phone]", phone);
  params.set("metadata[date]", date);
  params.set("metadata[time]", time);
  if (notes) params.set("metadata[notes]", notes);
  if (email) {
    // Pre-fills the e-mail on the Stripe page; the confirmation goes to this address.
    params.set("customer_email", email);
    params.set("metadata[email]", email);
  }
  params.set("metadata[lang]", lang);

  try {
    const { ok, data } = await stripeRequest(key, "POST", "checkout/sessions", params);
    if (!ok || typeof data.url !== "string") {
      console.error("Stripe checkout error:", data?.error?.message ?? data);
      return {
        status: 502,
        body: {
          error: msg(
            lang,
            "Не удалось открыть страницу оплаты. Попробуйте ещё раз или позвоните 0544 106 57 56.",
            "Ödeme sayfası açılamadı. Tekrar deneyin veya 0544 106 57 56 numarasını arayın."
          ),
        },
      };
    }
    // Store the booking as "pending_payment"; it becomes "paid" once Stripe confirms.
    // The booking data is also kept in the Stripe session metadata, so a DB hiccup
    // here does not block the payment.
    await insertBooking({
      reference,
      service_id: body.serviceId as string,
      service_title: service.title[lang],
      name,
      phone,
      email: email || null,
      booking_date: date,
      booking_time: time,
      notes: notes || null,
      lang,
      status: "pending_payment",
      amount_try: service.priceTry,
      stripe_session_id: typeof data.id === "string" ? data.id : null,
    });

    return { status: 200, body: { url: data.url, reference } };
  } catch (error: unknown) {
    console.error("Stripe request failed:", error instanceof Error ? error.message : error);
    return {
      status: 502,
      body: {
        error: msg(
          lang,
          "Платёжный сервис недоступен. Попробуйте позже.",
          "Ödeme servisine ulaşılamıyor. Lütfen daha sonra deneyin."
        ),
      },
    };
  }
}

// Sends the Resend confirmation e-mail once per payment. The "sent" flag is kept
// in the PaymentIntent's metadata, so reloading the success page does not resend.
type ConfirmationStatus = EmailResult | "already_sent";

function customerEmailOf(session: Record<string, any>, meta: Record<string, string>): string | null {
  return meta.email || session.customer_details?.email || session.customer_email || null;
}

async function sendConfirmationOnce(
  key: string,
  session: Record<string, any>,
  meta: Record<string, string>
): Promise<ConfirmationStatus> {
  try {
    const paymentIntentId =
      typeof session.payment_intent === "string" ? session.payment_intent : null;
    if (!paymentIntentId) return "failed";

    const pi = await stripeRequest(
      key,
      "GET",
      `payment_intents/${encodeURIComponent(paymentIntentId)}`
    );
    if (!pi.ok) return "failed";
    if (pi.data?.metadata?.confirmation_email_sent === "true") return "already_sent";

    const lang: Lang = meta.lang === "tr" ? "tr" : "ru";
    const service = meta.serviceId ? SERVICE_PRICES[meta.serviceId] : undefined;
    const sent = await sendPaidBookingEmails({
      reference: meta.reference ?? session.client_reference_id ?? "",
      serviceTitle: service ? service.title[lang] : meta.serviceId ?? "",
      amountTry: typeof session.amount_total === "number" ? session.amount_total / 100 : null,
      name: meta.name ?? "",
      phone: meta.phone ?? "",
      date: meta.date ?? "",
      time: meta.time ?? "",
      notes: meta.notes ?? "",
      lang,
      customerEmail: customerEmailOf(session, meta),
    });

    if (sent === "sent") {
      const params = new URLSearchParams();
      params.set("metadata[confirmation_email_sent]", "true");
      await stripeRequest(
        key,
        "POST",
        `payment_intents/${encodeURIComponent(paymentIntentId)}`,
        params
      );
    }
    return sent;
  } catch (error: unknown) {
    // E-mail problems must never break the payment confirmation page.
    console.error("Confirmation e-mail failed:", error instanceof Error ? error.message : error);
    return "failed";
  }
}

export async function checkoutStatus(sessionId: string | null): Promise<ApiResult> {
  if (!sessionId || !/^cs_test_[A-Za-z0-9_]+$/.test(sessionId)) {
    return { status: 400, body: { error: "Invalid session id" } };
  }
  const key = getTestKey();
  if (!key) {
    return { status: 503, body: { error: "Stripe is not configured" } };
  }
  try {
    const { ok, data } = await stripeRequest(
      key,
      "GET",
      `checkout/sessions/${encodeURIComponent(sessionId)}`
    );
    if (!ok) {
      return { status: 404, body: { error: "Session not found" } };
    }
    const meta = (data.metadata || {}) as Record<string, string>;
    const isPaid = data.payment_status === "paid";
    if (isPaid) {
      await markBookingPaid(sessionId, {
        amount_try: typeof data.amount_total === "number" ? data.amount_total / 100 : null,
        email: customerEmailOf(data, meta),
      });
    }
    const emailStatus = isPaid ? await sendConfirmationOnce(key, data, meta) : null;
    return {
      status: 200,
      body: {
        paid: data.payment_status === "paid",
        amountTry: typeof data.amount_total === "number" ? data.amount_total / 100 : null,
        reference: meta.reference ?? data.client_reference_id ?? null,
        serviceId: meta.serviceId ?? null,
        name: meta.name ?? "",
        phone: meta.phone ?? "",
        email: customerEmailOf(data, meta) ?? "",
        emailStatus,
        date: meta.date ?? "",
        time: meta.time ?? "",
      },
    };
  } catch {
    return { status: 502, body: { error: "Stripe request failed" } };
  }
}
