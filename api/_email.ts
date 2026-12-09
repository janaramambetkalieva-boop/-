// Booking confirmation e-mail via Resend (https://resend.com), sent after a
// successful Stripe payment. Uses the Resend REST API directly (no npm dependency).
// Files starting with "_" are not exposed as routes by Vercel.
//
// Env:
//   RESEND_API_KEY       — required to send anything.
//   RESEND_FROM          — sender, e.g. "Mehmet Katlanc <booking@your-domain.com>".
//                          Defaults to Resend's test sender onboarding@resend.dev, which
//                          can only deliver to the e-mail of your own Resend account.
//   RESEND_NOTIFY_EMAIL  — optional studio address that gets a copy of every paid booking.

type Lang = "ru" | "tr";

export interface PaidBooking {
  reference: string;
  serviceTitle: string;
  amountTry: number | null;
  name: string;
  phone: string;
  date: string;
  time: string;
  notes: string;
  lang: Lang;
  customerEmail: string | null;
}

const DEFAULT_FROM = "Mehmet Katlanc Barbershop <onboarding@resend.dev>";
const PHONE = "0544 106 57 56";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isEmail(value: string | null | undefined): value is string {
  return !!value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function buildEmail(b: PaidBooking): { subject: string; html: string; text: string } {
  const tr = b.lang === "tr";
  const amount =
    b.amountTry !== null
      ? `${b.amountTry.toLocaleString(tr ? "tr-TR" : "ru-RU")} ₺`
      : "—";

  const rows: [string, string][] = tr
    ? [
        ["Randevu kodu", b.reference],
        ["Hizmet", b.serviceTitle],
        ["Tarih ve saat", `${b.date} · ${b.time}`],
        ["Ad", b.name],
        ["Telefon", b.phone],
        ["Ödenen tutar", `${amount} (test modu)`],
        ...(b.notes ? ([["Not", b.notes]] as [string, string][]) : []),
      ]
    : [
        ["Код записи", b.reference],
        ["Услуга", b.serviceTitle],
        ["Дата и время", `${b.date} · ${b.time}`],
        ["Имя", b.name],
        ["Телефон", b.phone],
        ["Оплачено", `${amount} (тестовый режим)`],
        ...(b.notes ? ([["Пожелания", b.notes]] as [string, string][]) : []),
      ];

  const subject = tr
    ? `Randevunuz onaylandı — ${b.reference} · Mehmet Katlanc Barbershop`
    : `Запись подтверждена — ${b.reference} · Mehmet Katlanc Barbershop`;
  const heading = tr ? "Randevunuz onaylandı" : "Ваша запись подтверждена";
  const intro = tr
    ? "Ödemeniz alındı. Sizi Okurcalar'daki salonumuzda bekliyoruz."
    : "Оплата получена. Ждём вас в нашей студии в Окурджаларе.";
  const footer = tr
    ? `Değişiklik için arayın veya WhatsApp'tan yazın: ${PHONE}. Her gün 09:00–22:00.`
    : `Чтобы изменить запись, позвоните или напишите в WhatsApp: ${PHONE}. Ежедневно 09:00–22:00.`;

  const rowsHtml = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 0;color:#8a8478;font-size:13px;width:140px;vertical-align:top">${escapeHtml(
          label
        )}</td><td style="padding:8px 0;color:#1c1b19;font-size:14px;font-weight:600">${escapeHtml(
          value
        )}</td></tr>`
    )
    .join("");

  const html = `<!DOCTYPE html><html><body style="margin:0;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ea;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-top:4px solid #d4af37">
<tr><td style="padding:28px 28px 8px"><div style="font-size:12px;letter-spacing:1px;color:#b8922a;text-transform:uppercase">Mehmet Katlanc Barbershop</div>
<h1 style="margin:8px 0 6px;font-size:22px;color:#09090b">${escapeHtml(heading)}</h1>
<p style="margin:0;color:#4a4740;font-size:14px;line-height:1.5">${escapeHtml(intro)}</p></td></tr>
<tr><td style="padding:12px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eee;border-bottom:1px solid #eee">${rowsHtml}</table></td></tr>
<tr><td style="padding:8px 28px 28px;color:#4a4740;font-size:13px;line-height:1.5">${escapeHtml(footer)}<br>Atatürk Bulvarı No: 4AB, Okurcalar, 07400 Alanya / Antalya<br><a href="https://maps.app.goo.gl/RP8V84JTJqWn7yv47" style="color:#b8922a">Google Maps</a></td></tr>
</table></td></tr></table></body></html>`;

  const text = [heading, intro, "", ...rows.map(([l, v]) => `${l}: ${v}`), "", footer].join("\n");
  return { subject, html, text };
}

export type EmailResult = "sent" | "not_configured" | "no_email" | "failed";

/** Sends the confirmation to the customer (and the studio copy, if configured). */
export async function sendPaidBookingEmails(b: PaidBooking): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.warn("RESEND_API_KEY is not set; skipping confirmation e-mail.");
    return "not_configured";
  }
  if (!isEmail(b.customerEmail)) {
    console.warn("No customer e-mail for booking", b.reference);
    return "no_email";
  }
  const from = process.env.RESEND_FROM?.trim() || DEFAULT_FROM;
  const notify = process.env.RESEND_NOTIFY_EMAIL?.trim();

  const { subject, html, text } = buildEmail(b);
  const messages: { to: string; subject: string; customer: boolean }[] = [
    { to: b.customerEmail, subject, customer: true },
  ];
  if (isEmail(notify) && notify !== b.customerEmail) {
    messages.push({
      to: notify,
      subject: `${b.lang === "tr" ? "Yeni ödenmiş randevu" : "Новая оплаченная запись"}: ${b.reference} · ${b.serviceTitle} · ${b.date} ${b.time}`,
      customer: false,
    });
  }

  let customerSent = false;
  for (const m of messages) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [m.to],
          subject: m.subject,
          html,
          text,
        }),
      });
      if (response.ok) {
        if (m.customer) customerSent = true;
      } else {
        console.error("Resend error:", response.status, m.to, await response.text());
      }
    } catch (error: unknown) {
      console.error("Resend request failed:", error instanceof Error ? error.message : error);
    }
  }
  return customerSent ? "sent" : "failed";
}
