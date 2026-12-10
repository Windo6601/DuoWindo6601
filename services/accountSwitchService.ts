import { GoogleAuthProvider, User as FirebaseUser } from 'firebase/auth';
import { UserProgress } from '../types';

export const REGISTERED_ACCOUNTS_KEY = 'duo_registered_accounts_6601';
export const USER_PROGRESS_STORAGE_KEY = 'duowindo_user_progress_v3';

export interface SavedAccountRecord {
  id: string; // canonical lowercase identifier (email or username)
  email: string;
  username: string;
  name: string;
  authProvider: 'email' | 'google' | 'guest';
  xp: number;
  streak: number;
  avatarIcon?: string;
  avatarColor?: string;
  avatarUrl?: string;
  password?: string;
  lastUsedAt: number;
  userProgress: UserProgress;
}

/**
 * Creates a GoogleAuthProvider configured to ALWAYS show the Google account chooser
 * (so users can switch between different Google accounts instead of auto-selecting the last one).
 */
export function createGoogleSelectAccountProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({
    prompt: 'select_account',
  });
  return provider;
}

/**
 * Normalizes and saves an account record into localStorage registry for fast multi-account switching.
 */
export function saveAccountToRegistry(acc: {
  email?: string;
  username?: string;
  name: string;
  userProgress: UserProgress;
  password?: string;
}): void {
  try {
    const cleanEmail = (acc.email || '').trim().toLowerCase();
    const cleanUsername = (acc.username || '').trim().toLowerCase().replace(/^@/, '');
    if (!cleanEmail && (!cleanUsername || cleanUsername.startsWith('incognito_'))) {
      return;
    }

    const existingStr = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    const accounts: Record<string, any> = existingStr ? JSON.parse(existingStr) : {};

    // Preserve existing password if new update omitted it
    const existingByEmail = cleanEmail ? accounts[cleanEmail] : null;
    const existingByUsername = cleanUsername ? accounts[cleanUsername] : null;
    const preservedPassword = acc.password || existingByEmail?.password || existingByUsername?.password;

    const record = {
      email: cleanEmail,
      username: cleanUsername,
      name: acc.name || acc.userProgress.name || cleanUsername || 'Ученик',
      authProvider: acc.userProgress.authProvider || (cleanEmail ? 'email' : 'guest'),
      password: preservedPassword,
      lastUsedAt: Date.now(),
      userProgress: {
        ...acc.userProgress,
        email: cleanEmail || acc.userProgress.email,
        username: cleanUsername || acc.userProgress.username,
      },
    };

    if (cleanEmail) {
      accounts[cleanEmail] = record;
    }
    if (cleanUsername) {
      accounts[cleanUsername] = record;
    }

    localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.warn('[AccountSwitchService] Failed to save account to registry:', e);
  }
}

/**
 * Ensures the currently active user is synced into the saved accounts registry.
 */
export function syncCurrentUserToRegistry(user: UserProgress, firebaseUser?: FirebaseUser | null): void {
  const email = (firebaseUser?.email || user.email || '').trim().toLowerCase();
  const username = (user.username || '').trim().toLowerCase().replace(/^@/, '');
  const isGuest = !firebaseUser && (!email && (!username || username.startsWith('incognito_') || user.authProvider === 'guest'));
  if (isGuest) return;

  const providerFromFirebase: 'email' | 'google' | undefined = firebaseUser?.providerData?.some(
    p => p.providerId === 'google.com'
  )
    ? 'google'
    : firebaseUser
    ? 'email'
    : undefined;

  saveAccountToRegistry({
    email,
    username,
    name: user.name || firebaseUser?.displayName || username || 'Ученик',
    userProgress: {
      ...user,
      email: email || user.email,
      authProvider: providerFromFirebase || user.authProvider || 'email',
    },
  });
}

/**
 * Returns a deduplicated list of saved accounts sorted by most recently used.
 */
export function getSavedAccountsList(): SavedAccountRecord[] {
  try {
    const existingStr = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    if (!existingStr) return [];

    const rawMap: Record<string, any> = JSON.parse(existingStr);
    const dedupMap = new Map<string, SavedAccountRecord>();

    for (const key of Object.keys(rawMap)) {
      const entry = rawMap[key];
      if (!entry || typeof entry !== 'object') continue;

      const progress: UserProgress | undefined = entry.userProgress;
      const email = (entry.email || progress?.email || '').trim().toLowerCase();
      const username = (entry.username || progress?.username || '').trim().toLowerCase().replace(/^@/, '');
      if (!email && (!username || username.startsWith('incognito_'))) continue;

      const canonicalId = email || username;
      const existing = dedupMap.get(canonicalId);
      const lastUsedAt = typeof entry.lastUsedAt === 'number' ? entry.lastUsedAt : 0;

      if (!existing || lastUsedAt >= existing.lastUsedAt) {
        dedupMap.set(canonicalId, {
          id: canonicalId,
          email,
          username,
          name: entry.name || progress?.name || username || email,
          authProvider: entry.authProvider || progress?.authProvider || 'email',
          xp: progress?.xp || 0,
          streak: progress?.streak || 0,
          avatarIcon: progress?.avatarIcon,
          avatarColor: progress?.avatarColor,
          avatarUrl: progress?.avatarUrl || progress?.avatarImage,
          password: entry.password || existing?.password,
          lastUsedAt,
          userProgress: progress || ({} as UserProgress),
        });
      }
    }

    return Array.from(dedupMap.values()).sort((a, b) => b.lastUsedAt - a.lastUsedAt);
  } catch (e) {
    console.warn('[AccountSwitchService] Failed to read saved accounts:', e);
    return [];
  }
}

/**
 * Finds a local saved account by email, username, or display name.
 */
export function findLocalAccountRecord(ident: string): {
  email?: string;
  username?: string;
  name?: string;
  userProgress?: UserProgress;
  password?: string;
} | null {
  try {
    const existingStr = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    const cleanIdent = ident.trim().toLowerCase().replace(/^@/, '');
    if (existingStr) {
      const accounts = JSON.parse(existingStr);
      if (accounts[cleanIdent]) return accounts[cleanIdent];

      for (const k of Object.keys(accounts)) {
        const acc = accounts[k];
        if (!acc) continue;
        if (
          (acc.email && acc.email.toLowerCase() === cleanIdent) ||
          (acc.username && acc.username.toLowerCase().replace(/^@/, '') === cleanIdent) ||
          (acc.name && acc.name.toLowerCase() === cleanIdent)
        ) {
          return acc;
        }
      }
    }

    const currentSaved = localStorage.getItem(USER_PROGRESS_STORAGE_KEY);
    if (currentSaved) {
      const curr = JSON.parse(currentSaved);
      if (
        (curr.email && curr.email.toLowerCase() === cleanIdent) ||
        (curr.username && curr.username.toLowerCase().replace(/^@/, '') === cleanIdent) ||
        (curr.name && curr.name.toLowerCase() === cleanIdent)
      ) {
        return {
          email: curr.email,
          username: curr.username,
          name: curr.name,
          userProgress: curr,
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Updates stored email and/or password in the local accounts registry when changed in Profile.
 */
export function updateAccountCredentialsInRegistry(params: {
  oldEmail?: string;
  oldUsername?: string;
  newEmail?: string;
  newPassword?: string;
  updatedProgress?: UserProgress;
}): void {
  try {
    const existingStr = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    const accounts: Record<string, any> = existingStr ? JSON.parse(existingStr) : {};

    const cleanOldEmail = (params.oldEmail || '').trim().toLowerCase();
    const cleanOldUser = (params.oldUsername || '').trim().toLowerCase().replace(/^@/, '');
    const cleanNewEmail = (params.newEmail || cleanOldEmail).trim().toLowerCase();

    const oldRec =
      (cleanOldEmail && accounts[cleanOldEmail]) ||
      (cleanOldUser && accounts[cleanOldUser]) ||
      null;

    if (cleanOldEmail && cleanNewEmail && cleanOldEmail !== cleanNewEmail && accounts[cleanOldEmail]) {
      delete accounts[cleanOldEmail];
    }

    const mergedProgress: UserProgress | undefined = params.updatedProgress || oldRec?.userProgress;
    if (mergedProgress) {
      mergedProgress.email = cleanNewEmail || mergedProgress.email;
    }

    const newRec = {
      ...(oldRec || {}),
      email: cleanNewEmail,
      username: cleanOldUser || oldRec?.username || mergedProgress?.username || '',
      name: mergedProgress?.name || oldRec?.name || cleanNewEmail,
      authProvider: mergedProgress?.authProvider || oldRec?.authProvider || 'email',
      password: params.newPassword || oldRec?.password,
      lastUsedAt: Date.now(),
      userProgress: mergedProgress,
    };

    if (cleanNewEmail) {
      accounts[cleanNewEmail] = newRec;
    }
    if (newRec.username) {
      accounts[newRec.username.toLowerCase().replace(/^@/, '')] = newRec;
    }

    localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.warn('[AccountSwitchService] Failed to update credentials in registry:', e);
  }
}

/**
 * Removes an account entry from the saved switcher registry.
 */
export function removeAccountFromRegistry(identifier: string): void {
  try {
    const clean = identifier.trim().toLowerCase().replace(/^@/, '');
    const existingStr = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    if (!existingStr) return;

    const accounts: Record<string, any> = JSON.parse(existingStr);
    for (const key of Object.keys(accounts)) {
      const entry = accounts[key];
      const eEmail = (entry?.email || '').toLowerCase();
      const eUser = (entry?.username || '').toLowerCase().replace(/^@/, '');
      if (key.toLowerCase() === clean || eEmail === clean || eUser === clean) {
        delete accounts[key];
      }
    }

    localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.warn('[AccountSwitchService] Failed to remove account from registry:', e);
  }
}
