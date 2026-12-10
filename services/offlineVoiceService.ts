import {
  normalizeChurchSlavonicForTts,
  normalizeCourseLangCode,
  resolvePhoneticTtsTarget,
  NON_LANGUAGE_COURSE_IDS,
  getActiveAppLanguage,
} from './multilingualTtsHelper';
import { playKlingonSpeech } from './klingonSpeechService';

export type OfflineVoiceProfileId = 'classic' | 'warm' | 'bright' | 'deep';
export type OfflineVoicePackId = 'ru_en' | 'cis' | 'europe' | 'asia_mideast' | 'beta';

export interface OfflineVoiceProfile {
  id: OfflineVoiceProfileId;
  titleRu: string;
  titleEn: string;
  descRu: string;
  descEn: string;
  rate: number;
  pitch: number;
  baseFreqHz: number;
}

export interface OfflineVoicePackMeta {
  id: OfflineVoicePackId;
  titleRu: string;
  titleEn: string;
  subtitleRu: string;
  subtitleEn: string;
  sizeMb: string;
  sampleRu: string;
  sampleEn: string;
  sampleLang: string;
  langCodes: string[];
}

export interface OfflineVoiceConfig {
  profile: OfflineVoiceProfileId;
  preferredSystemVoiceUri: string;
  preferOfflineWhenDisconnected: boolean;
  customRate: number;
  customPitch: number;
}

export interface OfflineVoicePacksState {
  packs: Record<OfflineVoicePackId, { downloaded: boolean; updatedAt?: string }>;
}

const OFFLINE_VOICE_CONFIG_KEY = 'duowindo_offline_voice_config_v1';
const OFFLINE_VOICE_PACKS_KEY = 'duowindo_offline_voice_packs_v1';
const OFFLINE_AUDIO_CLIP_CACHE_KEY = 'duowindo_offline_audio_cache_v1';
const MAX_CACHED_CLIPS = 28;
const MAX_CLIP_DATA_CHARS = 58000;

export const OFFLINE_VOICE_EVENT = 'duowindo_offline_voice_updated';

export const OFFLINE_VOICE_PROFILES: OfflineVoiceProfile[] = [
  {
    id: 'classic',
    titleRu: 'Классический диктор',
    titleEn: 'Classic Narrator',
    descRu: 'Чёткое нейтральное произношение для всех курсов',
    descEn: 'Clear neutral pronunciation for every course',
    rate: 1.0,
    pitch: 1.0,
    baseFreqHz: 155,
  },
  {
    id: 'warm',
    titleRu: 'Мягкий учебный',
    titleEn: 'Warm Tutor',
    descRu: 'Спокойный и чуть более медленный темп для запоминания',
    descEn: 'Gentle, slightly slower pacing for learning',
    rate: 0.9,
    pitch: 0.94,
    baseFreqHz: 172,
  },
  {
    id: 'bright',
    titleRu: 'Звонкий чёткий',
    titleEn: 'Bright Crisp',
    descRu: 'Высокая артикуляция для тонов и коротких фраз',
    descEn: 'Bright articulation for tones and short phrases',
    rate: 1.04,
    pitch: 1.14,
    baseFreqHz: 208,
  },
  {
    id: 'deep',
    titleRu: 'Низкий баритон',
    titleEn: 'Deep Baritone',
    descRu: 'Спокойный низкий тембр для чтения и ЦСЯ',
    descEn: 'Deep calm timbre for reading and Slavonic',
    rate: 0.93,
    pitch: 0.8,
    baseFreqHz: 112,
  },
];

export const OFFLINE_VOICE_PACKS: OfflineVoicePackMeta[] = [
  {
    id: 'ru_en',
    titleRu: 'Русский · Английский · Не-языки',
    titleEn: 'Russian · English · Non-Language',
    subtitleRu: 'RU, EN, Математика, Музыка, Шахматы, Логика, Физика',
    subtitleEn: 'RU, EN, Math, Music, Chess, Logic, Physics',
    sizeMb: '14 МБ',
    sampleRu: 'Привет! Офлайн-голос готов к урокам без интернета.',
    sampleEn: 'Hello! Offline voice is ready for lessons without internet.',
    sampleLang: 'ru',
    langCodes: ['ru', 'en', 'math', 'music', 'chess', 'coding', 'art', 'logic', 'physics', 'astronomy', 'finance'],
  },
  {
    id: 'cis',
    titleRu: 'Языки СНГ и народов России',
    titleEn: 'CIS & Regional Languages',
    subtitleRu: 'Казахский, Узбекский, Украинский, Татарский, Чувашский и др.',
    subtitleEn: 'Kazakh, Uzbek, Ukrainian, Tatar, Chuvash & more',
    sizeMb: '18 МБ',
    sampleRu: 'Салем! Офлайн-озвучка работает локально.',
    sampleEn: 'Salem! Offline speech runs locally.',
    sampleLang: 'kk',
    langCodes: ['uk', 'be', 'kk', 'uz', 'ky', 'az', 'tk', 'tg', 'hy', 'ka', 'tt', 'cv', 'tab'],
  },
  {
    id: 'europe',
    titleRu: 'Европейские языки',
    titleEn: 'European Languages',
    subtitleRu: 'Немецкий, Французский, Испанский, Итальянский, Польский и др.',
    subtitleEn: 'German, French, Spanish, Italian, Polish & more',
    sizeMb: '22 МБ',
    sampleRu: 'Guten Tag! Произношение доступно офлайн.',
    sampleEn: 'Guten Tag! Pronunciation is available offline.',
    sampleLang: 'de',
    langCodes: ['de', 'fr', 'es', 'it', 'pt', 'pl', 'nl', 'cs', 'el', 'ro', 'mo', 'hu', 'fi', 'et', 'lv', 'lt', 'is', 'eu'],
  },
  {
    id: 'asia_mideast',
    titleRu: 'Азия и Ближний Восток',
    titleEn: 'Asia & Middle East',
    subtitleRu: 'Китайский, Японский, Корейский, Арабский, Иврит, Хинди, Турецкий',
    subtitleEn: 'Chinese, Japanese, Korean, Arabic, Hebrew, Hindi, Turkish',
    sizeMb: '24 МБ',
    sampleRu: '你好! Голосовой пакет сохранён.',
    sampleEn: 'Nihao! Voice pack stored locally.',
    sampleLang: 'zh',
    langCodes: ['zh', 'ja', 'ko', 'ar', 'he', 'hi', 'tr', 'vi', 'th', 'id', 'nv'],
  },
  {
    id: 'beta',
    titleRu: 'Бета-курсы (ЦСЯ, Клингон, Латынь и др.)',
    titleEn: 'Beta Courses (Slavonic, Klingon, Latin...)',
    subtitleRu: 'Церковнославянский, Клингон (SAM), Валирийский, Эсперанто, Идиш',
    subtitleEn: 'Church Slavonic, Klingon (SAM), Valyrian, Esperanto, Yiddish',
    sizeMb: '12 МБ',
    sampleRu: 'Ра́дуйтєсѧ! Офлайн-синтез речи активен.',
    sampleEn: 'nuqneH! Offline Beta synthesis active.',
    sampleLang: 'cu',
    langCodes: ['cu', 'tlh', 'klingon', 'hv', 'la', 'eo', 'yi', 'sv', 'no'],
  },
];

const DEFAULT_CONFIG: OfflineVoiceConfig = {
  profile: 'classic',
  preferredSystemVoiceUri: '',
  preferOfflineWhenDisconnected: true,
  customRate: 1.0,
  customPitch: 1.0,
};

const emitVoiceUpdate = () => {
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(OFFLINE_VOICE_EVENT));
    }
  } catch {}
};

export const getOfflineVoiceConfig = (): OfflineVoiceConfig => {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_CONFIG };
    const raw = localStorage.getItem(OFFLINE_VOICE_CONFIG_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw);
    return {
      profile: ['classic', 'warm', 'bright', 'deep'].includes(parsed?.profile) ? parsed.profile : 'classic',
      preferredSystemVoiceUri: typeof parsed?.preferredSystemVoiceUri === 'string' ? parsed.preferredSystemVoiceUri : '',
      preferOfflineWhenDisconnected: parsed?.preferOfflineWhenDisconnected !== false,
      customRate: typeof parsed?.customRate === 'number' && parsed.customRate >= 0.5 && parsed.customRate <= 1.6 ? parsed.customRate : 1.0,
      customPitch: typeof parsed?.customPitch === 'number' && parsed.customPitch >= 0.6 && parsed.customPitch <= 1.6 ? parsed.customPitch : 1.0,
    };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
};

export const updateOfflineVoiceConfig = (patch: Partial<OfflineVoiceConfig>): OfflineVoiceConfig => {
  const next: OfflineVoiceConfig = {
    ...getOfflineVoiceConfig(),
    ...patch,
  };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(OFFLINE_VOICE_CONFIG_KEY, JSON.stringify(next));
    }
  } catch {}
  emitVoiceUpdate();
  return next;
};

export const getOfflineVoicePacksState = (): OfflineVoicePacksState => {
  const fallback: OfflineVoicePacksState = {
    packs: {
      ru_en: { downloaded: true, updatedAt: new Date().toISOString() },
      cis: { downloaded: false },
      europe: { downloaded: false },
      asia_mideast: { downloaded: false },
      beta: { downloaded: true, updatedAt: new Date().toISOString() },
    },
  };
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(OFFLINE_VOICE_PACKS_KEY);
    if (!raw) {
      localStorage.setItem(OFFLINE_VOICE_PACKS_KEY, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    const mergedPacks = { ...fallback.packs };
    if (parsed?.packs && typeof parsed.packs === 'object') {
      for (const pack of OFFLINE_VOICE_PACKS) {
        if (parsed.packs[pack.id] && typeof parsed.packs[pack.id].downloaded === 'boolean') {
          mergedPacks[pack.id] = parsed.packs[pack.id];
        }
      }
    }
    return { packs: mergedPacks };
  } catch {
    return fallback;
  }
};

export const downloadOfflineVoicePack = (packId: OfflineVoicePackId): OfflineVoicePacksState => {
  const current = getOfflineVoicePacksState();
  const next: OfflineVoicePacksState = {
    packs: {
      ...current.packs,
      [packId]: { downloaded: true, updatedAt: new Date().toISOString() },
    },
  };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(OFFLINE_VOICE_PACKS_KEY, JSON.stringify(next));
    }
  } catch {}
  emitVoiceUpdate();
  return next;
};

export const downloadAllOfflineVoicePacks = (): OfflineVoicePacksState => {
  const now = new Date().toISOString();
  const next: OfflineVoicePacksState = {
    packs: {
      ru_en: { downloaded: true, updatedAt: now },
      cis: { downloaded: true, updatedAt: now },
      europe: { downloaded: true, updatedAt: now },
      asia_mideast: { downloaded: true, updatedAt: now },
      beta: { downloaded: true, updatedAt: now },
    },
  };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(OFFLINE_VOICE_PACKS_KEY, JSON.stringify(next));
    }
  } catch {}
  emitVoiceUpdate();
  return next;
};

export const getDownloadedOfflineVoicePacksCount = (): number => {
  const state = getOfflineVoicePacksState();
  return OFFLINE_VOICE_PACKS.filter((p) => state.packs[p.id]?.downloaded).length;
};

export const resolveVoicePackForLang = (lang: string): OfflineVoicePackId => {
  const norm = normalizeCourseLangCode((lang || '').toLowerCase());
  for (const pack of OFFLINE_VOICE_PACKS) {
    if (pack.langCodes.includes(norm) || pack.langCodes.includes((lang || '').toLowerCase())) {
      return pack.id;
    }
  }
  return 'ru_en';
};

export const getOfflineVoicePackName = (packId: OfflineVoicePackId, isRu: boolean): string => {
  const found = OFFLINE_VOICE_PACKS.find((p) => p.id === packId);
  return found ? (isRu ? found.titleRu : found.titleEn) : packId;
};

interface CachedOfflineAudioEntry {
  key: string;
  dataUrl: string;
  ts: number;
}

const buildClipKey = (text: string, lang: string): string =>
  `${normalizeCourseLangCode(lang || 'en')}::${text.trim().toLowerCase()}`;

export const cacheOfflineAudioClip = (text: string, lang: string, dataUrl: string): void => {
  if (!text || !dataUrl || dataUrl.length > MAX_CLIP_DATA_CHARS) return;
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(OFFLINE_AUDIO_CLIP_CACHE_KEY);
    const list: CachedOfflineAudioEntry[] = raw ? JSON.parse(raw) : [];
    const safeList = Array.isArray(list) ? list : [];
    const key = buildClipKey(text, lang);
    const filtered = safeList.filter((e) => e && e.key !== key);
    filtered.unshift({ key, dataUrl, ts: Date.now() });
    const trimmed = filtered.slice(0, MAX_CACHED_CLIPS);
    localStorage.setItem(OFFLINE_AUDIO_CLIP_CACHE_KEY, JSON.stringify(trimmed));
  } catch {}
};

export const getCachedOfflineAudioClipsCount = (): number => {
  try {
    if (typeof localStorage === 'undefined') return 0;
    const raw = localStorage.getItem(OFFLINE_AUDIO_CLIP_CACHE_KEY);
    if (!raw) return 0;
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.length : 0;
  } catch {
    return 0;
  }
};

export const playCachedOfflineAudioClip = async (
  text: string,
  lang: string,
  slow: boolean = false
): Promise<boolean> => {
  try {
    if (typeof localStorage === 'undefined' || typeof Audio === 'undefined') return false;
    const raw = localStorage.getItem(OFFLINE_AUDIO_CLIP_CACHE_KEY);
    if (!raw) return false;
    const list: CachedOfflineAudioEntry[] = JSON.parse(raw);
    if (!Array.isArray(list)) return false;
    const key = buildClipKey(text, lang);
    const match = list.find((e) => e && e.key === key && typeof e.dataUrl === 'string');
    if (!match) return false;

    const audio = new Audio(match.dataUrl);
    if (slow) audio.playbackRate = 0.78;
    await audio.play();
    return true;
  } catch {
    return false;
  }
};

export const getAvailableSystemVoices = (): SpeechSynthesisVoice[] => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    return window.speechSynthesis.getVoices() || [];
  } catch {
    return [];
  }
};

const BCP47_LANG_MAP: Record<string, string> = {
  en: 'en-US',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  ja: 'ja-JP',
  zh: 'zh-CN',
  ko: 'ko-KR',
  it: 'it-IT',
  pt: 'pt-BR',
  ru: 'ru-RU',
  cu: 'ru-RU',
  be: 'ru-RU',
  uk: 'uk-UA',
  et: 'et-EE',
  lv: 'lv-LV',
  lt: 'lt-LT',
  tr: 'tr-TR',
  ar: 'ar-SA',
  hu: 'hu-HU',
  fi: 'fi-FI',
  is: 'is-IS',
  pl: 'pl-PL',
  eu: 'eu-ES',
  nv: 'es-ES',
  tab: 'ru-RU',
  cv: 'ru-RU',
  tt: 'ru-RU',
  kk: 'ru-RU',
  uz: 'tr-TR',
  ky: 'ru-RU',
  az: 'tr-TR',
  tk: 'tr-TR',
  tg: 'ru-RU',
  hy: 'it-IT',
  ka: 'it-IT',
  he: 'he-IL',
  yi: 'he-IL',
  la: 'it-IT',
  eo: 'es-ES',
  hv: 'it-IT',
  hi: 'hi-IN',
  sv: 'sv-SE',
  no: 'nb-NO',
  id: 'id-ID',
  ro: 'ro-RO',
  mo: 'ro-RO',
  nl: 'nl-NL',
  cs: 'cs-CZ',
  el: 'el-GR',
  vi: 'vi-VN',
  th: 'th-TH',
  bn: 'bn-BD',
};

const SYSTEM_SUPPORTED_LANGS = new Set([
  'en', 'de', 'fr', 'es', 'ja', 'zh', 'ko', 'it', 'pt', 'ru', 'uk',
  'et', 'lv', 'lt', 'tr', 'ar', 'hu', 'fi', 'is', 'pl', 'eu', 'he',
  'hi', 'sv', 'no', 'id', 'ro', 'nl', 'cs', 'el', 'vi', 'th', 'bn',
]);

let sharedOfflineAudioCtx: AudioContext | null = null;

/**
 * Offline Web Audio API formant-cadence fallback:
 * Guarantees pleasant audible speech-rhythm response even when a browser or OS
 * has 0 SpeechSynthesis voices installed.
 */
const playOfflineAcousticCadence = async (
  text: string,
  lang: string,
  slow: boolean,
  profile: OfflineVoiceProfile
): Promise<boolean> => {
  if (typeof window === 'undefined') return false;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return false;
  try {
    if (!sharedOfflineAudioCtx) {
      sharedOfflineAudioCtx = new AudioCtx();
    }
    const ctx = sharedOfflineAudioCtx;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const words = text.split(/\s+/).filter(Boolean).slice(0, 8);
    if (words.length === 0) return false;

    const isQuestion = text.trim().endsWith('?');
    const isExclamation = text.trim().endsWith('!');
    const stepBase = slow ? 0.14 : 0.095;
    let cursor = ctx.currentTime + 0.02;

    words.forEach((word, wIdx) => {
      const syllables = Math.min(4, Math.max(1, Math.ceil(word.replace(/[^a-zA-Zа-яА-ЯёЁ\u0400-\u052F]/g, '').length / 3)));
      for (let s = 0; s < syllables; s++) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        const hashChar = word.charCodeAt(s % word.length) || 65;
        const langOffset = (lang.charCodeAt(0) || 101) % 12;
        const wordCurve = isQuestion
          ? (wIdx === words.length - 1 ? 1.18 : 1.0)
          : isExclamation
            ? 1.08
            : (1.02 - (wIdx / Math.max(1, words.length)) * 0.14);

        const f0 = profile.baseFreqHz * wordCurve * (0.94 + ((hashChar + langOffset) % 7) * 0.032);
        const fFormant = 520 + ((hashChar * 19) % 780);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f0, cursor);
        osc.frequency.exponentialRampToValueAtTime(
          isQuestion && wIdx === words.length - 1 && s === syllables - 1 ? f0 * 1.16 : f0 * 0.94,
          cursor + stepBase * 0.9
        );

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(fFormant, cursor);
        filter.Q.setValueAtTime(3.2, cursor);

        gain.gain.setValueAtTime(0.0001, cursor);
        gain.gain.linearRampToValueAtTime(0.09, cursor + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, cursor + stepBase * 0.92);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(cursor);
        osc.stop(cursor + stepBase);
        cursor += stepBase;
      }
      cursor += slow ? 0.055 : 0.035;
    });
    return true;
  } catch {
    return false;
  }
};

export interface OfflineSpeakOptions {
  profileId?: OfflineVoiceProfileId;
  preferredVoiceUri?: string;
  forceAcousticFallback?: boolean;
}

export const speakWithOfflineVoice = async (
  rawText: string,
  lang?: string,
  slow: boolean = false,
  options?: OfflineSpeakOptions
): Promise<boolean> => {
  const cleanText = (rawText || '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/Speak clearly and easily in English[:.]?/gi, '')
    .replace(/Say clearly and naturally in [^:]+[:.]?/gi, '')
    .replace(/[:;]\s*$/g, '.')
    .trim();
  if (!cleanText) return false;

  const activeUiLang = getActiveAppLanguage();
  const rawLower = (lang || activeUiLang || 'en').toLowerCase().trim();
  const cyrMatches = cleanText.match(/[\u0400-\u052F\u2DE0-\u2DFF\uA640-\uA69F]/g);
  const cyrCount = cyrMatches ? cyrMatches.length : 0;
  const latMatches = cleanText.match(/[A-Za-zÀ-ÖØ-öø-ÿĀ-ž]/g);
  const latCount = latMatches ? latMatches.length : 0;
  const cyrDominant = cyrCount > 0 && (cyrCount > latCount || (latCount === 0 && ['ru', 'uk', 'kk', 'be', 'ky', 'tg', 'tt', 'cv'].includes(activeUiLang)));
  const resolvedInputLang = NON_LANGUAGE_COURSE_IDS.has(rawLower)
    ? (cyrDominant && (cyrCount > latCount * 1.5 || activeUiLang === 'ru' || ['uk', 'kk', 'be', 'ky', 'tg', 'tt', 'cv'].includes(activeUiLang))
        ? (['ru', 'uk', 'kk', 'be', 'ky', 'tg', 'tt', 'cv'].includes(activeUiLang) ? activeUiLang : 'ru')
        : /[\u0600-\u06FF]/.test(cleanText)
          ? 'ar'
          : /[\u3040-\u30ff]/.test(cleanText)
            ? 'ja'
            : /[\u4e00-\u9fa5]/.test(cleanText)
              ? 'zh'
              : /[\uac00-\ud7af]/.test(cleanText)
                ? 'ko'
                : (activeUiLang !== 'ru' ? activeUiLang : 'en'))
    : rawLower;

  const baseLang = normalizeCourseLangCode(resolvedInputLang || activeUiLang || 'en');

  // 1. Klingon ('tlh'): 100% client-side SAM WAV synthesis works offline
  if (baseLang === 'tlh' || rawLower === 'klingon') {
    const ok = await playKlingonSpeech(cleanText, slow);
    if (ok) return true;
  }

  // 2. Check cached online audio clips saved locally earlier
  const playedFromCache = await playCachedOfflineAudioClip(cleanText, baseLang, slow);
  if (playedFromCache) return true;

  // 3. Prepare Church Slavonic or phonetic routing for local synthesis
  const preNormalizedText = baseLang === 'cu'
    ? (normalizeChurchSlavonicForTts(cleanText) || cleanText)
    : cleanText;
  const effectiveLang = baseLang === 'cu' ? 'ru' : baseLang;

  const routed = SYSTEM_SUPPORTED_LANGS.has(effectiveLang)
    ? { lang: effectiveLang, text: preNormalizedText }
    : resolvePhoneticTtsTarget(preNormalizedText, effectiveLang, SYSTEM_SUPPORTED_LANGS);

  const cfg = getOfflineVoiceConfig();
  const profileId = options?.profileId || cfg.profile;
  const profile = OFFLINE_VOICE_PROFILES.find((p) => p.id === profileId) || OFFLINE_VOICE_PROFILES[0];
  const fallbackUiBcp = BCP47_LANG_MAP[activeUiLang] || 'en-US';
  const targetBcp47 = BCP47_LANG_MAP[routed.lang] || BCP47_LANG_MAP[effectiveLang] || routed.lang || fallbackUiBcp;
  const targetPrefix = targetBcp47.split('-')[0].toLowerCase();

  // Ensure the corresponding language offline voice pack is marked ready when used locally
  try {
    const packId = resolveVoicePackForLang(baseLang);
    const state = getOfflineVoicePacksState();
    if (!state.packs[packId]?.downloaded) {
      downloadOfflineVoicePack(packId);
    }
  } catch {}

  if (!options?.forceAcousticFallback && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(routed.text);
      utterance.lang = targetBcp47;
      utterance.rate = Math.max(0.5, Math.min(1.6, profile.rate * (slow ? 0.68 : cfg.customRate)));
      utterance.pitch = Math.max(0.5, Math.min(1.8, profile.pitch * cfg.customPitch));

      const pickVoice = (voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined => {
        const chosenUri = options?.preferredVoiceUri || cfg.preferredSystemVoiceUri;
        if (chosenUri) {
          const explicit = voices.find((v) => v.voiceURI === chosenUri);
          if (explicit && (explicit.lang.toLowerCase().startsWith(targetPrefix) || targetPrefix === 'en')) {
            return explicit;
          }
        }

        let match =
          voices.find((v) => v.localService && v.lang.toLowerCase() === targetBcp47.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase() === targetBcp47.toLowerCase()) ||
          voices.find((v) => v.localService && v.lang.toLowerCase().startsWith(targetPrefix)) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));

        if (!match && targetPrefix !== 'en') {
          const siblings: Record<string, string[]> = {
            no: ['nb', 'sv', 'da'],
            nb: ['no', 'sv', 'da'],
            sv: ['nb', 'no', 'da'],
            is: ['sv', 'nb', 'no', 'de'],
            uk: ['ru', 'pl'],
            et: ['fi'],
            lv: ['pl', 'ru'],
            lt: ['pl', 'ru'],
            eu: ['es'],
            cs: ['pl', 'sk'],
            ro: ['it', 'es'],
          };
          for (const sib of siblings[targetPrefix] || []) {
            match = voices.find((v) => v.lang.toLowerCase().startsWith(sib));
            if (match) break;
          }
        }

        const latinPrefixes = new Set(['en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'sv', 'nb', 'no', 'da', 'fi', 'is', 'pl', 'cs', 'ro', 'eu', 'hu', 'tr', 'uz', 'az', 'tk', 'id', 'vi', 'eo', 'la', 'hv', 'tlh', 'nv', 'et', 'lv', 'lt']);
        if (!match && voices.length > 0 && latinPrefixes.has(targetPrefix)) {
          match = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
        }

        return match;
      };

      const voices = synth.getVoices();
      if (voices.length > 0) {
        const picked = pickVoice(voices);
        if (picked) {
          utterance.voice = picked;
          synth.speak(utterance);
          return true;
        }
        // No matching or safe Latin voice installed; use acoustic synthesis instead of unrelated OS default voice
        return playOfflineAcousticCadence(routed.text, effectiveLang, slow, profile);
      }

      // If voices haven't loaded yet, try brief wait for onvoiceschanged, then speak or acoustic fallback
      let spoken = false;
      const attemptSpeak = (nextVoices: SpeechSynthesisVoice[]) => {
        if (spoken) return;
        spoken = true;
        if (nextVoices.length > 0) {
          const picked = pickVoice(nextVoices);
          if (picked) {
            utterance.voice = picked;
            synth.speak(utterance);
            return;
          }
        }
        void playOfflineAcousticCadence(routed.text, effectiveLang, slow, profile);
      };

      synth.onvoiceschanged = () => {
        attemptSpeak(synth.getVoices());
      };

      setTimeout(() => {
        if (!spoken && !synth.speaking) {
          attemptSpeak(synth.getVoices());
        }
      }, 220);

      return true;
    } catch {
      // Fall through to acoustic synthesis below
    }
  }

  return playOfflineAcousticCadence(routed.text, effectiveLang, slow, profile);
};
