import React, { useEffect } from 'react';
import { CloseIcon } from './Icons';

interface ResetProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmReset: () => void;
  language: string;
  isLightMode?: boolean;
  isResetProtected?: boolean;
  xp?: number;
  streak?: number;
  completedLessonsCount?: number;
}

export const ResetProgressModal: React.FC<ResetProgressModalProps> = ({
  isOpen,
  onClose,
  onConfirmReset,
  language,
  isLightMode = false,
  isResetProtected = false,
  xp = 0,
  streak = 0,
  completedLessonsCount = 0,
}) => {
  const isRu = language === 'ru';

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[115] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-progress-title"
      aria-describedby="reset-progress-desc"
      onClick={onClose}
    >
      <div
        className={`max-w-md w-full rounded-3xl border-2 p-6 shadow-2xl space-y-5 relative ${
          isLightMode
            ? isResetProtected
              ? 'bg-white border-emerald-400 text-slate-900'
              : 'bg-white border-amber-300 text-slate-900'
            : isResetProtected
            ? 'bg-[#182329] border-emerald-500/70 text-white'
            : 'bg-[#182329] border-amber-500/60 text-white'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={isRu ? 'Закрыть окно сброса прогресса' : 'Close reset progress dialog'}
          className={`absolute top-4 right-4 p-2 rounded-full transition-colors cursor-pointer ${
            isLightMode ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-900' : 'text-gray-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        {isResetProtected ? (
          <>
            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-500/60 flex items-center justify-center text-3xl shadow-inner">
                🔒
              </div>
              <h3 id="reset-progress-title" className="text-xl font-black tracking-tight text-emerald-400">
                {isRu ? 'Запрет сброса прогресса включён' : 'Progress Reset Protection Enabled'}
              </h3>
              <p
                id="reset-progress-desc"
                className={`text-xs sm:text-sm font-medium leading-relaxed ${
                  isLightMode ? 'text-slate-600' : 'text-gray-300'
                }`}
              >
                {isRu
                  ? 'В разделе Профиль активирован запрет «Запретить сбросить прогресс». Сброс XP, серии дней, пройденных уроков и статистики заблокирован.'
                  : 'The "Prevent Progress Reset" lock is enabled in Profile. Resetting XP, daily streak, completed lessons, and practice stats is blocked.'}
              </p>
              <p
                className={`text-[11px] font-bold px-3 py-2 rounded-xl border ${
                  isLightMode
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                }`}
              >
                {isRu
                  ? 'Чтобы разрешить сброс, сначала выключите тумблер «Запретить сбросить прогресс» в Профиле или Настройках.'
                  : 'To allow resetting, first disable the "Prevent Progress Reset" toggle in Profile or Settings.'}
              </p>
            </div>

            <div className="flex pt-1">
              <button
                type="button"
                onClick={onClose}
                className={`w-full py-3 px-4 rounded-2xl font-black text-xs uppercase tracking-wider border-2 transition-all cursor-pointer ${
                  isLightMode
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                    : 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-white'
                }`}
              >
                {isRu ? 'Понятно, закрыть' : 'Close'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-500/50 flex items-center justify-center text-3xl shadow-inner">
                ⚠️
              </div>
              <h3 id="reset-progress-title" className="text-xl font-black tracking-tight">
                {isRu ? 'Сбросить прогресс обучения?' : 'Reset Learning Progress?'}
              </h3>
              <p
                id="reset-progress-desc"
                className={`text-xs sm:text-sm font-medium leading-relaxed ${
                  isLightMode ? 'text-slate-600' : 'text-gray-300'
                }`}
              >
                {isRu
                  ? 'Это действие обнулит ваш учебный прогресс, XP, серию дней, пройденные уроки и статистику практики. Настройки интерфейса, выбранный язык, тема и профиль останутся без изменений.'
                  : 'This action resets your learning progress, XP, daily streak, completed lessons, and practice stats. Your account, selected language, theme, and voice preferences remain intact.'}
              </p>
            </div>

            <div
              className={`grid grid-cols-3 gap-2 p-3 rounded-2xl border text-center text-xs ${
                isLightMode ? 'bg-slate-50 border-slate-200' : 'bg-black/35 border-gray-800'
              }`}
            >
              <div>
                <span className="block text-[10px] uppercase font-bold text-gray-400">XP</span>
                <span className="font-black text-amber-400">{xp} → 0</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase font-bold text-gray-400">
                  {isRu ? 'Серия' : 'Streak'}
                </span>
                <span className="font-black text-orange-400">{streak} → 0</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase font-bold text-gray-400">
                  {isRu ? 'Уроки' : 'Lessons'}
                </span>
                <span className="font-black text-rose-400">{completedLessonsCount} → 0</span>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className={`flex-1 py-3 px-4 rounded-2xl font-black text-xs uppercase tracking-wider border-2 transition-all cursor-pointer ${
                  isLightMode
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                    : 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-gray-200'
                }`}
              >
                {isRu ? 'Отмена' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={onConfirmReset}
                className="flex-1 py-3 px-4 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs uppercase tracking-wider border-b-4 border-amber-800 active:border-b-0 active:translate-y-0.5 transition-all shadow-lg cursor-pointer"
              >
                {isRu ? 'Да, сбросить прогресс' : 'Yes, Reset Progress'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
