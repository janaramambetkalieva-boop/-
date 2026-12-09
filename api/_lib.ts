// Shared API logic used both by the local Express server (server.ts)
// and by the Vercel serverless functions in this folder.
// Files starting with "_" are not exposed as routes by Vercel.
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { faqReply } from "./_faq.js";
import { insertBooking, isDbConfigured } from "./_db.js";

export interface ApiResult {
  status: number;
  body: Record<string, unknown>;
}

interface ChatHistoryMessage {
  role: "user" | "model";
  text: string;
}

interface ChatRequestBody {
  message?: string;
  history?: ChatHistoryMessage[];
  lang?: "ru" | "tr";
}

interface BookingRequestBody {
  name?: string;
  phone?: string;
  email?: string;
  service?: string;
  serviceId?: string;
  date?: string;
  time?: string;
  notes?: string;
  lang?: "ru" | "tr";
}

const SYSTEM_INSTRUCTION = `
You are the executive AI Grooming Concierge for "Mehmet Katlanc Barbershop", a luxury black-and-gold men's barbershop located in Okurcalar, Alanya, Antalya, Turkey (along the coastal D-400 resort corridor, near Alara and Okurcalar 5-star hotels).

Key Studio Facts:
- Master Barber & Founder: Mehmet Katlanc (over 12 years of precision Turkish barbering & European fade craftsmanship).
- Phone / WhatsApp: 0544 106 57 56 (+90 544 106 57 56).
- Working Hours: Daily (Monday - Sunday), 09:00 - 22:00.
- Languages spoken in the studio: Turkish (Türkçe) and Russian (Русский), plus basic English.
- Location: Atatürk Bulvarı No: 4AB, Okurcalar, 07400 Alanya / Antalya, Turkey (listed on Google Maps as "Kuaför Mehmet Saç Tasarım Merkezi"). Walk-ins welcome, reservations recommended.

Services & Reference Pricing:
1. Signature Skin Fade & Classic Cut (Фирменная стрижка и Skin Fade / İmza Saç Kesimi & Skin Fade): 45 min · 900 ₺ (~€25)
2. Beard Sculpting & Hot Towel Ritual (Моделирование бороды и горячее полотенце / Sakal Tasarımı & Sıcak Havlu): 30 min · 600 ₺ (~€17)
3. Royal Turkish Straight-Razor Shave (Королевское бритьё опасной бритвой / Geleneksel Ustura Tıraşı & Buhar): 40 min · 700 ₺ (~€20)
4. Mehmet Katlanc VIP Grooming Suite (VIP-комплекс «Mehmet Katlanc» / Mehmet Katlanc VIP Bakım Paketi — haircut, beard design, steam & hot towel, black peel-off mask, ear/nose wax, shoulder & head massage, Turkish coffee or tea): 90 min · 1,950 ₺ (~€55)
5. Hair & Scalp Detox Ritual (Детокс-уход и массаж головы / Saç & Cilt Detoks Terapisi): 35 min · 750 ₺ (~€21)
6. Father & Son Gentleman Cut (Стрижка «Отец и сын» / Baba & Oğul Özel Kesim): 75 min · 1,500 ₺ (~€42)

Behavior Rules:
- Always reply in the language the user writes in (Russian or Turkish). If ambiguous, follow the active UI language.
- Keep answers warm, refined, concise (2–4 crisp sentences or short clean bullets), and genuinely helpful.
- Give tailored haircut & beard style advice based on face shape, hair texture, or coastal Alanya weather when asked.
- Invite guests to book directly via the booking form on the page or call/WhatsApp 0544 106 57 56.
- Never invent addresses other than the one above, and never fabricate discounts unless described as standard studio hospitality (complimentary Turkish tea, espresso, or cold towel refresh).
`;

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

export async function handleChat(raw: unknown): Promise<ApiResult> {
  const body = (raw || {}) as ChatRequestBody;
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const lang = body.lang === "tr" ? "tr" : "ru";
  const history = Array.isArray(body.history) ? body.history.slice(-10) : [];

  if (!message) {
    return {
      status: 400,
      body: {
        error:
          lang === "tr"
            ? "Lütfen bir mesaj yazın."
            : "Пожалуйста, введите сообщение.",
      },
    };
  }

  const ai = createAiClient();
  if (!ai) {
    // No Gemini key: answer from the built-in studio FAQ instead.
    return { status: 200, body: { reply: faqReply(message, lang) } };
  }

  try {
    const contents = [
      ...history
        .filter(
          (item) =>
            (item.role === "user" || item.role === "model") &&
            typeof item.text === "string" &&
            item.text.trim().length > 0
        )
        .map((item) => ({
          role: item.role,
          parts: [{ text: item.text.trim() }],
        })),
      {
        role: "user",
        parts: [{ text: message }],
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents,
      config: {
        systemInstruction: `${SYSTEM_INSTRUCTION}\nActive UI language hint: ${
          lang === "tr" ? "Turkish (Türkçe)" : "Russian (Русский)"
        }.`,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      return {
        status: 502,
        body: {
          error:
            lang === "tr"
              ? "Yanıt oluşturulamadı. Lütfen tekrar deneyin."
              : "Не удалось получить ответ. Пожалуйста, попробуйте ещё раз.",
        },
      };
    }

    return { status: 200, body: { reply } };
  } catch (error: unknown) {
    const errMessage =
      error instanceof Error ? error.message : "Unknown Gemini API error";
    console.error("Gemini chat error:", errMessage);
    // Gemini failed: fall back to the built-in FAQ so the guest still gets an answer.
    return { status: 200, body: { reply: faqReply(message, lang) } };
  }
}

export async function handleBooking(raw: unknown): Promise<ApiResult> {
  const body = (raw || {}) as BookingRequestBody;
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 40) : "";
  const service = typeof body.service === "string" ? body.service.trim().slice(0, 200) : "";
  const serviceId = typeof body.serviceId === "string" ? body.serviceId.trim().slice(0, 50) : "";
  const emailRaw = typeof body.email === "string" ? body.email.trim().slice(0, 200) : "";
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw) ? emailRaw : "";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 400) : "";
  const date = typeof body.date === "string" ? body.date.trim().slice(0, 20) : "";
  const time = typeof body.time === "string" ? body.time.trim().slice(0, 10) : "";
  const lang = body.lang === "tr" ? "tr" : "ru";

  if (name.length < 2 || phone.length < 6 || !service || !date || !time) {
    return {
      status: 400,
      body: {
        error:
          lang === "tr"
            ? "Lütfen adınızı, telefon numaranızı, hizmeti, tarihi ve saati eksiksiz doldurun."
            : "Пожалуйста, заполните имя, телефон, услугу, дату и время.",
      },
    };
  }

  const reference = `MK-${Math.floor(1000 + Math.random() * 9000)}`;

  if (isDbConfigured()) {
    const saved = await insertBooking({
      reference,
      service_id: serviceId || null,
      service_title: service,
      name,
      phone,
      email: email || null,
      booking_date: date,
      booking_time: time,
      notes: notes || null,
      lang,
      status: "confirmed",
      amount_try: null,
      stripe_session_id: null,
    });
    if (!saved) {
      return {
        status: 500,
        body: {
          error:
            lang === "tr"
              ? "Randevu kaydedilemedi. Lütfen tekrar deneyin veya 0544 106 57 56 numarasını arayın."
              : "Не удалось сохранить запись. Попробуйте ещё раз или позвоните 0544 106 57 56.",
        },
      };
    }
  }

  return {
    status: 200,
    body: {
      reference,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    },
  };
}

// Helper for the Vercel Web-standard function handlers.
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

export function toResponse(result: ApiResult): Response {
  return Response.json(result.body, { status: result.status });
}
