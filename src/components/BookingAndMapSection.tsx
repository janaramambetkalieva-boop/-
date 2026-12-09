import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, CreditCard, ExternalLink, MapPin, Phone, Clock } from "lucide-react";
import { COPY, SERVICES, STUDIO_INFO, type Language } from "../data/content";

interface BookingAndMapSectionProps {
  lang: Language;
  selectedServiceId: string;
}

const TIME_SLOTS = [
  "09:30",
  "11:00",
  "12:30",
  "14:00",
  "15:30",
  "17:00",
  "18:30",
  "20:00",
  "21:00",
];

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function BookingAndMapSection({
  lang,
  selectedServiceId,
}: BookingAndMapSectionProps) {
  const t = COPY[lang].booking;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [emailInfo, setEmailInfo] = useState<string | null>(null);
  const [serviceId, setServiceId] = useState(selectedServiceId || SERVICES[0].id);
  const [date, setDate] = useState(getTodayDateString());
  const [time, setTime] = useState("15:30");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [paidAmount, setPaidAmount] = useState<number | null>(null);

  useEffect(() => {
    if (selectedServiceId) {
      setServiceId(selectedServiceId);
    }
  }, [selectedServiceId]);

  // Returning from Stripe Checkout: verify the session on the server and show the result.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get("payment");
    if (!payment) return;

    const cleanUrl = () =>
      window.history.replaceState(null, "", `${window.location.pathname}#booking`);

    if (payment === "cancelled") {
      setError(
        lang === "tr"
          ? "Ödeme iptal edildi. Tekrar deneyebilir veya ödemeyi salonda yapmak üzere randevu alabilirsiniz."
          : "Оплата отменена. Можно попробовать снова или записаться без оплаты."
      );
      cleanUrl();
      return;
    }

    const sessionId = params.get("session_id");
    if (payment !== "success" || !sessionId) return;

    void (async () => {
      try {
        const response = await fetch(
          `/api/checkout-status?session_id=${encodeURIComponent(sessionId)}`
        );
        const data = (await response.json()) as {
          paid?: boolean;
          amountTry?: number | null;
          reference?: string | null;
          serviceId?: string | null;
          name?: string;
          phone?: string;
          email?: string;
          emailStatus?: "sent" | "already_sent" | "not_configured" | "no_email" | "failed";
          date?: string;
          time?: string;
        };
        if (!response.ok || !data.paid || !data.reference) {
          setError(
            lang === "tr"
              ? "Ödeme doğrulanamadı. Lütfen 0544 106 57 56 numarasını arayın."
              : "Не удалось подтвердить оплату. Пожалуйста, позвоните 0544 106 57 56."
          );
          return;
        }
        if (data.serviceId && SERVICES.some((s) => s.id === data.serviceId)) {
          setServiceId(data.serviceId);
        }
        setName(data.name ?? "");
        setPhone(data.phone ?? "");
        setEmail(data.email ?? "");
        const to = data.email ?? "";
        const tr = lang === "tr";
        switch (data.emailStatus) {
          case "sent":
          case "already_sent":
            setEmailInfo(tr ? `Onay e-postası gönderildi: ${to}` : `Письмо с подтверждением отправлено на ${to}`);
            break;
          case "not_configured":
            setEmailInfo(tr ? "E-posta gönderimi henüz ayarlanmadı." : "Отправка писем не настроена на сервере.");
            break;
          case "no_email":
            setEmailInfo(tr ? "E-posta adresi belirtilmedi." : "Email не указан, письмо не отправлено.");
            break;
          case "failed":
            setEmailInfo(
              tr
                ? `E-posta gönderilemedi: ${to}. Randevunuz yine de geçerlidir.`
                : `Не удалось отправить письмо на ${to}. Запись при этом действительна.`
            );
            break;
          default:
            setEmailInfo(null);
        }
        if (data.date) setDate(data.date);
        if (data.time) setTime(data.time);
        setPaidAmount(data.amountTry ?? null);
        setConfirmedRef(data.reference);
        document.getElementById("booking")?.scrollIntoView();
      } catch {
        setError(
          lang === "tr"
            ? "Ödeme durumu kontrol edilemedi. Lütfen 0544 106 57 56 numarasını arayın."
            : "Не удалось проверить оплату. Пожалуйста, позвоните 0544 106 57 56."
        );
      } finally {
        cleanUrl();
      }
    })();
    // Runs once on page load after the Stripe redirect.
  }, []);

  const selectedService =
    SERVICES.find((item) => item.id === serviceId) ?? SERVICES[0];

  const validateForm = (): boolean => {
    if (name.trim().length < 2) {
      setError(
        lang === "tr"
          ? "Lütfen adınızı girin (en az 2 karakter)."
          : "Пожалуйста, введите имя (минимум 2 символа)."
      );
      return false;
    }

    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 7) {
      setError(
        lang === "tr"
          ? "Lütfen geçerli bir telefon numarası girin."
          : "Пожалуйста, укажите корректный номер телефона."
      );
      return false;
    }
    return true;
  };

  const handlePayOnline = async () => {
    setError(null);
    if (!validateForm()) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(
        lang === "tr"
          ? "Online ödeme onayı için lütfen geçerli bir e-posta adresi girin."
          : "Для онлайн-оплаты укажите корректный email — на него придёт подтверждение."
      );
      return;
    }

    setPaying(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          date,
          time,
          notes: notes.trim(),
          lang,
        }),
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(
          data.error ||
            (lang === "tr"
              ? "Ödeme sayfası açılamadı. Lütfen tekrar deneyin."
              : "Не удалось открыть страницу оплаты. Попробуйте ещё раз.")
        );
        setPaying(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError(
        lang === "tr"
          ? "Sunucuya bağlanılamadı. Lütfen 0544 106 57 56 numarasını arayın."
          : "Ошибка соединения с сервером. Вы можете позвонить по номеру 0544 106 57 56."
      );
      setPaying(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          service: selectedService.title[lang],
          serviceId: selectedService.id,
          email: email.trim(),
          date,
          time,
          notes: notes.trim(),
          lang,
        }),
      });

      const data = (await response.json()) as {
        reference?: string;
        error?: string;
      };

      if (!response.ok || !data.reference) {
        setError(
          data.error ||
            (lang === "tr"
              ? "Randevu oluşturulamadı. Lütfen tekrar deneyin."
              : "Не удалось оформить запись. Попробуйте ещё раз.")
        );
        return;
      }

      setConfirmedRef(data.reference);
    } catch {
      setError(
        lang === "tr"
          ? "Sunucuya bağlanılamadı. Lütfen 0544 106 57 56 numarasını arayın."
          : "Ошибка соединения с сервером. Вы можете позвонить по номеру 0544 106 57 56."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    lang === "tr"
      ? `Merhaba Mehmet Katlanc Barbershop, randevu talebim:\nKod: ${confirmedRef ?? ""}\nAd: ${name}\nTelefon: ${phone}\nHizmet: ${selectedService.title.tr}\nTarih: ${date} ${time}${notes ? `\nNot: ${notes}` : ""}`
      : `Здравствуйте, Mehmet Katlanc Barbershop! Моя запись:\nКод: ${confirmedRef ?? ""}\nИмя: ${name}\nТелефон: ${phone}\nУслуга: ${selectedService.title.ru}\nДата и время: ${date} ${time}${notes ? `\nПожелания: ${notes}` : ""}`
  );

  return (
    <section id="booking" className="py-16 lg:py-24 border-b border-[#D4AF37]/15">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="max-w-2xl pb-10">
          <div className="text-xs font-medium tracking-[0.08em] text-[#D4AF37]">
            {t.kicker}
          </div>
          <h2
            className="mt-2 font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-[#F4F1EA]"
            style={{ textWrap: "balance" }}
          >
            {t.heading}
          </h2>
          <p className="mt-3 text-base text-[#B8B2A6] leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Booking Form */}
          <div className="lg:col-span-6 bg-[#121216] border border-[#D4AF37]/25 rounded-sm p-6 sm:p-8 flex flex-col justify-between">
            {confirmedRef ? (
              <div className="my-auto py-8 space-y-6">
                <div className="inline-flex items-center gap-2.5 text-[#E8C872]">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <span className="font-display text-2xl font-semibold text-[#F4F1EA]">
                    {t.form.successTitle}
                  </span>
                </div>

                <div className="p-5 bg-[#09090B] border border-[#D4AF37]/25 rounded-sm space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#9E978B]">{t.form.successText}</span>
                    <span className="font-semibold text-[#E8C872] tabular-nums">
                      {confirmedRef}
                    </span>
                  </div>
                  <div className="h-px bg-white/10" />
                  <div className="text-sm text-[#F4F1EA] font-medium">
                    {selectedService.title[lang]}
                  </div>
                  <div className="text-xs text-[#A39D91] tabular-nums">
                    {date} · {time} · {name} ({phone})
                  </div>
                  {paidAmount !== null && (
                    <>
                      <div className="h-px bg-white/10" />
                      <div className="flex items-center justify-between text-sm">
                        <span className="inline-flex items-center gap-2 text-[#9E978B]">
                          <CreditCard className="w-4 h-4 text-[#D4AF37]" />
                          {lang === "tr"
                            ? "Online ödeme alındı (test modu)"
                            : "Оплачено онлайн (тестовый режим)"}
                        </span>
                        <span className="font-semibold text-[#E8C872] tabular-nums">
                          {paidAmount.toLocaleString(lang === "tr" ? "tr-TR" : "ru-RU")} ₺
                        </span>
                      </div>
                      {emailInfo && (
                        <div className="text-xs text-[#A39D91]">{emailInfo}</div>
                      )}
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`${STUDIO_INFO.whatsappUrl}?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold bg-[#D4AF37] text-[#09090B] rounded-sm hover:bg-[#E8C872] transition-colors whitespace-nowrap"
                  >
                    <span>{t.form.whatsappConfirm}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedRef(null);
                      setPaidAmount(null);
                      setEmailInfo(null);
                      setNotes("");
                    }}
                    className="px-4 py-3 text-xs font-medium text-[#C8C2B6] border border-white/15 rounded-sm hover:text-[#F4F1EA] hover:border-white/30 transition-colors cursor-pointer"
                  >
                    {t.form.newBooking}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="block text-xs font-medium text-[#C8C2B6] mb-2"
                    >
                      {t.form.nameLabel}
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.form.namePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-white/15 rounded-sm text-[#F4F1EA] placeholder:text-[#6B665D] focus:outline-none focus:border-[#D4AF37] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-xs font-medium text-[#C8C2B6] mb-2"
                    >
                      {t.form.phoneLabel}
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.form.phonePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-white/15 rounded-sm text-[#F4F1EA] placeholder:text-[#6B665D] focus:outline-none focus:border-[#D4AF37] transition-colors tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-email"
                    className="block text-xs font-medium text-[#C8C2B6] mb-2"
                  >
                    {lang === "tr"
                      ? "E-posta (online ödeme onayı için)"
                      : "Email (для подтверждения онлайн-оплаты)"}
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-white/15 rounded-sm text-[#F4F1EA] placeholder:text-[#6B665D] focus:outline-none focus:border-[#D4AF37] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-service"
                    className="block text-xs font-medium text-[#C8C2B6] mb-2"
                  >
                    {t.form.serviceLabel}
                  </label>
                  <select
                    id="booking-service"
                    value={serviceId}
                    onChange={(e) => setServiceId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-white/15 rounded-sm text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37] transition-colors"
                  >
                    {SERVICES.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.number}. {svc.title[lang]} — {svc.priceTry} ₺ (€
                        {svc.priceEur})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="booking-date"
                      className="block text-xs font-medium text-[#C8C2B6] mb-2"
                    >
                      {t.form.dateLabel}
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      min={getTodayDateString()}
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-white/15 rounded-sm text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37] transition-colors tabular-nums [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-time"
                      className="block text-xs font-medium text-[#C8C2B6] mb-2"
                    >
                      {t.form.timeLabel}
                    </label>
                    <select
                      id="booking-time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-white/15 rounded-sm text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37] transition-colors tabular-nums"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="block text-xs font-medium text-[#C8C2B6] mb-2"
                  >
                    {t.form.notesLabel}
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.form.notesPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-white/15 rounded-sm text-[#F4F1EA] placeholder:text-[#6B665D] focus:outline-none focus:border-[#D4AF37] transition-colors resize-none"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="px-3.5 py-2.5 text-xs text-[#FCA5A5] bg-red-950/40 border border-red-500/30 rounded-sm"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || paying}
                  className="w-full px-6 py-3.5 text-sm font-semibold bg-[#D4AF37] text-[#09090B] rounded-sm hover:bg-[#E8C872] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? t.form.submitting : t.form.submit}
                </button>

                <button
                  type="button"
                  onClick={() => void handlePayOnline()}
                  disabled={submitting || paying}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#E8C872] border border-[#D4AF37]/60 rounded-sm hover:bg-[#D4AF37]/10 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>
                    {paying
                      ? lang === "tr"
                        ? "Ödeme sayfası açılıyor..."
                        : "Открываем страницу оплаты..."
                      : lang === "tr"
                        ? `Randevu Al ve Online Öde — ${selectedService.priceTry.toLocaleString("tr-TR")} ₺`
                        : `Записаться и оплатить онлайн — ${selectedService.priceTry.toLocaleString("ru-RU")} ₺`}
                  </span>
                </button>
                <p className="text-[11px] text-[#7D776C] text-center">
                  {lang === "tr"
                    ? "Stripe test modu: gerçek ödeme alınmaz. Test kartı: 4242 4242 4242 4242."
                    : "Тестовый режим Stripe: реальные деньги не списываются. Тестовая карта 4242 4242 4242 4242."}
                </p>
              </form>
            )}
          </div>

          {/* Right Column: Google Map in iframe Format + Direct Contact */}
          <div
            id="contact"
            className="lg:col-span-6 bg-[#121216] border border-[#D4AF37]/25 rounded-sm overflow-hidden flex flex-col"
          >
            <div className="relative flex-1 min-h-[300px] lg:min-h-[340px] bg-[#09090B]">
              <iframe
                title={t.map.title}
                src={STUDIO_INFO.mapIframeSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="w-full h-full min-h-[300px] border-0 grayscale-[35%] contrast-[1.06] brightness-[0.9]"
              />
            </div>

            <div className="p-6 sm:p-8 border-t border-[#D4AF37]/20 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D4AF37] mt-1 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-[#F4F1EA]">
                    {t.map.title}
                  </div>
                  <div className="text-xs text-[#A39D91] mt-0.5">
                    {t.map.address}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#C8C2B6] tabular-nums">
                <div className="inline-flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <a
                    href={STUDIO_INFO.telUrl}
                    className="font-semibold text-[#E8C872] hover:underline"
                  >
                    {STUDIO_INFO.phoneDisplay}
                  </a>
                </div>
                <div className="inline-flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{STUDIO_INFO.hours}</span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href={STUDIO_INFO.telUrl}
                  className="px-4 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#09090B] rounded-sm hover:bg-[#E8C872] transition-colors whitespace-nowrap"
                >
                  {t.map.callNow}
                </a>
                <a
                  href={STUDIO_INFO.mapExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[#F4F1EA] border border-white/15 rounded-sm hover:border-[#D4AF37]/50 hover:text-[#E8C872] transition-colors whitespace-nowrap"
                >
                  <span>{t.map.openMaps}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
