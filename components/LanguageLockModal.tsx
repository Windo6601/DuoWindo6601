import React from 'react';
import { Mascot } from './Mascot';
import { 
  getWorldLockedLanguages,
  getCisLockedLanguages,
  getAllLockedLanguages,
  AVAILABLE_SWITCH_LANGUAGES,
  getDaysRemainingUntilUnlock, 
  isChurchSlavonicLocked,
  getChurchSlavonicDaysRemaining,
  CHURCH_SLAVONIC_FONT_INFO,
  SLAVONIC_LANGUAGE_STAGES,
  BETA_NON_LANGUAGE_COURSES,
  isBetaNonLanguageCourse,
  isBetaNonLanguageLocked,
  getBetaNonLanguageDaysRemaining,
  LockedLanguageInfo 
} from '../services/languageLockService';
import { playSound } from '../services/audioService';
import { speakText } from '../services/geminiService';

interface LanguageLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLang?: string | null;
  userLanguage?: string;
  isLightMode?: boolean;
  onOpenFeedback?: () => void;
}

export const LanguageLockModal: React.FC<LanguageLockModalProps> = ({
  isOpen,
  onClose,
  selectedLang,
  userLanguage = 'ru',
  isLightMode = false,
  onOpenFeedback,
}) => {
  if (!isOpen) return null;

  const isRu = userLanguage === 'ru';
  const worldLanguages = getWorldLockedLanguages();
  const cisLanguages = getCisLockedLanguages();
  const allLocked = getAllLockedLanguages();
  const daysLeft = getDaysRemainingUntilUnlock();
  const currentLocked = selectedLang ? allLocked.find(l => l.code === selectedLang) : null;
  const cuLocked = isChurchSlavonicLocked();
  const cuDaysLeft = getChurchSlavonicDaysRemaining();
  const isChurchSlavonicSelected = String(selectedLang || '').toLowerCase().trim() === 'cu';
  const normalizedSelLang = String(selectedLang || '').toLowerCase().trim();
  const isBetaNonLangSelected = isBetaNonLanguageCourse(normalizedSelLang) || normalizedSelLang === 'beta_non_lang';
  const betaNonLangLocked = isBetaNonLanguageLocked();
  const betaNonLangDaysLeft = getBetaNonLanguageDaysRemaining();
  const selectedBetaNonLangMeta = BETA_NON_LANGUAGE_COURSES.find((c) => c.id === normalizedSelLang);

  if (isBetaNonLangSelected) {
    return (
      <div className="fixed inset-0 z-[260] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
        <div
          className={`w-full max-w-2xl rounded-3xl p-5 sm:p-6 shadow-2xl border-2 flex flex-col relative animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto no-scrollbar ${
            isLightMode
              ? 'bg-white border-purple-500 text-slate-800'
              : 'bg-[#182329] border-purple-500/70 text-white'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className={`absolute top-4 right-4 w-9 h-9 rounded-2xl flex items-center justify-center font-black transition-all cursor-pointer z-10 ${
              isLightMode
                ? 'bg-gray-100 hover:bg-gray-200 text-gray-500'
                : 'bg-gray-800 hover:bg-gray-750 text-gray-300 hover:text-white'
            }`}
            aria-label="Close"
          >
            ✕
          </button>

          <div className="flex flex-col items-center text-center mt-2 mb-4">
            <div className="relative mb-3">
              <Mascot emotion={betaNonLangLocked ? 'thinking' : 'happy'} className="w-24 h-24" />
              <div className={`absolute -bottom-1 -right-2 font-black text-xs px-2.5 py-0.5 rounded-full border-2 border-slate-900 shadow-md ${betaNonLangLocked ? 'bg-amber-400 text-black' : 'bg-emerald-500 text-black'}`}>
                {betaNonLangLocked ? '🔒 5 дек.' : '✅ 5 дек.'}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
              <span className="text-[11px] font-black uppercase tracking-widest text-purple-200 bg-purple-500/20 border border-purple-400/40 px-3 py-1 rounded-full">
                {betaNonLangLocked ? '🧪 Курс-Бета Не Язык • Доступ 5 декабря 2026 год' : '✅ Курс-Бета Не Язык открыт с 5 декабря 2026 г.'}
              </span>
              {betaNonLangLocked && (
                <span className="text-[11px] font-black uppercase tracking-widest text-sky-300 bg-sky-500/15 border border-sky-500/30 px-2.5 py-1 rounded-full">
                  Осталось дн.: {betaNonLangDaysLeft}
                </span>
              )}
              <span className="text-[11px] font-black uppercase tracking-widest text-rose-200 bg-rose-500/20 border border-rose-500/40 px-2.5 py-1 rounded-full">
                🚫 Раздел Письмо не доступен
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black mb-1.5 leading-snug text-amber-300">
              {selectedBetaNonLangMeta
                ? `${selectedBetaNonLangMeta.icon} ${selectedBetaNonLangMeta.localNameRu}`
                : '🧪 Раздел Бета-Курс: Бета Не Язык'}
            </h3>

            <p className={`text-xs sm:text-sm font-medium max-w-lg ${isLightMode ? 'text-gray-600' : 'text-gray-300'}`}>
              {betaNonLangLocked
                ? 'Раздел «Письмо» не доступен (курс не является языком — в предмете нет алфавита и букв). Сам Курс-Бета Не Язык будет доступен 5 декабря 2026 год.'
                : 'Курс-Бета Не Язык открыт с 5 декабря 2026 года! Раздел «Письмо» остаётся недоступным, так как предмет не является языковым курсом.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4 text-left">
            {BETA_NON_LANGUAGE_COURSES.map((item) => (
              <div
                key={item.id}
                className={`p-3 rounded-2xl border space-y-1.5 ${
                  item.id === normalizedSelLang
                    ? 'bg-purple-950/60 border-purple-400 ring-1 ring-purple-400/50'
                    : 'bg-black/35 border-purple-500/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xl shrink-0">{item.icon}</span>
                    <span className="font-black text-xs text-white truncate">{item.localNameRu}</span>
                  </div>
                  <span className="text-[9px] font-mono text-purple-300 bg-purple-900/60 border border-purple-500/40 px-1.5 py-0.5 rounded shrink-0">
                    {item.betaVersion}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1 text-[9px] font-black">
                  <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-200 border border-rose-500/40">
                    🚫 Письмо не доступ
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-500/40">
                    {betaNonLangLocked ? `🔒 ${item.unlockDateText}` : `✅ ${item.unlockDateText}`}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black rounded-2xl uppercase tracking-wider text-xs shadow-lg transition-all active:scale-[0.98] cursor-pointer"
          >
            {isRu ? 'ПОНЯТНО • 5 ДЕКАБРЯ 2026 🔒' : 'GOT IT • DECEMBER 5, 2026 🔒'}
          </button>
        </div>
      </div>
    );
  }

  if (isChurchSlavonicSelected) {
    return (
      <div className="fixed inset-0 z-[260] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
        <div
          className={`w-full max-w-2xl rounded-3xl p-5 sm:p-6 shadow-2xl border-2 flex flex-col relative animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto no-scrollbar ${
            isLightMode
              ? 'bg-white border-amber-500 text-slate-800'
              : 'bg-[#182329] border-amber-500/70 text-white'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className={`absolute top-4 right-4 w-9 h-9 rounded-2xl flex items-center justify-center font-black transition-all cursor-pointer z-10 ${
              isLightMode
                ? 'bg-gray-100 hover:bg-gray-200 text-gray-500'
                : 'bg-gray-800 hover:bg-gray-750 text-gray-300 hover:text-white'
            }`}
            aria-label="Close"
          >
            ✕
          </button>

          <div className="flex flex-col items-center text-center mt-2 mb-4">
            <div className="relative mb-3">
              <Mascot emotion={cuLocked ? 'thinking' : 'happy'} className="w-24 h-24" />
              <div className={`absolute -bottom-1 -right-2 font-black text-xs px-2.5 py-0.5 rounded-full border-2 border-slate-900 shadow-md ${cuLocked ? 'bg-amber-400 text-black' : 'bg-emerald-500 text-black'}`}>
                {cuLocked ? '🔒 5 дек.' : '✅ 5 дек.'}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
              <span className="text-[11px] font-black uppercase tracking-widest text-amber-300 bg-amber-500/15 border border-amber-500/40 px-3 py-1 rounded-full">
                {cuLocked ? '🔒 Курс Бета • Доступ 5 декабря 2026 год' : '✅ Открыто с 5 декабря 2026 г.'}
              </span>
              {cuLocked && (
                <span className="text-[11px] font-black uppercase tracking-widest text-sky-300 bg-sky-500/15 border border-sky-500/30 px-2.5 py-1 rounded-full">
                  Осталось дн.: {cuDaysLeft}
                </span>
              )}
            </div>

            <h3 className="text-xl sm:text-2xl font-black mb-1.5 leading-snug text-amber-300">
              {cuLocked
                ? 'Церковнославянский (Бета) — откроется 5 декабря 2026 год'
                : 'Церковнославянский (Бета) — доступ открыт!'}
            </h3>

            <p className={`text-xs sm:text-sm font-medium max-w-lg ${isLightMode ? 'text-gray-600' : 'text-gray-300'}`}>
              {cuLocked
                ? 'Раздел «Письмо» (Буквы, Изучение слов (не только буквы), Аудио: ЧТО ВЫ УСЛЫШАЛИ?) и интерактивные уроки будут доступны 5 декабря 2026 года.'
                : 'Раздел «Письмо» и уроки церковнославянского языка официально открыты!'}
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-amber-500/40 bg-amber-950/30 mb-4 text-left space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                  Шрифт Церковнославянский (Ponomar)
                </div>
                <div className="font-slavonic text-xl sm:text-2xl text-white mt-0.5">
                  Словѣ́ньскїй ꙗ҆зы́къ • А҆́зъ Бꙋ́ки Вѣ́ди
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    void speakText('Блаже́нъ мꙋ́жъ, и҆́же не и҆́де на совѣ́тъ нечести́выхъ', 'cu', false, 'Nikolai HD', 'speechgen');
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black text-[10px] uppercase tracking-wider shadow cursor-pointer"
                  title="Озвучка SpeechGen API Speech (Nikolai HD)"
                >
                  🎙️ SpeechGen (Nikolai HD)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    void speakText('Блаже́нъ мꙋ́жъ, и҆́же не и҆́де на совѣ́тъ нечести́выхъ', 'cu', false, undefined, 'fish');
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-[10px] uppercase tracking-wider shadow cursor-pointer"
                  title="Озвучка Fish Audio 🐋 S2.1 Pro Free (model: s2.1-pro-free)"
                >
                  🐋 Fish Audio (s2.1-pro-free)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              {SLAVONIC_LANGUAGE_STAGES.map((st) => (
                <div key={st.id} className="p-2.5 rounded-xl bg-black/40 border border-amber-500/30 space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-black text-amber-300">{st.titleRu}</span>
                    <span className="text-[9px] font-mono text-gray-400">{st.era}</span>
                  </div>
                  <div className="text-[10px] font-bold text-white truncate">{st.nativeSample}</div>
                  <div className="text-[10px] text-gray-300 leading-snug">{st.descriptionRu}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              {CHURCH_SLAVONIC_FONT_INFO.categories.map((cat) => (
                <div key={cat.title} className="p-2.5 rounded-xl bg-black/35 border border-amber-500/20">
                  <div className="font-black text-amber-300 mb-1">{cat.title}</div>
                  <div className="text-gray-300 text-[10px] space-y-0.5">
                    {cat.fonts.map((f) => (
                      <div key={f.name}>• <span className="font-bold text-white">{f.name}</span> — {f.description}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-2.5 rounded-xl bg-black/40 border border-gray-700/80 space-y-1.5 text-[10px]">
              <div className="flex flex-wrap gap-2">
                <a href={CHURCH_SLAVONIC_FONT_INFO.wikiChurchSlavonicUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-300 hover:underline font-bold">
                  ↗ Википедия: Церковнославянский язык
                </a>
                <a href={CHURCH_SLAVONIC_FONT_INFO.wikiOldSlavonicCyrillicUrl} target="_blank" rel="noopener noreferrer" className="text-teal-300 hover:underline font-bold">
                  ↗ Википедия: Старославянская кириллица
                </a>
                <a href={CHURCH_SLAVONIC_FONT_INFO.otfArchiveUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-300 hover:underline font-bold">
                  ↓ fonts-churchslavonic.zip (OTF)
                </a>
                <a href={CHURCH_SLAVONIC_FONT_INFO.toolsUrl} target="_blank" rel="noopener noreferrer" className="text-amber-300 hover:underline font-bold">
                  ↗ sci.ponomar.net/ru/tools.html
                </a>
                <a href="https://www.fonts.uprock.ru/fonts/kuhlenbach" target="_blank" rel="noopener noreferrer" className="text-indigo-300 hover:underline font-bold">
                  ↗ fonts.uprock.ru/fonts/kuhlenbach
                </a>
                <a href={CHURCH_SLAVONIC_FONT_INFO.portalUrl} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline font-bold">
                  ↗ sci.ponomar.net/ru/fonts.html
                </a>
                <a href={CHURCH_SLAVONIC_FONT_INFO.repoUrl} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline font-bold">
                  ↗ github.com/slavonic/Ponomar
                </a>
                <a href={CHURCH_SLAVONIC_FONT_INFO.speechGenDocsUrl} target="_blank" rel="noopener noreferrer" className="text-amber-300 hover:underline font-bold">
                  ↗ speechgen.io/en/node/api/
                </a>
                <a href={CHURCH_SLAVONIC_FONT_INFO.speechGenHomeUrl} target="_blank" rel="noopener noreferrer" className="text-amber-300 hover:underline font-bold">
                  ↗ speechgen.io/
                </a>
              </div>
              <div className="font-mono text-gray-300 bg-gray-900/90 p-2 rounded-lg overflow-x-auto">
                {CHURCH_SLAVONIC_FONT_INFO.buildCommands.join(' && ')}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-black font-black rounded-2xl uppercase tracking-wider text-xs shadow-lg transition-all active:scale-[0.98] cursor-pointer"
          >
            {isRu ? 'ПОНЯТНО • 5 ДЕКАБРЯ 2026 🔒' : 'GOT IT • DECEMBER 5, 2026 🔒'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[260] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div 
        className={`w-full max-w-2xl rounded-3xl p-5 sm:p-6 shadow-2xl border-2 flex flex-col relative animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto no-scrollbar ${
          isLightMode 
            ? 'bg-white border-amber-400 text-slate-800' 
            : 'bg-[#182329] border-amber-500/60 text-white'
        }`}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={() => {
            playSound('click');
            onClose();
          }}
          className={`absolute top-4 right-4 w-9 h-9 rounded-2xl flex items-center justify-center font-black transition-all cursor-pointer z-10 ${
            isLightMode 
              ? 'bg-gray-100 hover:bg-gray-200 text-gray-500' 
              : 'bg-gray-800 hover:bg-gray-750 text-gray-300 hover:text-white'
          }`}
          aria-label="Close"
        >
          ✕
        </button>

        {/* Mascot & Header */}
        <div className="flex flex-col items-center text-center mt-2 mb-4">
          <div className="relative mb-3">
            <Mascot emotion="happy" className="w-24 h-24" />
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-black font-black text-xs px-2.5 py-0.5 rounded-full border-2 border-slate-900 shadow-md">
              ✅ 1 нояб.
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
            <span className="text-[11px] font-black uppercase tracking-widest text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full">
              {isRu ? '✅ Открыто 1 ноября 2026 г.' : '✅ Unlocked Nov 1, 2026'}
            </span>
            <span className="text-[11px] font-black uppercase tracking-widest text-teal-300 bg-teal-500/15 border border-teal-500/30 px-2.5 py-1 rounded-full">
              {isRu ? '15 языков • Доступно' : '15 Languages • Unlocked'}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black mb-1.5 leading-snug text-emerald-300">
            {isRu 
              ? '🎉 Переключение на эти языки и раздел «Письмо» открыты!' 
              : '🎉 Language switching and the "Letters" section are now open!'}
          </h3>

          <p className={`text-xs sm:text-sm font-medium max-w-lg ${isLightMode ? 'text-gray-600' : 'text-gray-300'}`}>
            {isRu 
              ? 'Сегодня 1 ноября 2026 года! Все 15 языков, озвучка носителей речи, шрифты и раздел «Письмо» теперь официально открыты для всех пользователей DuoWindo6601.' 
              : 'Today is November 1, 2026! All 15 languages, audio, fonts and "Letters" section are officially open for everyone.'}
          </p>
        </div>

        {/* Selected Language Alert if triggered by a specific click */}
        {currentLocked && (
          <div className="p-3.5 rounded-2xl bg-emerald-950/50 border-2 border-emerald-500/50 text-emerald-200 mb-4 flex items-center justify-between text-left">
            <div className="flex items-center space-x-3">
              <span className="text-3xl">{currentLocked.flagEmoji}</span>
              <div>
                <div className="text-xs font-black text-emerald-300 uppercase">
                  {currentLocked.nameRu} ({currentLocked.nativeName})
                </div>
                <div className="text-[11px] text-emerald-200/90 font-medium">
                  {isRu ? '✅ Язык и раздел «Письмо» открыты с 1 ноября 2026 года!' : '✅ Language and Letters section unlocked as of Nov 1, 2026!'}
                </div>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-emerald-500 text-black font-black text-xs rounded-xl shrink-0">
              ✅ Открыт
            </span>
          </div>
        )}

        {/* Target Countdown Banner */}
        <div className={`p-3.5 sm:p-4 rounded-2xl border mb-5 flex items-center justify-between ${
          isLightMode 
            ? 'bg-emerald-50 border-emerald-300 text-emerald-950' 
            : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
        }`}>
          <div className="flex items-center space-x-3">
            <span className="text-2xl">🎉</span>
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                {isRu ? 'Статус открытия:' : 'Unlock Status:'}
              </div>
              <div className="text-sm sm:text-base font-black text-white">
                {isRu 
                  ? '1 ноября 2026 г. наступило! Доступ разблокирован' 
                  : 'November 1, 2026 arrived! Access unlocked'}
              </div>
            </div>
          </div>
          <span className="text-xs font-black px-3 py-1.5 rounded-xl bg-emerald-500 text-black shadow font-mono">
            01.11.2026 ✅
          </span>
        </div>

        {/* Section 1: 🌍 Языки мира (10) */}
        <div className="mb-5 text-left space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <span>🌍</span>
              <span>{isRu ? 'Языки мира (10) — Открыты с 1 ноября 2026:' : 'World Languages (10) — Open Nov 1, 2026:'}</span>
            </h4>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              ✅ 1 нояб. 2026
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {worldLanguages.map(lang => (
              <div
                key={lang.code}
                className="p-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 text-gray-300 flex flex-col justify-between space-y-1 hover:border-emerald-400/60 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl">{lang.flagEmoji}</span>
                  <span className="text-[9px] font-black bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">
                    ✅ Открыт
                  </span>
                </div>
                <div>
                  <div className="font-extrabold text-xs text-white truncate">{lang.nameRu}</div>
                  <div className="text-[10px] text-gray-400 truncate">{lang.nativeName}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: 🏛️ Языки мира и стран СНГ */}
        <div className="mb-6 text-left space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
              <span>🏛️</span>
              <span>{isRu ? 'Языки мира и стран СНГ (Раздел «Письмо» открыт 1 ноября 2026 год):' : 'World & CIS Languages (Letters section open Nov 1, 2026):'}</span>
            </h4>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-teal-500/20 text-teal-300 border border-teal-500/40">
              5 языков
            </span>
          </div>

          <div className="space-y-1.5">
            {cisLanguages.map(lang => (
              <div
                key={lang.code}
                className="p-3 rounded-2xl border border-teal-500/30 bg-teal-950/20 text-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:border-teal-400/60 transition-all"
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <span className="text-2xl shrink-0">{lang.flagEmoji}</span>
                  <div className="min-w-0">
                    <div className="font-black text-xs sm:text-sm text-white truncate">
                      ✨ {lang.fullLabelRu || lang.nameRu}
                    </div>
                    <div className="text-[11px] text-teal-300/90 font-bold">
                      {isRu ? '✅ Раздел «Письмо» открыт 1 ноября 2026 год' : '✅ Section "Letters" is open as of Nov 1, 2026'}
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/40 text-[10px] font-black uppercase tracking-wider shrink-0 self-start sm:self-center">
                  ✅ 1 нояб.
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Currently Available Summary Bar */}
        <div className="p-3 rounded-2xl bg-gray-800/80 border border-gray-700/80 mb-5 text-left flex items-center justify-between text-xs font-bold text-gray-300">
          <div className="flex items-center space-x-2">
            <span>✨</span>
            <span>{isRu ? 'Все 23+ языка доступны для мгновенного переключения и изучения!' : 'All 23+ languages available for switching and learning!'}</span>
          </div>
          <span className="text-emerald-400 font-black">✓ Открыты</span>
        </div>

        {/* Action Buttons: Feedback + ПОНЯТНО */}
        <div className="flex flex-col sm:flex-row items-center gap-2">
          {onOpenFeedback && (
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onClose();
                onOpenFeedback();
              }}
              className="w-full sm:w-1/2 py-3.5 bg-gray-800 hover:bg-gray-700 text-emerald-300 font-bold rounded-2xl uppercase tracking-wider text-xs border border-emerald-500/40 shadow transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center space-x-1.5"
            >
              <span>💬</span>
              <span>{isRu ? 'Отзывы о языках' : 'Language Reviews'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className={`w-full ${onOpenFeedback ? 'sm:w-1/2' : ''} py-3.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black rounded-2xl uppercase tracking-wider text-xs shadow-lg transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center space-x-2`}
          >
            <span>{isRu ? 'ОТЛИЧНО • ИЗУЧАТЬ И ПЕРЕКЛЮЧАТЬ 🎉' : 'EXCELLENT • LEARN & SWITCH 🎉'}</span>
            <span className="text-sm">✨</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LanguageLockModal;
