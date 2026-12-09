import React, { useState, useEffect } from 'react';
import {
  getWorkspaceAccessToken,
  signInWithGoogleWorkspace,
  disconnectWorkspace,
  isWorkspaceDemoMode,
  setWorkspaceDemoMode,
  isWorkspaceConnected,
  listCalendarEvents,
  createCalendarEvent,
  deleteCalendarEvent,
  CalendarEventItem,
  listGmailMessages,
  sendGmailEmail,
  GmailMessageSummary,
  listGoogleContacts,
  createGoogleContact,
  deleteGoogleContact,
  GoogleContactItem,
  createGoogleMeetSpace,
  GoogleMeetSpace,
} from '../services/workspaceService';
import { UserProgress, Course } from '../types';
import { playSound } from '../services/audioService';

interface GoogleWorkspaceModalProps {
  user: UserProgress;
  currentCourse?: Course;
  onClose: () => void;
  lang?: string;
  initialTab?: 'calendar' | 'gmail' | 'contacts' | 'meet';
}

export const GoogleWorkspaceModal: React.FC<GoogleWorkspaceModalProps> = ({
  user,
  currentCourse,
  onClose,
  lang = 'ru',
  initialTab = 'calendar',
}) => {
  const isRu = lang === 'ru';
  const [activeTab, setActiveTab] = useState<'calendar' | 'gmail' | 'contacts' | 'meet'>(initialTab);
  const [hasToken, setHasToken] = useState<boolean>(() => Boolean(getWorkspaceAccessToken()));
  const [isDemo, setIsDemo] = useState<boolean>(() => isWorkspaceDemoMode());
  const isConnected = hasToken || isDemo;

  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showAccessDeniedGuide, setShowAccessDeniedGuide] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  // Calendar states
  const [calendarEvents, setCalendarEvents] = useState<CalendarEventItem[]>([]);
  const [isLoadingCalendar, setIsLoadingCalendar] = useState(false);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [eventSummary, setEventSummary] = useState('');
  const [eventDate, setEventDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [eventTime, setEventTime] = useState('18:00');
  const [eventDuration, setEventDuration] = useState(30);

  // Gmail states
  const [gmailMessages, setGmailMessages] = useState<GmailMessageSummary[]>([]);
  const [isLoadingGmail, setIsLoadingGmail] = useState(false);
  const [gmailError, setGmailError] = useState<string | null>(null);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [emailSuccessToast, setEmailSuccessToast] = useState<string | null>(null);

  // Contacts states
  const [contacts, setContacts] = useState<GoogleContactItem[]>([]);
  const [isLoadingContacts, setIsLoadingContacts] = useState(false);
  const [contactsError, setContactsError] = useState<string | null>(null);
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');

  // Meet states
  const [activeMeetSpaces, setActiveMeetSpaces] = useState<GoogleMeetSpace[]>([]);
  const [isCreatingMeet, setIsCreatingMeet] = useState(false);
  const [meetError, setMeetError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  // Generic Destructive Confirmation Dialog state
  const [confirmationDialog, setConfirmationDialog] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmButtonLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Load active tab data on auth/connection change
  useEffect(() => {
    if (!isConnected) return;
    if (activeTab === 'calendar') loadCalendar();
    else if (activeTab === 'gmail') loadGmail();
    else if (activeTab === 'contacts') loadContacts();
  }, [isConnected, activeTab]);

  const handleSignIn = async () => {
    playSound('click');
    setIsAuthenticating(true);
    setAuthError(null);
    setShowAccessDeniedGuide(false);
    try {
      await signInWithGoogleWorkspace();
      setHasToken(true);
      setIsDemo(false);
      playSound('correct');
    } catch (e: any) {
      const msg = e?.message || 'Ошибка авторизации Google Workspace';
      setAuthError(msg);
      if (
        msg.includes('403') ||
        msg.includes('access_denied') ||
        msg.includes('Testing') ||
        msg.includes('closed')
      ) {
        setShowAccessDeniedGuide(true);
      }
      playSound('wrong');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleEnableDemoMode = () => {
    playSound('click');
    setWorkspaceDemoMode(true);
    setIsDemo(true);
    setAuthError(null);
    playSound('fanfare');
  };

  const handleDisconnect = () => {
    playSound('click');
    disconnectWorkspace();
    setHasToken(false);
    setIsDemo(false);
    setCalendarEvents([]);
    setGmailMessages([]);
    setContacts([]);
  };

  const handleCopyText = (text: string, label: string) => {
    playSound('click');
    navigator.clipboard.writeText(text);
    setCopiedNotice(label);
    setTimeout(() => setCopiedNotice(null), 3000);
  };

  // Calendar actions
  const loadCalendar = async () => {
    setIsLoadingCalendar(true);
    setCalendarError(null);
    try {
      const items = await listCalendarEvents(12);
      setCalendarEvents(items);
    } catch (e: any) {
      setCalendarError(e?.message || 'Не удалось загрузить события календаря');
    } finally {
      setIsLoadingCalendar(false);
    }
  };

  const handleCreateEvent = async () => {
    if (!eventDate || !eventTime) return;
    const summary = eventSummary.trim() || `Урок DuoWindo6601: ${currentCourse?.name || 'Языки'}`;
    const startIso = new Date(`${eventDate}T${eventTime}:00`).toISOString();
    const endIso = new Date(new Date(startIso).getTime() + eventDuration * 60000).toISOString();
    const description = `Занятие в приложении DuoWindo6601. Ударный режим: ${user.streak} дн., XP: ${user.xp}.`;

    // Confirm dialog before writing to Calendar
    setConfirmationDialog({
      isOpen: true,
      title: isRu ? 'Добавить событие в Google Calendar?' : 'Add event to Google Calendar?',
      description: isRu
        ? `В ваш основной календарь Google будет добавлено событие «${summary}» на ${eventDate} в ${eventTime} (длительность ${eventDuration} мин).`
        : `A new event "${summary}" will be added to your Google Calendar on ${eventDate} at ${eventTime}.`,
      confirmButtonLabel: isRu ? 'Добавить в Календарь' : 'Add to Calendar',
      onConfirm: async () => {
        try {
          await createCalendarEvent(summary, description, startIso, endIso);
          setShowAddEventModal(false);
          setEventSummary('');
          playSound('correct');
          await loadCalendar();
        } catch (e: any) {
          setCalendarError(e?.message || 'Ошибка добавления события');
          playSound('wrong');
        }
      },
    });
  };

  const handleDeleteEvent = (eventId: string, summary: string) => {
    playSound('click');
    setConfirmationDialog({
      isOpen: true,
      title: isRu ? 'Удалить событие из Google Calendar?' : 'Delete Google Calendar event?',
      description: isRu
        ? `Вы уверены, что хотите удалить событие «${summary}» из вашего календаря Google? Это действие нельзя отменить.`
        : `Are you sure you want to delete "${summary}" from your Google Calendar? This action cannot be undone.`,
      confirmButtonLabel: isRu ? 'Удалить событие' : 'Delete Event',
      onConfirm: async () => {
        try {
          await deleteCalendarEvent(eventId);
          playSound('click');
          await loadCalendar();
        } catch (e: any) {
          setCalendarError(e?.message || 'Ошибка удаления события');
        }
      },
    });
  };

  // Gmail actions
  const loadGmail = async () => {
    setIsLoadingGmail(true);
    setGmailError(null);
    try {
      const msgs = await listGmailMessages(10);
      setGmailMessages(msgs);
    } catch (e: any) {
      setGmailError(e?.message || 'Не удалось загрузить сообщения Gmail');
    } finally {
      setIsLoadingGmail(false);
    }
  };

  const handleOpenComposeStudyReport = () => {
    playSound('click');
    setEmailSubject(isRu ? `Мой прогресс в DuoWindo6601 (${currentCourse?.name || 'Языки'})` : `My DuoWindo6601 Progress Report`);
    setEmailBody(
      isRu
        ? `Привет!\n\nДелюсь своими успехами в приложении DuoWindo6601:\n• Активный курс: ${currentCourse?.name || 'Языки'}\n• Ударный режим: ${user.streak} дней подряд 🔥\n• Набрано опыта (XP): ${user.xp} 💎\n\nПрисоединяйся к обучению в DuoWindo6601!\nhttps://ais-dev-ujm2ttrsbtjzfq4vw4ugz3-76544165513.us-east1.run.app`
        : `Hi!\n\nHere is my learning progress in DuoWindo6601:\n• Active Course: ${currentCourse?.name || 'Languages'}\n• Streak: ${user.streak} days 🔥\n• Total XP: ${user.xp}\n\nJoin me in DuoWindo6601!`
    );
    setShowComposeModal(true);
  };

  const handleSendEmail = () => {
    if (!emailTo.trim() || !emailSubject.trim()) return;

    setConfirmationDialog({
      isOpen: true,
      title: isRu ? 'Отправить письмо через Gmail?' : 'Send email via Gmail?',
      description: isRu
        ? `Письмо с темой «${emailSubject}» будет отправлено на адрес ${emailTo} от вашего имени.`
        : `An email with subject "${emailSubject}" will be sent to ${emailTo} on your behalf.`,
      confirmButtonLabel: isRu ? 'Отправить письмо' : 'Send Email',
      onConfirm: async () => {
        try {
          await sendGmailEmail(emailTo.trim(), emailSubject.trim(), emailBody);
          setShowComposeModal(false);
          setEmailTo('');
          setEmailSubject('');
          setEmailBody('');
          setEmailSuccessToast(isRu ? '✅ Письмо успешно отправлено через Gmail!' : '✅ Email sent via Gmail!');
          setTimeout(() => setEmailSuccessToast(null), 4000);
          playSound('correct');
        } catch (e: any) {
          setGmailError(e?.message || 'Ошибка отправки письма');
          playSound('wrong');
        }
      },
    });
  };

  // Contacts actions
  const loadContacts = async () => {
    setIsLoadingContacts(true);
    setContactsError(null);
    try {
      const items = await listGoogleContacts(25);
      setContacts(items);
    } catch (e: any) {
      setContactsError(e?.message || 'Не удалось загрузить контакты Google');
    } finally {
      setIsLoadingContacts(false);
    }
  };

  const handleCreateContact = () => {
    if (!newContactName.trim()) return;
    const name = newContactName.trim();
    const email = newContactEmail.trim() || undefined;
    const phone = newContactPhone.trim() || undefined;

    setConfirmationDialog({
      isOpen: true,
      title: isRu ? 'Добавить контакт в Google Contacts?' : 'Add Google Contact?',
      description: isRu
        ? `Контакт «${name}» (${email || phone || 'без контактов'}) будет сохранён в вашей адресной книге Google.`
        : `Contact "${name}" will be added to your Google Contacts.`,
      confirmButtonLabel: isRu ? 'Сохранить контакт' : 'Save Contact',
      onConfirm: async () => {
        try {
          await createGoogleContact(name, email, phone);
          setShowAddContactModal(false);
          setNewContactName('');
          setNewContactEmail('');
          setNewContactPhone('');
          playSound('correct');
          await loadContacts();
        } catch (e: any) {
          setContactsError(e?.message || 'Ошибка сохранения контакта');
          playSound('wrong');
        }
      },
    });
  };

  const handleDeleteContact = (resourceName: string, name: string) => {
    playSound('click');
    setConfirmationDialog({
      isOpen: true,
      title: isRu ? 'Удалить контакт из Google Contacts?' : 'Delete Contact from Google?',
      description: isRu
        ? `Вы уверены, что хотите удалить контакт «${name}»? Данные будут удалены из Google Contacts.`
        : `Are you sure you want to delete "${name}" from your Google Contacts?`,
      confirmButtonLabel: isRu ? 'Удалить контакт' : 'Delete Contact',
      onConfirm: async () => {
        try {
          await deleteGoogleContact(resourceName);
          playSound('click');
          await loadContacts();
        } catch (e: any) {
          setContactsError(e?.message || 'Ошибка удаления контакта');
        }
      },
    });
  };

  // Meet actions
  const handleCreateMeet = async () => {
    playSound('click');
    setIsCreatingMeet(true);
    setMeetError(null);
    try {
      const space = await createGoogleMeetSpace();
      setActiveMeetSpaces(prev => [space, ...prev]);
      playSound('fanfare');
    } catch (e: any) {
      setMeetError(e?.message || 'Не удалось создать встречу Google Meet');
      playSound('wrong');
    } finally {
      setIsCreatingMeet(false);
    }
  };

  const handleCopyMeetLink = (url: string) => {
    playSound('click');
    navigator.clipboard.writeText(url);
    setCopiedLink(url);
    setTimeout(() => setCopiedLink(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-duo-card border-2 border-gray-700 rounded-3xl max-w-3xl w-full p-5 sm:p-7 shadow-2xl relative text-white space-y-6 max-h-[92vh] overflow-y-auto no-scrollbar">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-800 pb-4 flex-wrap gap-3">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-emerald-600 to-amber-500 flex items-center justify-center text-2xl shadow-lg border border-white/20 shrink-0">
              🌐
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-black text-lg sm:text-xl uppercase tracking-wide">
                  {isRu ? 'Google Workspace в DuoWindo6601' : 'Google Workspace Suite'}
                </h3>
                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                  isConnected
                    ? isDemo
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                }`}>
                  {isConnected
                    ? isDemo
                      ? (isRu ? '🧪 Демо-режим Workspace' : '🧪 Demo Mode')
                      : (isRu ? '✅ Google OAuth (Подключено)' : '✅ Google Connected')
                    : (isRu ? '⚠️ Требуется подключение' : '⚠️ Connect Needed')}
                </span>
              </div>
              <p className="text-xs text-gray-400 font-bold mt-0.5">
                {isRu 
                  ? 'Календарь • Gmail • Контакты • Google Meet для совместной языковой практики' 
                  : 'Calendar • Gmail • Contacts • Google Meet for collaborative learning'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isConnected && (
              <button
                onClick={handleDisconnect}
                className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-xl text-xs font-bold transition-all border border-gray-700 cursor-pointer"
                title="Отключить сессию Workspace"
              >
                {isRu ? 'Отключить' : 'Disconnect'}
              </button>
            )}
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white flex items-center justify-center font-bold text-lg transition-all cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* AUTHENTICATION PROMPT IF NOT CONNECTED */}
        {!isConnected ? (
          <div className="p-5 sm:p-6 bg-gradient-to-br from-blue-950/60 via-indigo-950/50 to-purple-950/60 border-2 border-blue-500/40 rounded-3xl space-y-4 shadow-xl">
            <div className="text-center space-y-2 max-w-xl mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-3xl mx-auto shadow-inner">
                🔐
              </div>
              <h4 className="font-black text-base sm:text-lg text-white uppercase tracking-wider">
                {isRu ? 'Подключите сервисы Google Workspace' : 'Connect Google Workspace Services'}
              </h4>
              <p className="text-xs text-blue-200/90 leading-relaxed font-medium">
                {isRu
                  ? 'Синхронизируйте напоминания об уроках в Google Calendar, делитесь отчётами о прогрессе через Gmail, находите партнёров по учёбе в Контактах и создавайте звонки в Google Meet.'
                  : 'Schedule study sessions in Google Calendar, send progress reports via Gmail, manage study partners in Contacts, and generate Google Meet video spaces.'}
              </p>
            </div>

            {authError && (
              <div className="p-3 bg-rose-950/80 border border-rose-500/50 text-rose-200 text-xs rounded-2xl font-bold max-w-xl mx-auto">
                <div className="flex items-center gap-2 mb-1 text-rose-300">
                  <span className="text-base">⚠️</span>
                  <span>{isRu ? 'Сообщение системы авторизации Google:' : 'Google Auth message:'}</span>
                </div>
                <p className="font-normal text-[11px] leading-relaxed">{authError}</p>
              </div>
            )}

            {/* Two Action Buttons: Real OAuth & Instant Demo Mode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto pt-1">
              {/* Button 1: Google OAuth */}
              <button
                onClick={handleSignIn}
                disabled={isAuthenticating}
                className="p-3.5 bg-white hover:bg-slate-100 text-slate-800 font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl transition-all flex items-center justify-center space-x-2.5 border border-slate-300 active:scale-95 cursor-pointer disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span className="truncate">
                  {isAuthenticating
                    ? (isRu ? 'Вход в Google...' : 'Connecting...')
                    : (isRu ? 'Войти через Google' : 'Sign in with Google')}
                </span>
              </button>

              {/* Button 2: Sandbox / Demo Mode */}
              <button
                onClick={handleEnableDemoMode}
                className="p-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl transition-all flex items-center justify-center space-x-2 active:scale-95 cursor-pointer border border-purple-400/40"
              >
                <span>🧪</span>
                <span className="truncate">{isRu ? 'Включить Демо-режим' : 'Enable Demo Mode'}</span>
              </button>
            </div>

            {/* EXPLANATORY GUIDE FOR 403 ACCESS_DENIED & VA997217 */}
            <div className="bg-black/50 border border-amber-500/40 rounded-2xl p-4 max-w-xl mx-auto space-y-2.5 text-xs text-left">
              <div
                onClick={() => setShowAccessDeniedGuide(!showAccessDeniedGuide)}
                className="flex items-center justify-between cursor-pointer text-amber-300 font-bold select-none"
              >
                <div className="flex items-center gap-2">
                  <span>🛡️</span>
                  <span>
                    {isRu
                      ? 'Ошибка 403: access_denied? Как добавить va997217@gmail.com'
                      : 'Error 403: access_denied? How to allow va997217@gmail.com'}
                  </span>
                </div>
                <span className="text-xs text-gray-400">{showAccessDeniedGuide ? '▲ скрыть' : '▼ подробнее'}</span>
              </div>

              {(showAccessDeniedGuide || authError) && (
                <div className="space-y-3 pt-2 text-gray-300 text-[11px] leading-relaxed border-t border-gray-800">
                  <p className="bg-amber-950/40 p-2.5 rounded-xl border border-amber-500/30 text-amber-200">
                    {isRu
                      ? 'Google блокирует аккаунт «va997217@gmail.com», так как проект silicon-stone-ssjh2 находится в режиме тестирования (Testing). В этом режиме Google даёт доступ ТОЛЬКО тем почтовым адресам, которые внесены разработчиком в список «Тестовые пользователи».'
                      : 'Google blocks "va997217@gmail.com" because cloud project silicon-stone-ssjh2 is in Testing mode, which allows only pre-approved test users.'}
                  </p>

                  <div className="space-y-1.5 font-sans">
                    <span className="font-bold text-white block">{isRu ? 'Инструкция для разработчика / владельца проекта:' : 'How to approve the user in Google Cloud Console:'}</span>
                    <ol className="list-decimal pl-5 space-y-1 text-gray-300">
                      <li>
                        {isRu ? 'Откройте Google Cloud Console по ссылке:' : 'Open Google Cloud Console:'}
                        <div className="mt-1 flex items-center gap-1.5">
                          <code className="bg-black/70 px-2 py-1 rounded text-[10px] text-blue-300 font-mono truncate">
                            https://console.cloud.google.com/apis/credentials/consent?project=silicon-stone-ssjh2
                          </code>
                          <button
                            onClick={() => handleCopyText('https://console.cloud.google.com/apis/credentials/consent?project=silicon-stone-ssjh2', 'url')}
                            className="px-2 py-1 bg-gray-800 hover:bg-gray-700 text-blue-300 rounded text-[10px] shrink-0 font-bold"
                          >
                            {copiedNotice === 'url' ? '✓' : 'Копировать'}
                          </button>
                        </div>
                      </li>
                      <li>
                        {isRu ? 'Перейдите в раздел «API и сервисы» → «Экран согласия OAuth» (OAuth consent screen).' : 'Navigate to APIs & Services -> OAuth consent screen.'}
                      </li>
                      <li>
                        {isRu ? 'В блоке «Тестовые пользователи» (Test users) нажмите «+ Добавить пользователей» (+ ADD USERS).' : 'Under "Test users", click "+ ADD USERS".'}
                      </li>
                      <li>
                        {isRu ? 'Добавьте email' : 'Add user email'}:
                        <div className="mt-1 flex items-center gap-1.5">
                          <code className="bg-black/70 px-2 py-1 rounded text-[10px] text-emerald-300 font-mono">
                            va997217@gmail.com
                          </code>
                          <button
                            onClick={() => handleCopyText('va997217@gmail.com', 'email')}
                            className="px-2 py-1 bg-gray-800 hover:bg-gray-700 text-emerald-300 rounded text-[10px] shrink-0 font-bold"
                          >
                            {copiedNotice === 'email' ? '✓' : 'Копировать'}
                          </button>
                        </div>
                      </li>
                      <li>
                        {isRu ? 'Нажмите «Сохранить» (Save). После этого вход заработает сразу!' : 'Click Save. Access will be unlocked immediately!'}
                      </li>
                    </ol>
                  </div>

                  <div className="pt-1 flex items-center justify-between flex-wrap gap-2">
                    <span className="text-[10px] text-gray-400">
                      {isRu ? 'Или нажмите «Включить Демо-режим», чтобы тестировать без Google:' : 'Or use Demo Mode without waiting:'}
                    </span>
                    <button
                      onClick={handleEnableDemoMode}
                      className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow"
                    >
                      {isRu ? '🧪 Включить Демо-режим прямо сейчас' : '🧪 Enable Demo Mode Now'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* DEMO MODE ACTIVE NOTIFICATION BAR */}
            {isDemo && (
              <div className="p-3 bg-purple-950/70 border border-purple-500/50 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs">
                <div className="flex items-center space-x-2 text-center sm:text-left">
                  <span className="text-xl">🧪</span>
                  <div>
                    <span className="font-black text-purple-200">
                      {isRu ? 'Активен Демо-режим Workspace' : 'Workspace Demo Mode Active'}
                    </span>
                    <p className="text-[11px] text-purple-300/80">
                      {isRu
                        ? 'Вы можете создавать события в Календаре, слать отчёты в Gmail, добавлять контакты и запускать звонки Meet без ошибки 403.'
                        : 'Simulating Calendar, Gmail, Contacts, and Google Meet with full interactivity without 403 errors.'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleSignIn}
                  disabled={isAuthenticating}
                  className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-800 rounded-xl font-bold text-xs shrink-0 shadow active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {isRu ? 'Войти в реальный Google' : 'Try Real Google OAuth'}
                </button>
              </div>
            )}

            {/* WORKSPACE NAVIGATION TABS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-gray-900/90 p-1.5 rounded-2xl border border-gray-800">
              <button
                onClick={() => { playSound('click'); setActiveTab('calendar'); }}
                className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                  activeTab === 'calendar'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <span>📅</span>
                <span>{isRu ? 'Календарь' : 'Calendar'}</span>
              </button>

              <button
                onClick={() => { playSound('click'); setActiveTab('gmail'); }}
                className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                  activeTab === 'gmail'
                    ? 'bg-rose-600 text-white shadow-md'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <span>✉️</span>
                <span>Gmail</span>
              </button>

              <button
                onClick={() => { playSound('click'); setActiveTab('contacts'); }}
                className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                  activeTab === 'contacts'
                    ? 'bg-amber-600 text-white shadow-md'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <span>👥</span>
                <span>{isRu ? 'Контакты' : 'Contacts'}</span>
              </button>

              <button
                onClick={() => { playSound('click'); setActiveTab('meet'); }}
                className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                  activeTab === 'meet'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <span>📹</span>
                <span>Google Meet</span>
              </button>
            </div>

            {/* TAB 1: GOOGLE CALENDAR */}
            {activeTab === 'calendar' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="font-black text-sm uppercase text-blue-300 flex items-center gap-1.5">
                      <span>📅</span>
                      <span>{isRu ? 'Расписание и напоминания Google Calendar' : 'Google Calendar Schedule'}</span>
                    </h4>
                    <p className="text-[11px] text-gray-400">
                      {isRu
                        ? 'Синхронизируйте ваши уроки DuoWindo6601 и ставьте напоминания'
                        : 'Sync your DuoWindo6601 study sessions and set reminders'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={loadCalendar}
                      disabled={isLoadingCalendar}
                      className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-xs font-bold transition-all border border-gray-700 cursor-pointer"
                    >
                      {isLoadingCalendar ? '⏳...' : '🔄'}
                    </button>
                    <button
                      onClick={() => setShowAddEventModal(true)}
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer shadow-md"
                    >
                      <span>+</span>
                      <span>{isRu ? 'Запланировать урок' : 'Schedule Lesson'}</span>
                    </button>
                  </div>
                </div>

                {calendarError && (
                  <div className="p-3 bg-red-950/60 border border-red-500/40 text-red-200 text-xs rounded-xl font-bold">
                    {calendarError}
                  </div>
                )}

                {/* Event Creation Form Drawer */}
                {showAddEventModal && (
                  <div className="bg-gray-800/80 border-2 border-blue-500/50 p-4 rounded-2xl space-y-3 animate-in zoom-in-95 duration-150">
                    <h5 className="font-black text-xs uppercase text-blue-300">
                      {isRu ? 'Новое занятие в Google Календаре' : 'New Study Session in Google Calendar'}
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div className="sm:col-span-3">
                        <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                          {isRu ? 'Название урока / Напоминания:' : 'Session Title:'}
                        </label>
                        <input
                          type="text"
                          value={eventSummary}
                          onChange={e => setEventSummary(e.target.value)}
                          placeholder={`Урок DuoWindo6601: ${currentCourse?.name || 'Языки'}`}
                          className="w-full bg-black/60 border border-gray-700 rounded-xl p-2.5 text-white text-xs outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                          {isRu ? 'Дата:' : 'Date:'}
                        </label>
                        <input
                          type="date"
                          value={eventDate}
                          onChange={e => setEventDate(e.target.value)}
                          className="w-full bg-black/60 border border-gray-700 rounded-xl p-2.5 text-white text-xs outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                          {isRu ? 'Время начала:' : 'Time:'}
                        </label>
                        <input
                          type="time"
                          value={eventTime}
                          onChange={e => setEventTime(e.target.value)}
                          className="w-full bg-black/60 border border-gray-700 rounded-xl p-2.5 text-white text-xs outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                          {isRu ? 'Длительность:' : 'Duration:'}
                        </label>
                        <select
                          value={eventDuration}
                          onChange={e => setEventDuration(Number(e.target.value))}
                          className="w-full bg-black/60 border border-gray-700 rounded-xl p-2.5 text-white text-xs outline-none focus:border-blue-500"
                        >
                          <option value={15}>15 мин</option>
                          <option value={30}>30 мин</option>
                          <option value={45}>45 мин</option>
                          <option value={60}>1 час</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setShowAddEventModal(false)}
                        className="px-3 py-1.5 bg-gray-700 text-gray-300 rounded-xl text-xs font-bold"
                      >
                        {isRu ? 'Отмена' : 'Cancel'}
                      </button>
                      <button
                        onClick={handleCreateEvent}
                        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black uppercase tracking-wider"
                      >
                        {isRu ? 'Подтвердить и Сохранить' : 'Confirm & Save'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Events list */}
                {isLoadingCalendar ? (
                  <div className="p-8 text-center text-gray-400 text-xs">
                    ⏳ {isRu ? 'Загрузка событий календаря...' : 'Loading calendar events...'}
                  </div>
                ) : calendarEvents.length === 0 ? (
                  <div className="p-8 bg-black/30 rounded-2xl border border-gray-800 text-center space-y-2">
                    <span className="text-3xl block">📆</span>
                    <p className="text-xs text-gray-400 font-bold">
                      {isRu ? 'В ближайшее время событий не найдено.' : 'No upcoming events found.'}
                    </p>
                    <button
                      onClick={() => setShowAddEventModal(true)}
                      className="text-xs text-blue-400 hover:underline font-bold"
                    >
                      {isRu ? 'Запланировать первое занятие прямо сейчас ↗' : 'Schedule your first session now ↗'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto no-scrollbar">
                    {calendarEvents.map(evt => (
                      <div
                        key={evt.id}
                        className="p-3 bg-black/40 border border-gray-800 hover:border-gray-700 rounded-2xl flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <h6 className="font-black text-white truncate text-xs">{evt.summary}</h6>
                          <p className="text-[11px] text-blue-300 font-mono">
                            {evt.start.dateTime
                              ? new Date(evt.start.dateTime).toLocaleString(isRu ? 'ru-RU' : 'en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : evt.start.date}
                          </p>
                          {evt.description && (
                            <p className="text-[10px] text-gray-400 truncate">{evt.description}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {evt.htmlLink && (
                            <a
                              href={evt.htmlLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-blue-300 rounded-lg text-[10px] font-bold"
                            >
                              Google Calendar ↗
                            </a>
                          )}
                          <button
                            onClick={() => handleDeleteEvent(evt.id, evt.summary)}
                            className="p-1.5 bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-500/30 rounded-lg transition-colors cursor-pointer"
                            title="Удалить событие"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: GMAIL */}
            {activeTab === 'gmail' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="font-black text-sm uppercase text-rose-300 flex items-center gap-1.5">
                      <span>✉️</span>
                      <span>{isRu ? 'Почтовый ящик Gmail & Отчёты об учёбе' : 'Gmail Inbox & Study Reports'}</span>
                    </h4>
                    <p className="text-[11px] text-gray-400">
                      {isRu ? 'Отправляйте отчёты об изучении языков и просматривайте входящие' : 'Send progress reports and view recent emails'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={loadGmail}
                      disabled={isLoadingGmail}
                      className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-xs font-bold transition-all border border-gray-700 cursor-pointer"
                    >
                      {isLoadingGmail ? '⏳...' : '🔄'}
                    </button>
                    <button
                      onClick={handleOpenComposeStudyReport}
                      className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer shadow-md"
                    >
                      <span>✍️</span>
                      <span>{isRu ? 'Отправить отчёт' : 'Send Report'}</span>
                    </button>
                  </div>
                </div>

                {emailSuccessToast && (
                  <div className="p-3 bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs rounded-xl font-bold animate-in fade-in">
                    {emailSuccessToast}
                  </div>
                )}

                {gmailError && (
                  <div className="p-3 bg-red-950/60 border border-red-500/40 text-red-200 text-xs rounded-xl font-bold">
                    {gmailError}
                  </div>
                )}

                {/* Email Compose Drawer */}
                {showComposeModal && (
                  <div className="bg-gray-800/80 border-2 border-rose-500/50 p-4 rounded-2xl space-y-3 animate-in zoom-in-95 duration-150">
                    <h5 className="font-black text-xs uppercase text-rose-300">
                      {isRu ? 'Отправка письма через ваш аккаунт Gmail' : 'Compose Email via Gmail'}
                    </h5>
                    <div className="space-y-2 text-xs">
                      <div>
                        <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                          {isRu ? 'Кому (Email получателя):' : 'To (Recipient Email):'}
                        </label>
                        <input
                          type="email"
                          value={emailTo}
                          onChange={e => setEmailTo(e.target.value)}
                          placeholder="friend@example.com"
                          className="w-full bg-black/60 border border-gray-700 rounded-xl p-2.5 text-white text-xs outline-none focus:border-rose-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                          {isRu ? 'Тема письма:' : 'Subject:'}
                        </label>
                        <input
                          type="text"
                          value={emailSubject}
                          onChange={e => setEmailSubject(e.target.value)}
                          className="w-full bg-black/60 border border-gray-700 rounded-xl p-2.5 text-white text-xs outline-none focus:border-rose-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                          {isRu ? 'Текст письма:' : 'Message Body:'}
                        </label>
                        <textarea
                          rows={4}
                          value={emailBody}
                          onChange={e => setEmailBody(e.target.value)}
                          className="w-full bg-black/60 border border-gray-700 rounded-xl p-2.5 text-white text-xs outline-none focus:border-rose-500 resize-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setShowComposeModal(false)}
                        className="px-3 py-1.5 bg-gray-700 text-gray-300 rounded-xl text-xs font-bold"
                      >
                        {isRu ? 'Отмена' : 'Cancel'}
                      </button>
                      <button
                        onClick={handleSendEmail}
                        className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black uppercase tracking-wider"
                      >
                        {isRu ? 'Подтвердить и Отправить' : 'Confirm & Send'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Inbox list */}
                {isLoadingGmail ? (
                  <div className="p-8 text-center text-gray-400 text-xs">
                    ⏳ {isRu ? 'Загрузка сообщений Gmail...' : 'Loading Gmail messages...'}
                  </div>
                ) : gmailMessages.length === 0 ? (
                  <div className="p-8 bg-black/30 rounded-2xl border border-gray-800 text-center space-y-2">
                    <span className="text-3xl block">📬</span>
                    <p className="text-xs text-gray-400 font-bold">
                      {isRu ? 'Сообщения загружены или входящих нет.' : 'No recent emails found.'}
                    </p>
                    <button
                      onClick={handleOpenComposeStudyReport}
                      className="text-xs text-rose-400 hover:underline font-bold"
                    >
                      {isRu ? 'Отправить отчёт о прогрессе другу ↗' : 'Send progress report to a friend ↗'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto no-scrollbar">
                    {gmailMessages.map(msg => (
                      <div
                        key={msg.id}
                        className="p-3 bg-black/40 border border-gray-800 hover:border-gray-700 rounded-2xl space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black text-rose-300 text-xs truncate">{msg.from}</span>
                          <span className="text-[10px] text-gray-500 shrink-0 font-mono">{msg.date ? new Date(msg.date).toLocaleDateString() : ''}</span>
                        </div>
                        <h6 className="font-bold text-white text-xs truncate">{msg.subject}</h6>
                        <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">{msg.snippet}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: CONTACTS */}
            {activeTab === 'contacts' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="font-black text-sm uppercase text-amber-300 flex items-center gap-1.5">
                      <span>👥</span>
                      <span>{isRu ? 'Google Contacts (Партнёры по обучению)' : 'Google Contacts (Study Buddies)'}</span>
                    </h4>
                    <p className="text-[11px] text-gray-400">
                      {isRu ? 'Приглашайте друзей из Google Contacts для совместной языковой практики' : 'Invite friends from Google Contacts to practice together'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={loadContacts}
                      disabled={isLoadingContacts}
                      className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-xs font-bold transition-all border border-gray-700 cursor-pointer"
                    >
                      {isLoadingContacts ? '⏳...' : '🔄'}
                    </button>
                    <button
                      onClick={() => setShowAddContactModal(true)}
                      className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer shadow-md"
                    >
                      <span>+</span>
                      <span>{isRu ? 'Добавить контакт' : 'Add Contact'}</span>
                    </button>
                  </div>
                </div>

                {contactsError && (
                  <div className="p-3 bg-red-950/60 border border-red-500/40 text-red-200 text-xs rounded-xl font-bold">
                    {contactsError}
                  </div>
                )}

                {/* Add Contact Drawer */}
                {showAddContactModal && (
                  <div className="bg-gray-800/80 border-2 border-amber-500/50 p-4 rounded-2xl space-y-3 animate-in zoom-in-95 duration-150">
                    <h5 className="font-black text-xs uppercase text-amber-300">
                      {isRu ? 'Новый контакт в Google Contacts' : 'New Contact in Google Contacts'}
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div>
                        <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                          {isRu ? 'Имя контакта:' : 'Name:'}
                        </label>
                        <input
                          type="text"
                          value={newContactName}
                          onChange={e => setNewContactName(e.target.value)}
                          placeholder="Анатолий"
                          className="w-full bg-black/60 border border-gray-700 rounded-xl p-2.5 text-white text-xs outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                          Email:
                        </label>
                        <input
                          type="email"
                          value={newContactEmail}
                          onChange={e => setNewContactEmail(e.target.value)}
                          placeholder="user@example.com"
                          className="w-full bg-black/60 border border-gray-700 rounded-xl p-2.5 text-white text-xs outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                          {isRu ? 'Телефон:' : 'Phone:'}
                        </label>
                        <input
                          type="tel"
                          value={newContactPhone}
                          onChange={e => setNewContactPhone(e.target.value)}
                          placeholder="+7 999 123-45-67"
                          className="w-full bg-black/60 border border-gray-700 rounded-xl p-2.5 text-white text-xs outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setShowAddContactModal(false)}
                        className="px-3 py-1.5 bg-gray-700 text-gray-300 rounded-xl text-xs font-bold"
                      >
                        {isRu ? 'Отмена' : 'Cancel'}
                      </button>
                      <button
                        onClick={handleCreateContact}
                        className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-black uppercase tracking-wider"
                      >
                        {isRu ? 'Подтвердить и Сохранить' : 'Confirm & Save'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Contacts list */}
                {isLoadingContacts ? (
                  <div className="p-8 text-center text-gray-400 text-xs">
                    ⏳ {isRu ? 'Загрузка контактов Google...' : 'Loading Google Contacts...'}
                  </div>
                ) : contacts.length === 0 ? (
                  <div className="p-8 bg-black/30 rounded-2xl border border-gray-800 text-center space-y-2">
                    <span className="text-3xl block">📇</span>
                    <p className="text-xs text-gray-400 font-bold">
                      {isRu ? 'Контакты не найдены в аккаунте.' : 'No contacts found in Google account.'}
                    </p>
                    <button
                      onClick={() => setShowAddContactModal(true)}
                      className="text-xs text-amber-400 hover:underline font-bold"
                    >
                      {isRu ? 'Добавить первого партнёра по обучению ↗' : 'Add your first study contact ↗'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto no-scrollbar">
                    {contacts.map(c => (
                      <div
                        key={c.resourceName}
                        className="p-3 bg-black/40 border border-gray-800 hover:border-gray-700 rounded-2xl flex items-center justify-between gap-2.5 text-xs"
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          {c.photoUrl ? (
                            <img src={c.photoUrl} alt="" className="w-8 h-8 rounded-full border border-gray-700 shrink-0" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-amber-600/30 text-amber-300 border border-amber-500/40 flex items-center justify-center font-bold text-xs shrink-0">
                              {c.name.slice(0, 1)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h6 className="font-bold text-white truncate text-xs">{c.name}</h6>
                            {c.email && <p className="text-[10px] text-gray-400 truncate">{c.email}</p>}
                            {c.phone && <p className="text-[10px] text-amber-300/80 truncate font-mono">{c.phone}</p>}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {c.email && (
                            <button
                              onClick={() => {
                                setEmailTo(c.email!);
                                setActiveTab('gmail');
                                handleOpenComposeStudyReport();
                              }}
                              className="p-1.5 bg-rose-950/60 hover:bg-rose-900 text-rose-300 rounded-lg text-xs"
                              title="Написать в Gmail"
                            >
                              ✉️
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteContact(c.resourceName, c.name)}
                            className="p-1.5 bg-red-950/60 hover:bg-red-900 text-red-300 rounded-lg text-xs"
                            title="Удалить контакт"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: GOOGLE MEET */}
            {activeTab === 'meet' && (
              <div className="space-y-4">
                <div className="p-5 bg-gradient-to-r from-emerald-950/60 to-teal-950/60 border border-emerald-500/40 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-center sm:text-left">
                    <h4 className="font-black text-sm uppercase text-emerald-300 flex items-center justify-center sm:justify-start gap-1.5">
                      <span>📹</span>
                      <span>{isRu ? 'Google Meet: Видео-комнаты для практики' : 'Google Meet: Video Practice Rooms'}</span>
                    </h4>
                    <p className="text-xs text-emerald-100/80 font-medium">
                      {isRu
                        ? 'Создайте реальную встречу Google Meet в один клик и пригласите друзей или преподавателя для языкового звонка!'
                        : 'Generate real Google Meet video spaces for language practice with study partners or tutors!'}
                    </p>
                  </div>

                  <button
                    onClick={handleCreateMeet}
                    disabled={isCreatingMeet}
                    className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl transition-all flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <span>{isCreatingMeet ? '⏳' : '🚀'}</span>
                    <span>{isCreatingMeet ? (isRu ? 'Создание...' : 'Creating...') : (isRu ? 'Создать встречу Meet' : 'Create Meet Room')}</span>
                  </button>
                </div>

                {meetError && (
                  <div className="p-3 bg-red-950/60 border border-red-500/40 text-red-200 text-xs rounded-xl font-bold">
                    {meetError}
                  </div>
                )}

                {/* Generated Meet Spaces */}
                <div className="space-y-2.5">
                  <h5 className="font-black text-xs text-gray-400 uppercase tracking-wider">
                    {isRu ? 'Активные комнаты Google Meet в этой сессии:' : 'Active Google Meet Spaces:'}
                  </h5>

                  {activeMeetSpaces.length === 0 ? (
                    <div className="p-8 bg-black/30 rounded-2xl border border-gray-800 text-center space-y-1.5">
                      <span className="text-3xl block">🎥</span>
                      <p className="text-xs text-gray-400 font-bold">
                        {isRu ? 'Комнаты ещё не созданы. Нажмите «Создать встречу Meet» выше.' : 'No Meet spaces generated yet. Click "Create Meet Room" above.'}
                      </p>
                    </div>
                  ) : (
                    activeMeetSpaces.map((space, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-black/50 border-2 border-emerald-500/40 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 space-y-1 text-center sm:text-left">
                          <div className="flex items-center justify-center sm:justify-start gap-2">
                            <span className="font-black text-white text-sm">
                              Google Meet #{idx + 1}
                            </span>
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded-full border border-emerald-500/30">
                              {space.meetingCode || 'Активно'}
                            </span>
                          </div>
                          <p className="text-xs text-sky-300 font-mono truncate">
                            {space.meetingUri}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleCopyMeetLink(space.meetingUri)}
                            className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-xl text-xs font-bold transition-all border border-gray-700 flex items-center gap-1 cursor-pointer"
                          >
                            <span>{copiedLink === space.meetingUri ? '✓' : '📋'}</span>
                            <span>{copiedLink === space.meetingUri ? (isRu ? 'Скопировано' : 'Copied') : (isRu ? 'Ссылка' : 'Copy')}</span>
                          </button>
                          <a
                            href={space.meetingUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md flex items-center gap-1 transition-all"
                          >
                            <span>Войти ↗</span>
                          </a>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* Close footer button */}
        <div className="pt-2 flex justify-end border-t border-gray-800">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-200 font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
          >
            {isRu ? 'Закрыть' : 'Close'}
          </button>
        </div>

      </div>

      {/* MANDATORY CONFIRMATION DIALOG FOR DATA MUTATIONS (Calendar, Gmail, Contacts) */}
      {confirmationDialog && confirmationDialog.isOpen && (
        <div className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-duo-card border-2 border-amber-500 rounded-3xl max-w-md w-full p-6 text-white space-y-4 shadow-2xl">
            <div className="flex items-center space-x-3">
              <span className="text-3xl">⚠️</span>
              <div>
                <h4 className="font-black text-base text-amber-300 uppercase tracking-wide">
                  {confirmationDialog.title}
                </h4>
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                  Подтверждение действия Google Workspace
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-200 font-medium leading-relaxed bg-black/40 p-3.5 rounded-2xl border border-gray-700">
              {confirmationDialog.description}
            </p>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={() => setConfirmationDialog(null)}
                className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-xs uppercase rounded-xl transition-all cursor-pointer"
              >
                {isRu ? 'Отмена' : 'Cancel'}
              </button>
              <button
                onClick={async () => {
                  const onConfirm = confirmationDialog.onConfirm;
                  setConfirmationDialog(null);
                  await onConfirm();
                }}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
              >
                {confirmationDialog.confirmButtonLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
