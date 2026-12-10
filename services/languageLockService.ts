// Service managing language switching availability and countdown
// 15 languages and writing section locked until November 1, 2026
// 10 World languages (switching locked) + 5 CIS/World languages (Letters section locked)

export interface LockedLanguageInfo {
  code: string;
  nameRu: string;
  nameEn: string;
  nativeName: string;
  flagCode: string;
  flagEmoji: string;
  category: 'world' | 'cis';
  fullLabelRu?: string;
  noteRu?: string;
  noteEn?: string;
}

export const LOCKED_WORLD_LANGUAGES: Record<string, LockedLanguageInfo> = {
  pt: {
    code: 'pt',
    nameRu: 'Португальский',
    nameEn: 'Portuguese',
    nativeName: 'Português',
    flagCode: 'br',
    flagEmoji: '🇧🇷',
    category: 'world'
  },
  it: {
    code: 'it',
    nameRu: 'Итальянский',
    nameEn: 'Italian',
    nativeName: 'Italiano',
    flagCode: 'it',
    flagEmoji: '🇮🇹',
    category: 'world'
  },
  tr: {
    code: 'tr',
    nameRu: 'Турецкий',
    nameEn: 'Turkish',
    nativeName: 'Türkçe',
    flagCode: 'tr',
    flagEmoji: '🇹🇷',
    category: 'world'
  },
  ko: {
    code: 'ko',
    nameRu: 'Корейский',
    nameEn: 'Korean',
    nativeName: '한국어',
    flagCode: 'kr',
    flagEmoji: '🇰🇷',
    category: 'world'
  },
  hi: {
    code: 'hi',
    nameRu: 'Хинди (Индия)',
    nameEn: 'Hindi (India)',
    nativeName: 'हिन्दी',
    flagCode: 'in',
    flagEmoji: '🇮🇳',
    category: 'world'
  },
  pl: {
    code: 'pl',
    nameRu: 'Польский',
    nameEn: 'Polish',
    nativeName: 'Polski',
    flagCode: 'pl',
    flagEmoji: '🇵🇱',
    category: 'world'
  },
  id: {
    code: 'id',
    nameRu: 'Индонезийский (Bahasa Indonesia)',
    nameEn: 'Indonesian (Bahasa Indonesia)',
    nativeName: 'Bahasa Indonesia',
    flagCode: 'id',
    flagEmoji: '🇮🇩',
    category: 'world'
  },
  bn: {
    code: 'bn',
    nameRu: 'Бенгальский (বাংলা)',
    nameEn: 'Bengali (বাংলা)',
    nativeName: 'বাংলা',
    flagCode: 'bd',
    flagEmoji: '🇧🇩',
    category: 'world'
  },
  th: {
    code: 'th',
    nameRu: 'Тайский (ไทย)',
    nameEn: 'Thai (ไทย)',
    nativeName: 'ไทย',
    flagCode: 'th',
    flagEmoji: '🇹🇭',
    category: 'world'
  },
  vi: {
    code: 'vi',
    nameRu: 'Вьетнамский (Tiếng Việt)',
    nameEn: 'Vietnamese (Tiếng Việt)',
    nativeName: 'Tiếng Việt',
    flagCode: 'vn',
    flagEmoji: '🇻🇳',
    category: 'world'
  }
};

export const LOCKED_CIS_LANGUAGES: Record<string, LockedLanguageInfo> = {
  kk: {
    code: 'kk',
    nameRu: 'Казахстан (Қазақша)',
    nameEn: 'Kazakhstan (Kazakh)',
    nativeName: 'Қазақша',
    flagCode: 'kz',
    flagEmoji: '🇰🇿',
    category: 'cis',
    fullLabelRu: 'Казахстан (Қазақша) — Казахстан (казахский — выбран) 🇰🇿',
    noteRu: 'Раздел Письмо Будут доступ 1 ноября 2026 год',
    noteEn: 'Section "Letters" will be available November 1, 2026'
  },
  uz: {
    code: 'uz',
    nameRu: 'Узбекистан (Oʻzbekcha)',
    nameEn: 'Uzbekistan (Uzbek)',
    nativeName: 'Oʻzbekcha',
    flagCode: 'uz',
    flagEmoji: '🇺🇿',
    category: 'cis',
    fullLabelRu: 'Узбекистан (Oʻzbekcha) — Узбекистан (узбекский) 🇺🇿',
    noteRu: 'Раздел Письмо Будут доступ 1 ноября 2026 год',
    noteEn: 'Section "Letters" will be available November 1, 2026'
  },
  hy: {
    code: 'hy',
    nameRu: 'Армения (Հայերեն)',
    nameEn: 'Armenia (Armenian)',
    nativeName: 'Հայերեն',
    flagCode: 'am',
    flagEmoji: '🇦🇲',
    category: 'cis',
    fullLabelRu: 'Армения (Հայերեն) — Армения (армянский) 🇦🇲',
    noteRu: 'Раздел Письмо Будут доступ 1 ноября 2026 год',
    noteEn: 'Section "Letters" will be available November 1, 2026'
  },
  ka: {
    code: 'ka',
    nameRu: 'Грузия (ქართული)',
    nameEn: 'Georgia (Georgian)',
    nativeName: 'ქართული',
    flagCode: 'ge',
    flagEmoji: '🇬🇪',
    category: 'cis',
    fullLabelRu: 'Грузия (ქართული) — Грузия (грузинский) 🇬🇪',
    noteRu: 'Раздел Письмо Будут доступ 1 ноября 2026 год',
    noteEn: 'Section "Letters" will be available November 1, 2026'
  },
  az: {
    code: 'az',
    nameRu: 'Азербайджан (Azərbaycan)',
    nameEn: 'Azerbaijan (Azerbaijani)',
    nativeName: 'Azərbaycan',
    flagCode: 'az',
    flagEmoji: '🇦🇿',
    category: 'cis',
    fullLabelRu: 'Азербайджан (Azərbaycan) — Азербайджан (азербайджанский) 🇦🇿',
    noteRu: 'Раздел Письмо Будут доступ 1 ноября 2026 год',
    noteEn: 'Section "Letters" will be available November 1, 2026'
  }
};

export const LOCKED_SWITCH_LANGUAGES: Record<string, LockedLanguageInfo> = {
  ...LOCKED_WORLD_LANGUAGES,
  ...LOCKED_CIS_LANGUAGES
};

export const AVAILABLE_SWITCH_LANGUAGES = [
  { code: 'ru', label: '🇷🇺 Русский' },
  { code: 'en', label: '🇺🇸 English' },
  { code: 'de', label: '🇩🇪 Deutsch' },
  { code: 'fr', label: '🇫🇷 Français' },
  { code: 'es', label: '🇪🇸 Español' },
  { code: 'ja', label: '🇯🇵 日本語' },
  { code: 'zh', label: '🇨🇳 中文' },
  { code: 'ar', label: '🇸🇦 العربية' },
  { code: 'pt', label: '🇧🇷 Português' },
  { code: 'it', label: '🇮🇹 Italiano' },
  { code: 'tr', label: '🇹🇷 Türkçe' },
  { code: 'ko', label: '🇰🇷 한국어' },
  { code: 'hi', label: '🇮🇳 हिन्दी' },
  { code: 'pl', label: '🇵🇱 Polski' },
  { code: 'id', label: '🇮🇩 Bahasa Indonesia' },
  { code: 'bn', label: '🇧🇩 বাংলা' },
  { code: 'th', label: '🇹🇭 ไทย' },
  { code: 'vi', label: '🇻🇳 Tiếng Việt' },
  { code: 'kk', label: '🇰🇿 Қазақша' },
  { code: 'uz', label: '🇺🇿 Oʻzbekcha' },
  { code: 'hy', label: '🇦🇲 Հայերեն' },
  { code: 'ka', label: '🇬🇪 ქართული' },
  { code: 'az', label: '🇦🇿 Azərbaycan' }
];

// Target unlock date: November 1, 2026 (2026-11-01 00:00:00 UTC)
export const UNLOCK_DEADLINE_ISO = '2026-11-01T00:00:00Z';
export const UNLOCK_DEADLINE_DATE = new Date(UNLOCK_DEADLINE_ISO);

// Target unlock date for Church Slavonic (Церковнославянский, Beta): December 5, 2026
export const CHURCH_SLAVONIC_UNLOCK_ISO = '2026-12-05T00:00:00Z';
export const CHURCH_SLAVONIC_UNLOCK_DATE = new Date(CHURCH_SLAVONIC_UNLOCK_ISO);

export const isChurchSlavonicLocked = (): boolean => {
  return Date.now() < CHURCH_SLAVONIC_UNLOCK_DATE.getTime();
};

export const getChurchSlavonicDaysRemaining = (): number => {
  const diff = CHURCH_SLAVONIC_UNLOCK_DATE.getTime() - Date.now();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

// Target unlock date for Beta Non-Language courses (Бета Не Язык): December 5, 2026
// Note: Writing section ("Раздел Письмо") is permanently unavailable for non-language courses.
export const BETA_NON_LANGUAGE_UNLOCK_ISO = '2026-12-05T00:00:00Z';
export const BETA_NON_LANGUAGE_UNLOCK_DATE = new Date(BETA_NON_LANGUAGE_UNLOCK_ISO);

export const isBetaNonLanguageLocked = (): boolean => {
  return Date.now() < BETA_NON_LANGUAGE_UNLOCK_DATE.getTime();
};

export const getBetaNonLanguageDaysRemaining = (): number => {
  const diff = BETA_NON_LANGUAGE_UNLOCK_DATE.getTime() - Date.now();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const BETA_NON_LANGUAGE_IDS = ['logic', 'physics', 'astronomy', 'finance'] as const;

export const isBetaNonLanguageCourse = (courseId: string | undefined | null): boolean => {
  const id = String(courseId || '').toLowerCase().trim();
  return (BETA_NON_LANGUAGE_IDS as readonly string[]).includes(id);
};

export interface BetaNonLanguageCourseMeta {
  id: string;
  name: string;
  localNameRu: string;
  localNameEn: string;
  descriptionRu: string;
  descriptionEn: string;
  icon: string;
  symbol: string;
  themeColor: string;
  themeBorder: string;
  betaVersion: string;
  betaTag: string;
  betaFeedbackCount: number;
  unlockDateText: string;
}

export const BETA_NON_LANGUAGE_COURSES: BetaNonLanguageCourseMeta[] = [
  {
    id: 'logic',
    name: 'Logic & Puzzles',
    localNameRu: 'Логика и Головоломки (Бета Не Язык)',
    localNameEn: 'Logic & Puzzles (Beta Non-Language)',
    descriptionRu: 'Курс-Бета Не Язык • Раздел «Письмо» недоступен • Доступ 5 декабря 2026 год',
    descriptionEn: 'Beta Non-Language • Letters section unavailable • Unlocks December 5, 2026',
    icon: '🧠',
    symbol: '∴',
    themeColor: 'bg-violet-600',
    themeBorder: 'border-violet-800',
    betaVersion: 'v0.6.0 Beta',
    betaTag: 'Бета Не Язык • Логика',
    betaFeedbackCount: 64,
    unlockDateText: '5 декабря 2026 год',
  },
  {
    id: 'physics',
    name: 'Physics',
    localNameRu: 'Физика и Опыты (Бета Не Язык)',
    localNameEn: 'Physics (Beta Non-Language)',
    descriptionRu: 'Курс-Бета Не Язык • Раздел «Письмо» недоступен • Доступ 5 декабря 2026 год',
    descriptionEn: 'Beta Non-Language • Letters section unavailable • Unlocks December 5, 2026',
    icon: '⚛️',
    symbol: '⚛',
    themeColor: 'bg-cyan-600',
    themeBorder: 'border-cyan-800',
    betaVersion: 'v0.5.5 Beta',
    betaTag: 'Бета Не Язык • Наука',
    betaFeedbackCount: 52,
    unlockDateText: '5 декабря 2026 год',
  },
  {
    id: 'astronomy',
    name: 'Astronomy',
    localNameRu: 'Астрономия и Космос (Бета Не Язык)',
    localNameEn: 'Astronomy (Beta Non-Language)',
    descriptionRu: 'Курс-Бета Не Язык • Раздел «Письмо» недоступен • Доступ 5 декабря 2026 год',
    descriptionEn: 'Beta Non-Language • Letters section unavailable • Unlocks December 5, 2026',
    icon: '🔭',
    symbol: '🪐',
    themeColor: 'bg-slate-700',
    themeBorder: 'border-slate-900',
    betaVersion: 'v0.5.0 Beta',
    betaTag: 'Бета Не Язык • Космос',
    betaFeedbackCount: 48,
    unlockDateText: '5 декабря 2026 год',
  },
  {
    id: 'finance',
    name: 'Financial Literacy',
    localNameRu: 'Финансовая грамотность (Бета Не Язык)',
    localNameEn: 'Financial Literacy (Beta Non-Language)',
    descriptionRu: 'Курс-Бета Не Язык • Раздел «Письмо» недоступен • Доступ 5 декабря 2026 год',
    descriptionEn: 'Beta Non-Language • Letters section unavailable • Unlocks December 5, 2026',
    icon: '💹',
    symbol: '₽',
    themeColor: 'bg-emerald-700',
    themeBorder: 'border-emerald-900',
    betaVersion: 'v0.6.2 Beta',
    betaTag: 'Бета Не Язык • Навык',
    betaFeedbackCount: 71,
    unlockDateText: '5 декабря 2026 год',
  },
];

export interface ChurchSlavonicFontCategory {
  title: string;
  fonts: { id?: SlavonicFontMode; name: string; otfFile?: string; description: string }[];
}

export type SlavonicFontMode =
  | 'ponomar'
  | 'pochaevsk'
  | 'triodion'
  | 'acathist'
  | 'fedorovsk'
  | 'vilnius'
  | 'menaion'
  | 'voskresensky'
  | 'monomakh'
  | 'shafarik'
  | 'indiction'
  | 'vertograd'
  | 'cathisma'
  | 'oglavie'
  | 'pomorsky'
  | 'firaslav'
  | 'kuhlenbach';

export interface SlavonicFontOption {
  id: SlavonicFontMode;
  name: string;
  shortName: string;
  category: string;
  otfFile: string;
  localUrl: string;
  swatchClass: string;
  description: string;
}

export const SLAVONIC_FONT_OPTIONS: SlavonicFontOption[] = [
  {
    id: 'ponomar',
    name: 'Ponomar (OTF)',
    shortName: 'Ponomar',
    category: 'Шрифты для синодального церковнославянского',
    otfFile: 'Ponomar-Regular.otf',
    localUrl: '/fonts/ponomar/Ponomar-Regular.otf',
    swatchClass: 'font-ponomar',
    description: 'Основной шрифт Синодальной типографии начала XX века (sci.ponomar.net)',
  },
  {
    id: 'pochaevsk',
    name: 'Pochaevsk (OTF)',
    shortName: 'Pochaevsk',
    category: 'Шрифты для синодального церковнославянского',
    otfFile: 'Pochaevsk-Regular.otf',
    localUrl: '/fonts/ponomar/Pochaevsk-Regular.otf',
    swatchClass: 'font-otf-pochaevsk',
    description: 'Гарнитура Свято-Успенской Почаевской лавры и Джорданвилля',
  },
  {
    id: 'triodion',
    name: 'Triodion (OTF)',
    shortName: 'Triodion',
    category: 'Шрифты для синодального церковнославянского',
    otfFile: 'Triodion-Regular.otf',
    localUrl: '/fonts/ponomar/Triodion-Regular.otf',
    swatchClass: 'font-otf-triodion',
    description: 'Триодный шрифт синодальных изданий начала XX века',
  },
  {
    id: 'acathist',
    name: 'Acathist (OTF)',
    shortName: 'Acathist',
    category: 'Шрифты для синодального церковнославянского',
    otfFile: 'Acathist-Regular.otf',
    localUrl: '/fonts/ponomar/Acathist-Regular.otf',
    swatchClass: 'font-otf-acathist',
    description: 'Крупноформатная гарнитура для напрестольных Евангелий и акафистов',
  },
  {
    id: 'fedorovsk',
    name: 'Fedorovsk (OTF)',
    shortName: 'Fedorovsk',
    category: 'Шрифты для работы со старопечатными книгами',
    otfFile: 'Fedorovsk-Regular.otf',
    localUrl: '/fonts/ponomar/Fedorovsk-Regular.otf',
    swatchClass: 'font-otf-fedorovsk',
    description: 'Московские издания первопечатника Ивана Фёдорова',
  },
  {
    id: 'vilnius',
    name: 'Vilnius (OTF)',
    shortName: 'Vilnius',
    category: 'Шрифты для работы со старопечатными книгами',
    otfFile: 'Vilnius-Regular.otf',
    localUrl: '/fonts/ponomar/Vilnius-Regular.otf',
    swatchClass: 'font-otf-vilnius',
    description: 'Виленские старопечатные издания дома Мамоничей (рубеж XVII века)',
  },
  {
    id: 'menaion',
    name: 'Menaion (OTF)',
    shortName: 'Menaion',
    category: 'Шрифты для набора древних рукописей',
    otfFile: 'Menaion-Regular.otf',
    localUrl: '/fonts/ponomar/Menaion-Regular.otf',
    swatchClass: 'font-otf-menaion',
    description: 'Кириллические и глаголические рукописи периода устава (X–XV вв.)',
  },
  {
    id: 'voskresensky',
    name: 'Voskresensky (OTF)',
    shortName: 'Voskresensky',
    category: 'Шрифты для набора древних рукописей',
    otfFile: 'Voskresensky-Regular.otf',
    localUrl: '/fonts/ponomar/Voskresensky-Regular.otf',
    swatchClass: 'font-otf-voskresensky',
    description: 'Почерк Воскресенского Ирмология со знаменной нотацией',
  },
  {
    id: 'monomakh',
    name: 'Monomakh (OTF)',
    shortName: 'Monomakh',
    category: 'Шрифты для научных изданий',
    otfFile: 'Monomakh-Regular.otf',
    localUrl: '/fonts/ponomar/Monomakh-Regular.otf',
    swatchClass: 'font-otf-monomakh',
    description: 'Устав с элементами полуустава + латиница для филологии и истории',
  },
  {
    id: 'shafarik',
    name: 'Shafarik (OTF)',
    shortName: 'Shafarik',
    category: 'Шрифты для научных изданий',
    otfFile: 'Shafarik-Regular.otf',
    localUrl: '/fonts/ponomar/Shafarik-Regular.otf',
    swatchClass: 'font-otf-shafarik',
    description: 'Старославянский шрифт (кириллица, круглая и угловатая глаголица)',
  },
  {
    id: 'indiction',
    name: 'Indiction (OTF)',
    shortName: 'Indiction',
    category: 'Декоративные шрифты',
    otfFile: 'Indiction-Regular.otf',
    localUrl: '/fonts/ponomar/Indiction-Regular.otf',
    swatchClass: 'font-otf-indiction',
    description: 'Гарнитура буквиц дореволюционной Синодальной типографии',
  },
  {
    id: 'vertograd',
    name: 'Vertograd (OTF)',
    shortName: 'Vertograd',
    category: 'Декоративные шрифты',
    otfFile: 'Vertograd-Regular.otf',
    localUrl: '/fonts/ponomar/Vertograd-Regular.otf',
    swatchClass: 'font-otf-vertograd',
    description: 'Декоративные буквицы и заголовки Синодальной типографии',
  },
  {
    id: 'cathisma',
    name: 'Cathisma (OTF)',
    shortName: 'Cathisma',
    category: 'Декоративные шрифты',
    otfFile: 'Cathisma-Regular.otf',
    localUrl: '/fonts/ponomar/Cathisma-Regular.otf',
    swatchClass: 'font-otf-cathisma',
    description: 'Заголовочная гарнитура церковных изданий XVIII–XX вв.',
  },
  {
    id: 'oglavie',
    name: 'Oglavie (OTF)',
    shortName: 'Oglavie',
    category: 'Декоративные шрифты',
    otfFile: 'Oglavie-Regular.otf',
    localUrl: '/fonts/ponomar/Oglavie-Regular.otf',
    swatchClass: 'font-otf-oglavie',
    description: 'Заголовочный шрифт дореволюционных синодальных изданий',
  },
  {
    id: 'pomorsky',
    name: 'Pomorsky (OTF)',
    shortName: 'Pomorsky',
    category: 'Декоративные шрифты',
    otfFile: 'Pomorsky-Regular.otf',
    localUrl: '/fonts/ponomar/Pomorsky-Regular.otf',
    swatchClass: 'font-otf-pomorsky',
    description: 'Декоративные заголовки старообрядческих книг Выговской пустыни',
  },
  {
    id: 'firaslav',
    name: 'FiraSlav (OTF)',
    shortName: 'FiraSlav',
    category: 'Технические шрифты',
    otfFile: 'FiraSlav-Regular.otf',
    localUrl: '/fonts/ponomar/FiraSlav-Regular.otf',
    swatchClass: 'font-otf-firaslav',
    description: 'Моноширинный технический шрифт (Regular + Bold OTF) для ЦСЯ',
  },
  {
    id: 'kuhlenbach',
    name: 'Гражданский Петра 1 (Kuhlenbach)',
    shortName: 'Петра 1',
    category: 'Гражданский шрифт Петра 1 (Kuhlenbach)',
    otfFile: 'Kuhlenbach-VG0yZ.ttf',
    localUrl: '/fonts/kuhlenbach/Kuhlenbach-VG0yZ.ttf',
    swatchClass: 'font-kuhlenbach',
    description: 'Исторический гражданский шрифт эпохи Петра Великого (1708–1710 гг.)',
  },
];

export const isValidSlavonicFontMode = (val: unknown): val is SlavonicFontMode =>
  typeof val === 'string' && SLAVONIC_FONT_OPTIONS.some((opt) => opt.id === val);

export const getSlavonicFontMeta = (mode: SlavonicFontMode): SlavonicFontOption =>
  SLAVONIC_FONT_OPTIONS.find((opt) => opt.id === mode) || SLAVONIC_FONT_OPTIONS[0];

export const SLAVONIC_FONT_STORAGE_KEY = 'duo_slavonic_font_mode';
export const SLAVONIC_FONT_CHANGE_EVENT = 'duowindo_slavonic_font_change';

export const getSlavonicFontMode = (): SlavonicFontMode => {
  try {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(SLAVONIC_FONT_STORAGE_KEY);
      if (isValidSlavonicFontMode(saved)) {
        return saved;
      }
    }
  } catch {}
  return 'ponomar';
};

export const applySlavonicFontMode = (mode: SlavonicFontMode): void => {
  try {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-slavonic-font', mode);
    }
  } catch {}
};

export const setSlavonicFontMode = (mode: SlavonicFontMode): SlavonicFontMode => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(SLAVONIC_FONT_STORAGE_KEY, mode);
    }
  } catch {}
  applySlavonicFontMode(mode);
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SLAVONIC_FONT_CHANGE_EVENT, { detail: mode }));
    }
  } catch {}
  return mode;
};

if (typeof window !== 'undefined') {
  applySlavonicFontMode(getSlavonicFontMode());
}

export type SlavonicLanguageStage = 'proto' | 'ocs' | 'bukvitsa49' | 'cs';

export interface SlavonicLanguageStageMeta {
  id: SlavonicLanguageStage;
  titleRu: string;
  shortTitleRu: string;
  titleEn: string;
  era: string;
  eraEn: string;
  nativeSample: string;
  descriptionRu: string;
  descriptionEn: string;
  lessonTopic: string;
  lessonTopicEn: string;
  alphabetTabIndex: number;
  recommendedFont: SlavonicFontMode;
  wikiUrl?: string;
}

export const SLAVONIC_LANGUAGE_STAGES: SlavonicLanguageStageMeta[] = [
  {
    id: 'proto',
    titleRu: 'Праславянский язык',
    shortTitleRu: 'Праславянский',
    titleEn: 'Proto-Slavic (*praslověnьskъ)',
    era: '~I–IX вв. н. э.',
    eraEn: '~1st–9th c. CE',
    nativeSample: '*gordъ • *světъ • *slovo • *rǫka • *pętь',
    descriptionRu: 'Реконструированный предок всех славянских языков: закон открытого слога, редуцированные *ъ/*ь, носовые *ǫ/*ę и неполногласие (*tort).',
    descriptionEn: 'Reconstructed ancestor of all Slavic languages: open-syllable law, reduced yers *ъ/*ь, nasal vowels *ǫ/*ę, and liquid metathesis (*tort).',
    lessonTopic: 'Праславянский язык: реконструкция (*gordъ, *světъ, *ǫ/*ę, *ъ/*ь и открытые слоги)',
    lessonTopicEn: 'Proto-Slavic reconstruction (*gordъ, *světъ, nasal *ǫ/*ę, yers *ъ/*ь, open syllables)',
    alphabetTabIndex: 3,
    recommendedFont: 'monomakh',
    wikiUrl: 'https://ru.wikipedia.org/wiki/%D0%A6%D0%B5%D1%80%D0%BA%D0%BE%D0%B2%D0%BD%D0%BE%D1%81%D0%BB%D0%B0%D0%B2%D1%8F%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%8F%D0%B7%D1%8B%D0%BA',
  },
  {
    id: 'ocs',
    titleRu: 'Старославянский язык',
    shortTitleRu: 'Старославянский',
    titleEn: 'Old Church Slavonic',
    era: 'IX–XI вв.',
    eraEn: '9th–11th c.',
    nativeSample: 'Ꙇскони бѣ слово • Мѫдръ чловѣкъ • Пѧть хлѣбъ',
    descriptionRu: 'Первый литературно-письменный славянский язык (Кирилл и Мефодий): старославянская кириллица из 46 букв, юсы Ѧ/Ѫ/Ѩ/Ѭ и числовые значения.',
    descriptionEn: 'First literary Slavic language (Saints Cyril and Methodius): 46-letter Old Cyrillic alphabet, yus letters Ѧ/Ѫ/Ѩ/Ѭ, and numeral values.',
    lessonTopic: 'Старославянский язык (IX–XI вв.): старославянская кириллица 46 букв, юсы Ѧ/Ѫ, глаголы и фразы',
    lessonTopicEn: 'Old Church Slavonic (9th–11th c.): 46-letter Cyrillic, yus Ѧ/Ѫ, verbs and phrases',
    alphabetTabIndex: 2,
    recommendedFont: 'shafarik',
    wikiUrl: 'https://ru.wikipedia.org/wiki/%D0%A1%D1%82%D0%B0%D1%80%D0%BE%D1%81%D0%BB%D0%B0%D0%B2%D1%8F%D0%BD%D1%81%D0%BA%D0%B0%D1%8F_%D0%BA%D0%B8%D1%80%D0%B8%D0%BB%D0%BB%D0%B8%D1%86%D0%B0',
  },
  {
    id: 'bukvitsa49',
    titleRu: 'Версия: Буквица (49 букв)',
    shortTitleRu: 'Буквица (49)',
    titleEn: 'Bukvitsa (49 Letters • 7×7)',
    era: '49 → 33 букв',
    eraEn: '49 → 33 letters',
    nativeSample: 'А Б В Г Д Є Е • Ж Ѕ Ꙁ И І Ї Ћ • … • Ѯ Ѱ Ѳ Ѵ Ӕ',
    descriptionRu: 'Матрица 7×7 из 49 букв («Что было» → 33 буквы «Что осталось»): образное значение и омонимы (мир, коса, перо, ключ, лук) по статье s.natural-sciences.ru (2014, №11-1).',
    descriptionEn: '7×7 matrix of 49 historic/symbolic letters compared with the modern 33-letter alphabet, letter meanings, and Slavic homonyms.',
    lessonTopic: 'Версия Буквица (49 букв, матрица 7×7): образы букв, сокращение 49→33 и омонимы (мир, коса, ключ, перо, лук)',
    lessonTopicEn: 'Bukvitsa (49 letters, 7×7 matrix): letter symbolism, 49→33 reduction, and homonyms',
    alphabetTabIndex: 4,
    recommendedFont: 'ponomar',
    wikiUrl: 'https://s.natural-sciences.ru/pdf/2014/11-1/34326.pdf',
  },
  {
    id: 'cs',
    titleRu: 'Церковнославянский язык',
    shortTitleRu: 'Церковнославянский',
    titleEn: 'Church Slavonic',
    era: 'XI в. — н. в.',
    eraEn: '11th c. — present',
    nativeSample: 'Словѣ́ньскїй ꙗ҆зы́къ • Блаже́нъ мꙋ́жъ • Свѣ́те ти́хїй',
    descriptionRu: 'Язык богослужения и духовной письменности (древнерусский, болгарский, сербский и синодальный изводы) с титлами и диакритикой.',
    descriptionEn: 'Liturgical and sacred Slavic writing language (Old East Slavic, Bulgarian, Serbian, and Synodal recensions) with titlos and diacritics.',
    lessonTopic: 'Церковнославянский язык (синодальный извод): чтение, перевод, титла и богослужебная лексика',
    lessonTopicEn: 'Church Slavonic (Synodal recension): reading, translation, titlo marks, and liturgical vocabulary',
    alphabetTabIndex: 1,
    recommendedFont: 'ponomar',
    wikiUrl: 'https://ru.wikipedia.org/wiki/%D0%A6%D0%B5%D1%80%D0%BA%D0%BE%D0%B2%D0%BD%D0%BE%D1%81%D0%BB%D0%B0%D0%B2%D1%8F%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%8F%D0%B7%D1%8B%D0%BA',
  },
];

export const SLAVONIC_STAGE_STORAGE_KEY = 'duo_slavonic_stage_mode';
export const SLAVONIC_STAGE_CHANGE_EVENT = 'duowindo_slavonic_stage_change';

export const isValidSlavonicLanguageStage = (val: unknown): val is SlavonicLanguageStage =>
  val === 'proto' || val === 'ocs' || val === 'bukvitsa49' || val === 'cs';

export const getSlavonicStageMeta = (stage: SlavonicLanguageStage): SlavonicLanguageStageMeta =>
  SLAVONIC_LANGUAGE_STAGES.find((s) => s.id === stage) ||
  SLAVONIC_LANGUAGE_STAGES.find((s) => s.id === 'cs') ||
  SLAVONIC_LANGUAGE_STAGES[3];

export const getSlavonicLanguageStage = (): SlavonicLanguageStage => {
  try {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(SLAVONIC_STAGE_STORAGE_KEY);
      if (isValidSlavonicLanguageStage(saved)) return saved;
    }
  } catch {}
  return 'cs';
};

export const setSlavonicLanguageStage = (stage: SlavonicLanguageStage): SlavonicLanguageStage => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(SLAVONIC_STAGE_STORAGE_KEY, stage);
    }
  } catch {}
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SLAVONIC_STAGE_CHANGE_EVENT, { detail: stage }));
    }
  } catch {}
  return stage;
};

export const CHURCH_SLAVONIC_FONT_INFO = {
  portalUrl: 'https://sci.ponomar.net/ru/fonts.html',
  toolsUrl: 'https://sci.ponomar.net/ru/tools.html',
  wikiChurchSlavonicUrl: 'https://ru.wikipedia.org/wiki/%D0%A6%D0%B5%D1%80%D0%BA%D0%BE%D0%B2%D0%BD%D0%BE%D1%81%D0%BB%D0%B0%D0%B2%D1%8F%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D1%8F%D0%B7%D1%8B%D0%BA',
  wikiOldSlavonicCyrillicUrl: 'https://ru.wikipedia.org/wiki/%D0%A1%D1%82%D0%B0%D1%80%D0%BE%D1%81%D0%BB%D0%B0%D0%B2%D1%8F%D0%BD%D1%81%D0%BA%D0%B0%D1%8F_%D0%BA%D0%B8%D1%80%D0%B8%D0%BB%D0%BB%D0%B8%D1%86%D0%B0',
  naturalSciences49PdfUrl: 'https://s.natural-sciences.ru/pdf/2014/11-1/34326.pdf',
  otfArchiveUrl: 'https://www.ponomar.net/files/fonts-churchslavonic.zip',
  repoUrl: 'https://github.com/slavonic/Ponomar',
  kuhlenbachPortalUrl: 'https://www.fonts.uprock.ru/fonts/kuhlenbach',
  kuhlenbachZipUrl: 'https://media.uprock.school/fonts/Kuhlenbach/kuhlenbach-font.zip',
  ttsEndpointLabel: 'SpeechGen API Speech (Nikolai HD)',
  ttsModel: 'Nikolai HD',
  ttsEndpointPath: '/api/tts/speechgen',
  speechGenDocsUrl: 'https://speechgen.io/en/node/api/',
  speechGenHomeUrl: 'https://speechgen.io/',
  speechGenVoice: 'Nikolai HD',
  fishAudioLabel: 'Fish Audio 🐋 S2.1 Pro Free (s2.1-pro-free)',
  fishAudioModel: 's2.1-pro-free',
  fishAudioEndpointPath: '/api/tts/fish',
  rawDownloads: [
    {
      label: 'fonts-churchslavonic.zip (Все 16 шрифтов OTF)',
      url: 'https://www.ponomar.net/files/fonts-churchslavonic.zip',
      localUrl: '/fonts/ponomar/Ponomar-Regular.otf',
    },
    {
      label: 'kuhlenbach-font.zip (Гражданский шрифт Петра 1)',
      url: 'https://media.uprock.school/fonts/Kuhlenbach/kuhlenbach-font.zip',
      localUrl: '/fonts/kuhlenbach/Kuhlenbach-VG0yZ.ttf',
    },
    {
      label: 'PonomarUnicode.otf (typiconman/fonts-cu)',
      url: 'https://raw.githubusercontent.com/typiconman/fonts-cu/master/Ponomar/PonomarUnicode.otf',
      localUrl: '/fonts/ponomar/PonomarUnicode.otf',
    },
    {
      label: 'Ponomar-Regular.otf (slavonic/Ponomar)',
      url: 'https://raw.githubusercontent.com/slavonic/Ponomar/master/fonts/otf/Ponomar-Regular.otf',
      localUrl: '/fonts/ponomar/Ponomar-Regular.otf',
    },
    {
      label: 'Ponomar-Regular.ttf (slavonic/Ponomar)',
      url: 'https://raw.githubusercontent.com/slavonic/Ponomar/master/fonts/ttf/Ponomar-Regular.ttf',
      localUrl: '/fonts/ponomar/Ponomar-Regular.ttf',
    },
  ],
  buildCommands: [
    'cd your/local/project/directory',
    './convert.sh',
    'make build',
    'make clean',
    'make images',
  ],
  categories: [
    {
      title: 'Шрифты для синодального церковнославянского',
      fonts: [
        { id: 'ponomar', name: 'Ponomar (OTF)', otfFile: 'Ponomar-Regular.otf', description: 'Основной шрифт Синодального типа (sci.ponomar.net)' },
        { id: 'pochaevsk', name: 'Pochaevsk (OTF)', otfFile: 'Pochaevsk-Regular.otf', description: 'Почаевский шрифт для литургических текстов' },
        { id: 'triodion', name: 'Triodion (OTF)', otfFile: 'Triodion-Regular.otf', description: 'Триодный шрифт синодальных изданий' },
        { id: 'acathist', name: 'Acathist (OTF)', otfFile: 'Acathist-Regular.otf', description: 'Крупный читаемый шрифт для акафистов и Евангелий' },
      ],
    },
    {
      title: 'Шрифты для работы со старопечатными книгами',
      fonts: [
        { id: 'fedorovsk', name: 'Fedorovsk (OTF)', otfFile: 'Fedorovsk-Regular.otf', description: 'Шрифт по образцу первопечатника Ивана Фёдорова' },
        { id: 'vilnius', name: 'Vilnius (OTF)', otfFile: 'Vilnius-Regular.otf', description: 'Виленский старопечатный шрифт дома Мамоничей' },
      ],
    },
    {
      title: 'Шрифты для набора древних рукописей',
      fonts: [
        { id: 'menaion', name: 'Menaion (OTF)', otfFile: 'Menaion-Regular.otf', description: 'Устав XI–XV вв. для кириллических и глаголических рукописей' },
        { id: 'voskresensky', name: 'Voskresensky (OTF)', otfFile: 'Voskresensky-Regular.otf', description: 'Рукописный Воскресенский Ирмологий со знаменной нотацией' },
      ],
    },
    {
      title: 'Шрифты для научных изданий',
      fonts: [
        { id: 'monomakh', name: 'Monomakh (OTF)', otfFile: 'Monomakh-Regular.otf', description: 'Устав с элементами полуустава + латиница для славистов' },
        { id: 'shafarik', name: 'Shafarik (OTF)', otfFile: 'Shafarik-Regular.otf', description: 'Старославянский шрифт (кириллица и обе глаголицы)' },
      ],
    },
    {
      title: 'Декоративные шрифты',
      fonts: [
        { id: 'indiction', name: 'Indiction (OTF)', otfFile: 'Indiction-Regular.otf', description: 'Гарнитура буквиц Синодальной типографии' },
        { id: 'vertograd', name: 'Vertograd (OTF)', otfFile: 'Vertograd-Regular.otf', description: 'Декоративные буквицы и заголовки' },
        { id: 'cathisma', name: 'Cathisma (OTF)', otfFile: 'Cathisma-Regular.otf', description: 'Заголовочный шрифт XVIII–XX вв.' },
        { id: 'oglavie', name: 'Oglavie (OTF)', otfFile: 'Oglavie-Regular.otf', description: 'Синодальный заголовочный шрифт' },
        { id: 'pomorsky', name: 'Pomorsky (OTF)', otfFile: 'Pomorsky-Regular.otf', description: 'Заголовки старообрядческих книг Выговской пустыни' },
      ],
    },
    {
      title: 'Гражданский шрифт Петра 1 (Kuhlenbach)',
      fonts: [
        { id: 'kuhlenbach', name: 'Kuhlenbach (Петровская азбука 1708–1710 гг.)', otfFile: 'Kuhlenbach-VG0yZ.ttf', description: 'Исторический гражданский шрифт Петра Великого (fonts.uprock.ru/fonts/kuhlenbach)' },
      ],
    },
    {
      title: 'Технические шрифты',
      fonts: [
        { id: 'firaslav', name: 'FiraSlav (Regular + Bold OTF)', otfFile: 'FiraSlav-Regular.otf', description: 'Моноширинный технический шрифт для ЦСЯ-редакторов' },
        { name: 'RussianMission', description: '20 иероглифов Пекинской миссии (CJK блок U+9FD6)' },
      ],
    },
  ] as ChurchSlavonicFontCategory[],
};

// Status: Starting November 1, 2026, language switching and the "Letters" section are officially UNLOCKED
// Exception: Church Slavonic ('cu') Beta opens December 5, 2026
export const IS_UNLOCKED_DATE_REACHED = true;

export const isLanguageSwitchLocked = (langCode: string | undefined | null): boolean => {
  const code = String(langCode || '').toLowerCase().trim();
  if (code === 'cu') return isChurchSlavonicLocked();
  if (isBetaNonLanguageCourse(code)) return isBetaNonLanguageLocked();
  if (IS_UNLOCKED_DATE_REACHED) return false;
  return false;
};

export const isWritingSectionLocked = (courseId: string | undefined | null): boolean => {
  const id = String(courseId || '').toLowerCase().trim();
  if (isBetaNonLanguageCourse(id)) return true;
  if (id === 'cu') return isChurchSlavonicLocked();
  if (IS_UNLOCKED_DATE_REACHED) return false;
  return false;
};

export const getLanguageLockInfo = (langCode: string): LockedLanguageInfo | undefined => {
  if (!langCode) return undefined;
  return LOCKED_SWITCH_LANGUAGES[langCode.toLowerCase().trim()];
};

export const getAllLockedLanguages = (): LockedLanguageInfo[] => {
  return Object.values(LOCKED_SWITCH_LANGUAGES);
};

export const getWorldLockedLanguages = (): LockedLanguageInfo[] => {
  return Object.values(LOCKED_WORLD_LANGUAGES);
};

export const getCisLockedLanguages = (): LockedLanguageInfo[] => {
  return Object.values(LOCKED_CIS_LANGUAGES);
};

export const getDaysRemainingUntilUnlock = (): number => {
  return 0;
};

export const getLanguageLockedToastMessage = (langCode: string, userLang: string = 'ru'): string => {
  const code = String(langCode || '').toLowerCase().trim();
  const isRu = userLang === 'ru';
  if (isBetaNonLanguageCourse(code)) {
    if (isBetaNonLanguageLocked()) {
      return isRu
        ? '🔒 Курс-Бета Не Язык: Раздел «Письмо» не доступен (без алфавита), а сам курс будет доступен 5 декабря 2026 год!'
        : '🔒 Beta Non-Language Course: Writing section is unavailable (no alphabet), and the course unlocks on December 5, 2026!';
    }
    return isRu
      ? '🚫 Раздел «Письмо» не доступен для Курс-Бета Не Язык (нет алфавита). Сам курс открыт с 5 декабря 2026 г.'
      : '🚫 Writing section is unavailable for Beta Non-Language courses. The course itself opened on December 5, 2026.';
  }
  if (code === 'cu' && isChurchSlavonicLocked()) {
    return isRu
      ? '🔒 Курс Бета «Церковнославянский»: раздел «Письмо» (Буквы, Изучение слов, Аудио: ЧТО ВЫ УСЛЫШАЛИ?) и уроки будут доступны 5 декабря 2026 год!'
      : '🔒 Beta "Church Slavonic": Letters section (Letters, Words, Audio: What did you hear?) and lessons will be available on December 5, 2026!';
  }
  const info = getLanguageLockInfo(langCode);
  if (!info) {
    return isRu 
      ? '✅ 1 ноября 2026 г. • Переключение на языки и раздел «Письмо» открыты!' 
      : '✅ November 1, 2026 • Language switching and Letters section are open!';
  }

  if (info.category === 'cis' || info.noteRu) {
    return isRu
      ? `✅ 1 ноября 2026 г.: ${info.fullLabelRu || info.nameRu}. Раздел «Письмо» открыт!`
      : `✅ November 1, 2026: ${info.nameEn}. Section "Letters" is now open!`;
  }

  return isRu
    ? `✅ 1 ноября 2026 г.: ${info.nameRu} (${info.nativeName}) — переключение доступно!`
    : `✅ November 1, 2026: ${info.nameEn} (${info.nativeName}) — switching is available!`;
};

// -----------------------------------------------------------------------------
// BETA COURSES WRITING SECTION RESTRICTION
// -----------------------------------------------------------------------------

export interface BetaCourseLockInfo {
  id: string;
  name: string;
  localName: string;
  version: string;
  restrictionNotice: string;
  unlockDateText?: string;
  flagCode: string;
  isNonLanguage?: boolean;
  symbol?: string;
  hasSpecialFont?: boolean;
  specialFontName?: string;
  specialFontUrl?: string;
}

export const BETA_WRITING_RESTRICTED_COURSES: Record<string, BetaCourseLockInfo> = {
  cu: {
    id: 'cu',
    name: 'Church Slavonic',
    localName: 'Церковнославянский • Старославянский • Праславянский',
    version: 'v0.7.0 Beta',
    restrictionNotice: 'Праславянский, Старославянский (46 букв кириллицы) и Церковнославянский • Раздел Письмо и уроки будут доступны 5 декабря 2026 год',
    unlockDateText: '5 декабря 2026 год',
    flagCode: 'ru',
    hasSpecialFont: true,
    specialFontName: 'Ponomar (16 OTF + Петра 1)',
    specialFontUrl: 'https://sci.ponomar.net/ru/fonts.html'
  },
  logic: {
    id: 'logic',
    name: 'Logic & Puzzles',
    localName: 'Логика и Головоломки (Бета Не Язык)',
    version: 'v0.6.0 Beta',
    restrictionNotice: 'Раздел Письмо не доступен • Курс-Бета Не Язык будет доступен 5 декабря 2026 год',
    unlockDateText: '5 декабря 2026 год',
    flagCode: 'logic',
    isNonLanguage: true,
    symbol: '🧠'
  },
  physics: {
    id: 'physics',
    name: 'Physics',
    localName: 'Физика и Опыты (Бета Не Язык)',
    version: 'v0.5.5 Beta',
    restrictionNotice: 'Раздел Письмо не доступен • Курс-Бета Не Язык будет доступен 5 декабря 2026 год',
    unlockDateText: '5 декабря 2026 год',
    flagCode: 'physics',
    isNonLanguage: true,
    symbol: '⚛️'
  },
  astronomy: {
    id: 'astronomy',
    name: 'Astronomy',
    localName: 'Астрономия и Космос (Бета Не Язык)',
    version: 'v0.5.0 Beta',
    restrictionNotice: 'Раздел Письмо не доступен • Курс-Бета Не Язык будет доступен 5 декабря 2026 год',
    unlockDateText: '5 декабря 2026 год',
    flagCode: 'astronomy',
    isNonLanguage: true,
    symbol: '🔭'
  },
  finance: {
    id: 'finance',
    name: 'Financial Literacy',
    localName: 'Финансовая грамотность (Бета Не Язык)',
    version: 'v0.6.2 Beta',
    restrictionNotice: 'Раздел Письмо не доступен • Курс-Бета Не Язык будет доступен 5 декабря 2026 год',
    unlockDateText: '5 декабря 2026 год',
    flagCode: 'finance',
    isNonLanguage: true,
    symbol: '💹'
  },
  kk: {
    id: 'kk',
    name: 'Kazakhstan (Kazakh)',
    localName: 'Казахстан (Қазақша)',
    version: 'Раздел Письмо',
    restrictionNotice: 'Раздел Письмо Будут доступ 1 ноября 2026 год • ✅ Открыто',
    flagCode: 'kz'
  },
  uz: {
    id: 'uz',
    name: 'Uzbekistan (Uzbek)',
    localName: 'Узбекистан (Oʻzbekcha)',
    version: 'Раздел Письмо',
    restrictionNotice: 'Раздел Письмо Будут доступ 1 ноября 2026 год • ✅ Открыто',
    flagCode: 'uz'
  },
  hy: {
    id: 'hy',
    name: 'Armenia (Armenian)',
    localName: 'Армения (Հայերեն)',
    version: 'Раздел Письмо',
    restrictionNotice: 'Раздел Письмо Будут доступ 1 ноября 2026 год • ✅ Открыто',
    flagCode: 'am'
  },
  ka: {
    id: 'ka',
    name: 'Georgia (Georgian)',
    localName: 'Грузия (ქართული)',
    version: 'Раздел Письмо',
    restrictionNotice: 'Раздел Письмо Будут доступ 1 ноября 2026 год • ✅ Открыто',
    flagCode: 'ge'
  },
  az: {
    id: 'az',
    name: 'Azerbaijan (Azerbaijani)',
    localName: 'Азербайджан (Azərbaycan)',
    version: 'Раздел Письмо',
    restrictionNotice: 'Раздел Письмо Будут доступ 1 ноября 2026 год • ✅ Открыто',
    flagCode: 'az'
  },
  la: {
    id: 'la',
    name: 'Latin',
    localName: 'Латынь (Lingua Latina)',
    version: 'v0.8.2 Beta',
    restrictionNotice: 'В разработке • Доступно 1 ноября 2026 г.',
    flagCode: 'it'
  },
  sv: {
    id: 'sv',
    name: 'Swedish',
    localName: 'Шведский (Svenska)',
    version: 'v0.9.1 Beta',
    restrictionNotice: 'В разработке • Доступно 1 ноября 2026 г.',
    flagCode: 'se'
  },
  no: {
    id: 'no',
    name: 'Norwegian',
    localName: 'Норвежский (Norsk)',
    version: 'v0.9.0 Beta',
    restrictionNotice: 'В разработке • Доступно 1 ноября 2026 г.',
    flagCode: 'no'
  },
  tt: {
    id: 'tt',
    name: 'Tatar',
    localName: 'Татарский (Татар теле)',
    version: 'v0.9.5 Beta',
    restrictionNotice: 'В разработке • Доступно 1 ноября 2026 г.',
    flagCode: 'ru'
  },
  hv: {
    id: 'hv',
    name: 'High Valyrian',
    localName: 'Высокий валирийский (Valyrio)',
    version: 'v0.8.0 Beta',
    restrictionNotice: 'В разработке • Доступно 1 ноября 2026 г.',
    flagCode: 'gb'
  },
  tlh: {
    id: 'tlh',
    name: 'Klingon',
    localName: 'Клингонский (tlhIngan Hol)',
    version: 'v0.7.3 Beta',
    restrictionNotice: 'ВидеоЗвонок, Roleplays и речь ограничены • hol.kag.org + SAM',
    flagCode: 'us',
    hasSpecialFont: true,
    specialFontName: 'Klingon',
    specialFontUrl: 'https://fontomania.ru/17807-klingon.html'
  },
  yi: {
    id: 'yi',
    name: 'Yiddish',
    localName: 'Идиш (ייִдиш)',
    version: 'v0.9.2 Beta',
    restrictionNotice: 'В разработке • Доступно 1 ноября 2026 г.',
    flagCode: 'il'
  }
};

export const isBetaWritingRestricted = (courseId: string | undefined | null): boolean => {
  const id = String(courseId || '').toLowerCase().trim();
  if (isBetaNonLanguageCourse(id)) return true;
  if (id === 'cu') return isChurchSlavonicLocked();
  if (IS_UNLOCKED_DATE_REACHED) return false;
  return false;
};

export const getBetaWritingRestrictedInfo = (courseId: string | undefined | null): BetaCourseLockInfo | undefined => {
  if (!courseId) return undefined;
  return BETA_WRITING_RESTRICTED_COURSES[courseId.toLowerCase().trim()];
};

export const getBetaWritingRestrictedCoursesList = (): BetaCourseLockInfo[] => {
  return Object.values(BETA_WRITING_RESTRICTED_COURSES);
};
