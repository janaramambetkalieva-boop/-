import { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { ServicesSection } from "./components/ServicesSection";
import { MasterSection } from "./components/MasterSection";
import { BookingAndMapSection } from "./components/BookingAndMapSection";
import { Footer } from "./components/Footer";
import { AiConcierge } from "./components/AiConcierge";
import { SERVICES, type Language } from "./data/content";

export default function App() {
  const [lang, setLang] = useState<Language>("ru");
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    SERVICES[0].id
  );
  const [aiChatOpen, setAiChatOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === "tr"
        ? "Mehmet Katlanc Barbershop — Okurcalar, Alanya"
        : "Mehmet Katlanc Barbershop — Окурджалар, Аланья";
  }, [lang]);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F1EA] flex flex-col">
      <Navbar lang={lang} onLanguageChange={setLang} />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          onLanguageChange={setLang}
          onOpenAiChat={() => setAiChatOpen(true)}
        />
        <ServicesSection lang={lang} onSelectService={setSelectedServiceId} />
        <MasterSection lang={lang} />
        <BookingAndMapSection
          lang={lang}
          selectedServiceId={selectedServiceId}
        />
      </main>

      <Footer lang={lang} onLanguageChange={setLang} />

      <AiConcierge
        lang={lang}
        isOpen={aiChatOpen}
        onOpenChange={setAiChatOpen}
      />
    </div>
  );
}
