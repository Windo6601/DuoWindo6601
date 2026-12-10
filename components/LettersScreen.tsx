import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  VolumeIcon, 
  CloseIcon, 
  PenIcon, 
  LightningIcon, 
  InfiniteHeartIcon, 
  DumbbellIcon, 
  SparklesIcon,
  TrashIcon,
  AlphabetIcon
} from './Icons';
import { Course, UserProgress } from '../types';
import { CIS_ALPHABET_DATA, AlphabetItem, AlphabetCategory } from '../services/alphabetData';
import { playSound, triggerHapticFeedback } from '../services/audioService';
import { ArabicNumeralsConverter } from './ArabicNumeralsConverter';
import { 
  isBetaWritingRestricted, 
  getBetaWritingRestrictedInfo, 
  getDaysRemainingUntilUnlock,
  isWritingSectionLocked,
  isChurchSlavonicLocked,
  getChurchSlavonicDaysRemaining,
  CHURCH_SLAVONIC_FONT_INFO,
  SLAVONIC_FONT_OPTIONS,
  SlavonicFontMode,
  getSlavonicFontMode,
  getSlavonicFontMeta,
  isValidSlavonicFontMode,
  setSlavonicFontMode,
  SLAVONIC_FONT_CHANGE_EVENT,
  SLAVONIC_LANGUAGE_STAGES,
  SlavonicLanguageStage,
  getSlavonicLanguageStage,
  setSlavonicLanguageStage,
  getSlavonicStageMeta,
  isValidSlavonicLanguageStage,
  SLAVONIC_STAGE_CHANGE_EVENT,
  isBetaNonLanguageCourse,
  isBetaNonLanguageLocked,
  BETA_NON_LANGUAGE_COURSES,
} from '../services/languageLockService';
import { LanguageLockModal } from './LanguageLockModal';
import { LetterWordsLearning } from './LetterWordsLearning';
import { SoundIllusionLab } from './SoundIllusionLab';
import { AudioWhatHeardQuiz } from './AudioWhatHeardQuiz';
import { stopActiveIllusion } from '../services/soundIllusionService';
import { tlhToPIqaD } from '../services/klingonDictionaryService';
import {
  downloadKlingonAudioFile,
  getKlingonSentencePlayerUrl,
  getKlingonSpeechMode,
  KLINGON_HOL_NUQNEH_URL,
  KLINGON_GITHUB_DICT_URL,
  KLINGON_HUNSPELL_LATN_CMD,
  KLINGON_HUNSPELL_PIQAD_CMD,
  KLINGON_NUSPELL_LATN_CMD,
  KLINGON_NUSPELL_PIQAD_CMD,
  KLINGON_SAM_HOMEPAGE,
  KlingonSpeechSource,
  playKlingonSpeech,
  setKlingonSpeechMode,
} from '../services/klingonSpeechService';
import {
  notifyNetworkOffline,
  OFFLINE_INTERNET_REQUIRED_MESSAGE,
  speakWithSpeechGenApi,
} from '../services/geminiService';
import {
  CIS_SPEECHGEN_LANGS,
  CIS_SPEECHGEN_VOICE_MAP,
  resolveSpeechGenCisVoice,
} from '../services/multilingualTtsHelper';
import { DUOWINDO6601_OFFICIAL_CATALOG } from '../services/duowindo6601Catalog';
import { useOnlineStatus } from './OfflineIndicator';

interface LettersScreenProps {
  currentCourse: Course;
  user: UserProgress;
  setUser: React.Dispatch<React.SetStateAction<UserProgress>>;
  onSaveProgress?: (updatedUser: UserProgress) => void;
  speakText: (text: string, lang?: string, isSlow?: boolean, voice?: string, provider?: string) => void;
  isLightMode?: boolean;
  onBackToPath?: () => void;
  onSwitchCourse?: (course: Course) => void;
  allCourses?: Course[];
  initialSectionTab?: 'letters' | 'words' | 'illusion' | 'audio';
  initialTabNonce?: number;
}

type LetterExerciseType = 'trace' | 'select_sound' | 'listen_choice' | 'match_pairs' | 'hard_word';

interface LetterExercise {
  id: string;
  type: LetterExerciseType;
  title: string;
  subtitle?: string;
  isHard?: boolean;
  targetChar?: string;
  targetSound?: string;
  targetWord?: string;
  targetTranslation?: string;
  options?: { id: string; text: string; sound?: string; isCorrect: boolean }[];
  pairs?: { id: string; target: string; roman: string }[];
}

export const LettersScreen: React.FC<LettersScreenProps> = ({
  currentCourse,
  user,
  setUser,
  onSaveProgress,
  speakText,
  isLightMode = false,
  onBackToPath,
  onSwitchCourse,
  allCourses = [],
  initialSectionTab,
  initialTabNonce = 0
}) => {
  const [selectedCategoryIdx, setSelectedCategoryIdx] = useState<number>(0);
  const [selectedLetter, setSelectedLetter] = useState<AlphabetItem | null>(null);
  const [alphabetViewMode, setAlphabetViewMode] = useState<'letters' | 'words'>('letters');
  const [lettersSectionTab, setLettersSectionTab] = useState<'letters' | 'words' | 'illusion' | 'audio'>(initialSectionTab || 'letters');
  const [activeLesson, setActiveLesson] = useState<boolean>(false);
  const [lessonCompleted, setLessonCompleted] = useState<boolean>(false);
  const [lessonQueue, setLessonQueue] = useState<LetterExercise[]>([]);
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState<number>(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [feedbackStatus, setFeedbackStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [hasTraced, setHasTraced] = useState<boolean>(false);
  const [showCoursePickerModal, setShowCoursePickerModal] = useState<boolean>(false);
  const [showBetaLockModal, setShowBetaLockModal] = useState<boolean>(false);
  const [courseCategoryTab, setCourseCategoryTab] = useState<'cis' | 'russia' | 'world' | 'easiest' | 'hardest' | 'beta'>('cis');
  const [klingonSpeechMode, setKlingonSpeechModeState] = useState<KlingonSpeechSource>(() => getKlingonSpeechMode());
  const [slavonicFontMode, setSlavonicFontModeState] = useState<SlavonicFontMode>(() => getSlavonicFontMode());
  const [slavonicStage, setSlavonicStageState] = useState<SlavonicLanguageStage>(() => getSlavonicLanguageStage());
  const [slavonicBannerDismissed, setSlavonicBannerDismissed] = useState<boolean>(() => localStorage.getItem('duo_cu_letters_notice_dismissed') === 'true');

  const isOnline = useOnlineStatus();

  useEffect(() => {
    setKlingonSpeechModeState(getKlingonSpeechMode());
    setSlavonicFontModeState(getSlavonicFontMode());
    setSlavonicStageState(getSlavonicLanguageStage());
  }, [currentCourse.id, activeLesson, lettersSectionTab]);

  useEffect(() => {
    const onFontChange = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      if (isValidSlavonicFontMode(detail)) {
        setSlavonicFontModeState(detail);
      } else {
        setSlavonicFontModeState(getSlavonicFontMode());
      }
    };
    const onStageChange = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      const nextStage = isValidSlavonicLanguageStage(detail) ? detail : getSlavonicLanguageStage();
      setSlavonicStageState(nextStage);
      if (currentCourse.id === 'cu') {
        setSelectedCategoryIdx(getSlavonicStageMeta(nextStage).alphabetTabIndex);
        setSelectedLetter(null);
      }
    };
    window.addEventListener(SLAVONIC_FONT_CHANGE_EVENT, onFontChange);
    window.addEventListener(SLAVONIC_STAGE_CHANGE_EVENT, onStageChange);
    return () => {
      window.removeEventListener(SLAVONIC_FONT_CHANGE_EVENT, onFontChange);
      window.removeEventListener(SLAVONIC_STAGE_CHANGE_EVENT, onStageChange);
    };
  }, [currentCourse.id]);

  const requireOnline = (): boolean => {
    return true;
  };

  const handleSwitchKlingonSpeechMode = (mode: KlingonSpeechSource, sampleText?: string) => {
    if (!requireOnline()) return;
    playSound('select');
    setKlingonSpeechMode(mode);
    setKlingonSpeechModeState(mode);
    if (sampleText) {
      void playKlingonSpeech(sampleText, false, mode);
    }
  };

  const isSlavonicCourse = currentCourse.id === 'cu';
  const isSlavonicLocked = isSlavonicCourse && isChurchSlavonicLocked();
  const isWritingLocked = isWritingSectionLocked(currentCourse.id);
  const isBetaRestricted = isWritingLocked || isBetaWritingRestricted(currentCourse.id);
  const betaLockInfo = getBetaWritingRestrictedInfo(currentCourse.id);
  const daysUntilUnlock = isSlavonicCourse ? getChurchSlavonicDaysRemaining() : getDaysRemainingUntilUnlock();
  
  // Matching Pairs State
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [selectedPairLeft, setSelectedPairLeft] = useState<string | null>(null);
  const [selectedPairRight, setSelectedPairRight] = useState<string | null>(null);
  const [pairMismatch, setPairMismatch] = useState<boolean>(false);

  // Trace Canvas Ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [drawnPointsCount, setDrawnPointsCount] = useState<number>(0);
  const [brushSize, setBrushSize] = useState<number>(user.handwritingBrushSize || 14);

  useEffect(() => {
    if (user.handwritingBrushSize) {
      setBrushSize(user.handwritingBrushSize);
    }
  }, [user.handwritingBrushSize]);

  // When course changes, automatically reset category index and selected letter
  useEffect(() => {
    if (currentCourse.id === 'cu') {
      setSelectedCategoryIdx(getSlavonicStageMeta(getSlavonicLanguageStage()).alphabetTabIndex);
    } else {
      setSelectedCategoryIdx(0);
    }
    setSelectedLetter(null);
    setActiveLesson(false);
    setLessonCompleted(false);
    stopActiveIllusion();
  }, [currentCourse.id]);

  useEffect(() => {
    if (initialSectionTab && initialTabNonce > 0) {
      if (initialSectionTab !== 'illusion') {
        stopActiveIllusion();
      }
      setActiveLesson(false);
      setLessonCompleted(false);
      setSelectedLetter(null);
      setLettersSectionTab(initialSectionTab);
      if (initialSectionTab === 'words') {
        setAlphabetViewMode('words');
      } else if (initialSectionTab === 'letters') {
        setAlphabetViewMode('letters');
      }
    }
  }, [initialSectionTab, initialTabNonce]);

  useEffect(() => {
    return () => {
      stopActiveIllusion();
    };
  }, []);

  const difficultyLevel: 'easy' | 'medium' | 'hard' = user.difficultyLevel === 'easy' ? 'easy' : user.difficultyLevel === 'medium' ? 'medium' : 'hard';

  const handleSwitchDifficulty = (level: 'easy' | 'medium' | 'hard') => {
    if (!requireOnline()) return;
    playSound('select');
    const updatedUser: UserProgress = { ...user, difficultyLevel: level };
    setUser(updatedUser);
    try { localStorage.setItem('duo_math_difficulty_6601', level); } catch {}
    if (onSaveProgress) onSaveProgress(updatedUser);
  };

  const handleSelectSectionTab = (tab: 'letters' | 'words' | 'illusion' | 'audio') => {
    if (!requireOnline()) return;
    playSound('click');
    if (tab !== 'illusion') {
      stopActiveIllusion();
    }
    setLettersSectionTab(tab);
    setSelectedLetter(null);
    if (tab === 'words') {
      setAlphabetViewMode('words');
    } else if (tab === 'letters') {
      setAlphabetViewMode('letters');
    }
  };

  // Localized Course Name Helper
  const getCourseDisplayName = (c: Course) => {
    if (!c) return '';
    const lang = user.language || 'ru';
    const cisCourseNames: Record<string, Record<string, string>> = {
      ru: { ru: 'Русский', en: 'Russian', de: 'Russisch', fr: 'Russe', es: 'Ruso', ja: 'ロシア語', zh: '俄语' },
      be: { ru: 'Белорусский', en: 'Belarusian', de: 'Weißrussisch', fr: 'Biélorusse', es: 'Bielorruso', ja: 'ベラルーシ語', zh: '白俄罗斯语' },
      uk: { ru: 'Украинский', en: 'Ukrainian', de: 'Ukrainisch', fr: 'Ukrainien', es: 'Ucraniano', ja: 'ウクライナ語', zh: '乌克兰语' },
      kk: { ru: 'Казахский', en: 'Kazakh', de: 'Kasachisch', fr: 'Kazakh', es: 'Kazajo', ja: 'カザフ語', zh: '哈萨克语' },
      uz: { ru: 'Узбекский', en: 'Uzbek', de: 'Usbekisch', fr: 'Ouzbek', es: 'Uzbeko', ja: 'ウズベク語', zh: '乌兹别克语' },
      ky: { ru: 'Кыргызский', en: 'Kyrgyz', de: 'Kirgisisch', fr: 'Kirghize', es: 'Kirguís', ja: 'キルギス語', zh: '吉尔吉斯语' },
      tg: { ru: 'Таджикский', en: 'Tajik', de: 'Tadschikisch', fr: 'Tadjik', es: 'Tayiko', ja: 'タジク語', zh: '塔吉克语' },
      tk: { ru: 'Туркменский', en: 'Turkmen', de: 'Turkmenisch', fr: 'Turkmène', es: 'Turcomano', ja: 'トルクメン語', zh: '土库曼语' },
      hy: { ru: 'Армянский', en: 'Armenian', de: 'Armenisch', fr: 'Arménien', es: 'Armenio', ja: 'アルメニア語', zh: '亚美尼亚语' },
      ka: { ru: 'Грузинский', en: 'Georgian', de: 'Georgisch', fr: 'Géorgien', es: 'Georgiano', ja: 'グルジア語', zh: '格鲁吉亚语' },
      az: { ru: 'Азербайджанский', en: 'Azerbaijani', de: 'Aserbaidschanisch', fr: 'Azerbaïdjanais', es: 'Azerbaiyano', ja: 'アゼルバイジャン語', zh: '阿塞拜疆语' },
      mo: { ru: 'Молдавский', en: 'Moldavian', de: 'Moldauisch', fr: 'Moldave', es: 'Moldavo', ja: 'モルドバ語', zh: '摩尔多瓦语' },
      lt: { ru: 'Литовский', en: 'Lithuanian', de: 'Litauisch', fr: 'Lituanien', es: 'Lituano', ja: 'リトアニア語', zh: '立陶宛语' },
      lv: { ru: 'Латышский', en: 'Latvian', de: 'Lettisch', fr: 'Letton', es: 'Letón', ja: 'ラトビア語', zh: '拉脱维亚语' },
      et: { ru: 'Эстонский', en: 'Estonian', de: 'Estnisch', fr: 'Estonien', es: 'Estonio', ja: 'エストニア語', zh: '爱沙尼亚语' },
      eo: { ru: 'Эсперанто', en: 'Esperanto', de: 'Esperanto', fr: 'Espéranto', es: 'Esperanto', ja: 'エスペラント語', zh: '世界语' },
      id: { ru: 'Индонезийский', en: 'Indonesian', de: 'Indonesisch', fr: 'Indonésien', es: 'Indonesio', ja: 'インドネシア語', zh: '印度尼西亚语' },
      it: { ru: 'Итальянский', en: 'Italian', de: 'Italienisch', fr: 'Italien', es: 'Italiano', ja: 'イタリア語', zh: '意大利语' },
      en: { ru: 'Английский', en: 'English', de: 'Englisch', fr: 'Anglais', es: 'Inglés', ja: '英語', zh: '英语' },
      de: { ru: 'Немецкий', en: 'German', de: 'Deutsch', fr: 'Allemand', es: 'Alemán', ja: 'ドイツ語', zh: '德语' },
      fr: { ru: 'Французский', en: 'French', de: 'Französisch', fr: 'Français', es: 'Francés', ja: 'フランス語', zh: '法语' },
      es: { ru: 'Испанский', en: 'Spanish', de: 'Spanisch', fr: 'Espagnol', es: 'Español', ja: 'スペイン語', zh: '西班牙语' },
      ja: { ru: 'Японский', en: 'Japanese', de: 'Japanisch', fr: 'Japonais', es: 'Japonés', ja: '日本語', zh: '日语' },
      ko: { ru: 'Корейский', en: 'Korean', de: 'Koreanisch', fr: 'Coréen', es: 'Coreano', ja: '韓国語', zh: '韩语' },
      zh: { ru: 'Китайский', en: 'Chinese', de: 'Chinesisch', fr: 'Chinois', es: 'Chino', ja: '中国語', zh: '中文' },
      ar: { ru: 'Арабский', en: 'Arabic', de: 'Arabisch', fr: 'Arabe', es: 'Árabe', ja: 'アラビア語', zh: '阿拉伯语' },
      he: { ru: 'Иврит', en: 'Hebrew', de: 'Hebräisch', fr: 'Hébreu', es: 'Hebreo', ja: 'ヘブライ語', zh: '希伯来语' },
      el: { ru: 'Греческий', en: 'Greek', de: 'Griechisch', fr: 'Grec', es: 'Griego', ja: 'ギリシャ語', zh: '希腊语' },
      cu: { ru: 'Церковнославянский', en: 'Church Slavonic', de: 'Kirchenslawisch', fr: 'Slavon d’église', es: 'Eslavo eclesiástico', ja: '教会スラヴ語', zh: '教会斯拉夫语' }
    };
    if (cisCourseNames[c.id]?.[lang]) {
      return cisCourseNames[c.id][lang];
    }
    return c.localName || c.name;
  };

  // Get Alphabet list for current course
  const isNonLangCourse = ['math', 'chess', 'music', 'coding', 'art'].includes(currentCourse.id) || isBetaNonLanguageCourse(currentCourse.id);

  const alphabetCategories: AlphabetCategory[] = useMemo(() => {
    if (isNonLangCourse) {
      return [];
    }

    let rawCats: AlphabetCategory[] = [];
    let lookupLang = currentCourse.id;
    const catalogItem = DUOWINDO6601_OFFICIAL_CATALOG.find(c => c.itemId === currentCourse.id);
    if (catalogItem) {
      lookupLang = catalogItem.learningLanguage;
    }

    if (CIS_ALPHABET_DATA[lookupLang]) {
      rawCats = CIS_ALPHABET_DATA[lookupLang];
    } else if (CIS_ALPHABET_DATA[currentCourse.id]) {
      rawCats = CIS_ALPHABET_DATA[currentCourse.id];
    } else {
      // Fallback for languages with standard Latin or generic alphabet
      const defaultChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');
      rawCats = [{
        title: 'Alphabet',
        description: `${currentCourse.name} writing system`,
        script: 'latin',
        items: defaultChars.map(c => ({
          char: c,
          name: c.toLowerCase(),
          sound: `[${c.toLowerCase()}]`,
          word: c + '...',
          translation: ''
        }))
      }];
    }

    // Prepend a unified "🌟 Все символы и особенности" category at index 0 if multiple categories exist
    if (rawCats.length > 1) {
      const allItemsMap = new Map<string, AlphabetItem | string>();
      rawCats.forEach(cat => {
        cat.items.forEach(item => {
          const key = typeof item === 'string' ? item : item.char;
          if (!allItemsMap.has(key)) {
            allItemsMap.set(key, item);
          }
        });
      });
      const unifiedCategory: AlphabetCategory = {
        title: user.language === 'ru' ? '🌟 Все символы и особенности' : '🌟 All Symbols & Features',
        description: user.language === 'ru' ? `Полный набор букв, диакритики и знаков (${allItemsMap.size})` : `Full character set & features (${allItemsMap.size})`,
        script: rawCats[0]?.script || 'latin',
        items: Array.from(allItemsMap.values())
      };
      return [unifiedCategory, ...rawCats];
    }

    return rawCats;
  }, [currentCourse.id, currentCourse.name, user.language]);

  const currentCategory = alphabetCategories[selectedCategoryIdx] || alphabetCategories[0];
  
  // Normalise items to AlphabetItem[]
  const currentLetters: AlphabetItem[] = useMemo(() => {
    if (!currentCategory || !currentCategory.items) return [];
    return currentCategory.items.map((item) => {
      if (typeof item === 'string') {
        return {
          char: item,
          name: item.toLowerCase(),
          sound: `[${item.toLowerCase()}]`,
          word: '',
          translation: ''
        };
      }
      return item;
    });
  }, [currentCategory]);

  // Read / write mastery
  const getLetterMastery = (char: string): number => {
    const key = `${currentCourse.id}_${char}`;
    if (user.letterMastery && user.letterMastery[key] !== undefined) {
      return user.letterMastery[key];
    }
    const charCode = char.charCodeAt(0);
    const hash = (charCode * 17) % 100;
    return hash > 60 ? 100 : hash > 30 ? 60 : 25;
  };

  const updateLetterMastery = (char: string, increment: number = 25) => {
    const key = `${currentCourse.id}_${char}`;
    const current = user.letterMastery?.[key] ?? 30;
    const updated = Math.min(100, current + increment);
    const newMastery = { ...(user.letterMastery || {}), [key]: updated };
    
    const updatedUser = {
      ...user,
      letterMastery: newMastery,
      xp: user.xp + 15
    };
    setUser(updatedUser);
    if (onSaveProgress) onSaveProgress(updatedUser);
  };

  // Play letter pronunciation
  const handlePlayLetterAudio = (char: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    playSound('click');
    speakText(char, currentCourse.id, false, user.preferredVoice, user.voiceProvider);
  };

  // Build Interactive Letters Lesson Exercises
  const startLetterLesson = (specificChar?: string) => {
    if (isBetaRestricted) {
      playSound('wrong');
      triggerHapticFeedback('warning');
      setShowBetaLockModal(true);
      return;
    }

    playSound('select');
    triggerHapticFeedback('medium');

    const sourcePool = specificChar 
      ? currentLetters.filter(l => l.char === specificChar || Math.random() > 0.4)
      : currentLetters;
    
    const pool = sourcePool.length > 0 ? sourcePool : currentLetters;
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const targetCharItem = specificChar ? pool.find(l => l.char === specificChar) || pool[0] : shuffled[0];

    const exercises: LetterExercise[] = [];

    const currentLang = user.language || 'ru';
    const wordPool = currentLetters.filter(l => l.word && l.word.trim());

    if (alphabetViewMode === 'words' && !specificChar && wordPool.length >= 2) {
      const shuffledWords = [...wordPool].sort(() => 0.5 - Math.random());
      const wordExercises: LetterExercise[] = [];

      // 1. Select word by translation / hint
      const w1 = shuffledWords[0];
      const w1Distractors = wordPool.filter(w => w.word !== w1.word).sort(() => 0.5 - Math.random()).slice(0, 3);
      const w1Options = [
        { id: 'opt_w1_0', text: w1.word!, isCorrect: true },
        ...w1Distractors.map((d, i) => ({ id: `opt_w1_d_${i}`, text: d.word!, isCorrect: false }))
      ].sort(() => 0.5 - Math.random());

      wordExercises.push({
        id: 'ex_word_select_1',
        type: 'select_sound',
        title: currentLang === 'ru'
          ? `Выберите слово для «${w1.translation || w1.sound || w1.char}»`
          : `Select the word for "${w1.translation || w1.sound || w1.char}"`,
        targetChar: w1.word,
        targetSound: w1.translation || w1.sound,
        options: w1Options
      });

      // 2. Listen and choose the spoken word
      const w2 = shuffledWords[1 % shuffledWords.length];
      const w2Distractors = wordPool.filter(w => w.word !== w2.word).sort(() => 0.5 - Math.random()).slice(0, 3);
      const w2Options = [
        { id: 'opt_w2_0', text: w2.word!, isCorrect: true },
        ...w2Distractors.map((d, i) => ({ id: `opt_w2_d_${i}`, text: d.word!, isCorrect: false }))
      ].sort(() => 0.5 - Math.random());

      wordExercises.push({
        id: 'ex_word_listen_2',
        type: 'listen_choice',
        title: currentLang === 'ru' ? 'Что вы услышали? (Слово)' : 'What word did you hear?',
        targetChar: w2.word,
        targetSound: w2.translation || w2.sound,
        options: w2Options
      });

      // 3. Match words and translations/letters
      const pairWords = shuffledWords.slice(0, 4);
      if (pairWords.length >= 2) {
        wordExercises.push({
          id: 'ex_word_pairs_3',
          type: 'match_pairs',
          title: currentLang === 'ru' ? 'Сопоставьте слова и значения' : 'Match words and meanings',
          pairs: pairWords.map(p => ({
            id: p.word!,
            target: p.word!,
            roman: p.translation || `${p.char} (${p.sound || p.translit || p.name})`
          }))
        });
      }

      // 4. Hard word choice
      const w3 = shuffledWords[2 % shuffledWords.length];
      const w3Distractors = wordPool.filter(w => w.word !== w3.word).sort(() => 0.5 - Math.random()).slice(0, 3);
      const w3Options = [
        { id: 'opt_w3_0', text: w3.word!, isCorrect: true },
        ...w3Distractors.map((d, i) => ({ id: `opt_w3_d_${i}`, text: d.word!, isCorrect: false }))
      ].sort(() => 0.5 - Math.random());

      wordExercises.push({
        id: 'ex_word_hard_4',
        type: 'hard_word',
        isHard: true,
        title: currentLang === 'ru'
          ? `Найдите слово с буквы «${w3.char}»: ${w3.translation || w3.sound || ''}`
          : `Find the word starting with "${w3.char}": ${w3.translation || w3.sound || ''}`,
        targetChar: w3.word,
        targetSound: w3.translation || w3.sound,
        options: w3Options
      });

      setLessonQueue(wordExercises);
      setCurrentExerciseIdx(0);
      setSelectedOptionId(null);
      setFeedbackStatus('idle');
      setHasTraced(false);
      setMatchedPairIds([]);
      setSelectedPairLeft(null);
      setSelectedPairRight(null);
      setLessonCompleted(false);
      setActiveLesson(true);
      return;
    }

    const locTrace: Record<string, string> = {
      ru: 'Обведите символ',
      en: 'Trace the character',
      de: 'Zeichne das Zeichen nach',
      fr: 'Tracez le caractère',
      es: 'Traza el carácter',
      ja: '文字をなぞってください',
      zh: '描摹该字符',
      ar: 'تتبع الحرف'
    };

    const locSelectSound: Record<string, string> = {
      ru: 'Выберите правильный символ для',
      en: 'Select the correct character for',
      de: 'Wähle das richtige Zeichen für',
      fr: 'Sélectionnez le bon caractère pour',
      es: 'Selecciona el carácter correcto para',
      ja: '正解の文字を選択してください：',
      zh: '为以下发音选择正确的字符：',
      ar: 'اختر الحرف الصحيح لـ'
    };

    const locWhatHear: Record<string, string> = {
      ru: 'Что вы слышите?',
      en: 'What do you hear?',
      de: 'Was hörst du?',
      fr: 'Qu’entendez-vous ?',
      es: '¿Qué escuchas?',
      ja: '何が聞こえますか？',
      zh: '你听到了什么？',
      ar: 'ماذا تسمع؟'
    };

    const locMatchPairs: Record<string, string> = {
      ru: 'Нажмите соответствующие пары',
      en: 'Tap the matching pairs',
      de: 'Tippe auf die passenden Paare',
      fr: 'Associez les paires',
      es: 'Toca las parejas correspondientes',
      ja: 'ペアをタップしてください',
      zh: '点击匹配配对',
      ar: 'اضغط على الأزواج المتطابقة'
    };

    const locHardWords: Record<string, string> = {
      ru: 'Выберите правильные буквы для',
      en: 'Select the correct characters for',
      de: 'Wähle die richtigen Zeichen für',
      fr: 'Sélectionnez les bons caractères pour',
      es: 'Selecciona los caracteres correctos para',
      ja: '正解の文字を選んでください：',
      zh: '选择正确的字符：',
      ar: 'اختر الأحرف الصحيحة لـ'
    };

    // 1. Trace the Character
    exercises.push({
      id: 'ex_trace_1',
      type: 'trace',
      title: locTrace[currentLang] || locTrace['en'],
      subtitle: targetCharItem.sound || targetCharItem.translit || targetCharItem.name,
      targetChar: targetCharItem.char,
      targetSound: targetCharItem.sound || targetCharItem.translit || targetCharItem.name,
      targetWord: targetCharItem.word,
      targetTranslation: targetCharItem.translation
    });

    // 2. Select the correct character for sound
    const soundItem = shuffled[1 % shuffled.length] || targetCharItem;
    const distractorSlice = difficultyLevel === 'hard' ? 4 : difficultyLevel === 'medium' ? 3 : 2;
    const soundDistractors = currentLetters.filter(l => l.char !== soundItem.char).slice(0, distractorSlice);
    const soundOptions = [
      { id: 'opt_s_1', text: soundItem.char, sound: soundItem.sound, isCorrect: true },
      ...soundDistractors.map((d, i) => ({ id: `opt_s_dist_${i}`, text: d.char, sound: d.sound, isCorrect: false }))
    ].sort(() => 0.5 - Math.random());

    exercises.push({
      id: 'ex_sound_2',
      type: 'select_sound',
      title: `${locSelectSound[currentLang] || locSelectSound['en']} "${soundItem.translit || soundItem.sound || soundItem.name || soundItem.char}"`,
      targetChar: soundItem.char,
      targetSound: soundItem.sound || soundItem.translit || soundItem.name,
      options: soundOptions
    });

    // 3. What do you hear?
    const listenItem = shuffled[2 % shuffled.length] || targetCharItem;
    const listenDistractors = currentLetters.filter(l => l.char !== listenItem.char).slice(0, distractorSlice);
    const listenOptions = [
      { id: 'opt_l_1', text: listenItem.char, isCorrect: true },
      ...listenDistractors.map((d, i) => ({ id: `opt_l_dist_${i}`, text: d.char, isCorrect: false }))
    ].sort(() => 0.5 - Math.random());

    exercises.push({
      id: 'ex_listen_3',
      type: 'listen_choice',
      title: locWhatHear[currentLang] || locWhatHear['en'],
      targetChar: listenItem.char,
      targetSound: listenItem.sound || listenItem.translit || listenItem.name,
      options: listenOptions
    });

    // 4. Tap the matching pairs
    const pairItems = shuffled.slice(0, difficultyLevel === 'hard' ? 5 : difficultyLevel === 'medium' ? 4 : 3);
    if (pairItems.length >= 2) {
      exercises.push({
        id: 'ex_pairs_4',
        type: 'match_pairs',
        title: locMatchPairs[currentLang] || locMatchPairs['en'],
        pairs: pairItems.map(p => ({
          id: p.char,
          target: p.char,
          roman: p.sound || p.translit || p.name
        }))
      });
    }

    // 5. HARD / MEDIUM WORD CHALLENGE
    const hardItem = shuffled[3 % shuffled.length] || targetCharItem;
    const testWord = hardItem.word ? hardItem.word.split(' ')[0] : (hardItem.char + (currentLetters[1]?.char || ''));
    const testTranslit = hardItem.translit 
      ? hardItem.translit.toLowerCase() 
      : (hardItem.sound || hardItem.name || hardItem.char);
    
    const genVariations = (word: string) => {
      const otherLetters = currentLetters
        .filter(l => l.char !== word[0] && l.char.length === 1)
        .map(l => l.char);
      const rest = word.slice(1);
      
      if (otherLetters.length >= 3) {
        const alts = [...otherLetters].sort(() => 0.5 - Math.random()).slice(0, 3);
        return alts.map(alt => `${alt}${rest}`);
      }
      return [word + '·', '·' + word, word + '°'];
    };
    
    if (difficultyLevel === 'medium' || difficultyLevel === 'hard') {
      const variations = genVariations(testWord);
      const hardOptions = [
        { id: 'opt_h_1', text: testWord, isCorrect: true },
        ...variations.map((v, i) => ({ id: `opt_h_dist_${i}`, text: v, isCorrect: false }))
      ].sort(() => 0.5 - Math.random());

      exercises.push({
        id: 'ex_hard_5',
        type: 'hard_word',
        isHard: difficultyLevel === 'hard',
        title: `${locHardWords[currentLang] || locHardWords['en']} "${testTranslit}"`,
        targetChar: testWord,
        targetSound: testTranslit,
        options: hardOptions
      });
    }

    if (difficultyLevel === 'hard') {
      const hardItem2 = shuffled[4 % shuffled.length] || targetCharItem;
      const testWord2 = hardItem2.word ? hardItem2.word.split(' ')[0] : (hardItem2.char + (currentLetters[2]?.char || ''));
      const testTranslit2 = hardItem2.translit
        ? hardItem2.translit.toLowerCase()
        : (hardItem2.sound || hardItem2.name || hardItem2.char);
      const variations2 = genVariations(testWord2);
      const hardOptions2 = [
        { id: 'opt_h2_1', text: testWord2, isCorrect: true },
        ...variations2.map((v, i) => ({ id: `opt_h2_dist_${i}`, text: v, isCorrect: false }))
      ].sort(() => 0.5 - Math.random());

      exercises.push({
        id: 'ex_hard_6',
        type: 'hard_word',
        isHard: true,
        title: `${locHardWords[currentLang] || locHardWords['en']} "${testTranslit2}"`,
        targetChar: testWord2,
        targetSound: testTranslit2,
        options: hardOptions2
      });
    }

    // Guarantee at least 4 exercises in any course/alphabet so a lesson never finishes in 1 step
    let padIdx = 0;
    while (exercises.length < 4 && currentLetters.length > 0) {
      const padItem = shuffled[padIdx % shuffled.length] || targetCharItem;
      const padDistractors = currentLetters.filter(l => l.char !== padItem.char).slice(0, distractorSlice);
      const padOptions = [
        { id: `opt_pad_${padIdx}_1`, text: padItem.char, sound: padItem.sound, isCorrect: true },
        ...padDistractors.map((d, i) => ({ id: `opt_pad_${padIdx}_d_${i}`, text: d.char, sound: d.sound, isCorrect: false }))
      ].sort(() => 0.5 - Math.random());

      exercises.push({
        id: `ex_pad_${padIdx}`,
        type: padIdx % 2 === 0 ? 'select_sound' : 'listen_choice',
        title: padIdx % 2 === 0
          ? `${locSelectSound[currentLang] || locSelectSound['en']} "${padItem.translit || padItem.sound || padItem.name || padItem.char}"`
          : (locWhatHear[currentLang] || locWhatHear['en']),
        targetChar: padItem.char,
        targetSound: padItem.sound || padItem.translit || padItem.name,
        options: padOptions
      });
      padIdx += 1;
    }

    setLessonQueue(exercises);
    setCurrentExerciseIdx(0);
    setSelectedOptionId(null);
    setFeedbackStatus('idle');
    setHasTraced(false);
    setMatchedPairIds([]);
    setSelectedPairLeft(null);
    setSelectedPairRight(null);
    setLessonCompleted(false);
    setActiveLesson(true);
  };

  const currentExercise = lessonQueue[currentExerciseIdx];

  // Auto speak on exercise start
  useEffect(() => {
    if (!activeLesson || !currentExercise) return;
    setSelectedOptionId(null);
    setFeedbackStatus('idle');
    setHasTraced(false);
    setMatchedPairIds([]);
    setSelectedPairLeft(null);
    setSelectedPairRight(null);
    setDrawnPointsCount(0);

    if (currentExercise.type === 'listen_choice' && currentExercise.targetChar) {
      setTimeout(() => {
        speakText(currentExercise.targetChar!, currentCourse.id, false, user.preferredVoice, user.voiceProvider);
      }, 300);
    }
  }, [currentExerciseIdx, activeLesson]);

  // Trace Canvas Setup
  useEffect(() => {
    if (!activeLesson || currentExercise?.type !== 'trace') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    ctx.clearRect(0, 0, rect.width, rect.height);
  }, [activeLesson, currentExercise?.type, currentExercise?.targetChar]);

  // Canvas Drawing Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!requireOnline()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = '#1CB0F6';
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    triggerHapticFeedback('light');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();

    setDrawnPointsCount(prev => {
      const next = prev + 1;
      if (next > 15 && !hasTraced) {
        setHasTraced(true);
        triggerHapticFeedback('medium');
      }
      return next;
    });
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    playSound('click');
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    setDrawnPointsCount(0);
    setHasTraced(false);
  };

  // Pair Matching Logic
  const handleSelectLeftPair = (id: string) => {
    if (!requireOnline()) return;
    if (matchedPairIds.includes(id)) return;
    playSound('click');
    setSelectedPairLeft(id);

    if (selectedPairRight) {
      checkPairMatch(id, selectedPairRight);
    }
  };

  const handleSelectRightPair = (id: string) => {
    if (!requireOnline()) return;
    if (matchedPairIds.includes(id)) return;
    playSound('click');
    setSelectedPairRight(id);

    if (selectedPairLeft) {
      checkPairMatch(selectedPairLeft, id);
    }
  };

  const checkPairMatch = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      playSound('correct');
      triggerHapticFeedback('correct');
      const newMatched = [...matchedPairIds, leftId];
      setMatchedPairIds(newMatched);
      setSelectedPairLeft(null);
      setSelectedPairRight(null);

      if (currentExercise?.pairs && newMatched.length === currentExercise.pairs.length) {
        setFeedbackStatus('correct');
      }
    } else {
      playSound('wrong');
      triggerHapticFeedback('wrong');
      setPairMismatch(true);
      setTimeout(() => {
        setPairMismatch(false);
        setSelectedPairLeft(null);
        setSelectedPairRight(null);
      }, 500);
    }
  };

  // Check Answer Handler
  const handleCheckAnswer = () => {
    if (!currentExercise) return;

    if (currentExercise.type === 'trace') {
      playSound('correct');
      triggerHapticFeedback('correct');
      setFeedbackStatus('correct');
      if (currentExercise.targetChar) {
        updateLetterMastery(currentExercise.targetChar, 35);
      }
      return;
    }

    if (currentExercise.type === 'match_pairs') {
      playSound('correct');
      triggerHapticFeedback('correct');
      setFeedbackStatus('correct');
      return;
    }

    const selectedOpt = currentExercise.options?.find(o => o.id === selectedOptionId);
    if (selectedOpt?.isCorrect) {
      playSound('correct');
      triggerHapticFeedback('correct');
      setFeedbackStatus('correct');
      if (currentExercise.targetChar) {
        updateLetterMastery(currentExercise.targetChar, 25);
      }
    } else {
      playSound('wrong');
      triggerHapticFeedback('wrong');
      setFeedbackStatus('wrong');
    }
  };

  // Next / Continue Exercise
  const handleContinueExercise = () => {
    if (!requireOnline()) return;
    playSound('click');
    setFeedbackStatus('idle');
    setSelectedOptionId(null);
    if (currentExerciseIdx + 1 < lessonQueue.length) {
      setCurrentExerciseIdx(prev => prev + 1);
    } else {
      // Lesson Complete!
      playSound('success');
      triggerHapticFeedback('success');
      const completionBonus = difficultyLevel === 'hard' ? 40 : difficultyLevel === 'medium' ? 32 : 25;
      const updatedUser = { ...user, xp: user.xp + completionBonus };
      setUser(updatedUser);
      if (onSaveProgress) onSaveProgress(updatedUser);
      setLessonCompleted(true);
      setSelectedLetter(null);
    }
  };

  // Skip Exercise
  const handleSkipExercise = () => {
    if (!requireOnline()) return;
    playSound('click');
    triggerHapticFeedback('light');
    setFeedbackStatus('idle');
    setSelectedOptionId(null);
    if (currentExerciseIdx + 1 < lessonQueue.length) {
      setCurrentExerciseIdx(prev => prev + 1);
    } else {
      handleContinueExercise();
    }
  };

  // Format Dual Case for card (keep Klingon case-sensitive characters single, e.g. Q vs q)
  const formatLetterDisplay = (char: string) => {
    if (currentCourse.id === 'tlh') {
      return char;
    }
    if (char.length === 1 && char.toUpperCase() !== char.toLowerCase()) {
      return `${char.toUpperCase()} ${char.toLowerCase()}`;
    }
    return char;
  };

  // Dedicated font typography classes for Chinese, Japanese, Arabic, High Valyrian, Klingon, and Church Slavonic
  const getScriptFontClass = (courseId: string) => {
    if (courseId === 'zh') return 'font-chinese';
    if (courseId === 'ja') return 'font-japanese';
    if (courseId === 'ar') return 'font-arabic';
    if (courseId === 'hv') return 'font-valyrian';
    if (courseId === 'tlh') return 'font-klingon';
    if (courseId === 'cu') return slavonicFontMode === 'kuhlenbach' ? 'font-kuhlenbach' : 'font-slavonic';
    return '';
  };

  // Categorized course lists
  const cisCoursesList = useMemo(() => {
    const cisIds = ['be', 'uk', 'kk', 'uz', 'ky', 'tg', 'tk', 'hy', 'ka', 'az', 'mo', 'lt', 'lv', 'et'];
    return allCourses.filter(c => cisIds.includes(c.id));
  }, [allCourses]);

  const russiaCoursesList = useMemo(() => {
    return allCourses.filter(c => 
      c.id === 'ru' || 
      c.id === 'tab' || 
      c.id.startsWith('rep_') || 
      c.id.startsWith('krai_') || 
      c.id.startsWith('obl_') || 
      (c.flagCode === 'ru' && c.id !== 'tab')
    );
  }, [allCourses]);

  const worldCoursesList = useMemo(() => {
    const nonLanguageIds = ['chess', 'math', 'music'];
    const cisIds = ['be', 'uk', 'kk', 'uz', 'ky', 'tg', 'tk', 'hy', 'ka', 'az', 'mo', 'lt', 'lv', 'et'];
    return allCourses.filter(c => 
      !nonLanguageIds.includes(c.id) && 
      !cisIds.includes(c.id) && 
      c.id !== 'ru' && 
      c.id !== 'tab' && 
      !c.id.startsWith('rep_') && 
      !c.id.startsWith('krai_') && 
      !c.id.startsWith('obl_')
    );
  }, [allCourses]);

  const easiestCoursesList = useMemo(() => {
    const easyIds = ['eo', 'id', 'es', 'it'];
    return allCourses.filter(c => easyIds.includes(c.id));
  }, [allCourses]);

  const hardestCoursesList = useMemo(() => {
    const hardIds = ['tab', 'hu', 'eu', 'fi', 'nv', 'is', 'pl', 'ja', 'zh', 'ar', 'ko'];
    return allCourses.filter(c => hardIds.includes(c.id));
  }, [allCourses]);

  const betaCoursesList = useMemo(() => {
    return allCourses.filter(c => c.isBeta || ['eo', 'la', 'sv', 'no', 'tt', 'hv', 'tlh', 'yi', 'cu', 'logic', 'physics', 'astronomy', 'finance'].includes(c.id));
  }, [allCourses]);

  const isNonLanguage = ['chess', 'math', 'music', 'coding', 'art'].includes(currentCourse.id) || ['chess', 'math', 'music', 'coding', 'art'].includes(currentCourse.flagCode) || isBetaNonLanguageCourse(currentCourse.id);
  const isBetaNonLangSelected = isBetaNonLanguageCourse(currentCourse.id);

  if (isNonLanguage) {
    return (
      <div className={`min-h-screen w-full ${isLightMode ? 'bg-[#F7F9FA] text-slate-900' : 'bg-[#131F24] text-white'} flex flex-col items-center justify-center p-4 sm:p-6 font-din relative`}>
        <div className={`max-w-md w-full rounded-3xl p-6 sm:p-8 border-2 shadow-2xl text-center space-y-5 ${isLightMode ? 'bg-white border-slate-300' : 'bg-[#182329] border-gray-700'}`}>
          <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-500/20 border-2 border-amber-500/40 flex items-center justify-center text-4xl shadow-inner">
            {isBetaNonLangSelected ? '🚫' : '🔒'}
          </div>
          
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
              {isBetaNonLangSelected
                ? (user.language === 'ru' ? '🚫 Раздел «Письмо» не доступен • 🧪 Бета Не Язык' : '🚫 Writing Section Unavailable • 🧪 Beta Non-Language')
                : (user.language === 'ru' ? 'Раздел недоступен' : 'Section unavailable')}
            </span>
            <h2 className="text-2xl font-black mt-3">
              {isBetaNonLangSelected
                ? (user.language === 'ru' ? 'Раздел «Письмо» не доступен для Курс-Бета Не Язык' : 'Writing Section Unavailable for Beta Non-Language Courses')
                : (user.language === 'ru' ? 'Раздел «Письма» доступен только для языковых курсов' : 'Letters section is only available for language courses')}
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 font-medium mt-2 leading-relaxed">
              {isBetaNonLangSelected
                ? (user.language === 'ru'
                  ? `Курс «${currentCourse.localName || currentCourse.name}» относится к разделу «Бета Не Язык» (в предмете нет алфавита и букв — раздел «Письмо» не доступен). Сам Курс-Бета Не Язык будет доступен 5 декабря 2026 год.`
                  : `The course "${currentCourse.name}" is in the "Beta Non-Language" track (no alphabet or letters, so the Writing section is unavailable).`)
                : (user.language === 'ru'
                  ? `Курс «${currentCourse.localName || currentCourse.name}» относится к разделу «Предметы & Игры» (не языковой курс). В данном предмете нет алфавита или букв.`
                  : `The course "${currentCourse.name}" is a special subject/game (non-language). Letters and alphabets are only available for language courses.`)}
            </p>
          </div>

          <div className="flex flex-col space-y-2.5 pt-2">
            <button
              onClick={() => {
                playSound('click');
                setShowCoursePickerModal(true);
              }}
              className="w-full py-3.5 px-4 bg-duo-green hover:bg-duo-greenDark text-white font-black text-xs uppercase tracking-wider rounded-2xl border-b-4 border-emerald-800 active:border-b-0 active:translate-y-1 transition-all shadow-lg cursor-pointer"
            >
              🌍 {user.language === 'ru' ? 'Выбрать языковой курс' : 'Choose a language course'}
            </button>
            {onBackToPath && (
              <button
                onClick={() => {
                  playSound('click');
                  onBackToPath();
                }}
                className="w-full py-3 px-4 bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-xs uppercase tracking-wider rounded-2xl border border-gray-700 transition-all cursor-pointer"
              >
                ← {user.language === 'ru' ? 'Вернуться к урокам курса' : 'Back to course lessons'}
              </button>
            )}
          </div>
        </div>

        {/* Modal Course Picker */}
        {showCoursePickerModal && (
          <div className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-[#182329] border-2 border-gray-700 rounded-3xl p-6 max-w-lg w-full shadow-2xl max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <AlphabetIcon className="w-6 h-6 text-duo-blue" />
                  <h3 className="text-xl font-black text-white">
                    {user.language === 'ru' ? 'Выберите язык курса' : 'Choose Course Language'}
                  </h3>
                </div>
                <button
                  onClick={() => setShowCoursePickerModal(false)}
                  className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-800 cursor-pointer"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Tabs: CIS vs Russia Regions vs World vs Easiest vs Hardest vs Beta */}
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5 rounded-2xl bg-gray-800/80 p-1 mb-4">
                <button
                  onClick={() => {
                    playSound('click');
                    setCourseCategoryTab('cis');
                  }}
                  className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                    courseCategoryTab === 'cis' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🏛️ {user.language === 'ru' ? 'СНГ' : 'CIS'}
                </button>
                <button
                  onClick={() => {
                    playSound('click');
                    setCourseCategoryTab('russia');
                  }}
                  className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                    courseCategoryTab === 'russia' ? 'bg-rose-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🇷🇺 {user.language === 'ru' ? 'РФ' : 'Russia'}
                </button>
                <button
                  onClick={() => {
                    playSound('click');
                    setCourseCategoryTab('world');
                  }}
                  className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                    courseCategoryTab === 'world' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🌍 {user.language === 'ru' ? 'Мир' : 'World'}
                </button>
                <button
                  onClick={() => {
                    playSound('click');
                    setCourseCategoryTab('easiest');
                  }}
                  className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                    courseCategoryTab === 'easiest' ? 'bg-amber-500 text-black shadow-md font-bold' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🏆 {user.language === 'ru' ? 'Лёгкие' : 'Easy'}
                </button>
                <button
                  onClick={() => {
                    playSound('click');
                    setCourseCategoryTab('hardest');
                  }}
                  className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                    courseCategoryTab === 'hardest' ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🔥 {user.language === 'ru' ? 'Сложные' : 'Hard'}
                </button>
                <button
                  onClick={() => {
                    playSound('click');
                    setCourseCategoryTab('beta');
                  }}
                  className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                    courseCategoryTab === 'beta' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md ring-1 ring-purple-400/50' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🧪 {user.language === 'ru' ? 'Бета' : 'Beta'}
                </button>
              </div>

              {/* Course Grid */}
              <div className="overflow-y-auto space-y-2 pr-1 flex-1">
                {(
                  courseCategoryTab === 'cis' 
                    ? cisCoursesList 
                    : courseCategoryTab === 'russia'
                    ? russiaCoursesList
                    : courseCategoryTab === 'world'
                    ? worldCoursesList
                    : courseCategoryTab === 'easiest'
                    ? easiestCoursesList
                    : courseCategoryTab === 'hardest'
                    ? hardestCoursesList
                    : betaCoursesList
                ).map(c => {
                  return (
                    <button
                      key={c.id}
                      onClick={() => {
                        playSound('select');
                        if (onSwitchCourse) onSwitchCourse(c);
                        setShowCoursePickerModal(false);
                      }}
                      className="w-full p-3.5 rounded-2xl flex items-center justify-between border-2 transition-all cursor-pointer bg-gray-800/60 border-gray-700/60 hover:bg-gray-750 hover:border-gray-600 text-gray-300"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">
                          {BETA_NON_LANGUAGE_COURSES.find((b) => b.id === c.id)?.icon || c.flagCode || '🌐'}
                        </span>
                        <div className="text-left">
                          <span className="font-black text-sm block text-white">
                            {getCourseDisplayName(c)}
                          </span>
                          <span className="text-xs text-gray-400 font-bold">
                            {c.name}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs bg-duo-green/20 text-duo-green font-black px-2.5 py-1 rounded-lg">
                        {user.language === 'ru' ? 'Выбрать' : 'Select'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (isNonLangCourse) {
    const isBetaNonLang = isBetaNonLanguageCourse(currentCourse.id);
    return (
      <div className={`min-h-screen w-full flex flex-col items-center justify-center p-6 text-center space-y-5 ${isLightMode ? 'bg-[#F7F9FA] text-slate-900' : 'bg-[#131F24] text-white'}`}>
        <div className="w-20 h-20 rounded-3xl bg-amber-500/20 border-2 border-amber-500/50 flex items-center justify-center text-4xl shadow-xl">
          {isBetaNonLang ? '🚫' : '🔒'}
        </div>
        <div className="space-y-2 max-w-md">
          <h2 className="text-2xl font-black">
            {isBetaNonLang
              ? (user.language === 'ru' ? 'Раздел «Письмо» не доступен для Курс-Бета Не Язык' : 'Letters Section Unavailable for Beta Non-Language')
              : (user.language === 'ru' ? 'Раздел «Письмо» доступен только для языковых курсов' : 'Writing Section Only for Language Courses')}
          </h2>
          <p className="text-sm font-bold text-gray-400 leading-relaxed">
            {isBetaNonLang
              ? (user.language === 'ru'
                  ? `Курс «${currentCourse.localName || currentCourse.name}» относится к разделу «Бета Не Язык» (нет алфавита и букв). Сам Курс-Бета Не Язык будет доступен 5 декабря 2026 год.`
                  : `The course "${currentCourse.name}" belongs to "Beta Non-Language" (no alphabet or letters). Access unlocks on December 5, 2026.`)
              : (user.language === 'ru'
                  ? `Курс «${currentCourse.localName || currentCourse.name}» относится к разделу «Предметы & Игры» (не языковой курс). В данном предмете нет алфавита или букв.`
                  : `The course "${currentCourse.name}" belongs to "Subjects & Games" (non-language course). There is no alphabet or letters in this subject.`)}
          </p>
        </div>
        {onBackToPath && (
          <button
            type="button"
            onClick={onBackToPath}
            className="px-8 py-3.5 rounded-2xl bg-duo-green hover:brightness-110 text-white font-black text-sm uppercase tracking-wider border-b-4 border-duo-greenDark active:border-b-0 active:translate-y-1 transition-all cursor-pointer shadow-lg"
          >
            {user.language === 'ru' ? '← Назад к курсу' : '← Back to Course'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={`min-h-screen w-full ${isLightMode ? 'bg-[#F7F9FA] text-slate-900' : 'bg-[#131F24] text-white'} selection:bg-duo-blue/30 pb-28 md:pb-12 transition-colors`}>
      {!isOnline && (
        <div className="max-w-4xl mx-auto px-4 pt-4">
          <div className="bg-amber-500/15 border border-amber-500/40 text-amber-200 px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between shadow-lg">
            <span className="flex items-center gap-2">
              <span className="text-base">⚡</span>
              <span>{user.language === 'ru' ? 'Офлайн-режим: обучение письму и аудио работают локально, прогресс синхронизируется при появлении сети.' : 'Offline mode: writing & audio practice work locally and sync when reconnected.'}</span>
            </span>
          </div>
        </div>
      )}
      
      {/* ========================================================================= */}
      {/* 1. LESSON COMPLETE CELEBRATION SCREEN (With Post-Lesson Modes)            */}
      {/* ========================================================================= */}
      {activeLesson && lessonCompleted ? (
        <div className="max-w-2xl mx-auto min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 animate-in fade-in zoom-in-95 duration-200">
          <div className={`w-full rounded-3xl p-6 sm:p-8 border-2 shadow-2xl space-y-6 text-center ${isLightMode ? 'bg-white border-slate-300' : 'bg-[#182329] border-emerald-500/50'}`}>
            <div className="flex flex-col items-center space-y-3">
              <div className="w-20 h-20 rounded-3xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-4xl shadow-lg">
                🏆
              </div>
              <div className="flex items-center gap-2 flex-wrap justify-center">
                <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow">
                  +{difficultyLevel === 'hard' ? 40 : difficultyLevel === 'medium' ? 32 : 25} XP
                </span>
                <span className={`px-3 py-1 rounded-full font-black text-xs uppercase tracking-wider shadow ${
                  difficultyLevel === 'hard'
                    ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white'
                    : difficultyLevel === 'medium'
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950'
                    : 'bg-emerald-500 text-slate-950'
                }`}>
                  {difficultyLevel === 'hard'
                    ? (user.language === 'ru' ? '🔥 Сложный уровень' : '🔥 Hard Level')
                    : difficultyLevel === 'medium'
                    ? (user.language === 'ru' ? '⚡ Средний уровень' : '⚡ Medium Level')
                    : (user.language === 'ru' ? '🌱 Лёгкий уровень' : '🌱 Easy Level')}
                </span>
              </div>
              <h2 className={`text-2xl sm:text-3xl font-black ${isLightMode ? 'text-slate-900' : 'text-white'}`}>
                {user.language === 'ru' ? 'Урок завершён!' : 'Lesson Complete!'}
              </h2>
              <p className={`text-xs sm:text-sm font-bold ${isLightMode ? 'text-slate-600' : 'text-gray-300'}`}>
                {user.language === 'ru'
                  ? 'Выберите следующий шаг после окончания урока:'
                  : 'Choose your next practice step after finishing the lesson:'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 text-left">
              <button
                type="button"
                onClick={() => {
                  setActiveLesson(false);
                  setLessonCompleted(false);
                  handleSelectSectionTab('words');
                }}
                className="w-full p-4 rounded-2xl bg-emerald-600/20 hover:bg-emerald-600/30 border-2 border-emerald-500/60 flex items-center justify-between gap-3 transition-all cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">📖</span>
                  <div className="min-w-0">
                    <div className={`font-black text-sm ${isLightMode ? 'text-emerald-900' : 'text-emerald-300'}`}>
                      {user.language === 'ru' ? 'Слово (не буква на слово)' : 'Words (Full Words, Beyond Letters)'}
                    </div>
                    <div className={`text-xs font-medium ${isLightMode ? 'text-slate-600' : 'text-gray-300'}`}>
                      {user.language === 'ru' ? 'Изучайте целые слова курса и собирайте их по буквам' : 'Master full authentic words and letter assembly'}
                    </div>
                  </div>
                </div>
                <span className="text-emerald-400 font-black text-sm shrink-0">→</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveLesson(false);
                  setLessonCompleted(false);
                  handleSelectSectionTab('illusion');
                }}
                className="w-full p-4 rounded-2xl bg-purple-600/20 hover:bg-purple-600/30 border-2 border-purple-500/60 flex items-center justify-between gap-3 transition-all cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">🌀</span>
                  <div className="min-w-0">
                    <div className={`font-black text-sm ${isLightMode ? 'text-purple-900' : 'text-purple-300'}`}>
                      {user.language === 'ru' ? 'Звуковая Иллюзия: ЧТО РЕАЛЬНО, А ЧТО НЕТ?' : 'Sound Illusion: WHAT IS REAL & WHAT IS NOT?'}
                    </div>
                    <div className={`text-xs font-medium ${isLightMode ? 'text-slate-600' : 'text-gray-300'}`}>
                      {user.language === 'ru' ? 'Психоакустика: что слышит мозг против звуковой волны' : 'Psychoacoustics lab and acoustic reality quiz'}
                    </div>
                  </div>
                </div>
                <span className="text-purple-400 font-black text-sm shrink-0">→</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveLesson(false);
                  setLessonCompleted(false);
                  handleSelectSectionTab('audio');
                }}
                className="w-full p-4 rounded-2xl bg-sky-600/20 hover:bg-sky-600/30 border-2 border-sky-500/60 flex items-center justify-between gap-3 transition-all cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">🎧</span>
                  <div className="min-w-0">
                    <div className={`font-black text-sm ${isLightMode ? 'text-sky-900' : 'text-sky-300'}`}>
                      {user.language === 'ru' ? 'Аудио: ЧТО ВЫ УСЛЫШАЛИ?' : 'Audio: WHAT DID YOU HEAR?'}
                    </div>
                    <div className={`text-xs font-medium ${isLightMode ? 'text-slate-600' : 'text-gray-300'}`}>
                      {user.language === 'ru' ? 'Тренировка восприятия речи на слух с замедлением 0.75x' : 'Listening discrimination practice with 0.75x playback'}
                    </div>
                  </div>
                </div>
                <span className="text-sky-400 font-black text-sm shrink-0">→</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => startLetterLesson()}
                className="py-3.5 px-4 bg-gray-800 hover:bg-gray-700 text-white font-black text-xs uppercase tracking-wider rounded-2xl border-b-4 border-gray-950 active:border-b-0 active:translate-y-1 transition-all cursor-pointer"
              >
                {user.language === 'ru' ? 'Повторить урок' : 'Practice Again'}
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setActiveLesson(false);
                  setLessonCompleted(false);
                }}
                className="py-3.5 px-4 bg-[#58CC02] hover:brightness-110 text-white font-black text-xs uppercase tracking-wider rounded-2xl border-b-4 border-[#46A302] active:border-b-0 active:translate-y-1 transition-all shadow-lg cursor-pointer"
              >
                {user.language === 'ru' ? 'ПРОДОЛЖИТЬ' : 'CONTINUE'}
              </button>
            </div>
          </div>
        </div>
      ) : activeLesson && currentExercise ? (
        <div className="max-w-2xl mx-auto min-h-screen flex flex-col justify-between p-4 sm:p-6 animate-in fade-in zoom-in-95 duration-200">
          
          {/* Top Bar: Close, Skip, Progress, Energy, Hearts */}
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center space-x-1.5 shrink-0">
              <button
                onClick={() => {
                  playSound('click');
                  setActiveLesson(false);
                }}
                className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                title={user.language === 'ru' ? 'Выйти' : 'Quit'}
              >
                <CloseIcon className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={handleSkipExercise}
                className="px-2.5 py-1 bg-gray-800/90 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-700 rounded-xl font-black text-xs uppercase tracking-wider flex items-center space-x-1 cursor-pointer transition-all active:scale-95 shadow-sm"
                title={user.language === 'ru' ? 'Пропустить упражнение' : 'Skip exercise'}
              >
                <span>⏭️</span>
                <span className="hidden sm:inline">{user.language === 'ru' ? 'Пропустить' : 'Skip'}</span>
              </button>
            </div>

            {/* Green Animated Progress Bar */}
            <div className="flex-1 bg-gray-800 h-3.5 rounded-full overflow-hidden border border-gray-700">
              <div 
                className="bg-[#58CC02] h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${((currentExerciseIdx + 1) / lessonQueue.length) * 100}%` }}
              />
            </div>

            {/* Stats Indicators */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1 text-duo-orange font-black text-sm">
                <LightningIcon className="w-5 h-5 animate-pulse" />
                <span>{user.energy || 25}</span>
              </div>
              <div className="flex items-center space-x-1 text-duo-red font-black text-sm">
                <InfiniteHeartIcon className="w-5 h-5" />
                <span>∞</span>
              </div>
            </div>
          </div>

          {/* Active Klingon Voice & Audio-File Bar inside Writing Lesson */}
          {currentCourse.id === 'tlh' && (
            <div className="mb-4 p-2.5 bg-[#182329] border border-purple-500/40 rounded-2xl flex flex-wrap items-center justify-between gap-2 shadow">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSwitchKlingonSpeechMode('hol', currentExercise.targetChar || currentExercise.targetWord || 'nuqneH')}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                    klingonSpeechMode !== 'client'
                      ? 'bg-indigo-600/85 border-indigo-400 text-white shadow'
                      : 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-indigo-200'
                  }`}
                  title="hol.kag.org (https://hol.kag.org/sentence/nuqneH)"
                >
                  🎧 hol.kag.org
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchKlingonSpeechMode('client', currentExercise.targetChar || currentExercise.targetWord || 'nuqneH')}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                    klingonSpeechMode === 'client'
                      ? 'bg-sky-600/80 border-sky-400 text-white shadow'
                      : 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-sky-200'
                  }`}
                  title="SAM Software Automatic Mouth (https://discordier.github.io/sam/)"
                >
                  🔊 SAM Speech
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <a
                  href={getKlingonSentencePlayerUrl(currentExercise.targetChar || currentExercise.targetWord || 'nuqneH')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded-xl text-[10px] font-black bg-indigo-950/70 hover:bg-indigo-800 border border-indigo-500/40 text-indigo-300 hover:text-white transition-colors"
                  title="https://hol.kag.org/sentence/nuqneH"
                >
                  hol.kag.org ↗
                </a>
                <button
                  type="button"
                  onClick={() => {
                    if (!requireOnline()) return;
                    playSound('click');
                    void downloadKlingonAudioFile(
                      currentExercise.targetChar || currentExercise.targetWord || 'nuqneH',
                      false,
                      klingonSpeechMode
                    ).catch(() => {});
                  }}
                  className="px-2.5 py-1 rounded-xl text-[10px] font-black bg-gray-800 hover:bg-gray-700 text-emerald-300 border border-emerald-500/40 transition-colors cursor-pointer"
                  title={user.language === 'ru' ? 'Скачать аудио-файл клингонский' : 'Download Klingon audio file'}
                >
                  💾 {user.language === 'ru' ? 'Аудио-файл' : 'Audio File'}
                </button>
              </div>
            </div>
          )}

          {/* Exercise Content Area */}
          <div className="flex-1 flex flex-col justify-center my-auto py-4">

            {/* Hard Exercise Header Badge (Screenshot 6) */}
            {currentExercise.isHard && (
              <div className="flex items-center space-x-2 text-duo-red font-black text-xs uppercase tracking-widest mb-3 animate-bounce">
                <DumbbellIcon className="w-5 h-5" />
                <span>{user.language === 'ru' ? 'Сложное упражнение' : 'Hard Exercise'}</span>
              </div>
            )}

            {/* Exercise Title */}
            <h2 className="text-2xl sm:text-3xl font-black mb-6 leading-tight">
              {currentExercise.title}
            </h2>

            {/* ================================================================= */}
            {/* EXERCISE 1: TRACE THE CHARACTER (Screenshot 2)                    */}
            {/* ================================================================= */}
            {currentExercise.type === 'trace' && (
              <div className="flex flex-col items-center">
                {/* Audio Badge */}
                <div className="flex items-center space-x-3 self-start mb-6">
                  <button
                    onClick={() => handlePlayLetterAudio(currentExercise.targetChar || '')}
                    className="w-14 h-14 bg-duo-blue hover:bg-[#1899D6] active:scale-95 text-white rounded-2xl flex items-center justify-center shadow-md transition-all cursor-pointer"
                  >
                    <VolumeIcon className="w-7 h-7" />
                  </button>
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase block">
                      {currentExercise.subtitle}
                    </span>
                    <span className={`text-2xl font-black text-white ${getScriptFontClass(currentCourse.id)}`}>
                      {currentExercise.targetChar}
                    </span>
                  </div>
                </div>

                {/* Tracing Canvas with Coordinate Crosshairs and Stroke Direction Arrow */}
                <div className="relative w-72 h-72 sm:w-80 sm:h-80 bg-[#182329] border-2 border-gray-800 rounded-3xl overflow-hidden flex items-center justify-center shadow-2xl">
                  
                  {/* Dashed Crosshairs Axis */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="w-full h-0 border-t-2 border-dashed border-gray-700/60 absolute top-1/2 -translate-y-1/2" />
                    <div className="h-full w-0 border-l-2 border-dashed border-gray-700/60 absolute left-1/2 -translate-x-1/2" />
                  </div>

                  {/* Character Ghost Background Template */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                    <span className={`text-[13rem] font-black text-[#2B3840] leading-none ${getScriptFontClass(currentCourse.id)}`}>
                      {currentExercise.targetChar}
                    </span>
                  </div>

                  {/* Animated Stroke Direction Arrow Indicator (Screenshot 2) */}
                  {!hasTraced && (
                    <div className="absolute top-12 right-16 sm:right-20 pointer-events-none animate-bounce z-10 flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-duo-blue flex items-center justify-center text-white font-black text-sm shadow-lg">
                        ↓
                      </div>
                      <div className="w-0.5 h-12 border-l-2 border-dashed border-duo-blue" />
                    </div>
                  )}

                  {/* User Tracing Canvas */}
                  <canvas
                    ref={canvasRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    className="relative z-20 w-full h-full cursor-crosshair touch-none"
                  />

                  {/* Clear Button */}
                  <button
                    onClick={clearCanvas}
                    className="absolute bottom-3 right-3 z-30 p-2 bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white rounded-xl text-xs flex items-center space-x-1 cursor-pointer"
                    title={user.language === 'ru' ? 'Очистить' : 'Clear'}
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>

                {/* Brush Size Adjustment Toolbar (+ and -) */}
                <div className="mt-3 flex items-center justify-center space-x-2 bg-gray-800/90 border border-gray-700/80 px-3 py-1.5 rounded-2xl shadow-md">
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      const newSize = Math.max(4, brushSize - 2);
                      setBrushSize(newSize);
                      setUser(prev => ({ ...prev, handwritingBrushSize: newSize }));
                    }}
                    className="w-8 h-8 rounded-xl bg-gray-700 hover:bg-gray-600 text-white font-black text-lg flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                    title={user.language === 'ru' ? 'Уменьшить толщину кисти (-)' : 'Decrease brush size (-)'}
                  >
                    -
                  </button>

                  <div className="flex items-center space-x-2 px-2" title={user.language === 'ru' ? `Размер кисти: ${brushSize}px` : `Brush size: ${brushSize}px`}>
                    <div
                      className="rounded-full bg-duo-blue shadow-sm transition-all"
                      style={{ width: `${Math.min(18, Math.max(6, brushSize))}px`, height: `${Math.min(18, Math.max(6, brushSize))}px` }}
                    />
                    <span className="text-xs font-black font-mono text-duo-blue">{brushSize}px</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      const newSize = Math.min(36, brushSize + 2);
                      setBrushSize(newSize);
                      setUser(prev => ({ ...prev, handwritingBrushSize: newSize }));
                    }}
                    className="w-8 h-8 rounded-xl bg-duo-blue hover:bg-[#1899D6] text-white font-black text-lg flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                    title={user.language === 'ru' ? 'Увеличить толщину кисти (+)' : 'Increase brush size (+)'}
                  >
                    +
                  </button>
                </div>

                <p className="text-xs text-gray-400 font-bold mt-2">
                  {user.language === 'ru' ? 'Проведите пальцем или мышкой по контуру буквы' : 'Trace along the character outline'}
                </p>
              </div>
            )}

            {/* ================================================================= */}
            {/* EXERCISE 2: SELECT CHARACTER FOR SOUND (Screenshot 3)             */}
            {/* ================================================================= */}
            {currentExercise.type === 'select_sound' && currentExercise.options && (
              <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto w-full">
                {currentExercise.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        playSound('select');
                        triggerHapticFeedback('light');
                        setSelectedOptionId(opt.id);
                        speakText(opt.text, currentCourse.id, false, user.preferredVoice, user.voiceProvider);
                      }}
                      className={`h-36 sm:h-44 rounded-3xl flex items-center justify-center font-black px-3 text-center break-words ${opt.text.length > 3 ? 'text-xl sm:text-2xl' : 'text-4xl sm:text-5xl'} transition-all border-b-4 active:border-b-2 active:translate-y-0.5 cursor-pointer ${getScriptFontClass(currentCourse.id)} ${
                        isSelected
                          ? 'bg-[#182329] border-duo-blue ring-4 ring-duo-blue/30 text-duo-blue'
                          : 'bg-[#182329] border-gray-800 hover:border-gray-700 text-white hover:bg-[#1E2B33]'
                      }`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>
            )}

            {/* ================================================================= */}
            {/* EXERCISE 3: WHAT DO YOU HEAR? (Screenshot 4)                      */}
            {/* ================================================================= */}
            {currentExercise.type === 'listen_choice' && currentExercise.options && (
              <div className="flex flex-col items-center">
                {/* Giant Speaker Play Button */}
                <button
                  onClick={() => handlePlayLetterAudio(currentExercise.targetChar || '')}
                  className="w-28 h-28 sm:w-36 sm:h-36 bg-duo-blue hover:bg-[#1899D6] active:scale-95 text-white rounded-3xl flex items-center justify-center shadow-2xl mb-8 transition-all cursor-pointer group"
                >
                  <VolumeIcon className="w-14 h-14 group-hover:scale-110 transition-transform" />
                </button>

                {/* 2x2 Option Grid */}
                <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto w-full mb-4">
                  {currentExercise.options.map((opt) => {
                    const isSelected = selectedOptionId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => {
                          playSound('select');
                          triggerHapticFeedback('light');
                          setSelectedOptionId(opt.id);
                        }}
                        className={`h-28 sm:h-32 rounded-3xl flex flex-col items-center justify-center font-black px-3 text-center break-words ${opt.text.length > 3 ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'} transition-all border-b-4 active:border-b-2 active:translate-y-0.5 cursor-pointer ${getScriptFontClass(currentCourse.id)} ${
                          isSelected
                            ? 'bg-[#182329] border-duo-blue ring-4 ring-duo-blue/30 text-duo-blue'
                            : 'bg-[#182329] border-gray-800 hover:border-gray-700 text-white hover:bg-[#1E2B33]'
                        }`}
                      >
                        <span>{opt.text}</span>
                        {currentCourse.id === 'tlh' && (
                          <span className="font-piqad text-base text-purple-300 mt-1">{tlhToPIqaD(opt.text)}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => {
                    playSound('click');
                    setSelectedOptionId(currentExercise.options?.find(o => o.isCorrect)?.id || null);
                  }}
                  className="text-xs font-black text-gray-500 hover:text-gray-300 uppercase tracking-widest mt-2 cursor-pointer"
                >
                  {user.language === 'ru' ? 'СЕЙЧАС НЕ МОГУ СЛУШАТЬ' : "CAN'T LISTEN NOW"}
                </button>
              </div>
            )}

            {/* ================================================================= */}
            {/* EXERCISE 4: TAP THE MATCHING PAIRS (Screenshot 5)                 */}
            {/* ================================================================= */}
            {currentExercise.type === 'match_pairs' && currentExercise.pairs && (
              <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto w-full">
                {/* Left Column (Target Script) */}
                <div className="flex flex-col space-y-3">
                  {currentExercise.pairs.map((p) => {
                    const isMatched = matchedPairIds.includes(p.id);
                    const isSelected = selectedPairLeft === p.id;
                    return (
                      <button
                        key={`left_${p.id}`}
                        disabled={isMatched}
                        onClick={() => handleSelectLeftPair(p.id)}
                        className={`h-20 rounded-2xl flex items-center justify-center font-black text-xl transition-all border-b-4 active:border-b-2 cursor-pointer ${getScriptFontClass(currentCourse.id)} ${
                          isMatched
                            ? 'opacity-30 bg-gray-900 border-transparent text-gray-600 cursor-not-allowed'
                            : isSelected
                            ? 'bg-[#182329] border-duo-blue ring-4 ring-duo-blue/30 text-duo-blue'
                            : pairMismatch && isSelected
                            ? 'bg-red-950 border-red-500 text-red-400 animate-shake'
                            : 'bg-[#182329] border-gray-800 hover:border-gray-700 text-white'
                        }`}
                      >
                        {p.target}
                      </button>
                    );
                  })}
                </div>

                {/* Right Column (Romanized / Translit) */}
                <div className="flex flex-col space-y-3">
                  {[...currentExercise.pairs].sort((a, b) => b.roman.localeCompare(a.roman)).map((p) => {
                    const isMatched = matchedPairIds.includes(p.id);
                    const isSelected = selectedPairRight === p.id;
                    return (
                      <button
                        key={`right_${p.id}`}
                        disabled={isMatched}
                        onClick={() => handleSelectRightPair(p.id)}
                        className={`h-20 rounded-2xl flex items-center justify-center font-black text-xl transition-all border-b-4 active:border-b-2 cursor-pointer ${
                          isMatched
                            ? 'opacity-30 bg-gray-900 border-transparent text-gray-600 cursor-not-allowed'
                            : isSelected
                            ? 'bg-[#182329] border-duo-blue ring-4 ring-duo-blue/30 text-duo-blue'
                            : pairMismatch && isSelected
                            ? 'bg-red-950 border-red-500 text-red-400 animate-shake'
                            : 'bg-[#182329] border-gray-800 hover:border-gray-700 text-white'
                        }`}
                      >
                        {p.roman}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* EXERCISE 5: HARD WORD SELECTION (Screenshot 6)                    */}
            {/* ================================================================= */}
            {currentExercise.type === 'hard_word' && currentExercise.options && (
              <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto w-full">
                {currentExercise.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        playSound('select');
                        triggerHapticFeedback('light');
                        setSelectedOptionId(opt.id);
                      }}
                      className={`h-36 sm:h-44 rounded-3xl flex items-center justify-center font-black text-3xl sm:text-4xl transition-all border-b-4 active:border-b-2 active:translate-y-0.5 cursor-pointer ${getScriptFontClass(currentCourse.id)} ${
                        isSelected
                          ? 'bg-[#182329] border-duo-blue ring-4 ring-duo-blue/30 text-duo-blue'
                          : 'bg-[#182329] border-gray-800 hover:border-gray-700 text-white hover:bg-[#1E2B33]'
                      }`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>
            )}

          </div>

          {/* Bottom Action / Check / Continue Bar */}
          <div className="pt-4 border-t border-gray-800/80">
            {feedbackStatus === 'idle' ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSkipExercise}
                  className="px-5 py-4 rounded-2xl font-black text-xs md:text-sm uppercase tracking-wider border-2 border-gray-700 bg-gray-800/90 hover:bg-gray-700 hover:border-gray-500 text-gray-300 hover:text-white transition-all active:translate-y-1 shadow-md cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                  title={user.language === 'ru' ? 'Пропустить упражнение' : 'Skip exercise'}
                >
                  <span>⏭️</span>
                  <span>{user.language === 'ru' ? 'ПРОПУСТИТЬ' : 'SKIP'}</span>
                </button>
                <button
                  disabled={
                    currentExercise.type === 'trace' 
                      ? !hasTraced 
                      : currentExercise.type === 'match_pairs'
                      ? matchedPairIds.length !== (currentExercise.pairs?.length || 0)
                      : !selectedOptionId
                  }
                  onClick={handleCheckAnswer}
                  className={`flex-1 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all border-b-4 active:border-b-0 active:translate-y-1 shadow-xl cursor-pointer ${
                    (currentExercise.type === 'trace' ? hasTraced : currentExercise.type === 'match_pairs' ? matchedPairIds.length === (currentExercise.pairs?.length || 0) : selectedOptionId)
                      ? 'bg-[#58CC02] hover:bg-[#46A302] text-white border-[#46A302]'
                      : 'bg-gray-800 text-gray-500 border-gray-900 cursor-not-allowed'
                  }`}
                >
                  {user.language === 'ru' ? 'ПРОВЕРИТЬ' : 'CHECK'}
                </button>
              </div>
            ) : (
              <div className={`p-4 rounded-2xl flex items-center justify-between animate-in slide-in-from-bottom-3 duration-200 ${
                feedbackStatus === 'correct' ? 'bg-[#58CC02]/20 border-2 border-[#58CC02]' : 'bg-red-500/20 border-2 border-red-500'
              }`}>
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xl text-white ${
                    feedbackStatus === 'correct' ? 'bg-[#58CC02]' : 'bg-red-500'
                  }`}>
                    {feedbackStatus === 'correct' ? '✓' : '✕'}
                  </div>
                  <div>
                    <h4 className={`font-black text-lg ${feedbackStatus === 'correct' ? 'text-[#58CC02]' : 'text-red-400'}`}>
                      {feedbackStatus === 'correct' 
                        ? (user.language === 'ru' ? 'Отлично!' : 'Nicely done!') 
                        : (user.language === 'ru' ? 'Неправильно' : 'Incorrect')}
                    </h4>
                    {feedbackStatus === 'wrong' && currentExercise.targetChar && (
                      <p className="text-xs text-gray-300 font-bold">
                        {user.language === 'ru' ? 'Правильный ответ: ' : 'Correct answer: '}
                        <span className="text-white font-black">{currentExercise.targetChar}</span>
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={handleContinueExercise}
                  className={`px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest text-white transition-all border-b-4 active:border-b-0 active:translate-y-1 shadow-lg cursor-pointer ${
                    feedbackStatus === 'correct' ? 'bg-[#58CC02] border-[#46A302]' : 'bg-red-500 border-red-700'
                  }`}
                >
                  {user.language === 'ru' ? 'ПРОДОЛЖИТЬ' : 'CONTINUE'}
                </button>
              </div>
            )}
          </div>

        </div>
      ) : (

        /* ========================================================================= */
        /* 2. DUOLINGO LETTERS OVERVIEW HUB (Screenshot 1)                           */
        /* ========================================================================= */
        <div className="max-w-4xl mx-auto p-4 sm:p-6 md:p-8 animate-in fade-in duration-300">
          
          {/* Header Section */}
          <div className="flex flex-col items-center text-center mb-8">
            
            {/* Course Switcher Pill Badge */}
            <button
              onClick={() => {
                playSound('click');
                setShowCoursePickerModal(true);
              }}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-2xl bg-[#182329] hover:bg-[#1E2B33] border-2 border-gray-700/80 hover:border-duo-blue text-white font-black text-xs uppercase tracking-wider mb-4 transition-all shadow-md cursor-pointer group"
            >
              <span className="text-base">{currentCourse.flagCode || '🌐'}</span>
              <span>{getCourseDisplayName(currentCourse)}</span>
              <span className="text-gray-400 group-hover:text-duo-blue transition-colors">▾</span>
            </button>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mb-2">
              {user.language === 'ru' 
                ? `Учим ${getCourseDisplayName(currentCourse)}!` 
                : `Let’s learn ${getCourseDisplayName(currentCourse)}!`}
            </h1>
            
            <p className="text-sm sm:text-base font-bold text-gray-400 max-w-lg">
              {user.language === 'ru'
                ? `Познакомьтесь с письменностью языка ${getCourseDisplayName(currentCourse)}`
                : `Get to know the ${getCourseDisplayName(currentCourse)} writing system`}
            </p>

            {/* Writing Section Banner (Dec 5, 2026 for Church Slavonic 'cu'; Nov 1, 2026 unlocked for others) */}
            {currentCourse.id === 'cu' ? (
              slavonicBannerDismissed ? (
                <div className="mt-2 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setSlavonicBannerDismissed(false);
                      localStorage.removeItem('duo_cu_letters_notice_dismissed');
                    }}
                    className="text-xs font-bold text-amber-300/80 hover:text-amber-200 underline underline-offset-4 transition-colors cursor-pointer py-1 px-2"
                  >
                    {user.language === 'ru'
                      ? `☦️ ${getSlavonicFontMeta(slavonicFontMode).name} — показать панель`
                      : `☦️ ${getSlavonicFontMeta(slavonicFontMode).name} — show panel`}
                  </button>
                </div>
              ) : (
              <div className={`relative w-full max-w-2xl mt-4 p-4 sm:p-5 rounded-3xl border-2 shadow-xl text-left space-y-3 animate-in fade-in ${
                isSlavonicLocked
                  ? 'bg-amber-950/50 border-amber-500/60'
                  : 'bg-emerald-950/40 border-emerald-500/50'
              }`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className={`flex items-center space-x-2 font-black text-xs sm:text-sm uppercase tracking-wider ${
                    isSlavonicLocked ? 'text-amber-300' : 'text-emerald-300'
                  }`}>
                    <span>{isSlavonicLocked ? '🔒' : '🎉'}</span>
                    <span>
                      {user.language === 'ru'
                        ? (isSlavonicLocked
                          ? '5 декабря 2026 год • Раздел «Письмо» и уроки скоро откроются'
                          : '5 декабря 2026 г. • Церковнославянский (Бета) открыт!')
                        : (isSlavonicLocked
                          ? 'Dec 5, 2026 • Writing section and lessons unlock soon'
                          : 'Dec 5, 2026 • Church Slavonic (Beta) Unlocked!')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase border ${
                      isSlavonicLocked
                        ? 'bg-amber-500/20 text-amber-200 border-amber-500/50'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    }`}>
                      {user.language === 'ru'
                        ? (isSlavonicLocked ? `⏳ Осталось дн.: ${daysUntilUnlock}` : '✅ 5 дек. 2026 • Открыто')
                        : (isSlavonicLocked ? `⏳ Days left: ${daysUntilUnlock}` : '✅ Dec 5, 2026 • Open')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSlavonicBannerDismissed(true);
                        localStorage.setItem('duo_cu_letters_notice_dismissed', 'true');
                      }}
                      aria-label={user.language === 'ru' ? 'Закрыть уведомление' : 'Close notification'}
                      title={user.language === 'ru' ? 'Закрыть' : 'Close'}
                      className="w-8 h-8 rounded-xl bg-black/50 hover:bg-black/80 border border-amber-500/40 text-amber-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                    >
                      <CloseIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-xs font-bold text-gray-200">
                  {user.language === 'ru'
                    ? (isSlavonicLocked
                        ? 'Курс Язык Бета «Церковнославянский»: Праславянский • Старославянский (46 букв) • Церковнославянский. Раздел «Письмо» (Буквы, Изучение слов, Аудио: ЧТО ВЫ УСЛЫШАЛИ?) и тренировка во время урока будут доступны 5 декабря 2026 год.'
                        : '✨ Церковнославянский (Словѣ́ньскїй) — Праславянский • Старославянский (46 букв) • Церковнославянский активны!')
                    : (isSlavonicLocked
                        ? 'Beta Language Course "Church Slavonic": Proto-Slavic • Old Church Slavonic (46 letters) • Church Slavonic. Writing & Audio modules unlock Dec 5, 2026.'
                        : '✨ Church Slavonic (Slověnьskъ) — Proto-Slavic • Old Church Slavonic (46 letters) • Church Slavonic active!')}
                </div>

                {/* 3-Stage Slavonic Tradition Selector: Праславянский → Старославянский → Церковнославянский */}
                <div className="p-3 rounded-2xl bg-black/40 border border-amber-500/35 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                      {user.language === 'ru' ? '🕊️ Ступени славянской письменности и языка' : '🕊️ Stages of Slavic Script & Language'}
                    </span>
                    <span className="text-[10px] font-bold text-amber-200/80">
                      {user.language === 'ru' ? getSlavonicStageMeta(slavonicStage).era : getSlavonicStageMeta(slavonicStage).eraEn}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5">
                    {SLAVONIC_LANGUAGE_STAGES.map((st) => {
                      const active = slavonicStage === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            playSound('select');
                            setSlavonicLanguageStage(st.id);
                            setSlavonicStageState(st.id);
                            setSelectedCategoryIdx(st.alphabetTabIndex);
                            setSelectedLetter(null);
                          }}
                          className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-300 shadow-lg'
                              : 'bg-black/40 hover:bg-amber-500/15 text-gray-200 border-white/15'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-black">{user.language === 'ru' ? st.titleRu : st.titleEn}</span>
                            <span className={`text-[9px] font-mono ${active ? 'text-black/80 font-bold' : 'text-amber-300/80'}`}>
                              {user.language === 'ru' ? st.era : st.eraEn}
                            </span>
                          </div>
                          <div className={`text-[10px] mt-0.5 truncate ${active ? 'text-black/85 font-bold' : 'text-gray-400'}`}>
                            {st.nativeSample}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-gray-300 leading-snug">
                    {user.language === 'ru' ? getSlavonicStageMeta(slavonicStage).descriptionRu : getSlavonicStageMeta(slavonicStage).descriptionEn}
                  </p>
                </div>

                {/* Ponomar & All OTF Fonts + Kuhlenbach Block */}
                <div className="p-3 rounded-2xl bg-black/35 border border-amber-500/30 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-2 flex-wrap">
                        <span>{getSlavonicFontMeta(slavonicFontMode).name}</span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/30 text-[9px] font-mono text-amber-200 lowercase">
                          {getSlavonicFontMeta(slavonicFontMode).otfFile}
                        </span>
                      </div>
                      <div className={`${slavonicFontMode === 'kuhlenbach' ? 'font-kuhlenbach' : 'font-slavonic'} text-xl sm:text-2xl text-white mt-0.5`}>
                        {getSlavonicStageMeta(slavonicStage).nativeSample}
                      </div>
                    </div>

                    {/* Interactive OTF & Civil Script Font Switcher */}
                    <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-black/50 border border-indigo-500/40">
                      <select
                        aria-label="Выбрать церковнославянский шрифт OTF"
                        value={slavonicFontMode}
                        onChange={(e) => {
                          const next = e.target.value;
                          if (isValidSlavonicFontMode(next)) {
                            playSound('select');
                            setSlavonicFontMode(next);
                            setSlavonicFontModeState(next);
                          }
                        }}
                        className="bg-slate-900 text-amber-200 border border-amber-500/40 rounded-lg px-2 py-1 text-[10px] font-black outline-none cursor-pointer"
                      >
                        {CHURCH_SLAVONIC_FONT_INFO.categories.map((cat) => {
                          const selectable = cat.fonts.filter((f): f is { id: SlavonicFontMode; name: string; otfFile?: string; description: string } => Boolean(f.id));
                          if (selectable.length === 0) return null;
                          return (
                            <optgroup key={cat.title} label={cat.title}>
                              {selectable.map((f) => (
                                <option key={f.id} value={f.id}>
                                  {f.name}
                                </option>
                              ))}
                            </optgroup>
                          );
                        })}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          playSound('select');
                          setSlavonicFontMode('ponomar');
                          setSlavonicFontModeState('ponomar');
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                          slavonicFontMode === 'ponomar'
                            ? 'bg-amber-500 text-black shadow'
                            : 'bg-transparent text-amber-200/80 hover:text-white'
                        }`}
                        title="Включить шрифт Ponomar-Regular.otf"
                      >
                        <span className="font-ponomar text-xs">А҆</span>
                        <span>Ponomar.otf</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playSound('select');
                          setSlavonicFontMode('kuhlenbach');
                          setSlavonicFontModeState('kuhlenbach');
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                          slavonicFontMode === 'kuhlenbach'
                            ? 'bg-indigo-500 text-white shadow'
                            : 'bg-transparent text-indigo-200/80 hover:text-white'
                        }`}
                        title="Переключить на Гражданский шрифт Петра 1 (Kuhlenbach)"
                      >
                        <span className="font-kuhlenbach text-xs">А</span>
                        <span>Петра 1</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Active Engine Switcher for Church Slavonic */}
                      <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            playSound('select');
                            const updatedUser = {
                              ...user,
                              voiceProvider: 'speechgen' as const,
                              speechGenVoice: 'Nikolai HD',
                              preferredVoice: 'Nikolai HD',
                            };
                            setUser(updatedUser);
                            try { localStorage.setItem('duo_user_progress_6601', JSON.stringify(updatedUser)); } catch {}
                            if (onSaveProgress) onSaveProgress(updatedUser);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer ${
                            user.voiceProvider === 'speechgen' || !user.voiceProvider
                              ? 'bg-amber-500 text-black shadow'
                              : 'bg-transparent text-amber-200/70 hover:text-white'
                          }`}
                        >
                          🎙️ SpeechGen (Nikolai HD)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playSound('select');
                            const updatedUser = {
                              ...user,
                              voiceProvider: 'fish' as const,
                              fishModel: 's2.1-pro-free',
                            };
                            setUser(updatedUser);
                            try { localStorage.setItem('duo_user_progress_6601', JSON.stringify(updatedUser)); } catch {}
                            if (onSaveProgress) onSaveProgress(updatedUser);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer ${
                            user.voiceProvider === 'fish' || user.voiceProvider === 'fish-drama-3'
                              ? 'bg-cyan-500 text-black shadow'
                              : 'bg-transparent text-cyan-200/70 hover:text-white'
                          }`}
                        >
                          🐋 Fish Audio (S2.1 Pro Free)
                        </button>
                      </div>

                      {/* Test Audio Buttons */}
                      <button
                        type="button"
                        onClick={() => {
                          if (!requireOnline()) return;
                          playSound('click');
                          speakText('А҆́зъ Бꙋ́ки Вѣ́ди Глаго́ль', 'cu', false, 'Nikolai HD', 'speechgen');
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/40 text-amber-200 text-[10px] font-black transition-all cursor-pointer"
                        title="Озвучить через SpeechGen API (Nikolai HD)"
                      >
                        🔊 SpeechGen
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!requireOnline()) return;
                          playSound('click');
                          speakText('А҆́зъ Бꙋ́ки Вѣ́ди Глаго́ль', 'cu', false, undefined, 'fish');
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-500/40 text-cyan-200 text-[10px] font-black transition-all cursor-pointer"
                        title="Озвучить через Fish Audio 🐋 S2.1 Pro Free (model: s2.1-pro-free)"
                      >
                        🔊 Fish Audio 🐋
                      </button>

                      {isSlavonicLocked && (
                        <button
                          type="button"
                          onClick={() => {
                            playSound('click');
                            setShowBetaLockModal(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-[11px] font-black transition-all cursor-pointer"
                        >
                          📅 Подробнее о дате
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Interactive Categorized Font Picker (All 16 OTF Fonts + Kuhlenbach) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10px]">
                    {CHURCH_SLAVONIC_FONT_INFO.categories.map((cat) => (
                      <div key={cat.title} className="p-2 rounded-xl bg-white/5 border border-white/10 space-y-1">
                        <div className="font-black text-amber-200">{cat.title}</div>
                        <div className="flex flex-wrap gap-1">
                          {cat.fonts.map((f) => {
                            const fontId = f.id;
                            const opt = fontId ? SLAVONIC_FONT_OPTIONS.find((o) => o.id === fontId) : undefined;
                            const isActive = fontId ? slavonicFontMode === fontId : false;
                            if (!fontId || !opt) {
                              return (
                                <span
                                  key={f.name}
                                  className="px-2 py-0.5 rounded-lg bg-black/30 border border-white/10 text-gray-400"
                                  title={f.description}
                                >
                                  {f.name}
                                </span>
                              );
                            }
                            return (
                              <button
                                key={f.name}
                                type="button"
                                onClick={() => {
                                  playSound('select');
                                  setSlavonicFontMode(fontId);
                                  setSlavonicFontModeState(fontId);
                                }}
                                title={`${f.description} (${opt.otfFile})`}
                                className={`px-2 py-0.5 rounded-lg border transition-all cursor-pointer flex items-center gap-1 ${
                                  isActive
                                    ? 'bg-amber-500 text-black border-amber-300 font-black shadow'
                                    : 'bg-black/35 hover:bg-amber-500/20 text-gray-200 border-white/15'
                                }`}
                              >
                                <span className={`${opt.swatchClass} text-xs`}>А҆</span>
                                <span>{opt.shortName}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Portal, Tools, Wikipedia, GitHub & Raw Font Links */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <a
                      href={CHURCH_SLAVONIC_FONT_INFO.wikiChurchSlavonicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-bold"
                    >
                      {user.language === 'ru' ? 'Википедия: Церковнославянский язык ↗' : 'Wikipedia: Church Slavonic ↗'}
                    </a>
                    <a
                      href={CHURCH_SLAVONIC_FONT_INFO.wikiOldSlavonicCyrillicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/50 text-teal-200 font-bold"
                    >
                      {user.language === 'ru' ? 'Википедия: Старославянская кириллица (46 букв) ↗' : 'Wikipedia: Old Church Slavonic Cyrillic (46) ↗'}
                    </a>
                    <a
                      href={CHURCH_SLAVONIC_FONT_INFO.naturalSciences49PdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/60 text-amber-200 font-bold"
                    >
                      {user.language === 'ru' ? 'Буквица (49 букв • PDF) ↗' : 'Bukvitsa (49 letters • PDF) ↗'}
                    </a>
                    <a
                      href={CHURCH_SLAVONIC_FONT_INFO.toolsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 font-bold"
                    >
                      sci.ponomar.net/ru/tools.html ↗
                    </a>
                    <a
                      href="https://www.fonts.uprock.ru/fonts/kuhlenbach"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-200 font-bold"
                    >
                      fonts.uprock.ru/fonts/kuhlenbach ↗
                    </a>
                    <a
                      href={CHURCH_SLAVONIC_FONT_INFO.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 font-bold"
                    >
                      sci.ponomar.net/ru/fonts.html ↗
                    </a>
                    <a
                      href={CHURCH_SLAVONIC_FONT_INFO.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold"
                    >
                      github.com/slavonic/Ponomar ↗
                    </a>
                    <a
                      href={CHURCH_SLAVONIC_FONT_INFO.speechGenDocsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-200 font-bold"
                    >
                      speechgen.io/en/node/api/ ↗
                    </a>
                    <a
                      href={CHURCH_SLAVONIC_FONT_INFO.speechGenHomeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-200 font-bold"
                    >
                      speechgen.io/ ↗
                    </a>
                    {CHURCH_SLAVONIC_FONT_INFO.rawDownloads.map((dl) => (
                      <a
                        key={dl.url}
                        href={dl.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-200 font-mono"
                      >
                        {dl.label.split(' ')[0]} ↓
                      </a>
                    ))}
                  </div>

                  {/* Build Commands */}
                  <div className="px-2.5 py-1.5 rounded-xl bg-black/50 border border-gray-800 font-mono text-[10px] text-emerald-300 flex flex-wrap gap-x-3 gap-y-0.5">
                    {CHURCH_SLAVONIC_FONT_INFO.buildCommands.map((cmd) => (
                      <span key={cmd}>$ {cmd}</span>
                    ))}
                  </div>
                </div>
              </div>
              )
            ) : betaLockInfo ? (
              <div className="w-full max-w-lg mt-4 p-4 rounded-3xl bg-emerald-950/40 border-2 border-emerald-500/50 shadow-xl text-center space-y-2 animate-in fade-in">
                <div className="flex items-center justify-center space-x-2 text-emerald-300 font-black text-xs sm:text-sm uppercase tracking-wider">
                  <span>🎉</span>
                  <span>{user.language === 'ru' ? '1 ноября 2026 г. • Раздел «Письмо» открыт!' : 'Nov 1, 2026 • Writing Section Open!'}</span>
                </div>
                <div className="text-xs font-bold text-gray-200">
                  {user.language === 'ru'
                    ? `✨ ${currentCourse.localName || currentCourse.name} — официально доступно с 1 ноября 2026 г.`
                    : `✨ ${currentCourse.name} — officially unlocked since Nov 1, 2026`}
                </div>
                <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-black uppercase">
                    {user.language === 'ru' ? '✅ 1 нояб. 2026 • Открыто' : '✅ Nov 1, 2026 • Open'}
                  </span>
                  <span className="text-emerald-400 font-mono text-xs font-bold">
                    {user.language === 'ru' ? 'Тренировки и прописи активны' : 'Exercises & handwriting active'}
                  </span>
                </div>
                {currentCourse.id === 'tlh' && (
                  <div className="pt-2 flex items-center justify-center gap-2 text-xs text-emerald-300 font-bold border-t border-emerald-500/20">
                    <span className="font-klingon text-lg">tlhIngan Hol</span>
                    <span className="text-[11px] text-gray-300">
                      {user.language === 'ru' ? '• Шрифт Klingon Font подключен (fontomania.ru/17807-klingon.html)' : '• Klingon Font enabled'}
                    </span>
                  </div>
                )}
                {currentCourse.id === 'hv' && (
                  <div className="pt-2 flex items-center justify-center gap-2 text-xs text-emerald-300 font-bold border-t border-emerald-500/20">
                    <span className="font-valyrian text-lg font-semibold">Valyrio • Zaldrīzes</span>
                    <span className="text-[11px] text-gray-300">
                      {user.language === 'ru' ? '• Высокий валирийский шрифт подключен' : '• High Valyrian font enabled'}
                    </span>
                  </div>
                )}
              </div>
            ) : null}

            {/* SpeechGen API Speech Panel for CIS Courses (Курс СНГ) */}
            {CIS_SPEECHGEN_LANGS.has(currentCourse.id) && (
              <div className="w-full max-w-2xl mt-4 p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/40 shadow-lg text-left space-y-2 animate-in fade-in">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="text-base">🎙️</span>
                      <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                        {user.language === 'ru' ? 'Курс СНГ • SpeechGen API Speech' : 'CIS Course • SpeechGen API Speech'}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-500/40">
                        {resolveSpeechGenCisVoice(currentCourse.id, user.speechGenVoice)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-amber-200/80">
                      <a href="https://speechgen.io/en/node/api/" target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline font-bold">
                        ↗ speechgen.io/en/node/api/
                      </a>
                      <span>•</span>
                      <a href="https://speechgen.io/" target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline font-bold">
                        ↗ speechgen.io/
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        if (!requireOnline()) return;
                        playSound('click');
                        const sample = CIS_SPEECHGEN_VOICE_MAP[currentCourse.id]?.nativeSample || (user.language === 'ru' ? 'Привет! Это тестовая озвучка текста.' : 'Hello! This is a voice test.');
                        const cisVoice = resolveSpeechGenCisVoice(currentCourse.id, user.speechGenVoice);
                        void speakWithSpeechGenApi(sample, currentCourse.id, false, cisVoice, user.speechGenFormat || 'mp3').catch(() => {});
                      }}
                      className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] uppercase tracking-wider shadow cursor-pointer active:scale-95 transition-all"
                    >
                      {user.language === 'ru' ? '🔊 Тест SpeechGen' : '🔊 Test SpeechGen'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('select');
                        const nextVoice = resolveSpeechGenCisVoice(currentCourse.id, user.speechGenVoice);
                        setUser(prev => {
                          const updated: UserProgress = {
                            ...prev,
                            voiceProvider: 'speechgen',
                            speechGenVoice: prev.speechGenVoice || nextVoice,
                            preferredVoice: prev.speechGenVoice || nextVoice,
                          };
                          if (onSaveProgress) onSaveProgress(updated);
                          return updated;
                        });
                      }}
                      className={`px-3 py-1.5 rounded-xl font-black text-[11px] uppercase tracking-wider border cursor-pointer transition-all ${
                        user.voiceProvider === 'speechgen'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                          : 'bg-black/40 hover:bg-black/60 text-amber-200 border-amber-500/40'
                      }`}
                    >
                      {user.voiceProvider === 'speechgen'
                        ? (user.language === 'ru' ? '✅ SpeechGen активен' : '✅ SpeechGen Active')
                        : (user.language === 'ru' ? '🎙️ Включить SpeechGen' : '🎙️ Enable SpeechGen')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Difficulty Switcher: Лёгкий / Средний / Сложный уровень */}
            <div className={`w-full max-w-lg mt-5 p-1.5 rounded-2xl border grid grid-cols-3 gap-1.5 shadow-md ${isLightMode ? 'bg-slate-200/90 border-slate-300' : 'bg-[#182329] border-gray-700/80'}`}>
              <button
                type="button"
                onClick={() => handleSwitchDifficulty('easy')}
                className={`py-2.5 px-2 sm:px-3 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  difficultyLevel === 'easy'
                    ? 'bg-emerald-500 text-slate-950 shadow-md border-b-2 border-emerald-700'
                    : isLightMode ? 'text-slate-700 hover:bg-white/80' : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>🌱</span>
                <span>{user.language === 'ru' ? 'Лёгкий (+25 XP)' : 'Easy (+25 XP)'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchDifficulty('medium')}
                className={`py-2.5 px-2 sm:px-3 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  difficultyLevel === 'medium'
                    ? 'bg-amber-400 text-slate-950 shadow-md border-b-2 border-amber-600'
                    : isLightMode ? 'text-slate-700 hover:bg-white/80' : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>⚡</span>
                <span>{user.language === 'ru' ? 'Средний (+32 XP)' : 'Medium (+32 XP)'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchDifficulty('hard')}
                className={`py-2.5 px-2 sm:px-3 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  difficultyLevel === 'hard'
                    ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white shadow-md border-b-2 border-red-800'
                    : isLightMode ? 'text-slate-700 hover:bg-white/80' : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>🔥</span>
                <span>{user.language === 'ru' ? 'Сложный (+40 XP)' : 'Hard (+40 XP)'}</span>
              </button>
            </div>

            {/* 4-Tab Section Switcher for Раздел «Буквы» */}
            <div className={`w-full mt-6 p-1.5 rounded-2xl border grid grid-cols-2 lg:grid-cols-4 gap-1.5 shadow-lg ${isLightMode ? 'bg-slate-200/90 border-slate-300' : 'bg-[#182329] border-gray-700/80'}`}>
              <button
                type="button"
                onClick={() => handleSelectSectionTab('letters')}
                className={`py-2.5 px-3 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  lettersSectionTab === 'letters'
                    ? 'bg-duo-blue text-white shadow-md border-b-2 border-[#1899D6]'
                    : isLightMode ? 'text-slate-700 hover:bg-white/80' : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>🔤</span>
                <span>{user.language === 'ru' ? 'Буквы' : 'Letters'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectSectionTab('words')}
                className={`py-2.5 px-3 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  lettersSectionTab === 'words'
                    ? 'bg-emerald-600 text-white shadow-md border-b-2 border-emerald-800'
                    : isLightMode ? 'text-slate-700 hover:bg-white/80' : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>📖</span>
                <span>{user.language === 'ru' ? 'Слово (не буква на слово)' : 'Words (Full Words)'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectSectionTab('illusion')}
                className={`py-2.5 px-3 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  lettersSectionTab === 'illusion'
                    ? 'bg-purple-600 text-white shadow-md border-b-2 border-purple-900'
                    : isLightMode ? 'text-slate-700 hover:bg-white/80' : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>🌀</span>
                <span className="truncate">{user.language === 'ru' ? 'Звуковая Иллюзия: ЧТО РЕАЛЬНО, А ЧТО НЕТ?' : 'Sound Illusion: Real or Not?'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectSectionTab('audio')}
                className={`py-2.5 px-3 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  lettersSectionTab === 'audio'
                    ? 'bg-sky-600 text-white shadow-md border-b-2 border-sky-900'
                    : isLightMode ? 'text-slate-700 hover:bg-white/80' : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>🎧</span>
                <span className="truncate">{user.language === 'ru' ? 'Аудио: Что ВЫ УСЛЫШАЛИ?' : 'Audio: What Did You Hear?'}</span>
              </button>
            </div>

            {/* Prominent "LEARN THE LETTERS / WORDS" Button (Shown on Letters & Words tabs) */}
            {(lettersSectionTab === 'letters' || lettersSectionTab === 'words') && (
              <div className="w-full max-w-md mt-5">
                <button
                  onClick={() => startLetterLesson()}
                  className={`w-full py-4 px-8 active:border-b-0 active:translate-y-1 text-white font-black text-sm uppercase tracking-widest rounded-2xl border-b-4 shadow-xl flex items-center justify-center space-x-3 transition-all cursor-pointer group ${
                    isWritingLocked
                      ? 'bg-rose-700 hover:bg-rose-600 border-rose-900'
                      : isBetaRestricted
                      ? 'bg-amber-600 hover:bg-amber-500 border-amber-800'
                      : lettersSectionTab === 'words'
                      ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-800'
                      : 'bg-duo-blue hover:bg-[#1899D6] border-[#1899D6]'
                  }`}
                >
                  {isWritingLocked ? (
                    <>
                      <span>🔒</span>
                      <span>
                        {isSlavonicLocked
                          ? (user.language === 'ru' ? 'РАЗДЕЛ ПИСЬМО (ДО 5 ДЕКАБРЯ 2026)' : 'LETTERS LOCKED (UNTIL DEC 5, 2026)')
                          : (user.language === 'ru' ? 'РАЗДЕЛ ПИСЬМО (ДО 1 НОЯБРЯ 2026)' : 'LETTERS LOCKED (UNTIL NOV 1, 2026)')}
                      </span>
                    </>
                  ) : isBetaRestricted ? (
                    <>
                      <span>🔒</span>
                      <span>
                        {isSlavonicLocked
                          ? (user.language === 'ru' ? 'ОГРАНИЧЕНИЕ ПИСЬМА (ДО 5 ДЕК 2026)' : 'WRITING RESTRICTED (UNTIL DEC 5 2026)')
                          : (user.language === 'ru' ? 'ОГРАНИЧЕНИЕ ПИСЬМА (ДО 1 НОЯ 2026)' : 'WRITING RESTRICTED (UNTIL NOV 1 2026)')}
                      </span>
                    </>
                  ) : (
                    <>
                      <SparklesIcon className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                      <span>
                        {lettersSectionTab === 'words' || alphabetViewMode === 'words'
                          ? (user.language === 'ru' ? 'УЧИТЬ СЛОВА (НЕ БУКВА НА СЛОВО)' : 'LEARN THE WORDS')
                          : (user.language === 'ru' ? 'УЧИТЬ БУКВЫ' : 'LEARN THE LETTERS')}
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Quick Arabic Font Switcher Pill Bar (Only shown for Arabic course on letters tab) */}
            {currentCourse.id === 'ar' && lettersSectionTab === 'letters' && (
              <div className="w-full max-w-md mt-4 p-3 bg-[#182329] border border-emerald-500/40 rounded-2xl flex flex-col items-center gap-2 shadow-lg">
                <div className="flex items-center justify-between w-full px-1 text-xs font-bold text-emerald-300">
                  <span className="flex items-center gap-1.5">
                    <span>🇦🇪</span>
                    <span>{user.language === 'ru' ? 'Шрифт курса Арабского:' : 'Arabic Font:'}</span>
                  </span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded-full border border-emerald-500/30">
                    {user.arabicFontFamily === 'cairo' ? 'Cairo' : user.arabicFontFamily === 'noto' ? 'Noto Sans' : 'Duo Rounded'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 w-full">
                  {[
                    { id: 'duo' as const, label: 'Duo Rounded' },
                    { id: 'noto' as const, label: 'Noto Sans' },
                    { id: 'cairo' as const, label: 'Cairo' },
                  ].map((fontOpt) => {
                    const isSelected = (user.arabicFontFamily || 'duo') === fontOpt.id;
                    return (
                      <button
                        key={fontOpt.id}
                        type="button"
                        onClick={() => {
                          playSound('select');
                          const updatedUser = { ...user, arabicFontFamily: fontOpt.id };
                          setUser(updatedUser);
                          if (onSaveProgress) onSaveProgress(updatedUser);
                          try {
                            localStorage.setItem('duowindo6601_user_progress_v1', JSON.stringify(updatedUser));
                          } catch {}
                          document.documentElement.setAttribute('data-arabic-font', fontOpt.id);
                          document.body.setAttribute('data-arabic-font', fontOpt.id);
                        }}
                        className={`py-1.5 px-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-400 shadow-md ring-1 ring-emerald-400'
                            : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-white hover:bg-gray-700'
                        }`}
                      >
                        {fontOpt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {/* Klingon hol.kag.org Voice, SAM Speech, PanderMusubi/klingon (tlh_Latn / tlh) & Audio File Bar (Раздел Письмо) */}
            {currentCourse.id === 'tlh' && lettersSectionTab !== 'illusion' && (
              <div className="w-full max-w-2xl mt-4 p-4 bg-[#182329] border-2 border-purple-500/50 rounded-2xl flex flex-col gap-3 shadow-xl text-left">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🖖</span>
                    <div>
                      <span className="text-xs font-black text-purple-300 uppercase tracking-wider block">
                        {user.language === 'ru'
                          ? 'Раздел Письмо • hol.kag.org + SAM + tlh_Latn / tlh'
                          : 'Writing Section • hol.kag.org + SAM + tlh_Latn / tlh'}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono block">
                        PanderMusubi/klingon • hunspell & nuspell dictionaries
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-piqad text-sm px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-200 border border-purple-500/30">
                      {tlhToPIqaD('tlhIngan Hol')}
                    </span>
                    <a
                      href={KLINGON_GITHUB_DICT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 hover:text-white transition-colors"
                      title="GitHub: PanderMusubi/klingon (hunspell & nuspell)"
                    >
                      GitHub ↗
                    </a>
                    <a
                      href={KLINGON_HOL_NUQNEH_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-indigo-950/70 border border-indigo-500/40 text-indigo-300 hover:text-white transition-colors"
                      title="hol.kag.org Sentence Player (https://hol.kag.org/sentence/nuqneH)"
                    >
                      hol.kag.org ↗
                    </a>
                    <a
                      href={KLINGON_SAM_HOMEPAGE}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-300 hover:text-white transition-colors"
                      title="SAM Software Automatic Mouth (https://discordier.github.io/sam/)"
                    >
                      SAM ↗
                    </a>
                  </div>
                </div>

                {/* Dictionary Commands Badges */}
                <div className="p-2.5 bg-black/40 border border-purple-900/60 rounded-xl space-y-1">
                  <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    {user.language === 'ru' ? 'Словари и проверка орфографии (PanderMusubi/klingon):' : 'Dictionaries & Spellcheck (PanderMusubi/klingon):'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10px] font-mono text-emerald-300/90">
                    <div className="bg-stone-900/80 px-2 py-0.5 rounded border border-stone-800 truncate" title={KLINGON_HUNSPELL_LATN_CMD}>
                      {KLINGON_HUNSPELL_LATN_CMD}
                    </div>
                    <div className="bg-stone-900/80 px-2 py-0.5 rounded border border-stone-800 truncate" title={KLINGON_HUNSPELL_PIQAD_CMD}>
                      {KLINGON_HUNSPELL_PIQAD_CMD}
                    </div>
                    <div className="bg-stone-900/80 px-2 py-0.5 rounded border border-stone-800 truncate" title={KLINGON_NUSPELL_LATN_CMD}>
                      {KLINGON_NUSPELL_LATN_CMD}
                    </div>
                    <div className="bg-stone-900/80 px-2 py-0.5 rounded border border-stone-800 truncate" title={KLINGON_NUSPELL_PIQAD_CMD}>
                      {KLINGON_NUSPELL_PIQAD_CMD}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSwitchKlingonSpeechMode('hol', 'nuqneH')}
                    className={`flex-1 min-w-[140px] py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                      klingonSpeechMode !== 'client'
                        ? 'bg-indigo-600/90 border-indigo-400 text-white shadow-md'
                        : 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-indigo-200'
                    }`}
                    title="hol.kag.org (https://hol.kag.org/sentence/nuqneH)"
                  >
                    <span>🎧</span>
                    <span>hol.kag.org (nuqneH)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchKlingonSpeechMode('client', 'nuqneH')}
                    className={`flex-1 min-w-[130px] py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                      klingonSpeechMode === 'client'
                        ? 'bg-sky-600/90 border-sky-400 text-white shadow-md'
                        : 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-sky-200'
                    }`}
                    title="SAM Software Automatic Mouth (https://discordier.github.io/sam/)"
                  >
                    <span>🔊</span>
                    <span>SAM Speech</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayLetterAudio('nuqneH')}
                    className="py-2 px-3 rounded-xl bg-purple-600/80 hover:bg-purple-500 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                  >
                    <VolumeIcon className="w-4 h-4" />
                    <span>{user.language === 'ru' ? 'Тест звука' : 'Test Audio'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!requireOnline()) return;
                      playSound('click');
                      void downloadKlingonAudioFile('nuqneH', false, klingonSpeechMode)
                        .then(info => {
                          console.log("Audio saved:", info.filename);
                        })
                        .catch(() => {});
                    }}
                    className="py-2 px-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-emerald-300 border border-emerald-500/40 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                    title={user.language === 'ru' ? 'Скачать аудио-файл клингонский (.mp3 / .wav)' : 'Download Klingon audio file (.mp3 / .wav)'}
                  >
                    <span>💾</span>
                    <span>{user.language === 'ru' ? 'Аудио-файл' : 'Audio File'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {lettersSectionTab === 'words' && (
            <LetterWordsLearning
              currentCourse={currentCourse}
              user={user}
              setUser={setUser}
              onSaveProgress={onSaveProgress}
              speakText={speakText}
              isLightMode={isLightMode}
            />
          )}

          {lettersSectionTab === 'illusion' && (
            <SoundIllusionLab
              user={user}
              setUser={setUser}
              onSaveProgress={onSaveProgress}
              speakText={speakText}
              isLightMode={isLightMode}
            />
          )}

          {lettersSectionTab === 'audio' && (
            <AudioWhatHeardQuiz
              currentCourse={currentCourse}
              user={user}
              setUser={setUser}
              onSaveProgress={onSaveProgress}
              speakText={speakText}
              isLightMode={isLightMode}
            />
          )}

          {lettersSectionTab === 'letters' && (
            <>
              {/* Category Tabs (if language has multiple scripts or alphabet sections) */}
              {alphabetCategories.length > 1 && (
                <div className="flex items-center justify-center flex-wrap gap-2 mb-8">
                  {alphabetCategories.map((cat, idx) => (
                    <button
                      key={cat.title}
                      onClick={() => {
                        if (!requireOnline()) return;
                        playSound('click');
                        setSelectedCategoryIdx(idx);
                        if (currentCourse.id === 'cu') {
                          const t = cat.title.toLowerCase();
                          const nextStage: SlavonicLanguageStage =
                            t.includes('49') || t.includes('буквиц')
                              ? 'bukvitsa49'
                              : t.includes('праслав')
                              ? 'proto'
                              : t.includes('46') || t.includes('старослав')
                              ? 'ocs'
                              : 'cs';
                          setSlavonicLanguageStage(nextStage);
                          setSlavonicStageState(nextStage);
                        }
                      }}
                      className={`px-5 py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider transition-all border-b-4 cursor-pointer ${
                        selectedCategoryIdx === idx
                          ? 'bg-duo-blue text-white border-duo-blueDark shadow-lg scale-105'
                          : 'bg-gray-800 text-gray-400 border-gray-900 hover:bg-gray-700'
                      }`}
                    >
                      {cat.title}
                    </button>
                  ))}
                </div>
              )}

              {/* Dedicated Reference Panel for Church Slavonic 49-Letter Bukvitsa (7x7 Matrix) */}
              {currentCourse.id === 'cu' && currentCategory?.title?.includes('49') && (
                <div className="mb-6 p-4 sm:p-5 rounded-3xl bg-[#182329] border-2 border-amber-500/50 shadow-xl space-y-4 text-left">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 max-w-xl">
                      <h3 className="text-sm sm:text-base font-black text-amber-300 uppercase tracking-wider flex items-center gap-2">
                        <span>📐</span>
                        <span>
                          {user.language === 'ru'
                            ? 'Версия: Буквица (49 букв • Матрица 7×7 «Что было → Что осталось»)'
                            : 'Version: Bukvitsa (49 Letters • 7×7 Matrix "Before → Remaining")'}
                        </span>
                      </h3>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        {user.language === 'ru'
                          ? 'Таблица из 49 букв (7 рядов по 7 знаков) показывает сокращение азбуки до 33 букв и происхождение омонимов (миръ/мїръ, ключъ, коса, перо, лукъ).'
                          : 'The 7×7 table of 49 letters illustrates the historical reduction from 49 to 33 letters and semantic distinctions behind Russian homonyms.'}
                      </p>
                    </div>
                    <a
                      href={CHURCH_SLAVONIC_FONT_INFO.naturalSciences49PdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] uppercase tracking-wider shadow transition-all shrink-0"
                    >
                      📄 {user.language === 'ru' ? 'Открыть статью PDF ↗' : 'Open Article PDF ↗'}
                    </a>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center bg-black/40 border border-white/10 rounded-2xl p-3">
                    <div className="md:col-span-3 space-y-2 text-xs text-gray-200">
                      <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200">
                          {user.language === 'ru' ? 'Что было: 49 букв (7×7)' : 'Before: 49 letters (7×7)'}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                          {user.language === 'ru' ? 'Что осталось: 33 буквы' : 'Remaining: 33 letters'}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200">
                          {user.language === 'ru' ? 'Центр (4×4): Ѹ Оукъ' : 'Center (4×4): Ѹ Uk'}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 leading-snug">
                        {user.language === 'ru'
                          ? 'Нажмите на любую из 49 клеток матрицы ниже, чтобы прослушать произношение, увидеть ряд (1–7), значение и статус буквы («ост.» или «убр.»).'
                          : 'Tap any of the 49 matrix cells below to hear its sound, view its row (1–7), meaning, and modern retention status.'}
                      </p>
                    </div>
                    <div className="md:col-span-2">
                      <img
                        src="/assets/aistudio/bub8soMh3dg_436ace9b.jpg"
                        alt={user.language === 'ru' ? 'Таблица 49 букв: Что было и Что осталось' : '49 Letters Matrix: Before and Remaining'}
                        className="w-full h-auto max-h-40 object-contain rounded-xl border border-amber-500/40 bg-black mx-auto"
                        loading="lazy"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Letter Cards Grid (7x7 matrix for Bukvitsa 49; 4-8 columns otherwise) */}
              <div
                className={`grid gap-2.5 sm:gap-3.5 mb-12 ${
                  currentCourse.id === 'cu' && currentCategory?.title?.includes('49')
                    ? 'grid-cols-4 sm:grid-cols-7'
                    : 'grid-cols-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8'
                }`}
              >
                {currentLetters.map((item, idx) => {
                  const mastery = getLetterMastery(item.char);
                  const isSelected = selectedLetter?.char === item.char;
                  const isBukvitsa49 = currentCourse.id === 'cu' && Boolean(currentCategory?.title?.includes('49'));
                  const isMatrixCenter = isBukvitsa49 && idx === 24;
                  const isCheckerAlt = isBukvitsa49 && ((Math.floor(idx / 7) + (idx % 7)) % 2 === 0);

                  return (
                    <div
                      key={`${item.char}_${idx}`}
                      onClick={() => {
                        if (!requireOnline()) return;
                        setSelectedLetter(item);
                        handlePlayLetterAudio(item.char);
                      }}
                      className={`group relative rounded-2xl p-2 sm:p-3 flex flex-col items-center justify-between transition-all duration-200 cursor-pointer select-none border-2 active:scale-95 ${
                        isSelected
                          ? 'bg-[#182329] border-[#FFC800] ring-2 ring-[#FFC800]/50 shadow-lg -translate-y-1'
                          : isMatrixCenter
                          ? 'bg-rose-950/60 border-rose-500/80 hover:border-rose-400 hover:bg-rose-900/50'
                          : isBukvitsa49
                          ? isCheckerAlt
                            ? 'bg-amber-950/25 border-amber-500/35 hover:border-amber-400 hover:bg-amber-950/40'
                            : 'bg-sky-950/25 border-sky-500/35 hover:border-sky-400 hover:bg-sky-950/40'
                          : 'bg-[#182329] border-[#2B3840] hover:border-gray-600 hover:bg-[#1E2B33]'
                      }`}
                    >
                      {isBukvitsa49 && (
                        <span className="absolute top-1 left-1.5 text-[9px] font-mono text-gray-400">
                          {idx + 1}
                        </span>
                      )}
                      {/* Letter Character Display */}
                      <div className="my-1 flex flex-col items-center">
                        <span className={`text-xl sm:text-2xl font-black transition-colors ${getScriptFontClass(currentCourse.id)} ${
                          isSelected ? 'text-[#FFC800]' : isMatrixCenter ? 'text-rose-300' : 'text-white group-hover:text-duo-blue'
                        }`}>
                          {formatLetterDisplay(item.char)}
                        </span>
                        {currentCourse.id === 'tlh' && (
                          <span className="font-piqad text-sm text-purple-300 mt-0.5">
                            {tlhToPIqaD(item.char)}
                          </span>
                        )}
                        
                        {/* Romanization / Sound transcription */}
                        <span className={`text-[10px] sm:text-xs font-bold mt-0.5 tracking-tight text-center leading-tight ${
                          isSelected ? 'text-[#FFC800]/80' : 'text-[#77909D]'
                        }`}>
                          {item.translit || item.sound || item.name}
                        </span>
                      </div>

                      {/* Mastery Progress Bar (Screenshot 1) */}
                      <div className="w-full bg-[#37464F] h-1.5 rounded-full overflow-hidden mt-1.5">
                        <div
                          className="bg-[#FFC800] h-full rounded-full transition-all duration-500"
                          style={{ width: `${mastery}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* DUAL ARABIC NUMERALS CONVERTER (0-99) & HANDBOOK FOR ARABIC COURSE */}
              {currentCourse.id === 'ar' && (
                <ArabicNumeralsConverter 
                  speakText={speakText} 
                  preferredVoice={user.preferredVoice} 
                  voiceProvider={user.voiceProvider} 
                />
              )}
            </>
          )}

          {/* Letter Detail Bottom Sheet / Modal */}
          {selectedLetter && (
            <div className="fixed inset-x-0 bottom-0 z-50 p-4 sm:p-6 bg-duo-dark/95 backdrop-blur-xl border-t-2 border-gray-800 rounded-t-[2.5rem] shadow-2xl max-w-xl mx-auto animate-in slide-in-from-bottom-6 duration-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className={`w-16 h-16 rounded-2xl bg-duo-blue/20 border-2 border-duo-blue flex items-center justify-center text-3xl font-black text-white ${getScriptFontClass(currentCourse.id)}`}>
                    {selectedLetter.char}
                  </div>
                  <div>
                    <h3 className={`text-xl font-black text-white ${getScriptFontClass(currentCourse.id)}`}>
                      {formatLetterDisplay(selectedLetter.char)}
                    </h3>
                    <p className="text-xs font-bold text-gray-400">
                      {user.language === 'ru' ? 'Звук: ' : 'Sound: '}
                      <span className="text-duo-blue">{selectedLetter.sound || selectedLetter.name}</span>
                      {selectedLetter.translit && ` • ${selectedLetter.translit}`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedLetter(null)}
                  className="p-2 text-gray-500 hover:text-white rounded-full hover:bg-gray-800 cursor-pointer"
                >
                  <CloseIcon className="w-6 h-6" />
                </button>
              </div>

              {/* Word Example */}
              {selectedLetter.word && (
                <div className="bg-[#182329] border border-gray-800 rounded-2xl p-3 mb-4 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-gray-400 block uppercase">
                      {user.language === 'ru' ? 'Пример слова' : 'Example Word'}
                    </span>
                    <span className={`text-base font-black text-duo-green ${getScriptFontClass(currentCourse.id)}`}>
                      {selectedLetter.word}
                    </span>
                    {currentCourse.id === 'tlh' && (
                      <span className="font-piqad text-sm text-purple-300 ml-2">
                        {tlhToPIqaD(selectedLetter.word)}
                      </span>
                    )}
                    {selectedLetter.translation && (
                      <span className="text-xs font-medium text-gray-400 ml-2">({selectedLetter.translation})</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {currentCourse.id === 'tlh' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleSwitchKlingonSpeechMode('client', selectedLetter.word || selectedLetter.char)}
                          className={`px-2 py-1.5 rounded-xl text-[10px] font-black border transition-colors cursor-pointer ${
                            klingonSpeechMode === 'client'
                              ? 'bg-sky-600/70 border-sky-400 text-white'
                              : 'bg-gray-800 hover:bg-sky-700 border-gray-700 text-sky-200'
                          }`}
                          title="SAM Speech (https://discordier.github.io/sam/)"
                        >
                          🔊 SAM
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSwitchKlingonSpeechMode('hol', selectedLetter.word || selectedLetter.char)}
                          className={`px-2 py-1.5 rounded-xl text-[10px] font-black border transition-colors cursor-pointer ${
                            klingonSpeechMode !== 'client'
                              ? 'bg-indigo-600/80 border-indigo-400 text-white'
                              : 'bg-gray-800 hover:bg-indigo-700 border-gray-700 text-indigo-200'
                          }`}
                          title="hol.kag.org (https://hol.kag.org/sentence/nuqneH)"
                        >
                          🎧 hol.kag.org
                        </button>
                        <a
                          href={getKlingonSentencePlayerUrl(selectedLetter.word || selectedLetter.char)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1.5 bg-gray-800 hover:bg-indigo-700 text-indigo-300 hover:text-white rounded-xl transition-colors text-[10px] font-black"
                          title="https://hol.kag.org/sentence/nuqneH"
                        >
                          ↗
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            if (!requireOnline()) return;
                            playSound('click');
                            void downloadKlingonAudioFile(selectedLetter.word || selectedLetter.char, false, klingonSpeechMode).catch(() => {});
                          }}
                          className="p-2.5 bg-gray-800 hover:bg-emerald-700 text-emerald-300 hover:text-white rounded-xl transition-colors cursor-pointer text-xs font-black"
                          title={user.language === 'ru' ? 'Скачать аудио-файл клингонский' : 'Download Klingon audio file'}
                        >
                          💾
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handlePlayLetterAudio(selectedLetter.word || selectedLetter.char)}
                      className="p-2.5 bg-gray-800 hover:bg-duo-blue text-gray-300 hover:text-white rounded-xl transition-colors cursor-pointer"
                    >
                      <VolumeIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handlePlayLetterAudio(selectedLetter.char)}
                  className="py-3.5 bg-gray-800 hover:bg-gray-700 text-white font-black text-xs uppercase tracking-wider rounded-2xl border-b-4 border-gray-900 flex items-center justify-center space-x-2 transition-all cursor-pointer"
                >
                  <VolumeIcon className="w-5 h-5" />
                  <span>{user.language === 'ru' ? 'Слушать' : 'Listen'}</span>
                </button>

                <button
                  onClick={() => startLetterLesson(selectedLetter.char)}
                  className="py-3.5 bg-duo-blue hover:bg-[#1899D6] text-white font-black text-xs uppercase tracking-wider rounded-2xl border-b-4 border-[#1899D6] flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg"
                >
                  <PenIcon className="w-5 h-5" />
                  <span>{user.language === 'ru' ? 'Тренировать' : 'Practice'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Sleek Modal Course Picker (Opens when clicking course title pill) */}
          {showCoursePickerModal && (
            <div className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div className="bg-[#182329] border-2 border-gray-700 rounded-3xl p-6 max-w-lg w-full shadow-2xl max-h-[85vh] flex flex-col">
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <AlphabetIcon className="w-6 h-6 text-duo-blue" />
                    <h3 className="text-xl font-black text-white">
                      {user.language === 'ru' ? 'Выберите язык курса' : 'Choose Course Language'}
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowCoursePickerModal(false)}
                    className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-800 cursor-pointer"
                  >
                    <CloseIcon className="w-5 h-5" />
                  </button>
                </div>

                {/* Tabs: CIS vs Russia Regions vs World vs Easiest vs Hardest vs Beta */}
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5 rounded-2xl bg-gray-800/80 p-1 mb-4">
                  <button
                    onClick={() => {
                      playSound('click');
                      setCourseCategoryTab('cis');
                    }}
                    className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                      courseCategoryTab === 'cis' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    🏛️ {user.language === 'ru' ? 'Страны СНГ' : 'CIS'}
                  </button>
                  <button
                    onClick={() => {
                      playSound('click');
                      setCourseCategoryTab('russia');
                    }}
                    className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                      courseCategoryTab === 'russia' ? 'bg-rose-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    🇷🇺 {user.language === 'ru' ? 'Регионы РФ' : 'Russia'}
                  </button>
                  <button
                    onClick={() => {
                      playSound('click');
                      setCourseCategoryTab('world');
                    }}
                    className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                      courseCategoryTab === 'world' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    🌍 {user.language === 'ru' ? 'Языки мира' : 'World'}
                  </button>
                  <button
                    onClick={() => {
                      playSound('click');
                      setCourseCategoryTab('easiest');
                    }}
                    className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                      courseCategoryTab === 'easiest' ? 'bg-amber-500 text-black shadow-md font-bold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    🏆 {user.language === 'ru' ? 'Лёгкие' : 'Easiest'}
                  </button>
                  <button
                    onClick={() => {
                      playSound('click');
                      setCourseCategoryTab('hardest');
                    }}
                    className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                      courseCategoryTab === 'hardest' ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    🔥 {user.language === 'ru' ? 'Сложнейшие' : 'Hardest'}
                  </button>
                  <button
                    onClick={() => {
                      playSound('click');
                      setCourseCategoryTab('beta');
                    }}
                    className={`py-2 px-1 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer text-center ${
                      courseCategoryTab === 'beta' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md ring-1 ring-purple-400/50' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    🧪 {user.language === 'ru' ? 'Бета' : 'Beta'}
                  </button>
                </div>

                {/* Course Grid */}
                <div className="overflow-y-auto space-y-2 pr-1 flex-1">
                  {(
                    courseCategoryTab === 'cis' 
                      ? cisCoursesList 
                      : courseCategoryTab === 'russia'
                      ? russiaCoursesList
                      : courseCategoryTab === 'world'
                      ? worldCoursesList
                      : courseCategoryTab === 'easiest'
                      ? easiestCoursesList
                      : courseCategoryTab === 'hardest'
                      ? hardestCoursesList
                      : betaCoursesList
                  ).map(c => {
                    const isCurrent = currentCourse.id === c.id;
                    const isBeta = c.isBeta || isBetaWritingRestricted(c.id);
                    return (
                      <button
                        key={c.id}
                        onClick={() => {
                          playSound('select');
                          if (onSwitchCourse) onSwitchCourse(c);
                          setShowCoursePickerModal(false);
                        }}
                        className={`w-full p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-2 transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-duo-blue/20 border-duo-blue text-white'
                            : 'bg-gray-800/60 border-gray-700/60 hover:bg-gray-750 hover:border-gray-600 text-gray-300'
                        }`}
                      >
                        <div className="flex items-center space-x-3 min-w-0">
                          <span className="text-2xl">
                            {BETA_NON_LANGUAGE_COURSES.find((b) => b.id === c.id)?.icon || c.flagCode || '🌐'}
                          </span>
                          <div className="text-left min-w-0">
                            <div className="flex items-center space-x-2">
                              <span className="font-black text-sm block text-white truncate">
                                {getCourseDisplayName(c)}
                              </span>
                              {c.betaVersion && (
                                <span className="font-mono text-[10px] text-purple-300 bg-purple-950/80 border border-purple-500/40 px-1.5 py-0.2 rounded shrink-0">
                                  {c.betaVersion}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-gray-400 font-bold block truncate">
                              {c.name}
                            </span>
                            {isBetaNonLanguageCourse(c.id) ? (
                              <div className="mt-1 flex flex-wrap gap-1 text-[10px] font-black">
                                <span className="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-500/40 text-rose-200">
                                  {user.language === 'ru' ? '🚫 Письмо не доступ' : '🚫 Writing unavailable'}
                                </span>
                                <span className={`px-2 py-0.5 rounded-md border ${
                                  isBetaNonLanguageLocked()
                                    ? 'text-amber-300 bg-amber-500/20 border-amber-500/40'
                                    : 'text-emerald-300 bg-emerald-500/20 border-emerald-500/40'
                                }`}>
                                  {user.language === 'ru'
                                    ? (isBetaNonLanguageLocked() ? '🔒 Бета Не Язык: доступ 5 декабря 2026 год' : '✅ Открыт (5 декабря 2026 г.)')
                                    : (isBetaNonLanguageLocked() ? '🔒 Beta Non-Language: unlocks Dec 5, 2026' : '✅ Open (Dec 5, 2026)')}
                                </span>
                              </div>
                            ) : c.id === 'cu' ? (
                              <div className={`mt-1 text-[10px] font-black px-2 py-0.5 rounded-md flex items-center gap-1 border ${
                                isChurchSlavonicLocked()
                                  ? 'text-amber-300 bg-amber-500/20 border-amber-500/40'
                                  : 'text-emerald-300 bg-emerald-500/20 border-emerald-500/40'
                              }`}>
                                <span>{isChurchSlavonicLocked() ? '🔒' : '✅'}</span>
                                <span className="truncate">
                                  {user.language === 'ru'
                                    ? (isChurchSlavonicLocked() ? 'Доступ 5 декабря 2026 год' : 'Раздел «Письмо» открыт (5 декабря 2026 г.)')
                                    : (isChurchSlavonicLocked() ? 'Unlocks Dec 5, 2026' : 'Writing Section Open (Dec 5, 2026)')}
                                </span>
                              </div>
                            ) : c.isBeta || ['kk', 'uz', 'hy', 'ka', 'az'].includes(c.id) ? (
                              <div className="mt-1 text-[10px] text-emerald-300 font-black bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 rounded-md flex items-center gap-1">
                                <span>✅</span>
                                <span className="truncate">{user.language === 'ru' ? 'Раздел «Письмо» открыт (1 ноября 2026 г.)' : 'Writing Section Open (Nov 1, 2026)'}</span>
                              </div>
                            ) : null}
                            {c.id === 'cu' && (
                              <div className="mt-1 text-[10px] text-amber-200 font-bold flex items-center gap-1">
                                <span className="font-slavonic text-sm">Словѣ́ньскїй</span>
                                <span>{user.language === 'ru' ? '• Шрифт Ponomar (sci.ponomar.net)' : '• Ponomar Font (sci.ponomar.net)'}</span>
                              </div>
                            )}
                            {c.id === 'tlh' && (
                              <div className="mt-1 text-[9px] text-emerald-300 font-bold flex items-center gap-1">
                                <span className="font-klingon text-xs">tlhIngan Hol</span>
                                <span>{user.language === 'ru' ? '• Шрифт Klingon Font' : '• Klingon Font'}</span>
                              </div>
                            )}
                            {c.id === 'hv' && (
                              <div className="mt-1 text-[9px] text-emerald-300 font-bold flex items-center gap-1">
                                <span className="font-valyrian text-xs font-semibold">Valyrio</span>
                                <span>{user.language === 'ru' ? '• Высокий валирийский шрифт' : '• High Valyrian Font'}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        {isCurrent && (
                          <span className="w-3 h-3 rounded-full bg-duo-blue shadow-lg animate-pulse shrink-0 self-end sm:self-center" />
                        )}
                      </button>
                    );
                  })}
                </div>

              </div>
            </div>
          )}

          {/* Writing Lock Modal Dialog */}
          <LanguageLockModal
            isOpen={showBetaLockModal}
            onClose={() => setShowBetaLockModal(false)}
            selectedLang={currentCourse.id}
            userLanguage={user.language}
            isLightMode={isLightMode}
          />

        </div>
      )}

    </div>
  );
};
