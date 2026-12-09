import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageSquare, Send, X, Phone } from "lucide-react";
import { COPY, STUDIO_INFO, type Language } from "../data/content";

interface AiConciergeProps {
  lang: Language;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

export function AiConcierge({ lang, isOpen, onOpenChange }: AiConciergeProps) {
  const t = COPY[lang].ai;
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: COPY[lang].ai.welcome,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep initial welcome synced when user switches language before chatting
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === "welcome") {
        return [{ id: "welcome", role: "model", text: COPY[lang].ai.welcome }];
      }
      return prev;
    });
  }, [lang]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          lang,
          history: nextHistory
            .filter((m) => m.id !== "welcome")
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setError(
          data.error ||
            (lang === "tr"
              ? "Yanıt alınamadı. Lütfen tekrar deneyin."
              : "Не удалось получить ответ. Попробуйте ещё раз.")
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: "model",
          text: data.reply as string,
        },
      ]);
    } catch {
      setError(
        lang === "tr"
          ? "Bağlantı hatası. Bize 0544 106 57 56 numarasından ulaşabilirsiniz."
          : "Ошибка сети. Вы можете связаться с нами по номеру 0544 106 57 56."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {/* Compact Floating Launcher (never auto-opened, respects <=15% mobile sticky cap) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label={t.buttonLabel}
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2.5 px-4 py-3 bg-[#121216] border border-[#D4AF37]/60 text-[#F4F1EA] rounded-sm shadow-lg hover:bg-[#D4AF37] hover:text-[#09090B] transition-colors whitespace-nowrap cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-[#D4AF37] group-hover:text-current shrink-0" />
          <span className="text-xs font-semibold">{t.buttonLabel}</span>
        </button>
      )}

      {/* AI Concierge Drawer Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={t.title}
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] z-50 bg-[#121216] border border-[#D4AF37]/40 rounded-sm shadow-2xl flex flex-col max-h-[78vh]"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#09090B] border-b border-[#D4AF37]/25 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#F4F1EA] truncate">
                {t.title}
              </div>
              <div className="text-[11px] text-[#9E978B] truncate">
                {t.subtitle}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={STUDIO_INFO.telUrl}
                aria-label={STUDIO_INFO.phoneDisplay}
                className="p-2 text-[#E8C872] hover:bg-white/5 rounded-sm transition-colors"
                title={STUDIO_INFO.phoneDisplay}
              >
                <Phone className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close"
                className="p-2 text-[#B8B2A6] hover:text-[#F4F1EA] hover:bg-white/5 rounded-sm transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[240px]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 text-sm leading-relaxed rounded-sm whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-[#D4AF37] text-[#09090B] font-medium"
                      : "bg-[#09090B] border border-white/10 text-[#E5E0D5]"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {messages.length === 1 && !loading && (
              <div className="pt-2 space-y-2">
                {t.quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="w-full text-left px-3 py-2 text-xs text-[#E8C872] bg-[#09090B] border border-[#D4AF37]/25 rounded-sm hover:bg-[#D4AF37]/10 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 text-xs text-[#A39D91] bg-[#09090B] border border-white/10 rounded-sm">
                  {lang === "tr" ? "Yanıt hazırlanıyor..." : "Печатает ответ..."}
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="px-3.5 py-2.5 text-xs text-[#FCA5A5] bg-red-950/40 border border-red-500/30 rounded-sm"
              >
                {error}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-[#09090B] border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              disabled={loading}
              className="flex-1 min-w-0 px-3 py-2 text-sm bg-[#121216] border border-white/15 rounded-sm text-[#F4F1EA] placeholder:text-[#6B665D] focus:outline-none focus:border-[#D4AF37]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={t.send}
              className="p-2.5 bg-[#D4AF37] text-[#09090B] rounded-sm hover:bg-[#E8C872] disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
