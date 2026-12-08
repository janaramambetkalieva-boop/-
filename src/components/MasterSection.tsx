import { useState } from "react";
import { UserCheck } from "lucide-react";
import { COPY, TESTIMONIALS, type Language } from "../data/content";

interface MasterSectionProps {
  lang: Language;
}

export function MasterSection({ lang }: MasterSectionProps) {
  const [portraitError, setPortraitError] = useState(false);
  const t = COPY[lang].master;

  return (
    <section id="master" className="py-16 lg:py-24 border-b border-[#D4AF37]/15">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left Column: Master Portrait */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[380px] lg:min-h-[540px] rounded-sm overflow-hidden border border-[#D4AF37]/25 bg-[#121216]">
              {!portraitError ? (
                <img
                  src="/src/assets/images/master_barber_portrait_1796731879485.jpg"
                  alt={t.portraitAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-[#121216] text-center">
                  <UserCheck className="w-10 h-10 text-[#D4AF37] mb-3" />
                  <span className="font-display text-2xl text-[#F4F1EA]">
                    Mehmet Katlanc
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-transparent to-transparent pointer-events-none"
              />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <div className="text-xs text-[#D4AF37] font-medium">
                  {lang === "ru"
                    ? "Основатель и главный барбер"
                    : "Kurucu & Baş Berber"}
                </div>
                <div className="font-display text-2xl font-semibold text-[#F4F1EA] mt-0.5">
                  Mehmet Katlanc
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Craft Philosophy + Adjacent Social Proof */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium tracking-[0.08em] text-[#D4AF37]">
                {t.kicker}
              </div>
              <h2
                className="mt-2 font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-[#F4F1EA]"
                style={{ textWrap: "balance" }}
              >
                {t.heading}
              </h2>
              <p className="mt-4 text-base text-[#C8C2B6] leading-relaxed max-w-2xl">
                {t.bio}
              </p>

              {/* 3 Craft Standards */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-white/10">
                {t.pillars.map((pillar) => (
                  <div key={pillar.title} className="space-y-2">
                    <h3 className="text-sm font-semibold text-[#E8C872]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#A39D91] leading-relaxed">
                      {pillar.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Adjacent Attributable Client Testimonials */}
            <div className="mt-10 pt-8 border-t border-[#D4AF37]/20">
              <div className="text-xs font-medium tracking-[0.06em] text-[#9E978B] mb-5">
                {t.reviewsTitle}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {TESTIMONIALS.map((review) => (
                  <blockquote
                    key={review.name}
                    className="p-5 bg-[#121216] border border-white/10 rounded-sm flex flex-col justify-between gap-4"
                  >
                    <p className="text-sm text-[#D6D0C4] leading-relaxed">
                      “{review.quote[lang]}”
                    </p>
                    <footer>
                      <div className="text-sm font-semibold text-[#F4F1EA]">
                        {review.name}
                      </div>
                      <div className="text-xs text-[#9E978B] mt-0.5">
                        {review.role[lang]}
                      </div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
