import { useState } from "react";
import { ArrowUpRight, Scissors } from "lucide-react";
import {
  COPY,
  SERVICES,
  type Language,
  type ServiceCategory,
} from "../data/content";

interface ServicesSectionProps {
  lang: Language;
  onSelectService: (serviceId: string) => void;
}

export function ServicesSection({
  lang,
  onSelectService,
}: ServicesSectionProps) {
  const [filter, setFilter] = useState<ServiceCategory>("all");
  const [fadeImgError, setFadeImgError] = useState(false);
  const [shaveImgError, setShaveImgError] = useState(false);

  const t = COPY[lang].services;

  const filteredServices =
    filter === "all"
      ? SERVICES
      : SERVICES.filter((item) => item.category === filter);

  const categories: { key: ServiceCategory; label: string }[] = [
    { key: "all", label: t.filters.all },
    { key: "hair", label: t.filters.hair },
    { key: "beard", label: t.filters.beard },
    { key: "vip", label: t.filters.vip },
  ];

  const handleBookClick = (serviceId: string) => {
    onSelectService(serviceId);
    const el = document.getElementById("booking");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="services"
      className="py-16 lg:py-24 border-b border-[#D4AF37]/15"
    >
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Header + Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/10">
          <div className="max-w-2xl">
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
              {t.intro}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={t.kicker}
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#121216] border border-[#D4AF37]/20 rounded-sm self-start lg:self-auto"
          >
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={filter === cat.key}
                onClick={() => setFilter(cat.key)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === cat.key
                    ? "bg-[#D4AF37] text-[#09090B]"
                    : "text-[#B8B2A6] hover:text-[#F4F1EA]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Asymmetric Split: Editorial Visuals Left + Numbered Services Right */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: 2 Stacked Editorial Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
            <div className="relative aspect-[4/3] rounded-sm overflow-hidden border border-[#D4AF37]/20 bg-[#121216]">
              {!fadeImgError ? (
                <img
                  src="/src/assets/images/signature_fade_cut_1796731879655.jpg"
                  alt={t.fadeAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setFadeImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#121216]">
                  <Scissors className="w-8 h-8 text-[#D4AF37] mb-2" />
                  <span className="text-sm text-[#F4F1EA]">{t.fadeAlt}</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/50 to-transparent">
                <span className="text-xs font-medium text-[#E8C872]">
                  {lang === "ru"
                    ? "01 · Авторский Skin Fade"
                    : "01 · İmza Skin Fade"}
                </span>
              </div>
            </div>

            <div className="relative aspect-[4/3] rounded-sm overflow-hidden border border-[#D4AF37]/20 bg-[#121216]">
              {!shaveImgError ? (
                <img
                  src="/src/assets/images/royal_hot_towel_shave_1796731879988.jpg"
                  alt={t.shaveAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setShaveImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#121216]">
                  <Scissors className="w-8 h-8 text-[#D4AF37] mb-2" />
                  <span className="text-sm text-[#F4F1EA]">{t.shaveAlt}</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/50 to-transparent">
                <span className="text-xs font-medium text-[#E8C872]">
                  {lang === "ru"
                    ? "03 · Ритуал горячего полотенца"
                    : "03 · Sıcak Havlu & Ustura"}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Editorial Numbered Service List */}
          <div className="lg:col-span-7 divide-y divide-white/10 border-t border-b border-white/10">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 group"
              >
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-semibold text-[#D4AF37] tabular-nums">
                      {service.number}.
                    </span>
                    <h3 className="text-lg font-semibold text-[#F4F1EA] group-hover:text-[#E8C872] transition-colors">
                      {service.title[lang]}
                    </h3>
                  </div>
                  <p className="text-sm text-[#A39D91] leading-relaxed pl-7">
                    {service.description[lang]}
                  </p>
                  <div className="pl-7 pt-1 flex items-center gap-2 text-xs text-[#8D877C] tabular-nums">
                    <span>
                      {service.durationMin} {t.durationUnit}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {service.priceTry.toLocaleString("en-US")} ₺ (~€{service.priceEur})
                    </span>
                  </div>
                </div>

                <div className="pl-7 sm:pl-0 flex items-center gap-5 shrink-0">
                  <div className="text-right tabular-nums">
                    <div className="text-lg font-semibold text-[#E8C872]">
                      {service.priceTry.toLocaleString("en-US")} ₺
                    </div>
                    <div className="text-xs text-[#8D877C]">
                      €{service.priceEur}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBookClick(service.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#F4F1EA] border border-[#D4AF37]/30 rounded-sm hover:bg-[#D4AF37] hover:text-[#09090B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{t.bookThis}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
