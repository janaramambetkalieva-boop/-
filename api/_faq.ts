// Built-in concierge used when GEMINI_API_KEY is not set (or Gemini fails).
// Answers from the studio's own facts in Russian or Turkish by keyword match.
// Files starting with "_" are not exposed as routes by Vercel.

type Lang = "ru" | "tr";

interface Topic {
  keywords: string[];
  ru: string;
  tr: string;
}

const PHONE = "0544 106 57 56";

const PRICES_RU = `Наши услуги и цены:
• Фирменная стрижка и Skin Fade — 45 мин · 900 ₺ (~€25)
• Моделирование бороды и горячее полотенце — 30 мин · 600 ₺ (~€17)
• Королевское бритьё опасной бритвой — 40 мин · 700 ₺ (~€20)
• VIP-комплекс «Mehmet Katlanc» — 90 мин · 1 950 ₺ (~€55)
• Детокс-уход и массаж головы — 35 мин · 750 ₺ (~€21)
• Стрижка «Отец и сын» — 75 мин · 1 500 ₺ (~€42)
Записаться можно через форму на сайте или по телефону/WhatsApp ${PHONE}.`;

const PRICES_TR = `Hizmetlerimiz ve fiyatlar:
• İmza Saç Kesimi & Skin Fade — 45 dk · 900 ₺ (~€25)
• Sakal Tasarımı & Sıcak Havlu — 30 dk · 600 ₺ (~€17)
• Geleneksel Ustura Tıraşı & Buhar — 40 dk · 700 ₺ (~€20)
• Mehmet Katlanc VIP Bakım Paketi — 90 dk · 1.950 ₺ (~€55)
• Saç & Cilt Detoks Terapisi — 35 dk · 750 ₺ (~€21)
• Baba & Oğul Özel Kesim — 75 dk · 1.500 ₺ (~€42)
Randevu için sitedeki formu kullanabilir veya ${PHONE} numarasını arayabilir / WhatsApp'tan yazabilirsiniz.`;

// Order matters only for ties: more specific topics first.
const TOPICS: Topic[] = [
  {
    keywords: ["лица", "лицо", "лицу", "лицом", "круглое", "круглым", "овал", "квадрат", "вытянут", "yüz", "yuvarlak", "oval", "kare", "uzun yüz", "şekl"],
    ru: `Подбор стрижки по форме лица:
• Круглое лицо — объём сверху и короткие виски (fade, квифф, помпадур) визуально вытягивают лицо; аккуратная борода с более длинным подбородком добавит чёткости.
• Квадратное — подходит почти всё: классический кроп, текстурный верх с мягким fade.
• Овальное — самое универсальное: от короткого buzz cut до длинной зачёсанной назад укладки.
• Вытянутое — лучше без высокого объёма сверху, с чёлкой или боковым пробором.
Мастер Mehmet подберёт форму лично на консультации. Запись: ${PHONE}.`,
    tr: `Yüz şekline göre saç kesimi:
• Yuvarlak yüz — üstte hacim ve kısa yanlar (fade, quiff, pompadour) yüzü uzun gösterir; çeneyi uzatan düzgün bir sakal netlik katar.
• Kare yüz — neredeyse her model yakışır: klasik crop, yumuşak fade ile dokulu üst.
• Oval yüz — en çok yönlüsü: kısa buzz cut'tan geriye taranmış uzun modele kadar.
• Uzun yüz — üstte yüksek hacimden kaçının; kahkül veya yan ayrım daha iyi durur.
Usta Mehmet size özel modeli birebir belirler. Randevu: ${PHONE}.`,
  },
  {
    keywords: ["vip", "комплекс", "премиум", "paket", "premium"],
    ru: `VIP-комплекс «Mehmet Katlanc» — 90 минут, 1 950 ₺ (~€55). Включает: стрижку, дизайн бороды, распаривание и горячее полотенце, чёрную маску-плёнку, восковую депиляцию ушей и носа, массаж плеч и головы, а также турецкий кофе или чай. Запись: ${PHONE}.`,
    tr: `Mehmet Katlanc VIP Bakım Paketi — 90 dakika, 1.950 ₺ (~€55). İçerik: saç kesimi, sakal tasarımı, buhar ve sıcak havlu, siyah soyulabilir maske, kulak/burun ağdası, omuz ve baş masajı, Türk kahvesi veya çay. Randevu: ${PHONE}.`,
  },
  {
    keywords: ["добрат", "доехат", "дойти", "где вы", "где наход", "адрес", "отель", "отеля", "отелей", "отелях", "как найти", "располож", "ulaş", "adres", "nerede", "otel", "konum", "yol tarifi", "nasıl gel"],
    ru: `Наш адрес: Atatürk Bulvarı No: 4AB, Окурджалар, 07400 Аланья / Анталья (на Google Maps — «Kuaför Mehmet Saç Tasarım Merkezi»). Маршрут можно открыть кнопкой «Открыть маршрут в Google Maps» под картой на этой странице. Если нужна помощь, напишите в WhatsApp ${PHONE}.`,
    tr: `Adresimiz: Atatürk Bulvarı No: 4AB, Okurcalar, 07400 Alanya / Antalya (Google Haritalar'da "Kuaför Mehmet Saç Tasarım Merkezi"). Yol tarifi için bu sayfada haritanın altındaki "Google Haritalar'da Yol Tarifi Al" düğmesini kullanabilirsiniz. Yardım için WhatsApp: ${PHONE}.`,
  },
  {
    keywords: ["час", "время работ", "открыт", "работает", "работаете", "до скольки", "выходн", "saat", "açık", "kaçta", "çalışma"],
    ru: `Мы работаем ежедневно, без выходных, с 09:00 до 22:00. Можно прийти без записи, но лучше забронировать время заранее: ${PHONE}.`,
    tr: `Her gün, haftanın 7 günü 09:00 – 22:00 arası açığız. Randevusuz gelebilirsiniz ama önceden rezervasyon öneririz: ${PHONE}.`,
  },
  {
    keywords: ["сын", "ребен", "ребён", "дети", "детей", "детск", "отец", "oğul", "çocuk", "baba"],
    ru: `Стрижка «Отец и сын» — 75 минут, 1 500 ₺ (~€42): две стрижки в одно время, чтобы вы пришли вместе. Запись: ${PHONE}.`,
    tr: `Baba & Oğul Özel Kesim — 75 dakika, 1.500 ₺ (~€42): birlikte gelmeniz için iki kesim aynı seansta. Randevu: ${PHONE}.`,
  },
  {
    keywords: ["бород", "усы", "sakal", "bıyık"],
    ru: `Моделирование бороды и горячее полотенце — 30 минут, 600 ₺ (~€17): форма под тип лица, чёткие линии, уход и горячее полотенце. Также борода входит в VIP-комплекс (1 950 ₺). Запись: ${PHONE}.`,
    tr: `Sakal Tasarımı & Sıcak Havlu — 30 dakika, 600 ₺ (~€17): yüz tipine göre şekil, net hatlar, bakım ve sıcak havlu. Sakal tasarımı VIP pakete de dahildir (1.950 ₺). Randevu: ${PHONE}.`,
  },
  {
    keywords: ["брить", "бритв", "бритьё", "бритье", "tıraş", "ustura", "traş"],
    ru: `Королевское бритьё опасной бритвой — 40 минут, 700 ₺ (~€20): распаривание, горячее полотенце и классическое турецкое бритьё. Запись: ${PHONE}.`,
    tr: `Geleneksel Ustura Tıraşı & Buhar — 40 dakika, 700 ₺ (~€20): buhar, sıcak havlu ve klasik Türk usturası. Randevu: ${PHONE}.`,
  },
  {
    keywords: ["детокс", "кожа голов", "массаж", "перхот", "detoks", "masaj", "kepek", "saç derisi"],
    ru: `Детокс-уход и массаж головы — 35 минут, 750 ₺ (~€21): очищение кожи головы и расслабляющий массаж. Запись: ${PHONE}.`,
    tr: `Saç & Cilt Detoks Terapisi — 35 dakika, 750 ₺ (~€21): saç derisi arındırma ve rahatlatıcı masaj. Randevu: ${PHONE}.`,
  },
  {
    keywords: ["цен", "стоим", "сколько", "прайс", "услуг", "fiyat", "ücret", "ne kadar", "kaç para", "hizmet"],
    ru: PRICES_RU,
    tr: PRICES_TR,
  },
  {
    keywords: ["запис", "брон", "свобод", "окошк", "randevu", "rezervasyon", "müsait"],
    ru: `Записаться можно тремя способами: через форму «Записаться» на этой странице, по телефону или в WhatsApp ${PHONE}. Мы работаем ежедневно с 09:00 до 22:00; можно прийти и без записи, но с ней надёжнее.`,
    tr: `Randevu almak için bu sayfadaki "Randevu Al" formunu kullanabilir, bizi arayabilir veya WhatsApp'tan yazabilirsiniz: ${PHONE}. Her gün 09:00 – 22:00 arası açığız; randevusuz da gelebilirsiniz ama randevu almanız daha garantili olur.`,
  },
  {
    keywords: ["стрижк", "стричь", "постричь", "fade", "фейд", "фэйд", "кроп", "saç kes", "kesim", "kestir"],
    ru: `Фирменная стрижка и Skin Fade — 45 минут, 900 ₺ (~€25): точный fade, классические и современные мужские стрижки. Мастер Mehmet — более 12 лет опыта в турецкой и европейской технике. Запись: ${PHONE}.`,
    tr: `İmza Saç Kesimi & Skin Fade — 45 dakika, 900 ₺ (~€25): hassas fade, klasik ve modern erkek kesimleri. Usta Mehmet'in Türk ve Avrupa tekniğinde 12 yılı aşkın deneyimi var. Randevu: ${PHONE}.`,
  },
  {
    keywords: ["язык", "по-русски", "русск", "англ", "dil", "rusça", "ingilizce", "türkçe"],
    ru: `В студии говорят по-турецки и по-русски, а также на базовом английском — объясните, что хотите, на удобном языке.`,
    tr: `Salonumuzda Türkçe ve Rusça, ayrıca temel düzeyde İngilizce konuşulur.`,
  },
  {
    keywords: ["кто мастер", "мастер", "mehmet", "мехмет", "опыт", "usta", "deneyim"],
    ru: `Основатель и мастер — Mehmet Katlanc: более 12 лет точной турецкой стрижки и европейского fade. Запись к мастеру: ${PHONE}.`,
    tr: `Kurucu ve usta berber Mehmet Katlanc: 12 yılı aşkın hassas Türk berberliği ve Avrupa fade deneyimi. Randevu: ${PHONE}.`,
  },
  {
    keywords: ["спасибо", "благодар", "teşekkür", "sağol", "sağ ol", "eyvallah"],
    ru: `Пожалуйста! Будем рады видеть вас в студии. Если что-то ещё — спрашивайте или звоните ${PHONE}.`,
    tr: `Rica ederiz! Sizi salonumuzda görmekten memnuniyet duyarız. Başka sorunuz olursa yazın veya ${PHONE} numarasını arayın.`,
  },
  {
    keywords: ["привет", "здравств", "добрый", "салам", "merhaba", "selam", "iyi günler", "günaydın"],
    ru: `Здравствуйте! Я консьерж барбершопа Mehmet Katlanc. Могу рассказать об услугах и ценах, часах работы, как добраться и помочь подобрать стрижку. Что вас интересует?`,
    tr: `Merhaba! Mehmet Katlanc Barbershop konsiyerjiyim. Hizmetler ve fiyatlar, çalışma saatleri, ulaşım ve saç modeli seçimi konusunda yardımcı olabilirim. Ne öğrenmek istersiniz?`,
  },
];

const DEFAULT: Record<Lang, string> = {
  ru: `Я могу рассказать об услугах и ценах, VIP-комплексе, часах работы (ежедневно 09:00–22:00), как добраться и помочь подобрать стрижку по форме лица. По другим вопросам лучше сразу позвонить или написать в WhatsApp: ${PHONE}.`,
  tr: `Hizmetler ve fiyatlar, VIP paket, çalışma saatleri (her gün 09:00–22:00), ulaşım ve yüz şekline göre saç modeli konusunda bilgi verebilirim. Diğer sorularınız için doğrudan arayın veya WhatsApp'tan yazın: ${PHONE}.`,
};

function normalize(text: string): string {
  // "İ".toLowerCase() gives "i̇" (i + combining dot); drop the dot.
  return text.toLowerCase().replace(/̇/g, "").replace(/ё/g, "е");
}

function detectLang(text: string, hint: Lang): Lang {
  if (/[а-яё]/i.test(text)) return "ru";
  if (/[çğışöüİ]/i.test(text)) return "tr";
  return hint;
}

export function faqReply(message: string, hint: Lang): string {
  const lang = detectLang(message, hint);
  const text = normalize(message);

  let best: Topic | null = null;
  let bestScore = 0;
  for (const topic of TOPICS) {
    let score = 0;
    for (const kw of topic.keywords) {
      if (text.includes(normalize(kw))) score += 1;
    }
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }

  return best ? best[lang] : DEFAULT[lang];
}
