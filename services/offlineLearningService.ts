import { Course, Exercise } from '../types';
import { isBetaNonLanguageCourse } from './languageLockService';
import { buildCourseLessonQueue } from './courseLessonService';
import { saveLessonToCache, getCachedLessonsCount } from './geminiService';

export type OfflineCourseCategory = 'lang' | 'non_lang' | 'beta_lang' | 'beta_non_lang';

export interface OfflineCategoryMeta {
  id: OfflineCourseCategory;
  titleRu: string;
  titleEn: string;
  subtitleRu: string;
  subtitleEn: string;
  supportsLesson: boolean;
  supportsLearning: boolean;
  supportsWriting: boolean;
  writingNoteRu: string;
  writingNoteEn: string;
  sizeMb: string;
  defaultLessons: number;
}

export interface OfflineCategoryPackState {
  downloaded: boolean;
  downloadedAt: string;
  lessonsCount: number;
  bundledReady: boolean;
}

export type OfflineLearningPacksState = Record<OfflineCourseCategory, OfflineCategoryPackState>;

const OFFLINE_LEARNING_PACKS_KEY = 'duowindo_offline_learning_packs_v1';
export const OFFLINE_LEARNING_PACKS_EVENT = 'duowindo_offline_learning_packs_changed';

const DEFAULT_PACK_META: OfflineCategoryMeta[] = [
  {
    id: 'lang',
    titleRu: 'Курс язык',
    titleEn: 'Language Courses',
    subtitleRu: 'Русский, English, Deutsch, 中文, 日本語 и 40+ языков',
    subtitleEn: 'Russian, English, German, Chinese, Japanese & 40+ languages',
    supportsLesson: true,
    supportsLearning: true,
    supportsWriting: true,
    writingNoteRu: 'Офлайн-письмо, алфавит и прописи букв доступны',
    writingNoteEn: 'Offline writing, alphabet and character tracing available',
    sizeMb: '4.2 MB',
    defaultLessons: 45,
  },
  {
    id: 'non_lang',
    titleRu: 'Курс не язык',
    titleEn: 'Non-Language Courses',
    subtitleRu: 'Математика, Музыка, Шахматы, Код, Искусство',
    subtitleEn: 'Math, Music, Chess, Coding, Art & Calligraphy',
    supportsLesson: true,
    supportsLearning: true,
    supportsWriting: true,
    writingNoteRu: 'Офлайн-письмо открыто для Каллиграфии; в др. предметах без алфавита',
    writingNoteEn: 'Offline calligraphy open for Art; subjects without alphabet use drills',
    sizeMb: '3.6 MB',
    defaultLessons: 35,
  },
  {
    id: 'beta_lang',
    titleRu: 'Курс бета',
    titleEn: 'Beta Language Courses',
    subtitleRu: 'ЦСЯ, Клингонский, Эсперанто, Латынь, Идиш и др.',
    subtitleEn: 'Church Slavonic, Klingon, Esperanto, Latin, Yiddish & more',
    supportsLesson: true,
    supportsLearning: true,
    supportsWriting: true,
    writingNoteRu: 'Офлайн-письмо и алфавиты бета-языков готовы',
    writingNoteEn: 'Offline beta language writing and alphabets ready',
    sizeMb: '2.9 MB',
    defaultLessons: 30,
  },
  {
    id: 'beta_non_lang',
    titleRu: 'Курс не язык Бета',
    titleEn: 'Beta Non-Language Courses',
    subtitleRu: 'Логика, Физика, Астрономия, Финансы',
    subtitleEn: 'Logic, Physics, Astronomy, Finance',
    supportsLesson: true,
    supportsLearning: true,
    supportsWriting: false,
    writingNoteRu: 'Офлайн-урок и обучение готовы; в предмете нет алфавита для письма',
    writingNoteEn: 'Offline lesson & study ready; no alphabet for writing in subject',
    sizeMb: '2.4 MB',
    defaultLessons: 25,
  },
];

export const OFFLINE_CATEGORIES_LIST: OfflineCategoryMeta[] = DEFAULT_PACK_META;

const NON_LANGUAGE_CORE_IDS = new Set([
  'math',
  'music',
  'chess',
  'coding',
  'art',
  'logic',
  'physics',
  'astronomy',
  'finance',
]);

export const getCourseOfflineCategory = (course: Course): OfflineCourseCategory => {
  const id = String(course?.id || '').toLowerCase();
  if (isBetaNonLanguageCourse(id)) {
    return 'beta_non_lang';
  }
  const isNonLang = Boolean(course?.isNonLanguage) || NON_LANGUAGE_CORE_IDS.has(id);
  if (isNonLang) {
    return course?.isBeta ? 'beta_non_lang' : 'non_lang';
  }
  return course?.isBeta ? 'beta_lang' : 'lang';
};

export const doesCourseSupportOfflineWriting = (course: Course): boolean => {
  const id = String(course?.id || '').toLowerCase();
  if (id === 'art') return true;
  if (isBetaNonLanguageCourse(id)) return false;
  if (NON_LANGUAGE_CORE_IDS.has(id) || course?.isNonLanguage) return false;
  return true;
};

const buildDefaultPacksState = (): OfflineLearningPacksState => ({
  lang: {
    downloaded: true,
    downloadedAt: 'Встроенный офлайн-пакет',
    lessonsCount: 45,
    bundledReady: true,
  },
  non_lang: {
    downloaded: true,
    downloadedAt: 'Встроенный офлайн-пакет',
    lessonsCount: 35,
    bundledReady: true,
  },
  beta_lang: {
    downloaded: true,
    downloadedAt: 'Встроенный офлайн-пакет',
    lessonsCount: 30,
    bundledReady: true,
  },
  beta_non_lang: {
    downloaded: true,
    downloadedAt: 'Встроенный офлайн-пакет',
    lessonsCount: 25,
    bundledReady: true,
  },
});

export const getOfflineLearningPacksState = (): OfflineLearningPacksState => {
  const defaults = buildDefaultPacksState();
  try {
    if (typeof localStorage === 'undefined') return defaults;
    const raw = localStorage.getItem(OFFLINE_LEARNING_PACKS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<OfflineLearningPacksState>;
    return {
      lang: { ...defaults.lang, ...(parsed.lang || {}) },
      non_lang: { ...defaults.non_lang, ...(parsed.non_lang || {}) },
      beta_lang: { ...defaults.beta_lang, ...(parsed.beta_lang || {}) },
      beta_non_lang: { ...defaults.beta_non_lang, ...(parsed.beta_non_lang || {}) },
    };
  } catch {
    return defaults;
  }
};

const persistPacksState = (next: OfflineLearningPacksState) => {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(OFFLINE_LEARNING_PACKS_KEY, JSON.stringify(next));
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(OFFLINE_LEARNING_PACKS_EVENT, { detail: next }));
    }
  } catch {}
};

const CATEGORY_SAMPLE_COURSE_IDS: Record<OfflineCourseCategory, string[]> = {
  lang: ['ru', 'en', 'de', 'fr', 'es', 'ja', 'zh', 'ar'],
  non_lang: ['math', 'music', 'chess', 'coding', 'art'],
  beta_lang: ['eo', 'la', 'sv', 'no', 'tt', 'hv', 'tlh', 'yi', 'cu'],
  beta_non_lang: ['logic', 'physics', 'astronomy', 'finance'],
};

/**
 * Caches offline lessons, practice exercises, and writing drills into localStorage
 * for the requested course category (`Курс язык`, `Курс не язык`, `Курс бета`, `Курс не язык Бета`).
 */
export const downloadOfflineCategoryPack = (
  category: OfflineCourseCategory,
  allCourses: Course[],
  userLanguage: string = 'ru'
): OfflineLearningPacksState => {
  const current = getOfflineLearningPacksState();
  const targetIds = CATEGORY_SAMPLE_COURSE_IDS[category];
  const matchedCourses = allCourses.filter(
    (c) => getCourseOfflineCategory(c) === category || targetIds.includes(c.id)
  );

  let savedCount = 0;
  for (const course of matchedCourses.slice(0, 8)) {
    for (const diff of ['easy', 'medium', 'hard'] as const) {
      const lessonQueue = buildCourseLessonQueue({
        course,
        exerciseType: 'translation',
        difficulty: diff,
        userLanguage,
      });
      lessonQueue.slice(0, 2).forEach((ex: Exercise) => {
        saveLessonToCache(course.id, ex, userLanguage);
        savedCount++;
      });
    }
    if (doesCourseSupportOfflineWriting(course)) {
      const drawingQueue = buildCourseLessonQueue({
        course,
        exerciseType: 'drawing',
        difficulty: 'medium',
        userLanguage,
      });
      if (drawingQueue[0]) {
        saveLessonToCache(course.id, drawingQueue[0], userLanguage);
        savedCount++;
      }
    }
  }

  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const meta = DEFAULT_PACK_META.find((m) => m.id === category);
  const next: OfflineLearningPacksState = {
    ...current,
    [category]: {
      downloaded: true,
      downloadedAt: nowStr,
      lessonsCount: Math.max(meta?.defaultLessons || 25, getCachedLessonsCount() + savedCount),
      bundledReady: true,
    },
  };
  persistPacksState(next);
  return next;
};

export const downloadAllOfflineLearningPacks = (
  allCourses: Course[],
  userLanguage: string = 'ru'
): OfflineLearningPacksState => {
  (['lang', 'non_lang', 'beta_lang', 'beta_non_lang'] as OfflineCourseCategory[]).forEach((cat) => {
    downloadOfflineCategoryPack(cat, allCourses, userLanguage);
  });
  return getOfflineLearningPacksState();
};
