import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '../firebase';

/**
 * Google Workspace Integration Service for DuoWindo6601
 * Supports Google Calendar, Gmail, Google Contacts (People API), and Google Meet.
 * Follows least privilege and client-side bearer token authentication patterns.
 */

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/contacts',
  'https://www.googleapis.com/auth/contacts.readonly',
  'https://www.googleapis.com/auth/meetings.space.created',
  'https://www.googleapis.com/auth/meetings.space.readonly',
];

// In-memory token cache (NEVER persisted to localStorage or sessionStorage per security guidelines)
let cachedAccessToken: string | null = null;
let isSigningIn = false;

// Configured Google Auth Provider with Workspace Scopes
export const googleWorkspaceProvider = new GoogleAuthProvider();
WORKSPACE_SCOPES.forEach(scope => {
  googleWorkspaceProvider.addScope(scope);
});

// Clear token on sign-out
if (typeof window !== 'undefined') {
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      cachedAccessToken = null;
    }
  });
}

/**
 * Returns currently cached Workspace access token in memory
 */
export function getWorkspaceAccessToken(): string | null {
  return cachedAccessToken;
}

/**
 * Sets the access token in memory (e.g. after successful sign in)
 */
export function setWorkspaceAccessToken(token: string | null): void {
  cachedAccessToken = token;
}

/**
 * Signs in with Google and requests Workspace scopes to obtain an access token
 */
export async function signInWithGoogleWorkspace(): Promise<{ user: FirebaseUser; accessToken: string }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleWorkspaceProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Не удалось получить Access Token Google Workspace');
    }
    cachedAccessToken = credential.accessToken;
    return {
      user: result.user,
      accessToken: cachedAccessToken,
    };
  } catch (error) {
    console.error('Google Workspace sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
}

/**
 * Disconnects Google Workspace by clearing memory token
 */
export function disconnectWorkspace(): void {
  cachedAccessToken = null;
}

/* =========================================================================
   1. GOOGLE CALENDAR API (calendar.googleapis.com/v3)
========================================================================= */

export interface CalendarEventItem {
  id: string;
  summary: string;
  description?: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
  htmlLink?: string;
  location?: string;
}

/**
 * Lists upcoming events from user's primary Google Calendar
 */
export async function listCalendarEvents(maxResults: number = 10): Promise<CalendarEventItem[]> {
  const token = getWorkspaceAccessToken();
  if (!token) throw new Error('Требуется подключение Google Workspace (Access Token отсутствует)');

  const timeMin = new Date().toISOString();
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&timeMin=${encodeURIComponent(timeMin)}&maxResults=${maxResults}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Ошибка загрузки событий Google Calendar: ${res.status} ${errText}`);
  }

  const data = await res.json();
  return (data.items || []).map((item: any) => ({
    id: item.id,
    summary: item.summary || 'Без названия',
    description: item.description,
    start: item.start || {},
    end: item.end || {},
    htmlLink: item.htmlLink,
    location: item.location,
  }));
}

/**
 * Creates a new event in Google Calendar (e.g. DuoWindo6601 language lesson reminder)
 */
export async function createCalendarEvent(
  summary: string,
  description: string,
  startIso: string,
  endIso: string
): Promise<CalendarEventItem> {
  const token = getWorkspaceAccessToken();
  if (!token) throw new Error('Требуется подключение Google Workspace');

  const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      summary,
      description,
      start: { dateTime: startIso },
      end: { dateTime: endIso },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: 15 },
          { method: 'popup', minutes: 60 },
        ],
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Ошибка создания события календаря: ${res.status} ${err}`);
  }

  return await res.json();
}

/**
 * Deletes an event from Google Calendar
 */
export async function deleteCalendarEvent(eventId: string): Promise<boolean> {
  const token = getWorkspaceAccessToken();
  if (!token) throw new Error('Требуется подключение Google Workspace');

  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok && res.status !== 404 && res.status !== 204) {
    const err = await res.text();
    throw new Error(`Ошибка удаления события: ${res.status} ${err}`);
  }
  return true;
}

/* =========================================================================
   2. GMAIL API (gmail.googleapis.com/v1)
========================================================================= */

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  from: string;
  subject: string;
  date: string;
  snippet: string;
}

/**
 * Fetches recent inbox messages with headers and snippets
 */
export async function listGmailMessages(maxResults: number = 8): Promise<GmailMessageSummary[]> {
  const token = getWorkspaceAccessToken();
  if (!token) throw new Error('Требуется подключение Google Workspace');

  const listRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!listRes.ok) {
    const err = await listRes.text();
    throw new Error(`Ошибка загрузки почты Gmail: ${listRes.status} ${err}`);
  }

  const listData = await listRes.json();
  const messages = listData.messages || [];

  const results: GmailMessageSummary[] = [];

  // Fetch headers for each message concurrently
  await Promise.all(
    messages.slice(0, maxResults).map(async (msg: { id: string; threadId: string }) => {
      try {
        const itemRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (itemRes.ok) {
          const detail = await itemRes.json();
          const headers = detail.payload?.headers || [];
          const subject = headers.find((h: any) => h.name.toLowerCase() === 'subject')?.value || '(Без темы)';
          const from = headers.find((h: any) => h.name.toLowerCase() === 'from')?.value || 'Неизвестный отправитель';
          const date = headers.find((h: any) => h.name.toLowerCase() === 'date')?.value || '';

          results.push({
            id: detail.id,
            threadId: detail.threadId,
            from,
            subject,
            date,
            snippet: detail.snippet || '',
          });
        }
      } catch (e) {
        console.warn('Could not fetch Gmail message details:', e);
      }
    })
  );

  return results;
}

/**
 * Helper to encode UTF-8 string to base64url format for RFC 2822
 */
function toBase64Url(str: string): string {
  const utf8Bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Sends an email using the Gmail API on behalf of the authenticated user
 */
export async function sendGmailEmail(to: string, subject: string, bodyText: string): Promise<any> {
  const token = getWorkspaceAccessToken();
  if (!token) throw new Error('Требуется подключение Google Workspace');

  const rfc2822Message = [
    `To: ${to}`,
    `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    'Content-Type: text/plain; charset="UTF-8"',
    'MIME-Version: 1.0',
    '',
    bodyText,
  ].join('\r\n');

  const raw = toBase64Url(rfc2822Message);

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Ошибка отправки письма через Gmail: ${res.status} ${err}`);
  }

  return await res.json();
}

/* =========================================================================
   3. GOOGLE CONTACTS / PEOPLE API (people.googleapis.com/v1)
========================================================================= */

export interface GoogleContactItem {
  resourceName: string;
  name: string;
  email?: string;
  phone?: string;
  photoUrl?: string;
}

/**
 * Fetches Google Contacts connections
 */
export async function listGoogleContacts(pageSize: number = 20): Promise<GoogleContactItem[]> {
  const token = getWorkspaceAccessToken();
  if (!token) throw new Error('Требуется подключение Google Workspace');

  const url = `https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers,photos&pageSize=${pageSize}&sortOrder=FIRST_NAME_ASCENDING`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Ошибка загрузки контактов Google: ${res.status} ${err}`);
  }

  const data = await res.json();
  const connections = data.connections || [];

  return connections.map((c: any) => {
    const name = c.names?.[0]?.displayName || c.names?.[0]?.givenName || 'Без имени';
    const email = c.emailAddresses?.[0]?.value;
    const phone = c.phoneNumbers?.[0]?.value;
    const photoUrl = c.photos?.[0]?.url;

    return {
      resourceName: c.resourceName,
      name,
      email,
      phone,
      photoUrl,
    };
  });
}

/**
 * Creates a new contact in Google Contacts
 */
export async function createGoogleContact(name: string, email?: string, phone?: string): Promise<GoogleContactItem> {
  const token = getWorkspaceAccessToken();
  if (!token) throw new Error('Требуется подключение Google Workspace');

  const personPayload: any = {
    names: [{ givenName: name, displayName: name }],
  };

  if (email) {
    personPayload.emailAddresses = [{ value: email, type: 'work' }];
  }
  if (phone) {
    personPayload.phoneNumbers = [{ value: phone, type: 'mobile' }];
  }

  const res = await fetch('https://people.googleapis.com/v1/people:createContact', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(personPayload),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Ошибка добавления контакта в Google: ${res.status} ${err}`);
  }

  const created = await res.json();
  return {
    resourceName: created.resourceName,
    name: created.names?.[0]?.displayName || name,
    email: created.emailAddresses?.[0]?.value || email,
    phone: created.phoneNumbers?.[0]?.value || phone,
  };
}

/**
 * Deletes a contact from Google Contacts
 */
export async function deleteGoogleContact(resourceName: string): Promise<boolean> {
  const token = getWorkspaceAccessToken();
  if (!token) throw new Error('Требуется подключение Google Workspace');

  const res = await fetch(`https://people.googleapis.com/v1/${resourceName}:deleteContact`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok && res.status !== 404 && res.status !== 204) {
    const err = await res.text();
    throw new Error(`Ошибка удаления контакта: ${res.status} ${err}`);
  }
  return true;
}

/* =========================================================================
   4. GOOGLE MEET API (meet.googleapis.com/v2)
========================================================================= */

export interface GoogleMeetSpace {
  name: string;
  meetingUri: string;
  meetingCode: string;
}

/**
 * Creates a real Google Meet conference space for live language study
 */
export async function createGoogleMeetSpace(): Promise<GoogleMeetSpace> {
  const token = getWorkspaceAccessToken();
  if (!token) throw new Error('Требуется подключение Google Workspace');

  const res = await fetch('https://meet.googleapis.com/v2/spaces', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Ошибка создания встречи Google Meet: ${res.status} ${err}`);
  }

  const data = await res.json();
  const meetingUri = data.meetingUri || `https://meet.google.com/${data.meetingCode || ''}`;
  const meetingCode = data.meetingCode || data.name?.replace('spaces/', '') || '';

  return {
    name: data.name || '',
    meetingUri,
    meetingCode,
  };
}
