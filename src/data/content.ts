export type Language = "ru" | "tr";

export type ServiceCategory = "all" | "hair" | "beard" | "vip";

export interface BarberService {
  id: string;
  number: string;
  category: Exclude<ServiceCategory, "all">;
  durationMin: number;
  priceTry: number;
  priceEur: number;
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export interface Testimonial {
  name: string;
  role: Record<Language, string>;
  quote: Record<Language, string>;
}

export const STUDIO_INFO = {
  brand: "Mehmet Katlanc",
  phoneRaw: "05441065756",
  phoneDisplay: "0544 106 57 56",
  phoneIntl: "+90 544 106 57 56",
  whatsappUrl: "https://wa.me/905441065756",
  telUrl: "tel:+905441065756",
  hours: "09:00 – 22:00",
  // Kuaför Mehmet Saç Tasarım Merkezi, Atatürk Bulvarı No: 4AB, Okurcalar, 07400 Alanya/Antalya
  mapIframeSrc:
    "https://maps.google.com/maps?q=Kuaf%C3%B6r+Mehmet+Sa%C3%A7+Tasar%C4%B1m+Merkezi,+Atat%C3%BCrk+Bulvar%C4%B1+No+4AB,+Okurcalar,+07400+Alanya%2FAntalya&t=&z=17&ie=UTF8&iwloc=&output=embed",
  mapExternalUrl: "https://maps.app.goo.gl/RP8V84JTJqWn7yv47",
};

export const SERVICES: BarberService[] = [
  {
    id: "signature-fade",
    number: "01",
    category: "hair",
    durationMin: 45,
    priceTry: 900,
    priceEur: 25,
    title: {
      ru: "Фирменная стрижка и Skin Fade",
      tr: "İmza Saç Kesimi & Skin Fade",
    },
    description: {
      ru: "Индивидуальный подбор формы по геометрии лица, плавный переход нуля, мытьё головы и укладка матовой глиной.",
      tr: "Yüz hatlarınıza uygun kişiye özel kesim, sıfırdan başlayan kusursuz fade geçişi, saç yıkama ve mat wax ile profesyonel şekillendirme.",
    },
  },
  {
    id: "beard-sculpt",
    number: "02",
    category: "beard",
    durationMin: 30,
    priceTry: 600,
    priceEur: 17,
    title: {
      ru: "Моделирование бороды и горячее полотенце",
      tr: "Sakal Tasarımı & Sıcak Havlu",
    },
    description: {
      ru: "Чёткая линия бритвой, выравнивание объёма ножницами, распаривание эвкалиптовым полотенцем и уход маслом.",
      tr: "Ustura ile net sakal hatları, makasla şekillendirme, okaliptüslü sıcak havlu kompresi ve besleyici sakal yağı.",
    },
  },
  {
    id: "royal-shave",
    number: "03",
    category: "beard",
    durationMin: 40,
    priceTry: 700,
    priceEur: 20,
    title: {
      ru: "Королевское бритьё опасной бритвой",
      tr: "Geleneksel Ustura Tıraşı & Buhar",
    },
    description: {
      ru: "Двухэтапное классическое турецкое бритьё с густой пеной барсучьей кистью, ледяным тоником и успокаивающим бальзамом.",
      tr: "Porsuk kılı fırçayla yoğun köpük, iki aşamalı klasik ustura tıraşı, serinletici soğuk havlu ve yatıştırıcı balsam.",
    },
  },
  {
    id: "vip-suite",
    number: "04",
    category: "vip",
    durationMin: 90,
    priceTry: 1950,
    priceEur: 55,
    title: {
      ru: "Полный комплекс «Mehmet Katlanc VIP»",
      tr: "Mehmet Katlanc VIP Bakım Paketi",
    },
    description: {
      ru: "Стрижка, архитектура бороды, паровая терапия, чёрная детокс-маска, удаление нежелательных волос воском, массаж головы и плеч.",
      tr: "Saç kesimi, sakal tasarımı, buhar terapisi, siyah detoks maskesi, kulak ve burun ağdası, baş ve omuz masajıyla eksiksiz bakım.",
    },
  },
  {
    id: "scalp-detox",
    number: "05",
    category: "vip",
    durationMin: 35,
    priceTry: 750,
    priceEur: 21,
    title: {
      ru: "Детокс-уход за кожей головы и лица",
      tr: "Saç & Cilt Detoks Terapisi",
    },
    description: {
      ru: "Очищение пор чёрной угольной маской, тонизирующий крио-компресс и расслабляющий массаж шейно-воротниковой зоны.",
      tr: "Aktif karbonlu siyah maske ile gözenek temizliği, serinletici tonik ve rahatlatıcı boyun-omuz masajı.",
    },
  },
  {
    id: "father-son",
    number: "06",
    category: "hair",
    durationMin: 75,
    priceTry: 1500,
    priceEur: 42,
    title: {
      ru: "Стрижка «Отец и сын»",
      tr: "Baba & Oğul Özel Kesim",
    },
    description: {
      ru: "Две последовательные или параллельные стрижки для комфортного семейного визита во время отдыха или жизни в Окурджаларе.",
      tr: "Baba ve oğul için aynı seansta özenle yapılan iki kesim; tatilde de günlük hayatta da şık bir görünüm.",
    },
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Алексей Соколов",
    role: {
      ru: "Гость отеля в Окурджаларе · Москва",
      tr: "Okurcalar'da Tatilci · Moskova",
    },
    quote: {
      ru: "Раньше в курортных районах сложно было найти по-настоящему чистый fade. Мехмет с первой минуты понял задачу на русском, сделал идеальный переход и королевское бритьё — теперь захожу в каждый приезд в Аланью.",
      tr: "Tatil bölgelerinde gerçekten temiz bir fade bulmak zordu. Mehmet Bey ne istediğimi Rusça hemen anladı; kusursuz bir geçiş ve sıcak havlu tıraşı yaptı. Alanya’ya her gelişimde ilk adresim.",
    },
  },
  {
    name: "Emre Yılmaz",
    role: {
      ru: "Владелец бутика, Аланья",
      tr: "Butik İşletmecisi · Alanya",
    },
    quote: {
      ru: "Четвертый год доверяю форму бороды и стрижку только Мехмету Катланчу. Стерильный инструмент, спокойная атмосфера без спешки и точный результат к любой деловой встрече.",
      tr: "Dört yıldır saç ve sakal formumu yalnızca Mehmet Katlanc’a emanet ediyorum. Steril ekipman, acelesiz ve sakin bir ortam, her seferinde aynı yüksek kalite.",
    },
  },
];

export const COPY = {
  ru: {
    nav: {
      services: "Услуги",
      master: "Мастер",
      booking: "Запись",
      contact: "Контакты",
      cta: "Записаться",
    },
    hero: {
      location: "Окурджалар · Аланья · Анталья",
      headline: "Искусство мужского стиля в Окурджаларе",
      subheadline:
        "Премиальный барбершоп мастера Mehmet Katlanc. Точные мужские стрижки, архитектура бороды и традиционное турецкое бритьё в атмосфере чёрного мрамора и тишины.",
      primaryCta: "Записаться онлайн",
      aiCta: "Спросить ИИ-консьержа",
      imageAlt: "Интерьер премиального чёрно-золотого барбершопа Mehmet Katlanc в Окурджаларе",
      specs: [
        { label: "Главный мастер", value: "Mehmet Katlanc" },
        { label: "Телефон / WhatsApp", value: "0544 106 57 56", isPhone: true },
        { label: "Часы работы", value: "09:00 – 22:00" },
        { label: "Языки сервиса", value: "Русский · Türkçe" },
      ],
    },
    services: {
      kicker: "Меню ритуалов",
      heading: "Точность в каждой линии",
      intro:
        "Выберите процедуру — мы работаем только одноразовыми лезвиями, немецкой сталью и профессиональной мужской косметикой.",
      filters: {
        all: "Все услуги",
        hair: "Стрижка",
        beard: "Борода и бритьё",
        vip: "VIP и уход",
      },
      durationUnit: "мин",
      bookThis: "Выбрать",
      fadeAlt: "Точная мужская стрижка Skin Fade и моделирование бороды",
      shaveAlt: "Традиционное турецкое бритьё опасной бритвой с горячим полотенцем",
    },
    master: {
      kicker: "Мастер и философия",
      heading: "Mehmet Katlanc",
      bio: "Более 12 лет практики в Турции. В своей студии в Окурджаларе Мехмет объединил строгую европейскую геометрию стрижки с традиционным восточным ритуалом горячих полотенец, пара и ухода за кожей.",
      pillars: [
        {
          title: "01. Стерильность и сталь",
          text: "Индивидуальные одноразовые лезвия для каждого гостя и трёхступенчатая стерилизация инструмента.",
        },
        {
          title: "02. Без языкового барьера",
          text: "Свободное общение и консультация по форме головы и бороды на русском и турецком языках.",
        },
        {
          title: "03. Гостеприимство Аланьи",
          text: "Свежесваренный турецкий кофе или эспрессо, охлаждённое полотенце и спокойный ритм без конвейера.",
        },
      ],
      reviewsTitle: "Отзывы гостей",
      portraitAlt: "Мастер-барбер Mehmet Katlanc за работой с бородой",
    },
    booking: {
      kicker: "Онлайн-запись и локация",
      heading: "Визит в барбершоп",
      subtitle:
        "Оставьте заявку на удобное время или свяжитесь напрямую по номеру 0544 106 57 56.",
      form: {
        nameLabel: "Ваше имя",
        namePlaceholder: "Например, Дмитрий",
        phoneLabel: "Телефон или WhatsApp",
        phonePlaceholder: "+90 544 ... или +7 ...",
        serviceLabel: "Услуга",
        dateLabel: "Дата",
        timeLabel: "Желаемое время",
        notesLabel: "Пожелания (необязательно)",
        notesPlaceholder: "Например: Skin Fade, общение на русском",
        submit: "Подтвердить запись",
        submitting: "Оформление...",
        successTitle: "Заявка подтверждена",
        successText: "Номер вашей записи",
        whatsappConfirm: "Отправить детали в WhatsApp",
        newBooking: "Создать ещё одну запись",
      },
      map: {
        title: "Мы на карте",
        address: "Kuaför Mehmet Saç Tasarım Merkezi, Atatürk Bulvarı No: 4AB, Окурджалар, 07400 Аланья / Анталья",
        openMaps: "Открыть маршрут в Google Maps",
        callNow: "Позвонить: 0544 106 57 56",
      },
    },
    ai: {
      buttonLabel: "ИИ-консьерж",
      title: "ИИ-консьерж Mehmet Katlanc",
      subtitle: "Подбор стрижки, цены и запись · RU / TR",
      placeholder: "Спросите о стрижке, ценах или адресе...",
      send: "Отправить",
      welcome:
        "Здравствуйте! Я виртуальный консьерж барбершопа Mehmet Katlanc в Окурджаларе (Аланья). Подскажу подходящую стрижку, расскажу о ценах, услугах или помогу записаться по телефону 0544 106 57 56.",
      quickPrompts: [
        "Какая стрижка подойдёт к круглому лицу?",
        "Что входит в VIP-комплекс и какая цена?",
        "Как к вам добраться из отелей Окурджалара?",
      ],
    },
    footer: {
      rights: "Mehmet Katlanc Barbershop · Окурджалар, Аланья",
      phoneLabel: "Тел:",
    },
  },
  tr: {
    nav: {
      services: "Hizmetler",
      master: "Usta",
      booking: "Randevu",
      contact: "İletişim",
      cta: "Randevu Al",
    },
    hero: {
      location: "Okurcalar · Alanya · Antalya",
      headline: "Okurcalar’da Usta Ellerde Erkek Bakımı",
      subheadline:
        "Usta berber Mehmet Katlanc’ın salonunda kişiye özel saç kesimi, sakal tasarımı ve geleneksel sıcak havlu tıraşı. Siyah mermer ve altın detaylarla şık, sakin bir ortam.",
      primaryCta: "Randevu Al",
      aiCta: "AI Danışmana Sor",
      imageAlt: "Okurcalar Alanya Mehmet Katlanc lüks siyah ve altın berber salonu iç mekanı",
      specs: [
        { label: "Baş Berber", value: "Mehmet Katlanc" },
        { label: "Telefon / WhatsApp", value: "0544 106 57 56", isPhone: true },
        { label: "Çalışma Saatleri", value: "09:00 – 22:00" },
        { label: "Hizmet Dilleri", value: "Türkçe · Русский" },
      ],
    },
    services: {
      kicker: "Bakım Menüsü",
      heading: "Her Çizgide Kusursuz İşçilik",
      intro:
        "Tek kullanımlık jiletler, Alman çeliği makaslar ve seçkin erkek bakım ürünleriyle size özel ritüeli seçin.",
      filters: {
        all: "Tüm Hizmetler",
        hair: "Saç Kesimi",
        beard: "Sakal & Tıraş",
        vip: "VIP & Bakım",
      },
      durationUnit: "dk",
      bookThis: "Randevu Al",
      fadeAlt: "Hassas Skin Fade saç kesimi ve sakal şekillendirme",
      shaveAlt: "Sıcak havlulu geleneksel Türk ustura tıraşı ritüeli",
    },
    master: {
      kicker: "Usta & Felsefe",
      heading: "Mehmet Katlanc",
      bio: "Türkiye’de 12 yılı aşkın ustalık deneyimi. Okurcalar’daki salonunda Mehmet Katlanc, modern Avrupa fade geometrisini geleneksel Türk buhar ve sıcak havlu tıraşı kültürüyle birleştiriyor.",
      pillars: [
        {
          title: "01. Hijyen ve Çelik Hassasiyeti",
          text: "Her misafir için tek kullanımlık jilet ve üç aşamalı profesyonel sterilizasyon standardı.",
        },
        {
          title: "02. İki Dilde Kusursuz İletişim",
          text: "Türkçe ve Rusça akıcı iletişim ile hem yerel misafirlere hem tatilcilere net stil danışmanlığı.",
        },
        {
          title: "03. Alanya Misafirperverliği",
          text: "Taze Türk kahvesi veya espresso ikramı, soğuk havlu ferahlığı ve aceleye getirilmeyen özel zaman.",
        },
      ],
      reviewsTitle: "Misafir Yorumları",
      portraitAlt: "Usta berber Mehmet Katlanc sakal şekillendirme sırasında",
    },
    booking: {
      kicker: "Online Randevu & Konum",
      heading: "Randevu Al",
      subtitle:
        "Size uygun tarihi ve saati seçin ya da doğrudan 0544 106 57 56 numarasından bize ulaşın.",
      form: {
        nameLabel: "Adınız Soyadınız",
        namePlaceholder: "Örn. Murat Demir",
        phoneLabel: "Telefon veya WhatsApp",
        phonePlaceholder: "0544 ...",
        serviceLabel: "Hizmet Seçimi",
        dateLabel: "Tarih",
        timeLabel: "Tercih Edilen Saat",
        notesLabel: "Notunuz (isteğe bağlı)",
        notesPlaceholder: "Örn. skin fade kesim, sakal düzeltme",
        submit: "Randevu Al",
        submitting: "Kaydediliyor...",
        successTitle: "Randevunuz Alındı",
        successText: "Randevu Kodunuz",
        whatsappConfirm: "Bilgileri WhatsApp ile Gönder",
        newBooking: "Yeni Randevu Al",
      },
      map: {
        title: "Salonumuz Haritada",
        address: "Kuaför Mehmet Saç Tasarım Merkezi, Atatürk Bulvarı No: 4AB, Okurcalar, 07400 Alanya / Antalya",
        openMaps: "Google Haritalar’da Yol Tarifi Al",
        callNow: "Hemen Ara: 0544 106 57 56",
      },
    },
    ai: {
      buttonLabel: "AI Danışman",
      title: "Mehmet Katlanc AI Danışman",
      subtitle: "Stil önerisi, fiyatlar ve randevu · TR / RU",
      placeholder: "Saç kesimi, fiyatlar veya adres hakkında sorun...",
      send: "Gönder",
      welcome:
        "Merhaba! Okurcalar, Alanya’daki Mehmet Katlanc Barbershop’un dijital danışmanıyım. Yüz şeklinize uygun saç ve sakal modeli önerebilir, fiyatlarımızı paylaşabilir veya randevu almanıza yardımcı olabilirim (0544 106 57 56).",
      quickPrompts: [
        "Yüz şeklime göre hangi saç kesimi yakışır?",
        "VIP bakım paketinde neler var ve fiyatı nedir?",
        "Okurcalar otellerinden salonunuza nasıl ulaşılır?",
      ],
    },
    footer: {
      rights: "Mehmet Katlanc Barbershop · Okurcalar, Alanya",
      phoneLabel: "Tel:",
    },
  },
} as const;
