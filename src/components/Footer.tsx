import { COPY, STUDIO_INFO, type Language } from "../data/content";

interface FooterProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
}

export function Footer({ lang, onLanguageChange }: FooterProps) {
  const t = COPY[lang].footer;

  return (
    <footer className="py-10 bg-[#09090B]">
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="font-display text-xl font-semibold text-[#F4F1EA]">
            Mehmet Katlanc
          </div>
          <div className="text-xs text-[#8D877C]">{t.rights}</div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#B8B2A6]">
          <a
            href={STUDIO_INFO.telUrl}
            className="hover:text-[#E8C872] transition-colors tabular-nums"
          >
            {t.phoneLabel} {STUDIO_INFO.phoneDisplay}
          </a>
          <a
            href={STUDIO_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#E8C872] transition-colors"
          >
            WhatsApp
          </a>
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => onLanguageChange("ru")}
              className={`cursor-pointer transition-colors ${
                lang === "ru"
                  ? "text-[#E8C872] font-semibold"
                  : "text-[#8D877C] hover:text-[#F4F1EA]"
              }`}
            >
              RU
            </button>
            <span aria-hidden="true" className="text-[#4F4B43]">
              /
            </span>
            <button
              type="button"
              onClick={() => onLanguageChange("tr")}
              className={`cursor-pointer transition-colors ${
                lang === "tr"
                  ? "text-[#E8C872] font-semibold"
                  : "text-[#8D877C] hover:text-[#F4F1EA]"
              }`}
            >
              TR
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
