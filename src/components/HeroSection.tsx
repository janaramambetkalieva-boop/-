import { useState } from "react";
import { Phone, MessageSquare, Scissors } from "lucide-react";
import { COPY, STUDIO_INFO, type Language } from "../data/content";

interface HeroSectionProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenAiChat: () => void;
}

export function HeroSection({
  lang,
  onLanguageChange,
  onOpenAiChat,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);
  const t = COPY[lang].hero;

  return (
    <section className="relative pt-6 pb-14 lg:pt-10 lg:pb-20 border-b border-[#D4AF37]/15">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Hero Utility Strip: Location Marker + Bilingual RU/TR Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/10">
          <div className="text-xs sm:text-sm tracking-[0.06em] text-[#D4AF37] font-medium">
            {t.location}
          </div>

          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center p-1 bg-[#121216] border border-[#D4AF37]/25 rounded-sm"
          >
            <button
              type="button"
              onClick={() => onLanguageChange("ru")}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === "ru"
                  ? "bg-[#D4AF37] text-[#09090B]"
                  : "text-[#B8B2A6] hover:text-[#F4F1EA]"
              }`}
            >
              Русский
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange("tr")}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === "tr"
                  ? "bg-[#D4AF37] text-[#09090B]"
                  : "text-[#B8B2A6] hover:text-[#F4F1EA]"
              }`}
            >
              Türkçe
            </button>
          </div>
        </div>

        {/* 2-Column Balanced Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pt-10 lg:pt-12">
          {/* Left Column: Focal Headline + Value Prop + Primary CTA */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <h1
                className="font-display font-semibold tracking-tight text-[#F4F1EA] leading-[1.06] max-w-xl"
                style={{
                  fontSize: "clamp(2.35rem, 4.1vw, 3.85rem)",
                  textWrap: "balance",
                }}
              >
                {t.headline}
              </h1>

              <p className="mt-6 text-base sm:text-[17px] leading-[1.65] text-[#C8C2B6] max-w-lg">
                {t.subheadline}
              </p>
            </div>

            <div className="mt-10 pt-8 border-t border-white/10 space-y-5">
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#booking"
                  className="px-7 py-3.5 text-sm font-semibold bg-[#D4AF37] text-[#09090B] rounded-sm hover:bg-[#E8C872] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C872]"
                >
                  {t.primaryCta}
                </a>

                <button
                  type="button"
                  onClick={onOpenAiChat}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-[#E8C872] border border-[#D4AF37]/35 rounded-sm hover:bg-[#D4AF37]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t.aiCta}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 text-sm text-[#A39D91]">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a
                  href={STUDIO_INFO.telUrl}
                  className="tabular-nums font-medium text-[#F4F1EA] hover:text-[#E8C872] transition-colors"
                >
                  {STUDIO_INFO.phoneDisplay}
                </a>
                <span aria-hidden="true">·</span>
                <span>{STUDIO_INFO.hours}</span>
              </div>
            </div>
          </div>

          {/* Right Column: High-Impact Editorial Studio Frame */}
          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[300px] lg:min-h-[460px] rounded-sm overflow-hidden border border-[#D4AF37]/25 bg-[#121216]">
              {!imgError ? (
                <img
                  src="/src/assets/images/hero_barbershop_1796731879012.jpg"
                  alt={t.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-gradient-to-br from-[#16161B] via-[#0E0E12] to-[#09090B] text-center">
                  <Scissors className="w-10 h-10 text-[#D4AF37] mb-3" />
                  <p className="font-display text-2xl text-[#F4F1EA]">
                    Mehmet Katlanc Barbershop
                  </p>
                  <p className="text-sm text-[#A39D91] mt-1">{t.location}</p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#09090B]/70 via-transparent to-[#09090B]/20 pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Studio Specs Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-[#D4AF37]/20 bg-[#121216] divide-y lg:divide-y-0 lg:divide-x divide-[#D4AF37]/15 rounded-sm">
          {t.specs.map((item) => (
            <div key={item.label} className="px-6 py-5">
              <div className="text-xs text-[#9E978B]">{item.label}</div>
              {"isPhone" in item && item.isPhone ? (
                <a
                  href={STUDIO_INFO.telUrl}
                  className="mt-1.5 block text-base sm:text-lg font-semibold text-[#E8C872] hover:underline tabular-nums"
                >
                  {item.value}
                </a>
              ) : (
                <div className="mt-1.5 text-base sm:text-lg font-semibold text-[#F4F1EA] tabular-nums">
                  {item.value}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
