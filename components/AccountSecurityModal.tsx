import React, { useState, useEffect } from 'react';
import {
  User as FirebaseUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  updatePassword,
  updateEmail,
  verifyBeforeUpdateEmail,
  linkWithCredential,
  linkWithPopup,
  unlink,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { UserProgress } from '../types';
import {
  SavedAccountRecord,
  getSavedAccountsList,
  saveAccountToRegistry,
  syncCurrentUserToRegistry,
  updateAccountCredentialsInRegistry,
  removeAccountFromRegistry,
  createGoogleSelectAccountProvider,
  USER_PROGRESS_STORAGE_KEY,
} from '../services/accountSwitchService';
import { isAppOnlineNow } from '../services/networkState';
import { notifyNetworkOffline, OFFLINE_INTERNET_REQUIRED_MESSAGE } from '../services/geminiService';

export type AccountSecurityTab = 'switch' | 'password' | 'email' | 'google';

interface AccountSecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: AccountSecurityTab;
  user: UserProgress;
  setUser: React.Dispatch<React.SetStateAction<UserProgress>>;
  firebaseUser: FirebaseUser | null;
  setFirebaseUser: React.Dispatch<React.SetStateAction<FirebaseUser | null>>;
  playSound: (name: string) => void;
  setToast: (msg: string | null) => void;
  onOpenAuthModal: (tab: 'login' | 'register' | 'google' | 'incognito') => void;
  language?: string;
}

export const AccountSecurityModal: React.FC<AccountSecurityModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'switch',
  user,
  setUser,
  firebaseUser,
  setFirebaseUser,
  playSound,
  setToast,
  onOpenAuthModal,
  language = 'ru',
}) => {
  const isRu = language === 'ru';
  const [activeTab, setActiveTab] = useState<AccountSecurityTab>(initialTab);
  const [savedAccounts, setSavedAccounts] = useState<SavedAccountRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);

  // Email form state
  const [newEmail, setNewEmail] = useState('');
  const [emailChangePassword, setEmailChangePassword] = useState('');

  // Google Link confirmation / conflict state
  const [showUnlinkConfirm, setShowUnlinkConfirm] = useState(false);
  const [conflictGoogleOffer, setConflictGoogleOffer] = useState(false);

  const googleProviderInfo = firebaseUser?.providerData?.find(p => p.providerId === 'google.com');
  const passwordProviderInfo = firebaseUser?.providerData?.find(p => p.providerId === 'password');
  const isGoogleLinked = Boolean(googleProviderInfo) || user.authProvider === 'google';
  const hasPasswordProvider = Boolean(passwordProviderInfo);
  const currentActiveEmail = (firebaseUser?.email || user.email || '').trim();

  const refreshSavedAccounts = () => {
    syncCurrentUserToRegistry(user, firebaseUser);
    setSavedAccounts(getSavedAccountsList());
  };

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setErrorMsg(null);
      setSuccessMsg(null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setNewEmail(currentActiveEmail);
      setEmailChangePassword('');
      setShowUnlinkConfirm(false);
      setConflictGoogleOffer(false);
      refreshSavedAccounts();
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const isSameAccount = (acc: SavedAccountRecord) => {
    const curEmail = (firebaseUser?.email || user.email || '').trim().toLowerCase();
    const curUsername = (user.username || '').trim().toLowerCase().replace(/^@/, '');
    if (curEmail && acc.email && curEmail === acc.email.toLowerCase()) return true;
    if (curUsername && acc.username && curUsername === acc.username.toLowerCase()) return true;
    return false;
  };

  // ==========================================
  // TAB 1: SWITCH SAVED ACCOUNT
  // ==========================================
  const handleSwitchToSavedAccount = async (acc: SavedAccountRecord) => {
    if (isSameAccount(acc)) {
      setToast(isRu ? 'Этот аккаунт уже активен' : 'This account is already active');
      return;
    }

    playSound('click');
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      // 1. Save current active account state before switching away
      syncCurrentUserToRegistry(user, firebaseUser);

      // 2. If saved account is email-based with stored password & online, attempt Firebase sign-in
      if (acc.authProvider !== 'google' && acc.email && acc.password && isAppOnlineNow()) {
        try {
          const cred = await signInWithEmailAndPassword(auth, acc.email, acc.password);
          setFirebaseUser(cred.user);
          const userRefDoc = doc(db, 'users', cred.user.uid);
          const snap = await getDoc(userRefDoc);
          const cloudData = snap.exists() ? (snap.data() as Partial<UserProgress>) : {};
          const merged: UserProgress = {
            ...acc.userProgress,
            ...cloudData,
            email: cred.user.email || acc.email,
            authProvider: 'email',
          };
          setUser(merged);
          localStorage.setItem(USER_PROGRESS_STORAGE_KEY, JSON.stringify(merged));
          saveAccountToRegistry({
            email: merged.email,
            username: merged.username,
            name: merged.name,
            password: acc.password,
            userProgress: merged,
          });
          playSound('success');
          setToast(isRu ? `🔄 Переключено на ${merged.name}` : `🔄 Switched to ${merged.name}`);
          onClose();
          return;
        } catch (fbErr) {
          console.warn('[AccountSwitch] Firebase background switch fallback to local:', fbErr);
        }
      }

      // 3. Sign out previous Firebase session if switching to another local/Google account
      if (firebaseUser && acc.email && firebaseUser.email?.toLowerCase() !== acc.email.toLowerCase()) {
        try {
          await signOut(auth);
          setFirebaseUser(null);
        } catch {}
      }

      // 4. Restore target account profile from registry
      const restored: UserProgress = {
        ...user,
        ...acc.userProgress,
        name: acc.name || acc.userProgress.name || 'Ученик',
        username: acc.username || acc.userProgress.username,
        email: acc.email || acc.userProgress.email,
        authProvider: acc.authProvider || 'email',
      };

      setUser(restored);
      localStorage.setItem(USER_PROGRESS_STORAGE_KEY, JSON.stringify(restored));
      localStorage.setItem('duo_reg_prompt_seen_6601', 'true');
      saveAccountToRegistry({
        email: restored.email,
        username: restored.username,
        name: restored.name,
        password: acc.password,
        userProgress: restored,
      });

      playSound('success');
      setToast(
        isRu
          ? `🔄 Аккаунт переключён: ${restored.name}${restored.username ? ` (@${restored.username})` : ''}`
          : `🔄 Switched account: ${restored.name}`
      );
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || (isRu ? 'Не удалось переключить аккаунт' : 'Failed to switch account'));
      playSound('wrong');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // TAB 1 / TAB 4: SWITCH GOOGLE ACCOUNT (PROMPT SELECT_ACCOUNT)
  // ==========================================
  const handleSwitchGoogleAccountPopup = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isAppOnlineNow()) {
      playSound('wrong');
      notifyNetworkOffline();
      setErrorMsg(OFFLINE_INTERNET_REQUIRED_MESSAGE);
      return;
    }

    setLoading(true);
    playSound('click');

    try {
      syncCurrentUserToRegistry(user, firebaseUser);
      const selectProvider = createGoogleSelectAccountProvider();
      const result = await signInWithPopup(auth, selectProvider);
      setFirebaseUser(result.user);

      const gName = result.user.displayName || (isRu ? 'Ученик Google' : 'Google Learner');
      const gEmail = result.user.email || '';
      const fallbackUsername = gEmail
        ? gEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '')
        : `user_${Math.floor(1000 + Math.random() * 9000)}`;

      const userRefDoc = doc(db, 'users', result.user.uid);
      const docSnap = await getDoc(userRefDoc);

      let nextUser: UserProgress;
      if (docSnap.exists()) {
        const cloudData = docSnap.data() as Partial<UserProgress>;
        nextUser = {
          ...user,
          ...cloudData,
          email: gEmail || cloudData.email,
          name: cloudData.name || gName,
          authProvider: 'google',
        };
      } else {
        nextUser = {
          ...user,
          name: gName,
          email: gEmail,
          username: fallbackUsername,
          authProvider: 'google',
        };
        await setDoc(userRefDoc, {
          ...nextUser,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
      }

      setUser(nextUser);
      localStorage.setItem(USER_PROGRESS_STORAGE_KEY, JSON.stringify(nextUser));
      localStorage.setItem('duo_reg_prompt_seen_6601', 'true');
      saveAccountToRegistry({
        email: gEmail,
        username: nextUser.username || fallbackUsername,
        name: nextUser.name,
        userProgress: nextUser,
      });

      refreshSavedAccounts();
      playSound('success');
      setToast(
        isRu
          ? `🌐 Выбран аккаунт Google: ${gEmail || gName}`
          : `🌐 Switched to Google account: ${gEmail || gName}`
      );
      onClose();
    } catch (err: any) {
      const code = err?.code || '';
      const msg = err?.message || String(err);
      if (code === 'auth/operation-not-allowed' || msg.includes('operation-not-allowed')) {
        setErrorMsg(
          isRu
            ? 'Провайдер Google в Firebase требует включения. Вы можете переключиться через сохранённые профили выше.'
            : 'Google Sign-In is disabled in Firebase Console. Use saved accounts above.'
        );
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg(isRu ? 'Выбор аккаунта Google был отменён' : 'Google account selection cancelled');
      } else {
        setErrorMsg(msg);
      }
      playSound('wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOutCurrent = async () => {
    playSound('click');
    setLoading(true);
    try {
      syncCurrentUserToRegistry(user, firebaseUser);
      await signOut(auth);
      setFirebaseUser(null);
      setToast(isRu ? 'Вы вышли из облачного аккаунта' : 'Signed out of cloud account');
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Sign out failed');
      playSound('wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSaved = (acc: SavedAccountRecord) => {
    playSound('click');
    removeAccountFromRegistry(acc.email || acc.username);
    setSavedAccounts(getSavedAccountsList());
    setToast(isRu ? `Профиль ${acc.name} удалён из списка быстрого входа` : `Removed ${acc.name} from switcher`);
  };

  // ==========================================
  // TAB 2: CHANGE OR SET PASSWORD
  // ==========================================
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!newPassword || newPassword.length < 6) {
      setErrorMsg(isRu ? 'Новый пароль должен содержать минимум 6 символов' : 'New password must be at least 6 characters');
      playSound('wrong');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg(isRu ? 'Новые пароли не совпадают' : 'New passwords do not match');
      playSound('wrong');
      return;
    }

    setLoading(true);
    playSound('click');

    try {
      if (firebaseUser) {
        if (!isAppOnlineNow()) {
          notifyNetworkOffline();
          throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }

        const targetEmail = firebaseUser.email || user.email;
        if (!hasPasswordProvider) {
          // User only had Google -> link Email/Password credential so they can also sign in with password & unlink Google later
          if (!targetEmail) {
            throw new Error(isRu ? 'Сначала укажите Email на вкладке «Эл. почта»' : 'Please set an Email first');
          }
          const credential = EmailAuthProvider.credential(targetEmail, newPassword);
          try {
            await linkWithCredential(firebaseUser, credential);
          } catch (linkErr: any) {
            if (linkErr?.code === 'auth/requires-recent-login') {
              await reauthenticateWithPopup(firebaseUser, createGoogleSelectAccountProvider());
              await linkWithCredential(firebaseUser, credential);
            } else {
              throw linkErr;
            }
          }
        } else {
          // User already has password provider -> reauthenticate and update
          if (currentPassword && targetEmail) {
            const cred = EmailAuthProvider.credential(targetEmail, currentPassword);
            await reauthenticateWithCredential(firebaseUser, cred);
          }
          try {
            await updatePassword(firebaseUser, newPassword);
          } catch (updErr: any) {
            if (updErr?.code === 'auth/requires-recent-login') {
              if (!currentPassword) {
                throw new Error(isRu ? 'Введите текущий пароль для подтверждения смены пароля' : 'Please enter your current password to confirm');
              }
              if (targetEmail) {
                const cred = EmailAuthProvider.credential(targetEmail, currentPassword);
                await reauthenticateWithCredential(firebaseUser, cred);
                await updatePassword(firebaseUser, newPassword);
              }
            } else {
              throw updErr;
            }
          }
        }
      } else {
        // Local account password update
        const list = getSavedAccountsList();
        const localMatch = list.find(a => isSameAccount(a));
        if (localMatch?.password && currentPassword && localMatch.password !== currentPassword) {
          throw new Error(isRu ? 'Неверный текущий пароль' : 'Incorrect current password');
        }
      }

      updateAccountCredentialsInRegistry({
        oldEmail: firebaseUser?.email || user.email,
        oldUsername: user.username,
        newPassword,
        updatedProgress: user,
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      playSound('success');
      const okText = !hasPasswordProvider && firebaseUser
        ? (isRu ? '✅ Пароль успешно создан и привязан к аккаунту!' : '✅ Password created and linked!')
        : (isRu ? '✅ Пароль успешно изменён!' : '✅ Password successfully updated!');
      setSuccessMsg(okText);
      setToast(okText);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setErrorMsg(isRu ? 'Неверный текущий пароль' : 'Incorrect current password');
      } else if (code === 'auth/weak-password') {
        setErrorMsg(isRu ? 'Пароль слишком простой (минимум 6 символов)' : 'Password is too weak (min 6 characters)');
      } else {
        setErrorMsg(err?.message || (isRu ? 'Не удалось изменить пароль' : 'Failed to update password'));
      }
      playSound('wrong');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // TAB 3: CHANGE EMAIL
  // ==========================================
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanNewEmail = newEmail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanNewEmail || !emailRegex.test(cleanNewEmail)) {
      setErrorMsg(isRu ? 'Введите корректный Email адрес (пример: name@mail.com)' : 'Enter a valid email address');
      playSound('wrong');
      return;
    }

    if (cleanNewEmail === currentActiveEmail.toLowerCase()) {
      setErrorMsg(isRu ? 'Новый Email совпадает с текущим' : 'New email is the same as the current email');
      playSound('wrong');
      return;
    }

    setLoading(true);
    playSound('click');

    const oldEmail = firebaseUser?.email || user.email || '';
    let verificationSentNotice = false;

    try {
      if (firebaseUser) {
        if (!isAppOnlineNow()) {
          notifyNetworkOffline();
          throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }

        // Reauthenticate if password entered or popup needed
        if (hasPasswordProvider && emailChangePassword && firebaseUser.email) {
          const cred = EmailAuthProvider.credential(firebaseUser.email, emailChangePassword);
          await reauthenticateWithCredential(firebaseUser, cred);
        }

        try {
          await updateEmail(firebaseUser, cleanNewEmail);
        } catch (updErr: any) {
          const code = updErr?.code || '';
          if (code === 'auth/requires-recent-login') {
            if (hasPasswordProvider) {
              if (!emailChangePassword) {
                throw new Error(isRu ? 'Введите текущий пароль для подтверждения смены Email' : 'Please enter your current password to confirm');
              }
              const cred = EmailAuthProvider.credential(firebaseUser.email || oldEmail, emailChangePassword);
              await reauthenticateWithCredential(firebaseUser, cred);
            } else {
              await reauthenticateWithPopup(firebaseUser, createGoogleSelectAccountProvider());
            }
            try {
              await updateEmail(firebaseUser, cleanNewEmail);
            } catch (retryErr: any) {
              if (retryErr?.code === 'auth/operation-not-allowed' || retryErr?.message?.includes('verify')) {
                await verifyBeforeUpdateEmail(firebaseUser, cleanNewEmail);
                verificationSentNotice = true;
              } else {
                throw retryErr;
              }
            }
          } else if (code === 'auth/operation-not-allowed' || updErr?.message?.includes('verify')) {
            await verifyBeforeUpdateEmail(firebaseUser, cleanNewEmail);
            verificationSentNotice = true;
          } else {
            throw updErr;
          }
        }
      }

      // Update profile in state, localStorage, Firestore, and saved accounts registry
      const updatedUser: UserProgress = {
        ...user,
        email: cleanNewEmail,
      };
      setUser(updatedUser);
      localStorage.setItem(USER_PROGRESS_STORAGE_KEY, JSON.stringify(updatedUser));
      updateAccountCredentialsInRegistry({
        oldEmail,
        oldUsername: user.username,
        newEmail: cleanNewEmail,
        updatedProgress: updatedUser,
      });

      if (firebaseUser) {
        try {
          await setDoc(doc(db, 'users', firebaseUser.uid), {
            email: cleanNewEmail,
            updatedAt: serverTimestamp(),
          }, { merge: true });
        } catch (dbErr) {
          console.warn('[AccountSecurity] Firestore email sync note:', dbErr);
        }
      }

      setEmailChangePassword('');
      playSound('success');
      const okMsg = verificationSentNotice
        ? (isRu
            ? `📩 На ${cleanNewEmail} отправлено письмо с подтверждением! После перехода по ссылке Email обновится в системе входа, а в профиле уже указан новый адрес.`
            : `📩 Verification email sent to ${cleanNewEmail}! Confirm via the link in your inbox.`)
        : (isRu ? `✅ Электронная почта изменена на ${cleanNewEmail}` : `✅ Email updated to ${cleanNewEmail}`);
      setSuccessMsg(okMsg);
      setToast(okMsg);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setErrorMsg(isRu ? 'Этот Email уже используется другим аккаунтом' : 'This email is already in use');
      } else if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setErrorMsg(isRu ? 'Неверный текущий пароль' : 'Incorrect current password');
      } else {
        setErrorMsg(err?.message || (isRu ? 'Ошибка смены электронной почты' : 'Failed to change email'));
      }
      playSound('wrong');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // TAB 4: MANAGE GOOGLE LINKING (LINK / CHANGE / UNLINK)
  // ==========================================
  const handleLinkGoogleAccount = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setConflictGoogleOffer(false);

    if (!isAppOnlineNow()) {
      playSound('wrong');
      notifyNetworkOffline();
      setErrorMsg(OFFLINE_INTERNET_REQUIRED_MESSAGE);
      return;
    }

    setLoading(true);
    playSound('click');

    try {
      const provider = createGoogleSelectAccountProvider();
      if (firebaseUser) {
        const result = await linkWithPopup(firebaseUser, provider);
        setFirebaseUser(result.user);
        const linkedEmail = result.user.providerData.find(p => p.providerId === 'google.com')?.email || result.user.email || user.email;
        const updated: UserProgress = {
          ...user,
          email: linkedEmail || user.email,
          authProvider: 'google',
        };
        setUser(updated);
        localStorage.setItem(USER_PROGRESS_STORAGE_KEY, JSON.stringify(updated));
        saveAccountToRegistry({
          email: updated.email,
          username: updated.username,
          name: updated.name,
          userProgress: updated,
        });
        await setDoc(doc(db, 'users', result.user.uid), {
          email: updated.email,
          authProvider: 'google',
          updatedAt: serverTimestamp(),
        }, { merge: true });
      } else {
        // No active firebase user -> sign in with Google and merge current progress
        const result = await signInWithPopup(auth, provider);
        setFirebaseUser(result.user);
        const linkedEmail = result.user.email || user.email;
        const updated: UserProgress = {
          ...user,
          email: linkedEmail,
          name: user.name === 'Ученик 6601' && result.user.displayName ? result.user.displayName : user.name,
          authProvider: 'google',
        };
        setUser(updated);
        localStorage.setItem(USER_PROGRESS_STORAGE_KEY, JSON.stringify(updated));
        saveAccountToRegistry({
          email: updated.email,
          username: updated.username,
          name: updated.name,
          userProgress: updated,
        });
        await setDoc(doc(db, 'users', result.user.uid), {
          ...updated,
          updatedAt: serverTimestamp(),
        }, { merge: true });
      }

      playSound('success');
      const okMsg = isRu ? '✅ Аккаунт Google успешно привязан к профилю!' : '✅ Google account successfully linked!';
      setSuccessMsg(okMsg);
      setToast(okMsg);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/credential-already-in-use') {
        setConflictGoogleOffer(true);
        setErrorMsg(
          isRu
            ? 'Этот аккаунт Google уже привязан к другому профилю DuoWindo6601. Вы можете переключиться на него или выбрать другой аккаунт Google.'
            : 'This Google account is already linked to another profile. You can switch to it or pick a different Google account.'
        );
      } else if (code === 'auth/provider-already-linked') {
        setErrorMsg(isRu ? 'К этому профилю уже привязан аккаунт Google.' : 'A Google account is already linked.');
      } else if (code === 'auth/popup-closed-by-user') {
        setErrorMsg(isRu ? 'Окно выбора Google закрыто пользователем' : 'Google popup closed');
      } else {
        setErrorMsg(err?.message || (isRu ? 'Ошибка привязки Google' : 'Failed to link Google'));
      }
      playSound('wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleChangeLinkedGoogleAccount = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setConflictGoogleOffer(false);

    if (!isAppOnlineNow()) {
      playSound('wrong');
      notifyNetworkOffline();
      setErrorMsg(OFFLINE_INTERNET_REQUIRED_MESSAGE);
      return;
    }

    setLoading(true);
    playSound('click');

    try {
      if (firebaseUser) {
        if (!hasPasswordProvider) {
          // Must either switch directly to another Google account or set password first
          setErrorMsg(
            isRu
              ? 'Чтобы заменить привязанный Google-аккаунт в текущем профиле без потери доступа, сначала установите пароль во вкладке «Пароль» (или нажмите «Переключить аккаунт Google» ниже, чтобы войти в другой профиль).'
              : 'To swap Google on this profile safely, first set a password on the Password tab (or switch to another Google account below).'
          );
          playSound('wrong');
          setLoading(false);
          return;
        }

        // Safely unlink old Google and link the newly picked Google account
        await unlink(firebaseUser, 'google.com');
        try {
          const result = await linkWithPopup(firebaseUser, createGoogleSelectAccountProvider());
          setFirebaseUser(result.user);
          const newGoogleEmail = result.user.providerData.find(p => p.providerId === 'google.com')?.email || result.user.email || user.email;
          const updated: UserProgress = {
            ...user,
            email: newGoogleEmail || user.email,
            authProvider: 'google',
          };
          setUser(updated);
          localStorage.setItem(USER_PROGRESS_STORAGE_KEY, JSON.stringify(updated));
          updateAccountCredentialsInRegistry({
            oldEmail: user.email,
            oldUsername: user.username,
            newEmail: updated.email,
            updatedProgress: updated,
          });
          await setDoc(doc(db, 'users', result.user.uid), {
            email: updated.email,
            authProvider: 'google',
            updatedAt: serverTimestamp(),
          }, { merge: true });
        } catch (relinkErr: any) {
          // If user cancelled or new Google is taken, profile remains safely accessible via Email+Password
          const updatedFallback: UserProgress = {
            ...user,
            authProvider: 'email',
          };
          setUser(updatedFallback);
          localStorage.setItem(USER_PROGRESS_STORAGE_KEY, JSON.stringify(updatedFallback));
          if (relinkErr?.code === 'auth/credential-already-in-use') {
            setConflictGoogleOffer(true);
            throw new Error(
              isRu
                ? 'Старый Google отвязан, но выбранный новый Google уже занят другим профилем. Ваш аккаунт сохранён по Email/Паролю — вы можете привязать другой Google или переключиться.'
                : 'Previous Google unlinked, but the chosen Google account belongs to another profile.'
            );
          }
          throw relinkErr;
        }
      } else {
        // Local mode: prompt real Google sign-in with select_account
        await handleSwitchGoogleAccountPopup();
        return;
      }

      playSound('success');
      const okMsg = isRu ? '✅ Привязка Google успешно изменена на выбранный аккаунт!' : '✅ Google account link updated!';
      setSuccessMsg(okMsg);
      setToast(okMsg);
    } catch (err: any) {
      setErrorMsg(err?.message || (isRu ? 'Не удалось изменить привязку Google' : 'Failed to change Google link'));
      playSound('wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlinkGoogleAccount = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    playSound('click');

    try {
      if (firebaseUser && firebaseUser.providerData.some(p => p.providerId === 'google.com')) {
        if (!hasPasswordProvider) {
          setErrorMsg(
            isRu
              ? 'Перед отвязкой Google необходимо установить пароль во вкладке «Пароль», чтобы вы могли входить в аккаунт по Email и паролю.'
              : 'Please create a password on the Password tab before unlinking Google so you keep access to your account.'
          );
          playSound('wrong');
          setLoading(false);
          return;
        }
        if (!isAppOnlineNow()) {
          notifyNetworkOffline();
          throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        const updatedFirebaseUser = await unlink(firebaseUser, 'google.com');
        setFirebaseUser(updatedFirebaseUser);
      }

      const updated: UserProgress = {
        ...user,
        authProvider: 'email',
      };
      setUser(updated);
      localStorage.setItem(USER_PROGRESS_STORAGE_KEY, JSON.stringify(updated));
      saveAccountToRegistry({
        email: updated.email,
        username: updated.username,
        name: updated.name,
        userProgress: updated,
      });

      if (firebaseUser) {
        try {
          await setDoc(doc(db, 'users', firebaseUser.uid), {
            authProvider: 'email',
            updatedAt: serverTimestamp(),
          }, { merge: true });
        } catch {}
      }

      setShowUnlinkConfirm(false);
      playSound('success');
      const okMsg = isRu ? '🔓 Привязка к Google успешно удалена' : '🔓 Google account unlinked';
      setSuccessMsg(okMsg);
      setToast(okMsg);
    } catch (err: any) {
      setErrorMsg(err?.message || (isRu ? 'Ошибка отвязки Google' : 'Failed to unlink Google'));
      playSound('wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[190] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={() => { playSound('click'); onClose(); }} />

      <div className="relative z-10 w-full max-w-xl bg-gray-900 border-2 border-indigo-500/70 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto text-left text-white">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-800 pb-3.5 gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-600 border border-white/25 flex items-center justify-center text-2xl shadow-lg shrink-0">
              {activeTab === 'switch' && '🔄'}
              {activeTab === 'password' && '🔑'}
              {activeTab === 'email' && '📧'}
              {activeTab === 'google' && '🌐'}
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black uppercase tracking-wide">
                {isRu ? 'Управление аккаунтом и входом' : 'Account & Sign-In Settings'}
              </h3>
              <p className="text-xs text-gray-400 font-medium">
                {isRu
                  ? 'Переключение профиля, смена пароля, Email и привязка Google'
                  : 'Switch account, change password, email & Google link'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { playSound('click'); onClose(); }}
            className="w-9 h-9 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white flex items-center justify-center font-bold transition-colors shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-gray-950/90 rounded-2xl border border-gray-800">
          <button
            type="button"
            onClick={() => { playSound('click'); setActiveTab('switch'); setErrorMsg(null); setSuccessMsg(null); }}
            className={`py-2.5 px-2 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'switch'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            <span>🔄</span>
            <span className="truncate">{isRu ? 'Аккаунты' : 'Switch'}</span>
          </button>

          <button
            type="button"
            onClick={() => { playSound('click'); setActiveTab('password'); setErrorMsg(null); setSuccessMsg(null); }}
            className={`py-2.5 px-2 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'password'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            <span>🔑</span>
            <span className="truncate">{isRu ? 'Пароль' : 'Password'}</span>
          </button>

          <button
            type="button"
            onClick={() => { playSound('click'); setActiveTab('email'); setErrorMsg(null); setSuccessMsg(null); }}
            className={`py-2.5 px-2 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'email'
                ? 'bg-sky-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            <span>📧</span>
            <span className="truncate">{isRu ? 'Эл. почта' : 'Email'}</span>
          </button>

          <button
            type="button"
            onClick={() => { playSound('click'); setActiveTab('google'); setErrorMsg(null); setSuccessMsg(null); }}
            className={`py-2.5 px-2 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'google'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            <span>🌐</span>
            <span className="truncate">Google</span>
          </button>
        </div>

        {/* Error / Success banners */}
        {errorMsg && (
          <div className="p-3 bg-rose-950/80 border border-rose-500/60 rounded-2xl text-xs text-rose-200 font-bold flex items-start space-x-2">
            <span className="text-base shrink-0">⚠️</span>
            <span className="flex-1 leading-relaxed">{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3 bg-emerald-950/80 border border-emerald-500/60 rounded-2xl text-xs text-emerald-200 font-bold flex items-start space-x-2">
            <span className="text-base shrink-0">✅</span>
            <span className="flex-1 leading-relaxed">{successMsg}</span>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 1: ACCOUNT SWITCHER */}
        {/* ============================================================ */}
        {activeTab === 'switch' && (
          <div className="space-y-4">
            {/* Current Active Account Card */}
            <div className="p-4 bg-black/50 border-2 border-indigo-500/40 rounded-2xl space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-300">
                  {isRu ? 'Текущий активный профиль' : 'Current Active Profile'}
                </span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg border ${
                  isGoogleLinked
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                }`}>
                  {isGoogleLinked
                    ? '🌐 Google'
                    : user.authProvider === 'guest'
                    ? '🕵️ Гость'
                    : '✉️ Email'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center space-x-3 min-w-0">
                  <div className={`w-11 h-11 rounded-2xl ${user.avatarColor || 'bg-duo-blue'} border border-white/30 flex items-center justify-center text-xl shrink-0 overflow-hidden`}>
                    {user.avatarUrl || user.avatarImage ? (
                      <img src={user.avatarUrl || user.avatarImage} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span>{user.avatarIcon || user.name?.slice(0, 1) || '🦉'}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-black text-sm text-white truncate">{user.name}</h4>
                    <p className="text-xs text-gray-400 truncate font-mono">
                      {currentActiveEmail || (user.username ? `@${user.username}` : 'без email')}
                    </p>
                  </div>
                </div>
                <div className="text-right text-[11px] font-bold shrink-0">
                  <div className="text-amber-400">⚡ {user.xp || 0} XP</div>
                  <div className="text-rose-400">🔥 {user.streak || 0} дн.</div>
                </div>
              </div>
            </div>

            {/* Saved Accounts List */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-gray-300 flex items-center justify-between">
                <span>{isRu ? 'Сохранённые аккаунты для переключения:' : 'Saved Accounts to Switch:'}</span>
                <span className="text-[10px] text-gray-500 font-bold">{savedAccounts.length}</span>
              </h4>

              {savedAccounts.length === 0 ? (
                <div className="p-5 bg-black/30 border border-gray-800 rounded-2xl text-center text-xs text-gray-400">
                  {isRu
                    ? 'Других сохранённых аккаунтов пока нет. Войдите в другой аккаунт Google или Email ниже, чтобы быстро переключаться между ними.'
                    : 'No other saved accounts yet. Sign in with another Google or Email account below.'}
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto no-scrollbar pr-0.5">
                  {savedAccounts.map(acc => {
                    const active = isSameAccount(acc);
                    return (
                      <div
                        key={acc.id}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 text-xs transition-all ${
                          active
                            ? 'bg-indigo-950/40 border-indigo-500/60'
                            : 'bg-black/40 border-gray-800 hover:border-gray-600'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <div className={`w-9 h-9 rounded-xl ${acc.avatarColor || 'bg-duo-blue'} border border-white/20 flex items-center justify-center text-base shrink-0 overflow-hidden`}>
                            {acc.avatarUrl ? (
                              <img src={acc.avatarUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span>{acc.avatarIcon || acc.name?.slice(0, 1) || '👤'}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-black text-white truncate">{acc.name}</span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-gray-800 text-gray-300 border border-gray-700">
                                {acc.authProvider === 'google' ? '🌐' : '✉️'}
                              </span>
                            </div>
                            <p className="text-[11px] text-gray-400 truncate font-mono">
                              {acc.email || (acc.username ? `@${acc.username}` : '')}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {active ? (
                            <span className="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 rounded-lg text-[10px] font-black uppercase">
                              {isRu ? 'Активен' : 'Active'}
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={loading}
                                onClick={() => handleSwitchToSavedAccount(acc)}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
                              >
                                {isRu ? 'Переключить' : 'Switch'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveSaved(acc)}
                                className="p-1.5 bg-red-950/60 hover:bg-red-900 text-red-300 rounded-lg border border-red-500/30 cursor-pointer"
                                title={isRu ? 'Убрать из списка' : 'Remove'}
                              >
                                🗑️
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Direct Switch Actions */}
            <div className="space-y-2 pt-2 border-t border-gray-800">
              <button
                type="button"
                disabled={loading}
                onClick={handleSwitchGoogleAccountPopup}
                className="w-full py-3 bg-white hover:bg-slate-100 text-slate-900 font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg flex items-center justify-center space-x-2.5 border-b-4 border-slate-300 active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z" />
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z" />
                  <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15.1c0 2.8.7 5.4 1.9 7.8l3.7-2.9z" />
                  <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z" />
                </svg>
                <span>{isRu ? 'Переключить / выбрать другой аккаунт Google' : 'Switch / Choose another Google account'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { playSound('click'); onClose(); onOpenAuthModal('login'); }}
                  className="py-2.5 px-3 bg-duo-blue hover:brightness-110 text-white font-black text-xs uppercase rounded-xl border-b-2 border-duo-blueDark cursor-pointer"
                >
                  🔑 {isRu ? 'Другой Email' : 'Other Email'}
                </button>
                <button
                  type="button"
                  onClick={() => { playSound('click'); onClose(); onOpenAuthModal('register'); }}
                  className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase rounded-xl border-b-2 border-emerald-800 cursor-pointer"
                >
                  ✨ {isRu ? 'Новый аккаунт' : 'New Account'}
                </button>
              </div>

              {firebaseUser && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSignOutCurrent}
                  className="w-full py-2.5 bg-red-950/60 hover:bg-red-900/70 text-red-300 border border-red-500/40 font-bold text-xs uppercase rounded-xl transition-colors cursor-pointer"
                >
                  🚪 {isRu ? 'Выйти из текущего аккаунта' : 'Sign out of current account'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: CHANGE / SET PASSWORD */}
        {/* ============================================================ */}
        {activeTab === 'password' && (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="p-3.5 bg-amber-950/30 border border-amber-500/40 rounded-2xl text-xs text-amber-200 leading-relaxed">
              {firebaseUser && !hasPasswordProvider ? (
                <span>
                  💡 {isRu
                    ? 'Вы вошли через Google без пароля. Установите пароль ниже, чтобы входить также по Email и иметь возможность отвязать Google.'
                    : 'You signed in via Google without a password. Create a password below to enable Email login and Google unlinking.'}
                </span>
              ) : (
                <span>
                  🔐 {isRu
                    ? 'Смена пароля обновляет доступ к вашей учётной записи в Firebase и в списке быстрого переключения.'
                    : 'Changing your password updates your Firebase credentials and quick-switch registry.'}
                </span>
              )}
            </div>

            {(!firebaseUser || hasPasswordProvider) && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                  {isRu ? 'Текущий пароль' : 'Current Password'}
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPwd ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    placeholder={isRu ? 'Введите текущий пароль' : 'Current password'}
                    className="w-full bg-gray-950 border-2 border-gray-700 focus:border-amber-500 rounded-2xl px-4 py-2.5 pr-10 text-sm text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPwd(!showCurrentPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 hover:text-white cursor-pointer"
                  >
                    {showCurrentPwd ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                {firebaseUser && !hasPasswordProvider
                  ? (isRu ? 'Создать новый пароль (мин. 6 символов)' : 'Create Password (min 6 chars)')
                  : (isRu ? 'Новый пароль (мин. 6 символов)' : 'New Password (min 6 chars)')}
              </label>
              <div className="relative">
                <input
                  type={showNewPwd ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-gray-950 border-2 border-gray-700 focus:border-amber-500 rounded-2xl px-4 py-2.5 pr-10 text-sm text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd(!showNewPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 hover:text-white cursor-pointer"
                >
                  {showNewPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                {isRu ? 'Подтвердите новый пароль' : 'Confirm New Password'}
              </label>
              <input
                type={showNewPwd ? 'text' : 'password'}
                value={confirmNewPassword}
                onChange={e => setConfirmNewPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-gray-950 border-2 border-gray-700 focus:border-amber-500 rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider rounded-2xl border-b-4 border-amber-800 active:translate-y-0.5 transition-all cursor-pointer shadow-lg"
            >
              {loading
                ? (isRu ? '⏳ Сохранение...' : '⏳ Saving...')
                : firebaseUser && !hasPasswordProvider
                ? (isRu ? '🔑 Установить пароль' : '🔑 Create Password')
                : (isRu ? '🔑 Изменить пароль' : '🔑 Change Password')}
            </button>
          </form>
        )}

        {/* ============================================================ */}
        {/* TAB 3: CHANGE EMAIL */}
        {/* ============================================================ */}
        {activeTab === 'email' && (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div className="p-3.5 bg-sky-950/40 border border-sky-500/40 rounded-2xl text-xs space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-sky-300 block">
                {isRu ? 'Текущая электронная почта' : 'Current Email'}
              </span>
              <span className="font-mono font-bold text-white text-sm block">
                {currentActiveEmail || (isRu ? 'Не указана' : 'Not set')}
              </span>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                {isRu ? 'Новый адрес электронной почты (Email)' : 'New Email Address'}
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                placeholder="new.email@example.com"
                required
                className="w-full bg-gray-950 border-2 border-gray-700 focus:border-sky-500 rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
              />
            </div>

            {firebaseUser && hasPasswordProvider && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                  {isRu ? 'Текущий пароль (для подтверждения в Firebase)' : 'Current Password (to confirm)'}
                </label>
                <input
                  type="password"
                  value={emailChangePassword}
                  onChange={e => setEmailChangePassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-gray-950 border-2 border-gray-700 focus:border-sky-500 rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider rounded-2xl border-b-4 border-sky-800 active:translate-y-0.5 transition-all cursor-pointer shadow-lg"
            >
              {loading
                ? (isRu ? '⏳ Обновление Email...' : '⏳ Updating Email...')
                : (isRu ? '📧 Сохранить новый Email' : '📧 Update Email')}
            </button>
          </form>
        )}

        {/* ============================================================ */}
        {/* TAB 4: GOOGLE LINKING (LINK / CHANGE / UNLINK) */}
        {/* ============================================================ */}
        {activeTab === 'google' && (
          <div className="space-y-4">
            <div className={`p-4 rounded-2xl border-2 space-y-2 ${
              isGoogleLinked
                ? 'bg-emerald-950/35 border-emerald-500/50'
                : 'bg-gray-950/70 border-gray-700'
            }`}>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🌐</span>
                  <span className="font-black text-xs uppercase tracking-wider text-white">
                    {isRu ? 'Статус привязки к Google' : 'Google Link Status'}
                  </span>
                </div>
                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase border ${
                  isGoogleLinked
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}>
                  {isGoogleLinked
                    ? (isRu ? '✅ Google привязан' : '✅ Linked')
                    : (isRu ? '⚪ Не привязан' : '⚪ Not Linked')}
                </span>
              </div>

              {isGoogleLinked ? (
                <div className="text-xs text-gray-300 space-y-1">
                  <p>
                    {isRu ? 'Привязанный аккаунт:' : 'Linked account:'}{' '}
                    <strong className="text-emerald-300 font-mono">
                      {googleProviderInfo?.email || currentActiveEmail || user.name}
                    </strong>
                  </p>
                  <p className="text-[11px] text-gray-400">
                    {hasPasswordProvider
                      ? (isRu ? 'У вас также настроен пароль — вы можете безопасно менять или отвязывать Google.' : 'You also have a password set, so you can safely change or unlink Google.')
                      : (isRu ? 'Сейчас Google — единственный способ входа в этот облачный профиль.' : 'Google is currently your only sign-in method.')}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-gray-400 leading-relaxed">
                  {isRu
                    ? 'Привяжите ваш аккаунт Google к текущему профилю DuoWindo6601, чтобы входить в один клик и синхронизировать прогресс.'
                    : 'Link your Google account to this profile for 1-click sign-in and cloud sync.'}
                </p>
              )}
            </div>

            {/* Action buttons depending on link status */}
            {!isGoogleLinked ? (
              <button
                type="button"
                disabled={loading}
                onClick={handleLinkGoogleAccount}
                className="w-full py-3.5 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-900 font-black text-xs uppercase tracking-wider rounded-2xl border-b-4 border-slate-300 active:translate-y-0.5 transition-all flex items-center justify-center space-x-2.5 cursor-pointer shadow-lg"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z" />
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z" />
                  <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15.1c0 2.8.7 5.4 1.9 7.8l3.7-2.9z" />
                  <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z" />
                </svg>
                <span>{loading ? (isRu ? 'Привязка...' : 'Linking...') : (isRu ? '🔗 Привязать аккаунт Google' : '🔗 Link Google Account')}</span>
              </button>
            ) : (
              <div className="space-y-2.5">
                {firebaseUser && !hasPasswordProvider && (
                  <button
                    type="button"
                    onClick={() => { playSound('click'); setActiveTab('password'); setErrorMsg(null); }}
                    className="w-full py-2.5 bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/50 text-amber-200 font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    🔑 {isRu ? 'Сначала установить пароль (чтобы безопасно отвязать / сменить Google)' : 'Set Password First (required to swap/unlink Google)'}
                  </button>
                )}

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleChangeLinkedGoogleAccount}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider rounded-2xl border-b-4 border-indigo-800 active:translate-y-0.5 transition-all cursor-pointer shadow-lg"
                >
                  🔄 {isRu ? 'Изменить привязанный аккаунт Google' : 'Change Linked Google Account'}
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSwitchGoogleAccountPopup}
                  className="w-full py-3 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-900 font-black text-xs uppercase tracking-wider rounded-2xl border-b-4 border-slate-300 active:translate-y-0.5 transition-all cursor-pointer"
                >
                  🌐 {isRu ? 'Переключиться на другой профиль Google' : 'Switch to Another Google Profile'}
                </button>

                {!showUnlinkConfirm ? (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => { playSound('click'); setShowUnlinkConfirm(true); }}
                    className="w-full py-2.5 bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                  >
                    🔓 {isRu ? 'Отвязать Google от аккаунта' : 'Unlink Google Account'}
                  </button>
                ) : (
                  <div className="p-3.5 bg-rose-950/70 border border-rose-500/60 rounded-2xl space-y-2.5 text-xs">
                    <p className="text-rose-200 font-bold">
                      {isRu
                        ? 'Подтвердите отвязку Google от этого профиля. Вы сможете привязать его снова в любой момент.'
                        : 'Confirm unlinking Google from this profile.'}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowUnlinkConfirm(false)}
                        className="flex-1 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-bold cursor-pointer"
                      >
                        {isRu ? 'Отмена' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={handleUnlinkGoogleAccount}
                        className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-black uppercase cursor-pointer"
                      >
                        {isRu ? 'Да, отвязать' : 'Yes, Unlink'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {conflictGoogleOffer && (
              <button
                type="button"
                disabled={loading}
                onClick={handleSwitchGoogleAccountPopup}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl border-b-4 border-emerald-800 cursor-pointer"
              >
                🔄 {isRu ? 'Переключиться на этот аккаунт Google' : 'Switch to that Google Account'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
