import React, { useState } from 'react';
import {
  getWorkspaceAccessToken,
  signInWithGoogleWorkspace,
  isWorkspaceDemoMode,
  setWorkspaceDemoMode,
  isWorkspaceConnected,
} from '../services/workspaceService';
import { UserProgress, Course } from '../types';
import { playSound } from '../services/audioService';

interface GoogleWorkspaceCardProps {
  user: UserProgress;
  currentCourse?: Course;
  onOpenWorkspaceModal: (tab?: 'calendar' | 'gmail' | 'contacts' | 'meet') => void;
  lang?: string;
}

export const GoogleWorkspaceCard: React.FC<GoogleWorkspaceCardProps> = ({
  user,
  currentCourse,
  onOpenWorkspaceModal,
  lang = 'ru',
}) => {
  const isRu = lang === 'ru';
  const hasToken = Boolean(getWorkspaceAccessToken());
  const isDemo = isWorkspaceDemoMode();
  const isConnected = hasToken || isDemo;

  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleQuickConnect = async () => {
    playSound('click');
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      await signInWithGoogleWorkspace();
      playSound('correct');
      onOpenWorkspaceModal('calendar');
    } catch (e: any) {
      setAuthError(e?.message || 'Ошибка авторизации Google Workspace');
      playSound('wrong');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleQuickDemo = () => {
    playSound('click');
    setWorkspaceDemoMode(true);
    setAuthError(null);
    playSound('fanfare');
    onOpenWorkspaceModal('calendar');
  };

  return (
    <div className="w-full bg-duo-card rounded-3xl border-2 border-indigo-500/50 p-5 md:p-6 shadow-xl space-y-4 md:col-span-2 relative overflow-hidden">
      {/* Background Accent glow */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-gradient-to-br from-blue-600/20 via-indigo-600/10 to-transparent rounded-full blur-2xl pointer-events-none" />

      {/* Card Header */}
      <div className="flex items-start justify-between border-b border-gray-800 pb-3 flex-wrap gap-3">
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-amber-500 flex items-center justify-center text-2xl shadow-md border border-white/20 shrink-0">
            🌐
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-wider">
                {isRu ? 'Интеграция Google Workspace' : 'Google Workspace Suite'}
              </h3>
              <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                isConnected
                  ? isDemo
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}>
                {isConnected
                  ? isDemo
                    ? (isRu ? '🧪 Демо-режим' : '🧪 Demo Mode')
                    : (isRu ? '✅ Подключено' : '✅ Active')
                  : (isRu ? '⚠️ Требуется вход' : '⚠️ Connect Needed')}
              </span>
            </div>
            <p className="text-xs text-gray-400 font-bold mt-0.5">
              {isRu
                ? 'Google Calendar • Gmail • Контакты • Google Meet в приложении DuoWindo6601'
                : 'Google Calendar • Gmail • Contacts • Google Meet in DuoWindo6601'}
            </p>
          </div>
        </div>

        <button
          onClick={() => { playSound('click'); onOpenWorkspaceModal('calendar'); }}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
        >
          <span>🚀</span>
          <span>{isRu ? 'Открыть Workspace' : 'Open Workspace'}</span>
        </button>
      </div>

      {authError && (
        <div className="p-3 bg-rose-950/80 border border-rose-500/50 text-rose-200 text-xs rounded-xl font-bold">
          {authError}
        </div>
      )}

      {/* 4 Feature Badges Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
        {/* Calendar */}
        <button
          onClick={() => { playSound('click'); onOpenWorkspaceModal('calendar'); }}
          className="p-3 rounded-2xl bg-black/40 hover:bg-gray-800/80 border border-blue-500/30 hover:border-blue-500 transition-all text-left space-y-1 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xl group-hover:scale-110 transition-transform">📅</span>
            <span className="text-[10px] text-blue-400 font-bold uppercase">{isRu ? 'Календарь' : 'Calendar'}</span>
          </div>
          <h5 className="font-bold text-white text-xs truncate">Google Calendar</h5>
          <p className="text-[10px] text-gray-400 leading-tight">
            {isRu ? 'Напоминания и уроки' : 'Study reminders'}
          </p>
        </button>

        {/* Gmail */}
        <button
          onClick={() => { playSound('click'); onOpenWorkspaceModal('gmail'); }}
          className="p-3 rounded-2xl bg-black/40 hover:bg-gray-800/80 border border-rose-500/30 hover:border-rose-500 transition-all text-left space-y-1 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xl group-hover:scale-110 transition-transform">✉️</span>
            <span className="text-[10px] text-rose-400 font-bold uppercase">Gmail</span>
          </div>
          <h5 className="font-bold text-white text-xs truncate">Gmail Почта</h5>
          <p className="text-[10px] text-gray-400 leading-tight">
            {isRu ? 'Отчёты и приглашения' : 'Reports & invites'}
          </p>
        </button>

        {/* Contacts */}
        <button
          onClick={() => { playSound('click'); onOpenWorkspaceModal('contacts'); }}
          className="p-3 rounded-2xl bg-black/40 hover:bg-gray-800/80 border border-amber-500/30 hover:border-amber-500 transition-all text-left space-y-1 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xl group-hover:scale-110 transition-transform">👥</span>
            <span className="text-[10px] text-amber-400 font-bold uppercase">{isRu ? 'Контакты' : 'Contacts'}</span>
          </div>
          <h5 className="font-bold text-white text-xs truncate">Google Contacts</h5>
          <p className="text-[10px] text-gray-400 leading-tight">
            {isRu ? 'Партнёры по учёбе' : 'Study buddies'}
          </p>
        </button>

        {/* Meet */}
        <button
          onClick={() => { playSound('click'); onOpenWorkspaceModal('meet'); }}
          className="p-3 rounded-2xl bg-black/40 hover:bg-gray-800/80 border border-emerald-500/30 hover:border-emerald-500 transition-all text-left space-y-1 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xl group-hover:scale-110 transition-transform">📹</span>
            <span className="text-[10px] text-emerald-400 font-bold uppercase">Meet</span>
          </div>
          <h5 className="font-bold text-white text-xs truncate">Google Meet</h5>
          <p className="text-[10px] text-gray-400 leading-tight">
            {isRu ? 'Звонки для практики' : 'Video practice'}
          </p>
        </button>
      </div>

      {/* Quick Connect / Status Prompt */}
      {!isConnected && (
        <div className="bg-gradient-to-r from-blue-950/60 to-indigo-950/60 p-3.5 rounded-2xl border border-blue-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-blue-200/90 font-medium text-center sm:text-left">
            💡 {isRu
              ? 'Войдите через Google или включите Демо-режим, чтобы синхронизировать Календарь, почту Gmail, Контакты и встречи Google Meet.'
              : 'Connect Google Workspace or enable Demo Mode to sync Calendar, Gmail, Contacts, and Google Meet.'}
          </p>
          <div className="flex items-center gap-2 shrink-0 flex-wrap justify-center sm:justify-end">
            <button
              onClick={handleQuickDemo}
              className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow transition-all flex items-center space-x-1.5 cursor-pointer"
            >
              <span>🧪</span>
              <span>{isRu ? 'Демо-режим' : 'Demo Mode'}</span>
            </button>
            <button
              onClick={handleQuickConnect}
              disabled={isAuthenticating}
              className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-800 font-black text-xs uppercase tracking-wider rounded-xl shadow transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>{isAuthenticating ? (isRu ? 'Вход...' : 'Connecting...') : (isRu ? 'Google Вход' : 'Connect Google')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
