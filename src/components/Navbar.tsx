import { useState } from "react";
import { Menu, X } from "lucide-react";
import { COPY, type Language } from "../data/content";

interface NavbarProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
}

export function Navbar({ lang, onLanguageChange }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = COPY[lang].nav;

  const links = [
    { href: "#services", label: t.services },
    { href: "#master", label: t.master },
    { href: "#booking", label: t.booking },
    { href: "#contact", label: t.contact },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#09090B]/95 backdrop-blur-md border-b border-[#D4AF37]/20">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#"
          className="font-display text-2xl font-semibold tracking-tight text-[#F4F1EA] hover:text-[#E8C872] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4AF37] rounded-sm"
        >
          Mehmet Katlanc
        </a>

        {/* Zone 2: 4 Single-line Nav Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B8B2A6]"
        >
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#E8C872] hover:underline underline-offset-8 decoration-[#D4AF37]/60 transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-[#D4AF37] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary CTA (plus mobile menu trigger only on mobile) */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#booking"
            className="px-5 py-2.5 text-xs font-semibold tracking-wide bg-[#D4AF37] text-[#09090B] rounded-sm hover:bg-[#E8C872] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C872]"
          >
            {t.cta}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden p-2.5 text-[#F4F1EA] hover:text-[#E8C872] border border-[#D4AF37]/25 rounded-sm transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#D4AF37]/20 bg-[#09090B] px-6 py-5 space-y-4">
          <nav className="flex flex-col gap-3">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-base font-medium text-[#F4F1EA] hover:text-[#E8C872] py-1.5"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="pt-3 border-t border-white/10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onLanguageChange("ru");
                setMobileOpen(false);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-sm transition-colors ${
                lang === "ru"
                  ? "bg-[#D4AF37] text-[#09090B]"
                  : "bg-[#121216] text-[#B8B2A6] border border-white/10"
              }`}
            >
              Русский
            </button>
            <button
              type="button"
              onClick={() => {
                onLanguageChange("tr");
                setMobileOpen(false);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-sm transition-colors ${
                lang === "tr"
                  ? "bg-[#D4AF37] text-[#09090B]"
                  : "bg-[#121216] text-[#B8B2A6] border border-white/10"
              }`}
            >
              Türkçe
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
