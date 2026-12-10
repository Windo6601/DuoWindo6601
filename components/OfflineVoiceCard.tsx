import React, { useEffect, useState } from 'react';
import { UserProgress } from '../types';
import { playSound } from '../services/audioService';
import { useOnlineStatus } from './OfflineIndicator';
import {
  OFFLINE_VOICE_EVENT,
  OFFLINE_VOICE_PACKS,
  OFFLINE_VOICE_PROFILES,
  OfflineVoiceConfig,
  OfflineVoicePackId,
  OfflineVoicePacksState,
  OfflineVoiceProfileId,
  downloadAllOfflineVoicePacks,
  downloadOfflineVoicePack,
  getAvailableSystemVoices,
  getCachedOfflineAudioClipsCount,
  getDownloadedOfflineVoicePacksCount,
  getOfflineVoiceConfig,
  getOfflineVoicePacksState,
  speakWithOfflineVoice,
  updateOfflineVoiceConfig,
} from '../services/offlineVoiceService';

interface OfflineVoiceCardProps {
  user: UserProgress;
  setUser: React.Dispatch<React.SetStateAction<UserProgress>>;
  setToast: (msg: string) => void;
  storageKey?: string;
  compact?: boolean;
}

export const OfflineVoiceCard: React.FC<OfflineVoiceCardProps> = ({
  user,
  setUser,
  setToast,
  storageKey = 'duo_user_progress_6601',
  compact = false,
}) => {
  const isRu = user.language === 'ru';
  const isOnline = useOnlineStatus();
  const [config, setConfig] = useState<OfflineVoiceConfig>(() => getOfflineVoiceConfig());
  const [packsState, setPacksState] = useState<OfflineVoicePacksState>(() => getOfflineVoicePacksState());
  const [systemVoices, setSystemVoices] = useState<SpeechSynthesisVoice[]>(() => getAvailableSystemVoices());
  const [cachedClips, setCachedClips] = useState<number>(() => getCachedOfflineAudioClipsCount());
  const [testingId, setTestingId] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => {
      setConfig(getOfflineVoiceConfig());
      setPacksState(getOfflineVoicePacksState());
      setSystemVoices(getAvailableSystemVoices());
      setCachedClips(getCachedOfflineAudioClipsCount());
    };
    window.addEventListener(OFFLINE_VOICE_EVENT, refresh);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    }
    return () => {
      window.removeEventListener(OFFLINE_VOICE_EVENT, refresh);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
      }
    };
  }, []);

  const isOfflineProviderActive = user.voiceProvider === 'offline';
  const readyCount = getDownloadedOfflineVoicePacksCount();

  const handleActivateOfflineVoice = () => {
    playSound('select');
    setUser((prev) => {
      const updated: UserProgress = {
        ...prev,
        voiceProvider: 'offline',
        offlineVoiceProfile: config.profile,
        offlineVoiceUri: config.preferredSystemVoiceUri,
      };
      try {
        const json = JSON.stringify(updated);
        localStorage.setItem(storageKey, json);
        localStorage.setItem('duowindo6601_user_progress_v1', json);
      } catch {}
      return updated;
    });
    setToast(
      isRu
        ? '🔊 Включён «Офлайн-голос» — озвучка работает без интернета'
        : '🔊 Offline Voice enabled — pronunciation works without internet'
    );
  };

  const handleSelectProfile = (profileId: OfflineVoiceProfileId) => {
    playSound('select');
    const next = updateOfflineVoiceConfig({ profile: profileId });
    setConfig(next);
    setUser((prev) => {
      const updated: UserProgress = {
        ...prev,
        offlineVoiceProfile: profileId,
      };
      try {
        const json = JSON.stringify(updated);
        localStorage.setItem(storageKey, json);
        localStorage.setItem('duowindo6601_user_progress_v1', json);
      } catch {}
      return updated;
    });
    const meta = OFFLINE_VOICE_PROFILES.find((p) => p.id === profileId);
    setToast(
      isRu
        ? `🔊 Профиль офлайн-голоса: ${meta?.titleRu || profileId}`
        : `🔊 Offline voice profile: ${meta?.titleEn || profileId}`
    );
  };

  const handleSelectSystemVoice = (uri: string) => {
    playSound('click');
    const next = updateOfflineVoiceConfig({ preferredSystemVoiceUri: uri });
    setConfig(next);
    setUser((prev) => {
      const updated: UserProgress = {
        ...prev,
        offlineVoiceUri: uri,
      };
      try {
        const json = JSON.stringify(updated);
        localStorage.setItem(storageKey, json);
        localStorage.setItem('duowindo6601_user_progress_v1', json);
      } catch {}
      return updated;
    });
  };

  const handleDownloadPack = (packId: OfflineVoicePackId) => {
    playSound('click');
    const next = downloadOfflineVoicePack(packId);
    setPacksState(next);
    const meta = OFFLINE_VOICE_PACKS.find((p) => p.id === packId);
    setToast(
      isRu
        ? `✓ Голосовой пакет «${meta?.titleRu || packId}» готов к работе без интернета`
        : `✓ Voice pack "${meta?.titleEn || packId}" ready offline`
    );
  };

  const handleDownloadAllPacks = () => {
    playSound('fanfare');
    const next = downloadAllOfflineVoicePacks();
    setPacksState(next);
    setToast(
      isRu
        ? '✓ Все офлайн-голоса сохранены локально и готовы к работе без интернета!'
        : '✓ All offline voices saved locally for offline playback!'
    );
  };

  const handleTestOfflineVoice = async (packId?: OfflineVoicePackId) => {
    playSound('click');
    const id = packId || 'ru_en';
    setTestingId(id);
    const pack = OFFLINE_VOICE_PACKS.find((p) => p.id === id);
    const sampleText = pack
      ? (isRu ? pack.sampleRu : pack.sampleEn)
      : (isRu ? 'Привет! Офлайн-голос работает без интернета.' : 'Hello! Offline voice works without internet.');
    const sampleLang = id === 'ru_en'
      ? (isRu ? 'ru' : (user.language || 'en'))
      : (pack?.sampleLang || (user.language || 'en'));
    try {
      await speakWithOfflineVoice(sampleText, sampleLang, false, {
        profileId: config.profile,
        preferredVoiceUri: config.preferredSystemVoiceUri,
      });
    } finally {
      setTimeout(() => setTestingId(null), 700);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-emerald-950/25 border border-emerald-500/40 space-y-4 text-left">
      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-lg">🔊</span>
            <h4 className="text-sm font-black uppercase tracking-wider text-emerald-300">
              {isRu ? 'Офлайн-голос (Без интернета)' : 'Offline Voice (No Internet)'}
            </h4>
          </div>
          <p className="text-xs text-slate-300 font-medium">
            {isRu
              ? `Локальный синтез речи и сохранённые фразы · Пакетов: ${readyCount}/${OFFLINE_VOICE_PACKS.length} · Кэш фраз: ${cachedClips}${
                  !isOnline ? ' · Сейчас офлайн' : ''
                }`
              : `Local speech synthesis & cached phrases · Packs: ${readyCount}/${OFFLINE_VOICE_PACKS.length} · Cached clips: ${cachedClips}${
                  !isOnline ? ' · Currently offline' : ''
                }`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => void handleTestOfflineVoice()}
            disabled={testingId === 'ru_en'}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-emerald-500/40 text-emerald-200 font-black text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {testingId === 'ru_en'
              ? (isRu ? '🔊 Звучит...' : '🔊 Speaking...')
              : (isRu ? '🔊 Тест голоса' : '🔊 Test Voice')}
          </button>

          <button
            type="button"
            onClick={handleActivateOfflineVoice}
            className={`px-3.5 py-2 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              isOfflineProviderActive
                ? 'bg-emerald-500 text-slate-950 shadow'
                : 'bg-emerald-700/80 hover:bg-emerald-600 text-white'
            }`}
          >
            {isOfflineProviderActive
              ? (isRu ? '✓ Офлайн-голос активен' : '✓ Offline Voice Active')
              : (isRu ? 'Включить офлайн-голос' : 'Use Offline Voice')}
          </button>
        </div>
      </div>

      {/* Offline Voice Profiles (4 Distinct Timbres) */}
      <div className="space-y-2">
        <span className="text-[11px] font-black uppercase tracking-wider text-emerald-200 block">
          {isRu ? 'Тембр и скорость офлайн-диктора:' : 'Offline Voice Timbre & Pace:'}
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {OFFLINE_VOICE_PROFILES.map((profile) => {
            const active = config.profile === profile.id;
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => handleSelectProfile(profile.id)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-600/80 border-emerald-300 text-white shadow'
                    : 'bg-slate-900/70 hover:bg-slate-800 border-slate-700 text-slate-200'
                }`}
              >
                <span className="text-xs font-black block">
                  {isRu ? profile.titleRu : profile.titleEn}
                </span>
                <span className="text-[10px] text-slate-300 block leading-snug mt-0.5">
                  {isRu ? profile.descRu : profile.descEn}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Device System Voice Selector */}
      {!compact && systemVoices.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
          <label className="text-[11px] font-bold text-emerald-200 shrink-0">
            {isRu ? 'Голос устройства:' : 'Device voice:'}
          </label>
          <select
            value={config.preferredSystemVoiceUri}
            onChange={(e) => handleSelectSystemVoice(e.target.value)}
            className="flex-1 min-w-0 bg-slate-950/80 border border-emerald-500/40 rounded-lg px-2.5 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-emerald-400"
          >
            <option value="">
              {isRu ? 'Автоматический подбор по языку курса' : 'Auto-select by course language'}
            </option>
            {systemVoices.slice(0, 60).map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {`${v.name} (${v.lang})${v.localService ? ' · Local' : ''}`}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Downloadable Offline Voice Packs */}
      {!compact && (
        <div className="space-y-2.5 pt-2 border-t border-emerald-500/25">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-black uppercase tracking-wider text-emerald-200">
              {isRu ? 'Офлайн-пакеты голосов для курсов:' : 'Offline Course Voice Packs:'}
            </span>
            <button
              type="button"
              onClick={handleDownloadAllPacks}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0 transition-all"
            >
              {isRu ? 'Скачать все голоса' : 'Download All Voices'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {OFFLINE_VOICE_PACKS.map((pack) => {
              const ready = Boolean(packsState.packs[pack.id]?.downloaded);
              return (
                <div
                  key={pack.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                    ready
                      ? 'bg-emerald-950/40 border-emerald-500/40'
                      : 'bg-slate-900/75 border-slate-800'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white truncate">
                      {isRu ? pack.titleRu : pack.titleEn}
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium truncate">
                      {(isRu ? pack.subtitleRu : pack.subtitleEn) + ' · ' + pack.sizeMb}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleTestOfflineVoice(pack.id)}
                      className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                      title={isRu ? 'Прослушать пример офлайн' : 'Preview voice offline'}
                    >
                      🔊
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadPack(pack.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0 transition-all ${
                        ready
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                          : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                      }`}
                    >
                      {ready ? (isRu ? '✓ Готов' : '✓ Ready') : (isRu ? 'Скачать' : 'Save')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
