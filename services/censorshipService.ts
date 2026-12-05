export type CensorshipMode = 'strict' | 'standard' | 'off';
export type CensorshipMaskStyle = 'stars' | 'owl' | 'block';

export interface CensorshipSettings {
  mode: CensorshipMode;
  maskStyle: CensorshipMaskStyle;
  filterUsernames: boolean;
  filterReviews: boolean;
  filterChats: boolean;
  filterTranslator: boolean;
  censorBrandMentions: boolean;
  customBlockedWords: string[];
}

export type CensorshipSource =
  | 'profile'
  | 'auth'
  | 'review'
  | 'reply'
  | 'support_chat'
  | 'chess_chat'
  | 'roleplay'
  | 'video_call'
  | 'translator'
  | 'admin'
  | 'test';

export interface CensorshipAuditEvent {
  id: string;
  timestamp: string;
  source: CensorshipSource;
  originalSnippet: string;
  censoredText: string;
  matchedTerms: string[];
  action: 'masked' | 'blocked';
  userName?: string;
}

export interface CensorshipResult {
  cleanText: string;
  isFlagged: boolean;
  matchedTerms: string[];
  blocked: boolean;
  warningMessage: string;
}

const CENSORSHIP_SETTINGS_KEY = 'duo_censorship_settings_6601';
const CENSORSHIP_LOGS_KEY = 'duo_censorship_logs_6601';

export const DEFAULT_CENSORSHIP_SETTINGS: CensorshipSettings = {
  mode: 'strict',
  maskStyle: 'stars',
  filterUsernames: true,
  filterReviews: true,
  filterChats: true,
  filterTranslator: true,
  censorBrandMentions: true,
  customBlockedWords: []
};

export const DUOLINGO_FAMILY_SAFE_AI_RULE =
  'CONTENT SAFETY POLICY (DuoWindo6601 Kid-Safe / Duolingo-Style Censorship): Keep all output strictly family-friendly, PG-rated, polite, and educational. NEVER generate profanity, vulgar slang, slurs, hate speech, sexual/NSFW references, self-harm, or abusive insults.';

// Careful boundary-aware patterns for Russian profanity, severe insults, and NSFW terms.
// Uses Cyrillic/Latin token normalization where appropriate without triggering on innocent Russian words.
const RU_PROFANITY_PATTERNS: RegExp[] = [
  /^(?:ху[йяеёюи]|хуе[встлм]|хуи[тл]|хуйн[яеюи]|нах[у]?й|пох[у]?й|доху[яю]|ни[х]?у[яю]|оху[еи]|аху[еи])/i,
  /^(?:пизд[ауеоыи]|пизде[цч]|пизд[юя]|распизд|опизд|запизд|подпизд|спизд)/i,
  /^(?:бл[я]+(?:д|т|дств|дин|душ|ху)?|выбл[я]|убл[ю]|бляд[ьоиау]|сука|сучк[аиу]|сучар|сцук)/i,
  /^(?:еб[ауио]|ёб|ебан|ебл[аои]|ёбл|ебнут|въеб|заеб|отъеб|подъеб|перееб|разъеб|проеб|наеб|уеб|уёб|доеб|долбоеб|долбоёб)/i,
  /^(?:муда[кч]|мудил|мудозв|пидор|пидар|педик|гомик|шлюх[аиу]|шалав|проститут|курв[аыу]|мраз[ьи]|гнид[аыу]|тварь|твари)/i,
  /^(?:гандон|гондон|залуп[аыу]|манда[ву]|дроч[иу]|отсос|минет|анал|порн[оу]|секс[ау]?|трах[аан]|хер(?:ня|ов|ота)?|нахер|похер)/i,
  /^(?:убей\s*себя|сдохн[иу]|суицид|наркот[аи]|героин|кокаин)/i
];

// English & international profanity / slurs / explicit terms (word-token level)
const EN_PROFANITY_PATTERNS: RegExp[] = [
  /^f+[u\*@]+c+k+(?:ing|ed|er|ers|s|wit|tard)?$/i,
  /^s+h+[i1!\*]+t+(?:ty|ting|head|face|hole|s)?$/i,
  /^b+[i1!\*]+t+c+h+(?:es|ing|y)?$/i,
  /^a+s+s+(?:hole|holes|hat|wipe|lick|kiss)?$/i,
  /^c+u+n+t+s?$/i,
  /^d+[i1]+c+k+(?:head|s|wad)?$/i,
  /^c+o+c+k+(?:sucker|s)?$/i,
  /^p+u+s+s+(?:y|ies)$/i,
  /^w+h+o+r+e+s?$/i,
  /^s+l+u+t+s?$/i,
  /^b+a+s+t+a+r+d+s?$/i,
  /^m+o+t+h+e+r+f+u+c+k+(?:er|ers|ing)?$/i,
  /^n+[i1]+g+g+(?:a|er|ers|as)$/i,
  /^f+a+g+g?(?:ot|ots|s)?$/i,
  /^r+e+t+a+r+d+(?:ed|s)?$/i,
  /^p+o+r+n+(?:o|ography|hub)?$/i,
  /^n+s+f+w$/i,
  /^s+u+i+c+i+d+e$/i,
  /^k+y+s$/i,
  // Common DE/FR/ES/PT profanity
  /^(?:schei[ßs]e?|arschloch|hurensohn|wichser|fotze|schlampe)$/i,
  /^(?:putain|merde|salope|connard|encul[eé]|bordel|foutre|nique)$/i,
  /^(?:puta|mierda|cabr[oó]n|gilipollas|pendejo|joder|coño|carajo|maric[oó]n)$/i,
  /^(?:porra|caralho|merda|puta|buceta|foda-se|arrombado|viado)$/i,
  /^(?:kurwa|pierdol|chuj|skurwysyn|szmata)$/i
];

// Multi-word toxic / explicit phrases
const PHRASE_PATTERNS: RegExp[] = [
  /\b(?:иди\s+на\s*ху[йя]|пошел\s+на\s*ху[йя]|пош[её]л\s+на\s*хер|еб\s+твою|твою\s+мать|убей\s+себя)\b/gi,
  /\b(?:fuck\s+you|fuck\s+off|go\s+to\s+hell|kill\s+yourself|suck\s+my|piece\s+of\s+shit|son\s+of\s+a\s+bitch)\b/gi
];

const BRAND_PATTERN = /\b(duolingo|дуолинго)\b/gi;

// Cyrillic <-> Latin confusable normalization for obfuscated tokens (e.g., "cyka", "c*ka", "f*ck")
const LATIN_HOMOGLYPHS: Record<string, string> = {
  a: 'а',
  b: 'в',
  c: 'с',
  e: 'е',
  k: 'к',
  m: 'м',
  h: 'н',
  o: 'о',
  p: 'р',
  t: 'т',
  x: 'х',
  y: 'у'
};

const stripObfuscation = (token: string): string => {
  return token
    .toLowerCase()
    .replace(/[\*\@\#\$\%\!\.\_\-0-9]/g, (ch) => {
      if (ch === '0') return 'o';
      if (ch === '1') return 'i';
      if (ch === '3') return 'e';
      if (ch === '4') return 'a';
      if (ch === '@') return 'a';
      if (ch === '$') return 's';
      return '';
    });
};

const toCyrillicLookalike = (token: string): string => {
  return token
    .toLowerCase()
    .split('')
    .map((c) => LATIN_HOMOGLYPHS[c] || c)
    .join('');
};

export const getCensorshipSettings = (): CensorshipSettings => {
  if (typeof window === 'undefined') return { ...DEFAULT_CENSORSHIP_SETTINGS };
  try {
    const raw = localStorage.getItem(CENSORSHIP_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_CENSORSHIP_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CENSORSHIP_SETTINGS,
      ...parsed,
      customBlockedWords: Array.isArray(parsed.customBlockedWords)
        ? parsed.customBlockedWords.filter((w: unknown) => typeof w === 'string' && w.trim().length > 0)
        : []
    };
  } catch {
    return { ...DEFAULT_CENSORSHIP_SETTINGS };
  }
};

export const saveCensorshipSettings = (settings: CensorshipSettings): CensorshipSettings => {
  const normalized: CensorshipSettings = {
    ...DEFAULT_CENSORSHIP_SETTINGS,
    ...settings,
    customBlockedWords: Array.from(
      new Set(
        (settings.customBlockedWords || [])
          .map((w) => w.trim().toLowerCase())
          .filter(Boolean)
      )
    )
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CENSORSHIP_SETTINGS_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new CustomEvent('duowindo_censorship_updated', { detail: normalized }));
    } catch {}
  }
  return normalized;
};

export const getCensorshipLogs = (): CensorshipAuditEvent[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CENSORSHIP_LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const clearCensorshipLogs = (): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(CENSORSHIP_LOGS_KEY);
  } catch {}
};

export const recordCensorshipEvent = (
  event: Omit<CensorshipAuditEvent, 'id' | 'timestamp'>
): void => {
  if (typeof window === 'undefined') return;
  try {
    const prev = getCensorshipLogs();
    const entry: CensorshipAuditEvent = {
      id: `cen-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      ...event
    };
    const next = [entry, ...prev].slice(0, 100);
    localStorage.setItem(CENSORSHIP_LOGS_KEY, JSON.stringify(next));
  } catch {}
};

const formatMask = (word: string, style: CensorshipMaskStyle): string => {
  if (style === 'owl') {
    return '🦉[цензура]';
  }
  if (word.length <= 2) return '***';
  return `${word[0]}${'*'.repeat(Math.min(Math.max(word.length - 1, 2), 6))}`;
};

export const getCensorshipWarningMessage = (
  lang: string = 'ru',
  blocked: boolean = false
): string => {
  const code = (lang || 'ru').slice(0, 2).toLowerCase();
  const blockedMap: Record<string, string> = {
    ru: '🦉 Цензура DuoWindo6601 (Режим Duolingo): сообщение содержит недопустимые слова и не может быть отправлено.',
    en: '🦉 DuoWindo6601 Censorship (Duolingo Safety): message contains restricted language and was blocked.',
    de: '🦉 DuoWindo6601-Zensur: Diese Nachricht enthält unzulässige Wörter und wurde blockiert.',
    fr: '🦉 Censure DuoWindo6601 : ce message contient des termes inappropriés et a été bloqué.',
    es: '🦉 Censura DuoWindo6601: el mensaje contiene lenguaje inapropiado y fue bloqueado.',
    ja: '🦉 DuoWindo6601 検閲フィルター：不適切な表現が含まれているため送信がブロックされました。',
    zh: '🦉 DuoWindo6601 内容审核：检测到不当用语，已阻止发送。',
    ar: '🦉 رقابة DuoWindo6601: تحتوي الرسالة على كلمات غير لائقة وتم حظرها.'
  };
  const maskedMap: Record<string, string> = {
    ru: '🛡️ Цензура DuoWindo6601: нецензурные или запрещённые слова автоматически скрыты (***).',
    en: '🛡️ DuoWindo6601 Censorship: inappropriate words were automatically masked (***).',
    de: '🛡️ DuoWindo6601-Zensur: Unzulässige Wörter wurden automatisch zensiert (***).',
    fr: '🛡️ Censure DuoWindo6601 : les mots inappropriés ont été masqués automatiquement (***).',
    es: '🛡️ Censura DuoWindo6601: las palabras inapropiadas se ocultaron automáticamente (***).',
    ja: '🛡️ DuoWindo6601 検閲フィルター：不適切な語句が自動的に伏せ字（***）になりました。',
    zh: '🛡️ DuoWindo6601 内容审核：已自动屏蔽敏感词（***）。',
    ar: '🛡️ رقابة DuoWindo6601: تم إخفاء الكلمات غير اللائقة تلقائياً (***).'
  };
  if (blocked) {
    return blockedMap[code] || blockedMap.en;
  }
  return maskedMap[code] || maskedMap.en;
};

const isProfaneToken = (
  rawToken: string,
  customWords: string[]
): boolean => {
  if (!rawToken || rawToken.length < 2) return false;
  const lower = rawToken.toLowerCase();
  const cleaned = stripObfuscation(rawToken);
  const cyrLookalike = toCyrillicLookalike(cleaned);

  for (const cw of customWords) {
    if (!cw) continue;
    if (lower === cw || cleaned === cw) return true;
    if (cw.length >= 4 && lower.includes(cw)) return true;
  }

  // Exact/stem check on cleaned token for EN/EU words
  if (cleaned.length >= 3) {
    for (const pat of EN_PROFANITY_PATTERNS) {
      if (pat.test(lower) || pat.test(cleaned)) return true;
    }
  }

  // Cyrillic profanity check
  if (/[а-яё]/i.test(lower) || /^(?:cyk|xuy|xui|pizd|blya|suka|ebat|ebal|eban|mudak|pidor)/i.test(lower)) {
    for (const pat of RU_PROFANITY_PATTERNS) {
      if (pat.test(lower) || pat.test(cleaned) || pat.test(cyrLookalike)) return true;
    }
  }

  return false;
};

export interface CensorTextOptions {
  source?: CensorshipSource;
  lang?: string;
  userName?: string;
  overrideSettings?: Partial<CensorshipSettings>;
  recordAudit?: boolean;
  bypassCategoryCheck?: boolean;
}

export const censorText = (
  input: string,
  options: CensorTextOptions = {}
): CensorshipResult => {
  if (!input || typeof input !== 'string') {
    return {
      cleanText: input || '',
      isFlagged: false,
      matchedTerms: [],
      blocked: false,
      warningMessage: ''
    };
  }

  const baseSettings = getCensorshipSettings();
  const settings: CensorshipSettings = {
    ...baseSettings,
    ...(options.overrideSettings || {})
  };

  if (settings.mode === 'off') {
    return {
      cleanText: input,
      isFlagged: false,
      matchedTerms: [],
      blocked: false,
      warningMessage: ''
    };
  }

  // Check category toggles unless bypassed (e.g. live test)
  if (!options.bypassCategoryCheck && options.source) {
    if ((options.source === 'review' || options.source === 'reply') && !settings.filterReviews) {
      return { cleanText: input, isFlagged: false, matchedTerms: [], blocked: false, warningMessage: '' };
    }
    if ((options.source === 'profile' || options.source === 'auth') && !settings.filterUsernames) {
      return { cleanText: input, isFlagged: false, matchedTerms: [], blocked: false, warningMessage: '' };
    }
    if (
      (options.source === 'support_chat' ||
        options.source === 'chess_chat' ||
        options.source === 'roleplay' ||
        options.source === 'video_call') &&
      !settings.filterChats
    ) {
      return { cleanText: input, isFlagged: false, matchedTerms: [], blocked: false, warningMessage: '' };
    }
    if (options.source === 'translator' && !settings.filterTranslator) {
      return { cleanText: input, isFlagged: false, matchedTerms: [], blocked: false, warningMessage: '' };
    }
  }

  const matched = new Set<string>();
  let working = input;

  // 1. Multi-word toxic phrase replacement
  for (const phrasePat of PHRASE_PATTERNS) {
    working = working.replace(phrasePat, (m) => {
      matched.add(m.trim());
      return settings.maskStyle === 'owl' ? '🦉[цензура]' : '***';
    });
  }

  // 2. Token-by-token profanity inspection preserving whitespace & punctuation
  const parts = working.split(/([^\s.,!?;:"'()\[\]{}<>/\\|]+)/g);
  const processed = parts
    .map((part) => {
      if (!part || /^[\s.,!?;:"'()\[\]{}<>/\\|]+$/.test(part)) return part;

      // Also check sub-parts split by hyphen if any
      if (isProfaneToken(part, settings.customBlockedWords)) {
        matched.add(part);
        return formatMask(part, settings.maskStyle);
      }

      // Check Duolingo brand mention if strict + censorBrandMentions enabled
      if (settings.censorBrandMentions && settings.mode === 'strict' && BRAND_PATTERN.test(part)) {
        BRAND_PATTERN.lastIndex = 0;
        matched.add(part);
        return part.replace(BRAND_PATTERN, 'DuoWindo6601');
      }
      BRAND_PATTERN.lastIndex = 0;

      return part;
    })
    .join('');

  const matchedTerms = Array.from(matched);
  const isFlagged = matchedTerms.length > 0;
  // Block only if profanity (non-brand-only) triggered AND maskStyle === 'block'
  const hasNonBrandMatch = matchedTerms.some((t) => !/^(duolingo|дуолинго)$/i.test(t));
  const blocked = isFlagged && hasNonBrandMatch && settings.maskStyle === 'block' && settings.mode === 'strict';
  const warningMessage = isFlagged
    ? getCensorshipWarningMessage(options.lang || 'ru', blocked)
    : '';

  if (isFlagged && options.recordAudit) {
    recordCensorshipEvent({
      source: options.source || 'test',
      originalSnippet: input.slice(0, 80),
      censoredText: processed.slice(0, 80),
      matchedTerms: matchedTerms.slice(0, 6),
      action: blocked ? 'blocked' : 'masked',
      userName: options.userName
    });
  }

  return {
    cleanText: processed,
    isFlagged,
    matchedTerms,
    blocked,
    warningMessage
  };
};

export const validateSafeName = (
  name: string,
  lang: string = 'ru',
  recordAudit: boolean = true
): { ok: boolean; sanitized: string; reason: string } => {
  const trimmed = (name || '').trim();
  if (!trimmed) {
    return {
      ok: false,
      sanitized: '',
      reason: lang === 'ru' ? 'Имя не может быть пустым' : 'Name cannot be empty'
    };
  }
  const settings = getCensorshipSettings();
  if (settings.mode === 'off' || !settings.filterUsernames) {
    return { ok: true, sanitized: trimmed, reason: '' };
  }
  const res = censorText(trimmed, {
    source: 'profile',
    lang,
    recordAudit
  });
  const hasProfanity = res.matchedTerms.some((t) => !/^(duolingo|дуолинго)$/i.test(t));
  if (hasProfanity && settings.mode === 'strict') {
    return {
      ok: false,
      sanitized: res.cleanText,
      reason:
        lang === 'ru'
          ? '🦉 Цензура DuoWindo6601: выбранное имя содержит недопустимые слова.'
          : '🦉 DuoWindo6601 Censorship: this name contains restricted language.'
    };
  }
  return {
    ok: true,
    sanitized: res.cleanText,
    reason: res.isFlagged ? res.warningMessage : ''
  };
};
