import React, { useState, useEffect } from 'react';
import {
  CensorshipSettings,
  CensorshipMode,
  CensorshipMaskStyle,
  CensorshipAuditEvent,
  getCensorshipSettings,
  saveCensorshipSettings,
  getCensorshipLogs,
  clearCensorshipLogs,
  censorText
} from '../services/censorshipService';

interface CensorshipSettingsCardProps {
  userLanguage: string;
  playSound?: (type: any) => void;
  setToast?: (msg: string | null) => void;
  isAdminView?: boolean;
  hasInsufficientRights?: boolean;
  onSyncUserField?: (mode: CensorshipMode, censorBrandMentions: boolean) => void;
}

export const CensorshipSettingsCard: React.FC<CensorshipSettingsCardProps> = ({
  userLanguage,
  playSound,
  setToast,
  isAdminView = false,
  hasInsufficientRights = false,
  onSyncUserField
}) => {
  const isRu = userLanguage === 'ru';
  const [settings, setSettings] = useState<CensorshipSettings>(() => getCensorshipSettings());
  const [testInput, setTestInput] = useState<string>('');
  const [newBlockedWord, setNewBlockedWord] = useState<string>('');
  const [logs, setLogs] = useState<CensorshipAuditEvent[]>(() => getCensorshipLogs());

  useEffect(() => {
    const syncHandler = () => {
      setSettings(getCensorshipSettings());
      setLogs(getCensorshipLogs());
    };
    window.addEventListener('duowindo_censorship_updated', syncHandler);
    return () => window.removeEventListener('duowindo_censorship_updated', syncHandler);
  }, []);

  const updateSettings = (patch: Partial<CensorshipSettings>, toastMsg?: string) => {
    if (isAdminView && hasInsufficientRights) {
      playSound?.('wrong');
      setToast?.('🛑 Доступ запрещен / Access is denied');
      return;
    }
    playSound?.('click');
    const next = saveCensorshipSettings({ ...settings, ...patch });
    setSettings(next);
    onSyncUserField?.(next.mode, next.censorBrandMentions);
    if (toastMsg) setToast?.(toastMsg);
  };

  const testResult = testInput.trim()
    ? censorText(testInput, {
        source: 'test',
        lang: userLanguage,
        overrideSettings: settings,
        bypassCategoryCheck: true
      })
    : null;

  const handleAddCustomWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdminView && hasInsufficientRights) {
      playSound?.('wrong');
      setToast?.('🛑 Доступ запрещен / Access is denied');
      return;
    }
    const clean = newBlockedWord.trim().toLowerCase();
    if (!clean) return;
    if (settings.customBlockedWords.includes(clean)) {
      setToast?.(isRu ? 'Это слово уже в списке цензуры' : 'Word already in filter list');
      return;
    }
    updateSettings(
      { customBlockedWords: [...settings.customBlockedWords, clean] },
      isRu ? `🛡️ Слово «${clean}» добавлено в фильтр цензуры` : `🛡️ Added "${clean}" to censorship filter`
    );
    setNewBlockedWord('');
  };

  const handleRemoveCustomWord = (word: string) => {
    updateSettings(
      { customBlockedWords: settings.customBlockedWords.filter((w) => w !== word) },
      isRu ? `🗑️ Удалено из фильтра: ${word}` : `🗑️ Removed from filter: ${word}`
    );
  };

  return (
    <div className="bg-gray-800/80 border-2 border-emerald-500/50 rounded-2xl p-5 flex flex-col space-y-4 shadow-inner mt-3 text-left">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-2">
        <div className="flex items-start space-x-3">
          <span className="text-2xl p-2 bg-emerald-950/70 rounded-xl border border-emerald-500/40 shrink-0">
            🦉
          </span>
          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <h4 className="font-extrabold text-sm text-white uppercase tracking-wider">
                {isRu ? 'Цензура DuoWindo6601 (Стандарт Duolingo)' : 'DuoWindo6601 Censorship (Duolingo Safety)'}
              </h4>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-md border uppercase ${
                  settings.mode === 'strict'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                    : settings.mode === 'standard'
                    ? 'bg-sky-500/20 text-sky-300 border-sky-500/50'
                    : 'bg-gray-700 text-gray-300 border-gray-600'
                }`}
              >
                {settings.mode === 'strict'
                  ? isRu
                    ? '🔒 Строгий Kid-Safe'
                    : '🔒 Strict Kid-Safe'
                  : settings.mode === 'standard'
                  ? isRu
                    ? '🛡️ Стандарт'
                    : '🛡️ Standard'
                  : isRu
                  ? '⚪ Отключена'
                  : '⚪ Off'}
              </span>
            </div>
            <p className="text-xs text-gray-300 font-medium mt-1">
              {isRu
                ? 'Безопасная семейная фильтрация в стиле Duolingo: защита отзывов, имён профилей, чатов, переводчика и ответов AI от нецензурной лексики и токсичности.'
                : 'Family-friendly Duolingo-style content filtering across reviews, usernames, chats, translator, and AI responses.'}
            </p>
          </div>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="bg-black/40 p-3.5 rounded-xl border border-gray-700/80 space-y-2">
        <span className="text-xs font-black text-white uppercase tracking-wide block">
          {isRu ? 'Режим цензуры:' : 'Censorship Mode:'}
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            {
              id: 'strict' as CensorshipMode,
              icon: '🦉',
              title: isRu ? 'Строгий (Duolingo)' : 'Strict (Duolingo)',
              desc: isRu ? 'Макс. защита + блок плохих имён + AI PG' : 'Max safety + name guard + PG AI'
            },
            {
              id: 'standard' as CensorshipMode,
              icon: '🛡️',
              title: isRu ? 'Стандартный' : 'Standard',
              desc: isRu ? 'Маскировка грубых слов' : 'Masks profanity & slurs'
            },
            {
              id: 'off' as CensorshipMode,
              icon: '⚪',
              title: isRu ? 'Отключена' : 'Off',
              desc: isRu ? 'Фильтр отключён' : 'Filter disabled'
            }
          ].map((m) => {
            const active = settings.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                disabled={isAdminView && hasInsufficientRights}
                onClick={() =>
                  updateSettings(
                    { mode: m.id },
                    isRu ? `🦉 Режим цензуры: ${m.title}` : `🦉 Censorship mode: ${m.title}`
                  )
                }
                className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'bg-emerald-700/80 border-emerald-400 text-white shadow-md'
                    : 'bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-800'
                }`}
              >
                <div className="font-black text-xs flex items-center gap-1.5">
                  <span>{m.icon}</span>
                  <span>{m.title}</span>
                </div>
                <div className="text-[10px] opacity-80 mt-0.5">{m.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mask Style Selector */}
      {settings.mode !== 'off' && (
        <div className="bg-black/40 p-3.5 rounded-xl border border-gray-700/80 space-y-2">
          <span className="text-xs font-black text-white uppercase tracking-wide block">
            {isRu ? 'Способ замены запрещённых слов:' : 'Masking Behavior:'}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'stars' as CensorshipMaskStyle, label: '*** (Звёздочки)' },
              { id: 'owl' as CensorshipMaskStyle, label: '🦉 [цензура]' },
              { id: 'block' as CensorshipMaskStyle, label: isRu ? '🚫 Блокировать' : '🚫 Block Send' }
            ].map((st) => {
              const active = settings.maskStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={isAdminView && hasInsufficientRights}
                  onClick={() =>
                    updateSettings(
                      { maskStyle: st.id },
                      isRu ? `🛡️ Стиль цензуры: ${st.label}` : `🛡️ Mask style: ${st.label}`
                    )
                  }
                  className={`py-2 px-2.5 rounded-xl border-2 text-[11px] font-black transition-all cursor-pointer disabled:opacity-50 ${
                    active
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow'
                      : 'bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Scope Toggles */}
      {settings.mode !== 'off' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {[
            {
              key: 'filterReviews' as const,
              label: isRu ? '💬 Отзывы и комментарии' : '💬 Reviews & Replies'
            },
            {
              key: 'filterUsernames' as const,
              label: isRu ? '👤 Имена и @username' : '👤 Names & Usernames'
            },
            {
              key: 'filterChats' as const,
              label: isRu ? '🗣️ Чаты (Поддержка, Шахматы, AI)' : '🗣️ Chats (Support, Chess, AI)'
            },
            {
              key: 'filterTranslator' as const,
              label: isRu ? '🌐 Переводчик' : '🌐 Translator'
            },
            {
              key: 'censorBrandMentions' as const,
              label: isRu ? '🏷️ Замена Duolingo → DuoWindo6601' : '🏷️ Mask Duolingo → DuoWindo6601'
            }
          ].map((item) => {
            const enabled = Boolean(settings[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                disabled={isAdminView && hasInsufficientRights}
                onClick={() => updateSettings({ [item.key]: !enabled })}
                className={`p-2.5 rounded-xl border flex items-center justify-between transition-colors cursor-pointer disabled:opacity-50 ${
                  enabled
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-100'
                    : 'bg-gray-900/70 border-gray-700 text-gray-400'
                }`}
              >
                <span className="font-bold text-[11px] text-left">{item.label}</span>
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                    enabled ? 'bg-emerald-500 text-black' : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  {enabled ? 'ON' : 'OFF'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive Live Tester */}
      <div className="bg-black/40 p-3.5 rounded-xl border border-gray-700/80 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black text-emerald-300 uppercase tracking-wider">
            🧪 {isRu ? 'Проверка фильтра цензуры:' : 'Live Censorship Tester:'}
          </span>
          {testResult && (
            <span
              className={`text-[10px] font-black px-2 py-0.5 rounded ${
                testResult.isFlagged
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              {testResult.isFlagged
                ? isRu
                  ? `Сработала цензура (${testResult.matchedTerms.length})`
                  : `Filtered (${testResult.matchedTerms.length})`
                : isRu
                ? '✓ Текст чистый'
                : '✓ Clean'}
            </span>
          )}
        </div>
        <input
          type="text"
          value={testInput}
          onChange={(e) => setTestInput(e.target.value)}
          placeholder={
            isRu
              ? 'Введите фразу для проверки цензуры (например: бранное слово или Duolingo)...'
              : 'Type a phrase to test Duolingo-style censorship...'
          }
          className="w-full bg-gray-900 border border-gray-700 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none"
        />
        {testResult && (
          <div className="p-2.5 rounded-xl bg-gray-900/90 border border-gray-800 text-xs space-y-1">
            <div className="text-[10px] text-gray-400 font-bold uppercase">
              {isRu ? 'Результат после фильтрации:' : 'Filtered output:'}
            </div>
            <div className="font-bold text-white break-words">
              {testResult.blocked
                ? isRu
                  ? '🚫 Отправка заблокирована строгим фильтром цензуры'
                  : '🚫 Submission blocked by strict censorship filter'
                : testResult.cleanText}
            </div>
          </div>
        )}
      </div>

      {/* ADMIN-ONLY: Custom Blocked Words & Audit Log */}
      {isAdminView && (
        <div className="space-y-4 pt-2 border-t border-gray-700/80">
          {/* Custom Stop-Words */}
          <div className="bg-black/40 p-3.5 rounded-xl border border-amber-500/40 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-amber-300 uppercase tracking-wider">
                📝 {isRu ? 'Стоп-слова Администратора' : 'Admin Custom Blocked Words'} ({settings.customBlockedWords.length})
              </span>
            </div>

            <form onSubmit={handleAddCustomWord} className="flex gap-2">
              <input
                type="text"
                value={newBlockedWord}
                onChange={(e) => setNewBlockedWord(e.target.value)}
                disabled={hasInsufficientRights}
                placeholder={isRu ? 'Добавить слово в чёрный список...' : 'Add word to blocklist...'}
                className="flex-1 bg-gray-900 border border-gray-700 focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={hasInsufficientRights || !newBlockedWord.trim()}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase rounded-xl disabled:opacity-50 cursor-pointer"
              >
                + {isRu ? 'Добавить' : 'Add'}
              </button>
            </form>

            {settings.customBlockedWords.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {settings.customBlockedWords.map((word) => (
                  <span
                    key={word}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-950/60 border border-rose-500/40 text-rose-200 rounded-lg text-[11px] font-bold"
                  >
                    <span>{word}</span>
                    {!hasInsufficientRights && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomWord(word)}
                        className="text-rose-400 hover:text-white font-black cursor-pointer"
                        title={isRu ? 'Удалить слово' : 'Remove'}
                      >
                        ✕
                      </button>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Audit Logs */}
          <div className="bg-black/40 p-3.5 rounded-xl border border-gray-700/80 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-black text-white uppercase tracking-wider">
                📜 {isRu ? `Журнал срабатываний цензуры (${logs.length})` : `Censorship Audit Logs (${logs.length})`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLogs(getCensorshipLogs())}
                  className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg text-[10px] font-black uppercase cursor-pointer"
                >
                  🔄 {isRu ? 'Обновить' : 'Refresh'}
                </button>
                {logs.length > 0 && !hasInsufficientRights && (
                  <button
                    type="button"
                    onClick={() => {
                      clearCensorshipLogs();
                      setLogs([]);
                      setToast?.(isRu ? '🧹 Журнал цензуры очищен' : '🧹 Censorship logs cleared');
                    }}
                    className="px-2.5 py-1 bg-rose-900/50 hover:bg-rose-800 text-rose-200 border border-rose-500/40 rounded-lg text-[10px] font-black uppercase cursor-pointer"
                  >
                    🗑️ {isRu ? 'Очистить' : 'Clear'}
                  </button>
                )}
              </div>
            </div>

            {logs.length === 0 ? (
              <p className="text-[11px] text-gray-400 italic">
                {isRu ? 'Нарушений пока не зафиксировано.' : 'No censorship events recorded yet.'}
              </p>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-2.5 bg-gray-900/90 border border-gray-800 rounded-xl text-[11px] flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-gray-400">{log.timestamp}</span>
                        <span className="px-1.5 py-0.5 bg-gray-800 text-sky-300 rounded font-black uppercase text-[9px]">
                          {log.source}
                        </span>
                        {log.userName && (
                          <span className="text-gray-300 font-bold">{log.userName}</span>
                        )}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded font-black uppercase text-[9px] ${
                          log.action === 'blocked'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {log.action === 'blocked' ? '🚫 Blocked' : '🛡️ Masked'}
                      </span>
                    </div>
                    <div className="text-gray-200 font-bold break-words">
                      ➔ {log.censoredText}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
