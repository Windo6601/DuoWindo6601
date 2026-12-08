import React, { useState, useEffect } from 'react';
import { AppScreen, Course } from '../types';
import { useOnlineStatus } from './OfflineIndicator';
import { playSound } from '../services/audioService';
import {
  OFFLINE_CATEGORIES_LIST,
  OfflineCourseCategory,
  OfflineLearningPacksState,
  OFFLINE_LEARNING_PACKS_EVENT,
  doesCourseSupportOfflineWriting,
  downloadAllOfflineLearningPacks,
  downloadOfflineCategoryPack,
  getCourseOfflineCategory,
  getOfflineLearningPacksState,
} from '../services/offlineLearningService';
import {
  downloadAllOfflineVoicePacks,
  getDownloadedOfflineVoicePacksCount,
  OFFLINE_VOICE_PACKS,
  speakWithOfflineVoice,
} from '../services/offlineVoiceService';
import { getCachedLessonsCount } from '../services/geminiService';
import { NON_LANGUAGE_COURSE_IDS } from '../services/multilingualTtsHelper';

export type OfflineLearningMode = 'lesson' | 'learning' | 'writing';

interface OfflineLearningPanelProps {
  currentCourse: Course;
  allCourses?: Course[];
  userLanguage: string;
  compact?: boolean;
  onLaunchOfflineMode: (mode: OfflineLearningMode, targetCourse?: Course) => void;
  setScreen?: (screen: AppScreen) => void;
  setToast: (msg: string) => void;
}

const SAMPLE_COURSES_BY_CATEGORY: Record<OfflineCourseCategory, string[]> = {
  lang: ['ru', 'en', 'de', 'zh', 'ja'],
  non_lang: ['math', 'music', 'chess', 'coding', 'art'],
  beta_lang: ['eo', 'la', 'sv', 'no', 'tt', 'hv', 'tlh', 'yi', 'cu'],
  beta_non_lang: ['logic', 'physics', 'astronomy', 'finance'],
};

export const OfflineLearningPanel: React.FC<OfflineLearningPanelProps> = ({
  currentCourse,
  allCourses = [],
  userLanguage,
  compact = false,
  onLaunchOfflineMode,
  setToast,
}) => {
  const isRu = userLanguage === 'ru';
  const isOnline = useOnlineStatus();
  const [packsState, setPacksState] = useState<OfflineLearningPacksState>(() => getOfflineLearningPacksState());
  const [cachedCount, setCachedCount] = useState<number>(() => getCachedLessonsCount());
  const [expanded, setExpanded] = useState<boolean>(!compact);

  useEffect(() => {
    const syncState = () => {
      setPacksState(getOfflineLearningPacksState());
      setCachedCount(getCachedLessonsCount());
    };
    window.addEventListener(OFFLINE_LEARNING_PACKS_EVENT, syncState);
    return () => window.removeEventListener(OFFLINE_LEARNING_PACKS_EVENT, syncState);
  }, []);

  const activeCategory = getCourseOfflineCategory(currentCourse);
  const activeCategoryMeta = OFFLINE_CATEGORIES_LIST.find((m) => m.id === activeCategory);
  const canWrite = doesCourseSupportOfflineWriting(currentCourse);

  const handleDownloadCategory = (catId: OfflineCourseCategory) => {
    playSound('click');
    const next = downloadOfflineCategoryPack(catId, allCourses.length > 0 ? allCourses : [currentCourse], userLanguage);
    setPacksState(next);
    setCachedCount(getCachedLessonsCount());
    const meta = OFFLINE_CATEGORIES_LIST.find((m) => m.id === catId);
    setToast(
      isRu
        ? `✓ Офлайн-пакет «${meta?.titleRu || catId}» сохранён в локальном хранилище`
        : `✓ Offline pack "${meta?.titleEn || catId}" saved locally`
    );
  };

  const handleDownloadAll = () => {
    playSound('fanfare');
    const next = downloadAllOfflineLearningPacks(allCourses.length > 0 ? allCourses : [currentCourse], userLanguage);
    downloadAllOfflineVoicePacks();
    setPacksState(next);
    setCachedCount(getCachedLessonsCount());
    setToast(
      isRu
        ? '✓ Все офлайн-уроки, обучение, письмо и офлайн-голоса готовы без интернета!'
        : '✓ All offline lessons, learning, writing & offline voices saved locally!'
    );
  };

  const handleTestCourseOfflineVoice = () => {
    playSound('click');
    const courseLabel = isRu ? (currentCourse.localName || currentCourse.name) : currentCourse.name;
    const sample = isRu
      ? `Офлайн-голос готов для курса ${courseLabel}.`
      : `Offline voice ready for ${courseLabel}.`;
    const voiceLang = NON_LANGUAGE_COURSE_IDS.has(currentCourse.id)
      ? (userLanguage || 'en')
      : currentCourse.id;
    void speakWithOfflineVoice(sample, voiceLang, false);
    setToast(
      isRu
        ? `🔊 Озвучено офлайн-голосом (${courseLabel})`
        : `🔊 Spoken with Offline Voice (${courseLabel})`
    );
  };

  const handleCategoryLaunch = (catId: OfflineCourseCategory, mode: OfflineLearningMode) => {
    playSound('click');
    const currentCat = getCourseOfflineCategory(currentCourse);
    if (currentCat === catId) {
      onLaunchOfflineMode(mode, currentCourse);
      return;
    }
    const ids = SAMPLE_COURSES_BY_CATEGORY[catId];
    const targetCourse =
      allCourses.find((c) => ids.includes(c.id)) ||
      allCourses.find((c) => getCourseOfflineCategory(c) === catId) ||
      currentCourse;
    onLaunchOfflineMode(mode, targetCourse);
  };

  return (
    <section
      className={`w-full rounded-3xl border text-left transition-all shadow-xl ${
        compact ? 'p-4' : 'p-5 md:p-6'
      } ${
        !isOnline
          ? 'bg-slate-900/95 border-amber-500/50'
          : 'bg-[#131f24] border-[#263843]'
      }`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0 space-y-1">
          <h3 className="text-sm md:text-base font-black text-white tracking-wide uppercase">
            {isRu ? 'Офлайн-урок · Офлайн-обучение · Офлайн-письмо' : 'Offline Lesson · Learning · Writing'}
          </h3>
          <p className="text-xs text-slate-300 font-semibold">
            {isRu
              ? `${activeCategoryMeta?.titleRu || 'Курс'} · ${currentCourse.localName || currentCourse.name} · ${
                  isOnline ? 'Готово к работе без сети' : 'Работает без интернета'
                }${cachedCount > 0 ? ` · В кэше: ${cachedCount}` : ''}`
              : `${activeCategoryMeta?.titleEn || 'Course'} · ${currentCourse.name} · ${
                  isOnline ? 'Ready offline' : 'Working offline'
                }${cachedCount > 0 ? ` · Cached: ${cachedCount}` : ''}`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={handleTestCourseOfflineVoice}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-emerald-500/40 text-emerald-300 font-black text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0"
            title={isRu
              ? `Проверить офлайн-голос (пакетов: ${getDownloadedOfflineVoicePacksCount()}/${OFFLINE_VOICE_PACKS.length})`
              : `Test offline voice (${getDownloadedOfflineVoicePacksCount()}/${OFFLINE_VOICE_PACKS.length} packs)`}
          >
            {isRu ? '🔊 Офлайн-голос' : '🔊 Offline Voice'}
          </button>
          <button
            type="button"
            onClick={handleDownloadAll}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            {isRu ? 'Скачать все пакеты' : 'Save All Packs'}
          </button>
          {compact && (
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setExpanded((e) => !e);
              }}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              {expanded ? (isRu ? 'Свернуть 4 курса' : 'Collapse') : (isRu ? 'Все 4 категории' : '4 Categories')}
            </button>
          )}
        </div>
      </div>

      {/* 3 Quick Offline Launch Actions for current course */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
        <button
          type="button"
          onClick={() => {
            playSound('click');
            onLaunchOfflineMode('lesson', currentCourse);
          }}
          className="px-4 py-3 rounded-2xl bg-[#1cb0f6] hover:bg-[#199ee0] border-b-4 border-[#1381b5] text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <span>📖</span>
          <span>{isRu ? 'Офлайн-урок' : 'Offline Lesson'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('click');
            onLaunchOfflineMode('learning', currentCourse);
          }}
          className="px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 border-b-4 border-emerald-800 text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <span>🎓</span>
          <span>{isRu ? 'Офлайн-обучение' : 'Offline Learning'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('click');
            onLaunchOfflineMode('writing', currentCourse);
          }}
          className={`px-4 py-3 rounded-2xl border-b-4 font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
            canWrite
              ? 'bg-pink-600 hover:bg-pink-500 border-pink-800 text-white'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-900 text-slate-300'
          }`}
        >
          <span>{canWrite ? '✍️' : '🚫'}</span>
          <span>{isRu ? 'Офлайн-письмо' : 'Offline Writing'}</span>
        </button>
      </div>

      {!canWrite && (
        <p className="mt-2.5 text-[11px] font-semibold text-amber-300">
          {isRu
            ? `Для курса «${currentCourse.localName || currentCourse.name}» раздел «Письмо» недоступен (нет алфавита); Офлайн-урок и Офлайн-обучение работают полностью.`
            : `Writing is unavailable for non-language course "${currentCourse.name}" (no alphabet); Offline Lesson and Learning work fully.`}
        </p>
      )}

      {/* 4 Course Categories Coverage Grid */}
      {expanded && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-800">
          {OFFLINE_CATEGORIES_LIST.map((cat) => {
            const pack = packsState[cat.id];
            const isCurrent = activeCategory === cat.id;
            const isNonLangBeta = cat.id === 'beta_non_lang';
            return (
              <div
                key={cat.id}
                className={`p-3.5 rounded-2xl border transition-all space-y-2.5 ${
                  isCurrent
                    ? 'bg-slate-800/90 border-sky-500/60'
                    : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white uppercase tracking-wider">
                      {isRu ? cat.titleRu : cat.titleEn}
                      {isCurrent ? (isRu ? ' · Активный' : ' · Active') : ''}
                    </div>
                    <div className="text-[11px] text-slate-400 font-medium mt-0.5 truncate">
                      {isRu ? cat.subtitleRu : cat.subtitleEn}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0 transition-all ${
                      pack?.downloaded
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                        : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                    }`}
                  >
                    {pack?.downloaded
                      ? (isRu ? '✓ Готов' : '✓ Ready')
                      : (isRu ? 'Скачать' : 'Save')}
                  </button>
                </div>

                <div className="text-[11px] text-slate-300 font-medium">
                  {isRu ? cat.writingNoteRu : cat.writingNoteEn}
                  {' · '}
                  {cat.sizeMb}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleCategoryLaunch(cat.id, 'lesson')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-sky-600 text-slate-100 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isRu ? '📖 Офлайн-урок' : '📖 Offline Lesson'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCategoryLaunch(cat.id, 'learning')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-slate-100 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isRu ? '🎓 Офлайн-обучение' : '🎓 Offline Learning'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCategoryLaunch(cat.id, 'writing')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isNonLangBeta
                        ? 'bg-slate-800/60 text-slate-400 hover:bg-slate-700'
                        : 'bg-slate-800 hover:bg-pink-600 text-slate-100'
                    }`}
                  >
                    {isNonLangBeta ? (isRu ? '🚫 Письмо' : '🚫 Writing') : (isRu ? '✍️ Офлайн-письмо' : '✍️ Offline Writing')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
