
import { Exercise, AdventureScenario, RoleplayMessage } from "../types";
import { playKlingonSpeech } from "./klingonSpeechService";
import { isPIqaDText } from "./klingonDictionaryService";
import { 
  getTodayAiUsage, 
  recordAiUsage, 
  GeminiLimitExceededError, 
  triggerAiLimitModal,
  CUSTOM_API_KEY_STORAGE,
  getCustomApiKeyDetails,
  saveCustomApiKey,
  clearCustomApiKey,
  isCustomApiKeySkipped,
  getAdminApiKeyDetails,
  getDevApiKeyDetails,
  getGeminiKeyPriority
} from "./aiLimitManager";
import {
  FISH_NATIVE_LANGS,
  getAdminFishConfig,
  getFishReferenceIdForLang,
  resolveAllowedFishModel,
} from "./fishAudioConfig";
import {
  CIS_SPEECHGEN_LANGS,
  GTTS_SUPPORTED_LANGS,
  NON_LANGUAGE_COURSE_IDS,
  getActiveAppLanguage,
  normalizeChurchSlavonicForTts,
  normalizeCourseLangCode,
  resolvePhoneticTtsTarget,
  resolveSpeechGenCisVoice,
} from "./multilingualTtsHelper";
import { isAppOnlineNow, setAppOnlineState } from "./networkState";
import { cacheOfflineAudioClip, speakWithOfflineVoice } from "./offlineVoiceService";
import { DUOLINGO_FAMILY_SAFE_AI_RULE, censorText } from "./censorshipService";

export enum Type {
  STRING = "STRING",
  NUMBER = "NUMBER",
  INTEGER = "INTEGER",
  BOOLEAN = "BOOLEAN",
  ARRAY = "ARRAY",
  OBJECT = "OBJECT",
}

export enum Modality {
  TEXT = "TEXT",
  IMAGE = "IMAGE",
  AUDIO = "AUDIO",
}

export const MODEL_FREE = "gemini-4-hydrogen";
export const MODEL_PRO = "gemini-4-argon";
export const TTS_MODEL = "gemini-3.8-flash-lite-tts";
export const LIVE_MODEL = "gemini-3.8-live";

const extractJsonSafe = <T = any>(rawText: string, fallback?: T): T => {
  if (!rawText || typeof rawText !== 'string') {
    return (fallback !== undefined ? fallback : {}) as T;
  }
  const stripped = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(stripped) as T;
  } catch {
    const objStart = stripped.indexOf('{');
    const objEnd = stripped.lastIndexOf('}');
    if (objStart !== -1 && objEnd > objStart) {
      try {
        return JSON.parse(stripped.slice(objStart, objEnd + 1)) as T;
      } catch {}
    }
    const arrStart = stripped.indexOf('[');
    const arrEnd = stripped.lastIndexOf(']');
    if (arrStart !== -1 && arrEnd > arrStart) {
      try {
        return JSON.parse(stripped.slice(arrStart, arrEnd + 1)) as T;
      } catch {}
    }
    return (fallback !== undefined ? fallback : {}) as T;
  }
};

const sanitizeSubjectName = (subject: string): string => {
  return String(subject || '')
    .replace(/\([^)]*(не является языком|является языком программирования|not a language|programming language)[^)]*\)/gi, '')
    .trim() || String(subject || '');
};

const sanitizeKey = (k: string): string => {
  if (!k) return '';
  return k.replace(/\s+/g, '');
};

export const DEFAULT_FALLBACK_GEMINI_KEY = '';

export interface ActiveApiKeyInfo {
  source: 'admin' | 'dev' | 'custom' | 'system' | 'none';
  sourceLabel: string;
  isSet: boolean;
  type: 'free' | 'paid';
  maskedKey: string;
}

export const getActiveApiKeyInfo = (): ActiveApiKeyInfo => {
  const priority = getGeminiKeyPriority();
  const adminDetails = getAdminApiKeyDetails();
  const devDetails = getDevApiKeyDetails();
  const customDetails = getCustomApiKeyDetails();

  if (priority === 'admin' && adminDetails.isSet && adminDetails.enabled) {
    return { source: 'admin', sourceLabel: 'Администратор (Admin Key)', isSet: true, type: adminDetails.type, maskedKey: adminDetails.maskedKey };
  }
  if (priority === 'dev' && devDetails.isSet && devDetails.enabled) {
    return { source: 'dev', sourceLabel: 'Разработчик (Dev Key)', isSet: true, type: devDetails.type, maskedKey: devDetails.maskedKey };
  }
  if (priority === 'custom' && customDetails.isCustom && !isCustomApiKeySkipped()) {
    return { source: 'custom', sourceLabel: 'Пользовательский ключ', isSet: true, type: customDetails.type, maskedKey: customDetails.maskedKey };
  }

  // Auto resolution:
  if (adminDetails.isSet && adminDetails.enabled) {
    return { source: 'admin', sourceLabel: 'Администратор (Admin Key)', isSet: true, type: adminDetails.type, maskedKey: adminDetails.maskedKey };
  }
  if (devDetails.isSet && devDetails.enabled) {
    return { source: 'dev', sourceLabel: 'Разработчик (Dev Key)', isSet: true, type: devDetails.type, maskedKey: devDetails.maskedKey };
  }
  if (customDetails.isCustom && !isCustomApiKeySkipped()) {
    return { source: 'custom', sourceLabel: 'Пользовательский ключ', isSet: true, type: customDetails.type, maskedKey: customDetails.maskedKey };
  }

  return { source: 'system', sourceLabel: 'Серверный DuoWindo6601 AI Engine', isSet: true, type: 'free', maskedKey: 'Server-Managed Key' };
};

export const getApiKey = (): string => {
  if (typeof window !== 'undefined') {
    try {
      const priority = getGeminiKeyPriority();
      const adminDetails = getAdminApiKeyDetails();
      const devDetails = getDevApiKeyDetails();
      const customKey = localStorage.getItem(CUSTOM_API_KEY_STORAGE);

      if (priority === 'admin' && adminDetails.isSet && adminDetails.enabled && adminDetails.key) {
        return sanitizeKey(adminDetails.key);
      }
      if (priority === 'dev' && devDetails.isSet && devDetails.enabled && devDetails.key) {
        return sanitizeKey(devDetails.key);
      }
      if (priority === 'custom' && customKey && !isCustomApiKeySkipped()) {
        return sanitizeKey(customKey);
      }

      // Default auto priority: Admin -> Dev -> Custom -> System -> Fallback
      if (adminDetails.isSet && adminDetails.enabled && adminDetails.key) {
        return sanitizeKey(adminDetails.key);
      }
      if (devDetails.isSet && devDetails.enabled && devDetails.key) {
        return sanitizeKey(devDetails.key);
      }
      if (!isCustomApiKeySkipped() && customKey && customKey.trim().length > 5) {
        return sanitizeKey(customKey);
      }
    } catch (e) {
      console.warn("Error resolving Gemini API key:", e);
    }
  }
  return '';
};

export interface ServerGeminiCandidate {
  content?: {
    parts?: Array<{
      text?: string;
      inlineData?: {
        mimeType: string;
        data: string;
      };
    }>;
    role?: string;
  };
  finishReason?: string;
}

export interface ServerGeminiResponse {
  ok?: boolean;
  text?: string;
  data?: any;
  candidates?: ServerGeminiCandidate[];
  usageMetadata?: any;
  error?: { message?: string; status?: number; code?: string };
}

const isValidGoogleApiKeyFormat = (key?: string): boolean => {
  return /^((AIza)[0-9A-Za-z_-]{20,}|(AQ\.)[0-9A-Za-z_.-]{20,})$/.test(String(key || '').trim());
};

/**
 * Executes a Gemini request via the backend proxy endpoint /api/gemini/generate.
 * Keeps all API keys and SDK instances securely on the server.
 */
export async function callServerGemini(params: {
  model?: string;
  contents?: any;
  prompt?: string;
  config?: any;
  systemInstruction?: string;
  customKey?: string;
}): Promise<ServerGeminiResponse> {
  const customKey = (params.customKey && params.customKey.trim()) ? params.customKey.trim() : getApiKey();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (isValidGoogleApiKeyFormat(customKey)) {
    headers['x-goog-api-key'] = customKey;
  }

  const res = await fetch('/api/gemini/generate', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: params.model,
      contents: params.contents,
      prompt: params.prompt,
      config: params.config,
      systemInstruction: params.systemInstruction,
    }),
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok || body.error) {
    const errorMsg = body.error?.message || `Gemini server request failed with status ${res.status}`;
    const err: any = new Error(errorMsg);
    err.status = res.status;
    err.code = body.error?.code;
    throw err;
  }

  const candidateText = body.candidates?.[0]?.content?.parts?.[0]?.text;
  const resolvedText = body.text ?? candidateText ?? '';

  return {
    ...body,
    text: resolvedText,
  };
}

/**
 * Server-Sent Events (SSE) streaming helper via /api/gemini/stream.
 */
export async function* generateContentStream(params: {
  model?: string;
  contents?: any;
  prompt?: string;
  config?: any;
  systemInstruction?: string;
  customKey?: string;
}): AsyncGenerator<{ text: string }, void, unknown> {
  const customKey = (params.customKey && params.customKey.trim()) ? params.customKey.trim() : getApiKey();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (isValidGoogleApiKeyFormat(customKey)) {
    headers['x-goog-api-key'] = customKey;
  }

  const res = await fetch('/api/gemini/stream', {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Stream request failed: ${res.status}`);
  }

  if (!res.body) {
    throw new Error('ReadableStream not supported in this browser');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith(':')) continue;
        if (trimmed === 'data: [DONE]') return;
        if (trimmed.startsWith('data: ')) {
          try {
            const parsed = JSON.parse(trimmed.slice(6));
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.text) {
              yield { text: parsed.text };
            }
          } catch (e: any) {
            if (e?.message && e.message !== 'Unexpected end of JSON input') {
              throw e;
            }
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export interface LiveApiConnection {
  sendAudioChunk: (base64Pcm16k: string) => void;
  sendTextMessage: (text: string) => void;
  close: () => void;
}

/**
 * Establishes a bidirectional WebSocket connection to the server's Live API bridge (/api/gemini/live).
 */
export function connectLiveApi(options: {
  systemInstruction?: string;
  onAudioData?: (base64Pcm24k: string) => void;
  onTextData?: (text: string) => void;
  onError?: (error: any) => void;
  onClose?: () => void;
  onOpen?: () => void;
}): LiveApiConnection {
  const protocol = typeof window !== 'undefined' && window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const host = typeof window !== 'undefined' && window.location.host ? window.location.host : 'localhost:3000';
  const wsUrl = `${protocol}//${host}/api/gemini/live`;
  const socket = new WebSocket(wsUrl);

  socket.onopen = () => {
    socket.send(JSON.stringify({
      type: 'setup',
      systemInstruction: options.systemInstruction,
    }));
    options.onOpen?.();
  };

  socket.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      const audioData = msg.audio || (msg.type === 'audio' ? msg.data : undefined);
      if (audioData) {
        options.onAudioData?.(audioData);
      } else if (msg.type === 'text' && msg.text) {
        options.onTextData?.(msg.text);
      } else if (msg.text) {
        options.onTextData?.(msg.text);
      } else if (msg.type === 'error' || msg.error) {
        options.onError?.(new Error(msg.message || msg.error || 'Live API error'));
      }
    } catch (e) {
      options.onError?.(e);
    }
  };

  socket.onerror = (e) => {
    options.onError?.(e);
  };

  socket.onclose = () => {
    options.onClose?.();
  };

  return {
    sendAudioChunk: (base64Pcm16k: string) => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'audio', audio: base64Pcm16k, data: base64Pcm16k }));
      }
    },
    sendTextMessage: (text: string) => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'text', text }));
      }
    },
    close: () => {
      try {
        socket.close();
      } catch {}
    },
  };
}

/**
 * Returns a server-backed Gemini client that routes all calls through /api/gemini/generate.
 * Fully compatible with existing component code.
 */
export const createGenAiClient = (customKey?: string) => {
  return {
    models: {
      generateContent: async (params: {
        model?: string;
        contents?: any;
        config?: any;
        systemInstruction?: string;
      }): Promise<ServerGeminiResponse> => {
        return callServerGemini({ ...params, customKey });
      },
      generateContentStream: async function* (params: {
        model?: string;
        contents?: any;
        config?: any;
        systemInstruction?: string;
      }) {
        yield* generateContentStream({ ...params, customKey });
      },
    },
    chats: {
      create: (params: any) => ({
        sendMessage: async (msg: any) => {
          return callServerGemini({
            model: params?.model,
            contents: msg,
            config: params?.config,
            systemInstruction: params?.config?.systemInstruction,
            customKey,
          });
        },
      }),
    },
  };
};

const TOPICS = ['приветствия', 'еда', 'семья', 'путешествия', 'хобби', 'магазины', 'работа', 'погода', 'числа'];

const audioCache = new Map<string, string>();

/**
 * 1. Обработка ошибки 429 с Exponential Backoff + Jitter
 * Выполняет вызов Gemini API с экспоненциальной задержкой (1s, 2s, 4s, 8s, 16s...)
 * и случайным джиттером (0-500ms), предотвращая одновременные повторные всплески.
 */
export async function fetchGeminiWithRetry<T>(
  apiCall: () => Promise<T>,
  retries: number = 5,
  baseDelay: number = 1000
): Promise<T> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const result = await apiCall();
      recordAiUsage();
      return result;
    } catch (error: any) {
      if (error instanceof GeminiLimitExceededError) {
        throw error;
      }

      const errorMessage = String(error?.message || error || "");
      const errorStatus = error?.status || 0;

      const isPermissionDenied = 
        errorStatus === 401 ||
        errorStatus === 403 || 
        errorMessage.includes('permission denied') || 
        errorMessage.includes('PERMISSION_DENIED') ||
        errorMessage.includes('SERVICE_DISABLED') ||
        errorMessage.includes('UNAUTHENTICATED') ||
        errorMessage.includes('ACCESS_TOKEN_TYPE_UNSUPPORTED') ||
        errorMessage.includes('INVALID_API_KEY') ||
        errorMessage.includes('MISSING_API_KEY') ||
        errorMessage.includes('API_KEY_INVALID') ||
        errorMessage.includes('API key not valid');

      if (isPermissionDenied) {
        console.warn("Gemini API authentication/key error:", errorMessage);
        throw error;
      }

      const isLocationBlocked = 
        errorMessage.includes('location is not supported') || 
        errorMessage.includes('User location');

      if (isLocationBlocked) {
        console.warn("Direct Gemini call blocked by region; routing via Cloud Proxy:", errorMessage);
        throw new Error("Региональное ограничение Google API (User location is not supported). Запросы направляются через Cloud Proxy.");
      }

      const lowerMsg = errorMessage.toLowerCase();
      const isRateLimit = 
        errorStatus === 429 || 
        errorStatus === 503 ||
        errorMessage.includes('429') || 
        errorMessage.includes('503') ||
        errorMessage.includes('RESOURCE_EXHAUSTED') ||
        errorMessage.includes('ResourceExhausted') ||
        errorMessage.includes('quota') ||
        errorMessage.includes('Overloaded') ||
        lowerMsg.includes('rate exceeded') ||
        lowerMsg.includes('rate_exceeded') ||
        lowerMsg.includes('rate limit') ||
        lowerMsg.includes('ratelimit') ||
        lowerMsg.includes('too many requests') ||
        lowerMsg.includes('exceeded');

      const isLastAttempt = attempt === retries - 1;

      if (!isRateLimit || isLastAttempt) {
        if (isRateLimit && isLastAttempt && !isCustomApiKeySkipped()) {
          const usage = getTodayAiUsage();
          triggerAiLimitModal(usage);
        }
        if (isRateLimit) {
           throw new Error("Превышена частота запросов к ИИ (Rate Limit). Пожалуйста, подождите минуту и попробуйте снова.");
        }
        throw error;
      }

      // Экспоненциальный рост (1s, 2s, 4s, 8s, 16s...) + случайный джиттер 0-500ms
      const backoffDelay = (baseDelay * Math.pow(2, attempt)) + (Math.random() * 500);
      console.warn(`[429] Лимит запросов. Повтор ${attempt + 1}/${retries} через ${Math.round(backoffDelay)}ms...`);
      
      await new Promise(resolve => setTimeout(resolve, backoffDelay));
    }
  }
  throw new Error("Достигнуто максимальное число попыток повтора к Gemini API. Превышена частота (Rate exceeded).");
}

interface RateLimiterTask<T> {
  apiCallTask: () => Promise<T>;
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (reason?: any) => void;
}

/**
 * 2. Клиентский Rate Limiter и Очередь Запросов
 * Распределяет запросы во времени согласно ограничениям бесплатного тарифа (10 RPM = 1 запрос в 6 секунд)
 */
export class GeminiRateLimiterQueue {
  private delayBetweenRequests: number;
  private queue: RateLimiterTask<any>[] = [];
  private isProcessing: boolean = false;

  constructor(requestsPerMinute: number = 10) {
    // 60,000ms / 10 = 6,000ms между запросами (безопасный запас относительно лимита в 15 RPM)
    this.delayBetweenRequests = (60 * 1000) / requestsPerMinute;
  }

  async enqueue<T>(apiCallTask: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push({ apiCallTask, resolve, reject });
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) return;
    this.isProcessing = true;

    while (this.queue.length > 0) {
      const task = this.queue.shift();
      if (!task) break;
      const { apiCallTask, resolve, reject } = task;

      try {
        const result = await apiCallTask();
        resolve(result);
      } catch (error) {
        reject(error);
      }

      // Пауза перед обработкой следующего элемента очереди
      if (this.queue.length > 0) {
        await new Promise(r => setTimeout(r, this.delayBetweenRequests));
      }
    }

    this.isProcessing = false;
  }

  getQueueLength(): number {
    return this.queue.length;
  }

  isBusy(): boolean {
    return this.isProcessing;
  }
}

// Глобальный экземпляр очереди с оптимизированной высокой частотой запросов
export const geminiRateLimiter = new GeminiRateLimiterQueue(60);

/**
 * Вспомогательная обертка таймаута для предотвращения зависания загрузки уроков.
 * Автоматически сбрасывает длинные вызовы и переключает на автономное упражнение.
 */
export const fetchWithTimeout = <T>(promise: Promise<T>, ms: number = 25000): Promise<T> => {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`API request timed out after ${ms}ms`));
    }, ms);
    promise
      .then(res => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch(err => {
        clearTimeout(timer);
        reject(err);
      });
  });
};

/**
 * Центральный шлюз вызова Gemini API:
 * Маршрутизирует вызовы через очередь ограничения частоты и
 * механизм Exponential Backoff + Jitter при ошибках 429.
 */
export async function callGeminiWithRetry<T>(
  apiCall: () => Promise<T>,
  retries: number = 3,
  baseDelay: number = 800,
  _skipLimitCheck: boolean = true
): Promise<T> {
  return geminiRateLimiter.enqueue(() => fetchGeminiWithRetry(apiCall, retries, baseDelay));
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  if (data.length % 2 !== 0) {
      const newData = new Uint8Array(data.length + 1);
      newData.set(data);
      data = newData;
  }
  
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export interface WavConversionOptions {
  numChannels: number;
  sampleRate: number;
  bitsPerSample: number;
}

export function parseMimeType(mimeType: string): WavConversionOptions {
  const [fileType, ...params] = (mimeType || '').split(';').map(s => s.trim());
  const [_, format] = (fileType || '').split('/');

  const options: Partial<WavConversionOptions> = {
    numChannels: 1,
    sampleRate: 24000,
    bitsPerSample: 16
  };

  if (format && format.startsWith('L')) {
    const bits = parseInt(format.slice(1), 10);
    if (!isNaN(bits)) {
      options.bitsPerSample = bits;
    }
  }

  for (const param of params) {
    const [key, value] = param.split('=').map(s => s.trim());
    if (key === 'rate') {
      const rate = parseInt(value, 10);
      if (!isNaN(rate)) {
        options.sampleRate = rate;
      }
    }
  }

  return options as WavConversionOptions;
}

export function createWavHeader(dataLength: number, options: WavConversionOptions): Uint8Array {
  const {
    numChannels = 1,
    sampleRate = 24000,
    bitsPerSample = 16,
  } = options || {};

  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const buffer = new Uint8Array(44);
  const view = new DataView(buffer.buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(36, 'data');
  view.setUint32(40, dataLength, true);

  return buffer;
}

export function convertToWav(rawData: Uint8Array | string, mimeType: string = 'audio/pcm;rate=24000'): Uint8Array {
  const options = parseMimeType(mimeType);
  const rawBytes = typeof rawData === 'string'
    ? Uint8Array.from(atob(rawData), c => c.charCodeAt(0))
    : rawData;
  const header = createWavHeader(rawBytes.length, options);
  const wav = new Uint8Array(header.length + rawBytes.length);
  wav.set(header, 0);
  wav.set(rawBytes, header.length);
  return wav;
}

let audioContext: AudioContext | null = null;

const playWav = async (base64Audio: string) => {
  try {
    const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
    await audio.play();
  } catch (e) {
    console.error("Error playing WAV audio:", e);
    try {
      const binaryString = atob(base64Audio);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      const audio2 = new Audio(url);
      await audio2.play();
    } catch (e2) {
      console.error("Fallback WAV play error:", e2);
    }
  }
};

const resolveSpeechLanguage = (text: string, lang: string): string => {
  const clean = text.trim();
  const rawLang = (lang || '').trim().toLowerCase();
  const activeUi = getActiveAppLanguage();
  const effectiveRaw = NON_LANGUAGE_COURSE_IDS.has(rawLang) ? activeUi : rawLang;
  const baseLang = normalizeCourseLangCode(effectiveRaw || activeUi);
  if (!clean) return baseLang || activeUi || 'en';

  // 1. Klingon course or ConScript pIqaD text stays 'tlh' ONLY if it is not Cyrillic UI/story text
  if (isPIqaDText(clean)) {
    return 'tlh';
  }
  if ((rawLang === 'tlh' || rawLang === 'klingon') && !/[\u0400-\u04FF]/.test(clean)) {
    return 'tlh';
  }

  const activeCyrillicCourse = ['ru', 'uk', 'be', 'kk', 'ky', 'tg', 'tt', 'cv', 'cu', 'tab'].includes(baseLang) || rawLang.startsWith('rf-');
  const hasCyrillic = /[\u0400-\u052F\u2DE0-\u2DFF\uA640-\uA69F]/.test(clean);
  const cyrCount = (clean.match(/[\u0400-\u052F\u2DE0-\u2DFF\uA640-\uA69F]/g) || []).length;
  const latCount = (clean.match(/[A-Za-zÀ-ÖØ-öø-ÿĀ-ž]/g) || []).length;
  const cyrillicDominant = hasCyrillic && (cyrCount > latCount || (activeCyrillicCourse && cyrCount > 0 && latCount === 0));

  // 2. Non-language courses follow active UI language when matching script, avoiding forced Russian
  if (NON_LANGUAGE_COURSE_IDS.has(rawLang)) {
    if (/[\u0600-\u06FF]/.test(clean)) return 'ar';
    if (/[\u4e00-\u9fa5]/.test(clean) && !/[\u3040-\u30ff]/.test(clean)) return 'zh';
    if (/[\u3040-\u30ff]/.test(clean)) return 'ja';
    if (/[\uac00-\ud7af]/.test(clean)) return 'ko';
    if (/[\u0900-\u097F]/.test(clean)) return 'hi';
    if (/[\u0980-\u09FF]/.test(clean)) return 'bn';
    if (/[\u0E00-\u0E7F]/.test(clean)) return 'th';
    if (/[\u0530-\u058F]/.test(clean)) return 'hy';
    if (/[\u10A0-\u10FF]/.test(clean)) return 'ka';
    if (hasCyrillic && (activeUi === 'ru' || ['uk', 'kk', 'be', 'ky', 'tg', 'tt', 'cv'].includes(activeUi) || latCount === 0) && cyrCount >= latCount) {
      return ['ru', 'uk', 'kk', 'be', 'ky', 'tg', 'tt', 'cv'].includes(activeUi) ? activeUi : 'ru';
    }
    return activeUi && activeUi !== 'ru' ? activeUi : (/^[0-9+\-*/=^().,\s]+$/.test(clean) ? activeUi : 'en');
  }

  // 3. Explicit non-Latin scripts override UI/default codes only when dominant (prevents single stray Cyrillic char forcing 'ru')
  if (cyrillicDominant || (activeCyrillicCourse && hasCyrillic && cyrCount >= 2)) {
    if (baseLang === 'cu' || rawLang === 'church-slavonic') return 'cu';
    if (rawLang === 'rf-chuvash' || rawLang === 'rf-rep-21' || baseLang === 'cv') return 'cv';
    if (rawLang === 'rf-tatar' || rawLang === 'rf-rep-16' || baseLang === 'tt') return 'tt';
    if (baseLang === 'uk') return 'uk';
    if (baseLang === 'be') return 'be';
    if (baseLang === 'kk') return 'kk';
    if (baseLang === 'ky') return 'ky';
    if (baseLang === 'tg') return 'tg';
    if (baseLang === 'tab') return 'tab';
    if (rawLang.startsWith('rf-')) return 'ru';
    if (['kk', 'uk', 'be', 'ky', 'tg'].includes(activeUi) && rawLang === activeUi) return activeUi;
    return 'ru';
  }
  if (/[\u0600-\u06FF]/.test(clean)) return 'ar';
  if (/[\u0590-\u05FF]/.test(clean)) return baseLang === 'yi' ? 'yi' : 'he';
  if (/[\u3040-\u30ff]/.test(clean)) return 'ja';
  if (/[\u4e00-\u9fa5]/.test(clean)) return 'zh';
  if (/[\uac00-\ud7af]/.test(clean)) return 'ko';
  if (/[\u0900-\u097F]/.test(clean)) return 'hi';
  if (/[\u0980-\u09FF]/.test(clean)) return 'bn';
  if (/[\u0E00-\u0E7F]/.test(clean)) return 'th';
  if (/[\u0370-\u03FF]/.test(clean)) return 'el';
  if (/[\u0530-\u058F]/.test(clean)) return 'hy';
  if (/[\u10A0-\u10FF]/.test(clean)) return 'ka';

  // 4. Preserve explicit target course language (never rewrite de/fr/es/it/pt/tr/pl/sv/no/la/eo/hv/tlh/uz/az etc.)
  if (baseLang && baseLang !== 'ru') {
    return baseLang;
  }

  // 5. Switch to 'en' (or activeUi) when lang is empty or 'ru' and text is clearly ASCII/Latin
  const englishWords = [
    'hello', 'welcome', 'thank', 'thanks', 'good', 'morning', 'afternoon', 'evening', 'night',
    'how', 'are', 'you', 'what', 'where', 'when', 'why', 'who', 'yes', 'apple', 'banana',
    'cat', 'dog', 'house', 'water', 'book', 'friend', 'school', 'computer', 'goodbye'
  ];
  const hasEnglishWord =
    /\bhi\b/i.test(clean) ||
    englishWords.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(clean));

  if ((!rawLang || baseLang === 'ru') && (hasEnglishWord || /^[a-zA-Z0-9\s.,!?'"\-]+$/.test(clean))) {
    return activeUi && activeUi !== 'ru' && !hasEnglishWord ? activeUi : 'en';
  }

  return baseLang || activeUi || 'en';
};

const fallbackSpeak = (text: string, lang: string = 'en', slow: boolean = false, provider: 'google' | 'yandex' | 'system' = 'system') => {
  const cleanText = text
    .replace(/Speak clearly and easily in English[:.]?/gi, '')
    .replace(/Say clearly and naturally in [^:]+[:.]?/gi, '')
    .trim();
  if (!cleanText) return;

  const effectiveLang = resolveSpeechLanguage(cleanText, lang);
  const SYSTEM_SUPPORTED_LANGS = new Set([
    'en', 'de', 'fr', 'es', 'ja', 'zh', 'ko', 'it', 'pt', 'ru', 'uk',
    'et', 'lv', 'lt', 'tr', 'ar', 'hu', 'fi', 'is', 'pl', 'eu', 'he',
    'hi', 'sv', 'no', 'id', 'ro', 'nl', 'cs', 'el', 'vi', 'th'
  ]);
  const routed = SYSTEM_SUPPORTED_LANGS.has(effectiveLang)
    ? { lang: effectiveLang, text: cleanText }
    : resolvePhoneticTtsTarget(cleanText, effectiveLang, SYSTEM_SUPPORTED_LANGS);

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(routed.text);
      utterance.rate = slow ? 0.6 : 1.0;

      const langMap: Record<string, string> = {
        'en': 'en-US', 'de': 'de-DE', 'fr': 'fr-FR', 'es': 'es-ES', 'ja': 'ja-JP',
        'zh': 'zh-CN', 'ko': 'ko-KR', 'it': 'it-IT', 'pt': 'pt-BR', 'ru': 'ru-RU',
        'be': 'uk-UA', 'uk': 'uk-UA', 'et': 'et-EE', 'lv': 'lv-LV', 'lt': 'lt-LT', 'tr': 'tr-TR',
        'ar': 'ar-SA', 'hu': 'hu-HU', 'fi': 'fi-FI', 'is': 'is-IS', 'pl': 'pl-PL', 'eu': 'eu-ES',
        'nv': 'es-ES', 'tab': 'ru-RU', 'cv': 'ru-RU', 'tt': 'ru-RU', 'kk': 'ru-RU', 'uz': 'tr-TR',
        'ky': 'ru-RU', 'az': 'tr-TR', 'tk': 'tr-TR', 'tg': 'ru-RU', 'hy': 'it-IT', 'ka': 'it-IT',
        'he': 'he-IL', 'yi': 'he-IL', 'la': 'it-IT', 'eo': 'es-ES', 'hv': 'it-IT',
        'hi': 'hi-IN', 'sv': 'sv-SE', 'no': 'nb-NO', 'id': 'id-ID', 'ro': 'ro-RO',
        'mo': 'ro-RO', 'nl': 'nl-NL', 'cs': 'cs-CZ', 'el': 'el-GR', 'vi': 'vi-VN', 'th': 'th-TH'
      };

      const targetBcp47 = langMap[routed.lang] || routed.lang;
      utterance.lang = targetBcp47;

      let voices = window.speechSynthesis.getVoices();

      const findVoice = () => {
        try {
          const targetPrefix = targetBcp47.split('-')[0].toLowerCase();
          let matchingVoice: SpeechSynthesisVoice | undefined;

          if (provider === 'yandex') {
            matchingVoice = voices.find(v => (v.name.toLowerCase().includes("yandex") || v.name.toLowerCase().includes("yuri")) && v.lang.toLowerCase().startsWith(targetPrefix));
          } else if (provider === 'google') {
            matchingVoice = voices.find(v => v.name.toLowerCase().includes("google") && v.lang.toLowerCase().startsWith(targetPrefix));
          }

          if (!matchingVoice) {
            matchingVoice = voices.find(v => v.lang.toLowerCase() === targetBcp47.toLowerCase());
          }
          if (!matchingVoice) {
            matchingVoice = voices.find(v => v.lang.toLowerCase().startsWith(targetPrefix));
          }

          if (!matchingVoice && targetPrefix !== 'en') {
            const siblingPrefixes: Record<string, string[]> = {
              no: ['nb', 'sv', 'da'],
              nb: ['no', 'sv', 'da'],
              sv: ['nb', 'no', 'da'],
              is: ['sv', 'nb', 'no', 'de'],
              uk: ['ru', 'pl'],
              et: ['fi'],
              lv: ['pl', 'ru'],
              lt: ['pl', 'ru'],
              eu: ['es'],
              cs: ['pl', 'sk'],
              ro: ['it', 'es'],
            };
            for (const sib of (siblingPrefixes[targetPrefix] || [])) {
              matchingVoice = voices.find(v => v.lang.toLowerCase().startsWith(sib));
              if (matchingVoice) break;
            }
          }

          if (!matchingVoice) {
            const latinPrefixes = new Set(['en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'sv', 'nb', 'no', 'da', 'fi', 'is', 'pl', 'cs', 'ro', 'eu', 'hu', 'tr', 'uz', 'az', 'tk', 'id', 'vi', 'eo', 'la', 'hv', 'tlh', 'nv', 'et', 'lv', 'lt']);
            if (latinPrefixes.has(targetPrefix)) {
              matchingVoice = voices.find(v => v.lang.toLowerCase().startsWith('en'));
            }
          }

          if (matchingVoice) {
            utterance.voice = matchingVoice;
            window.speechSynthesis.speak(utterance);
          } else if (voices.length === 0 && targetPrefix === 'ru' && getActiveAppLanguage() === 'ru') {
            window.speechSynthesis.speak(utterance);
          } else if (isAppOnlineNow()) {
            // Avoid letting OS default (e.g. Russian on Russian Windows) read non-matching target languages; prefer server Google TTS online, acoustic offline.
            void speakWithGoogleServerTts(cleanText, routed.lang || lang, slow).catch(() => {
              void speakWithOfflineVoice(cleanText, routed.lang || lang, slow, { forceAcousticFallback: true });
            });
          } else {
            void speakWithOfflineVoice(cleanText, routed.lang || lang, slow, { forceAcousticFallback: true });
          }
        } catch (e) {
          console.warn("fallbackSpeak findVoice error:", e);
        }
      };

      if (voices.length === 0) {
        window.speechSynthesis.onvoiceschanged = () => {
          voices = window.speechSynthesis.getVoices();
          findVoice();
        };
        setTimeout(() => {
          try {
            if (!window.speechSynthesis.speaking) {
              findVoice();
            }
          } catch {}
        }, 300);
      } else {
        findVoice();
      }
    } catch (e) {
      console.warn("fallbackSpeak error:", e);
    }
  }
};

const fishAudioCache = new Map<string, ArrayBuffer>();
const grokAudioCache = new Map<string, ArrayBuffer>();

export const speakWithGrokAudio = async (text: string, lang: string = 'ru', slow: boolean = false): Promise<void> => {
  if (!text) return;
  const cacheKey = `grok_${text}_${slow}`;

  let arrayBuffer = grokAudioCache.get(cacheKey);

  if (!arrayBuffer) {
    const res = await fetch('/api/tts/grok', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text, format: 'mp3', lang })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Grok TTS failed (${res.status}): ${errText}`);
    }

    arrayBuffer = await res.arrayBuffer();
    grokAudioCache.set(cacheKey, arrayBuffer);
  }

  const blob = new Blob([arrayBuffer], { type: 'audio/mpeg' });
  const audioUrl = URL.createObjectURL(blob);
  const audio = new Audio(audioUrl);

  if (slow) {
    audio.playbackRate = 0.75;
  }

  await audio.play();
};

export const getSelectedFishModel = (): string => {
  try {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem('duowindo6601_user_progress_v1') || localStorage.getItem('duo_user_progress_6601');
      if (raw) {
        const parsed = JSON.parse(raw);
        const requested =
          parsed?.fishModel && typeof parsed.fishModel === 'string'
            ? parsed.fishModel
            : parsed?.voiceProvider === 'fish-drama-3'
              ? 'drama-3'
              : 's2.1-pro-free';
        return resolveAllowedFishModel(requested, parsed);
      }
    }
  } catch {}
  return 's2.1-pro-free';
};

const googleTtsAudioCache = new Map<string, ArrayBuffer>();

const speakWithGoogleServerTts = async (text: string, lang: string, slow: boolean = false): Promise<void> => {
  if (!text) return;
  const effectiveLang = resolveSpeechLanguage(text, lang);
  const cacheKey = `gtts_${effectiveLang}_${text}_${slow}`;
  let arrayBuffer = googleTtsAudioCache.get(cacheKey);
  if (!arrayBuffer) {
    const res = await fetch('/api/tts/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang: effectiveLang }),
    });
    if (!res.ok) {
      throw new Error(`Google TTS failed (${res.status})`);
    }
    arrayBuffer = await res.arrayBuffer();
    googleTtsAudioCache.set(cacheKey, arrayBuffer);
  }
  const blob = new Blob([arrayBuffer], { type: 'audio/mpeg' });
  const audioUrl = URL.createObjectURL(blob);
  const audio = new Audio(audioUrl);
  if (slow) audio.playbackRate = 0.75;
  await new Promise<void>((resolve, reject) => {
    audio.onended = () => {
      URL.revokeObjectURL(audioUrl);
      resolve();
    };
    audio.onerror = (e) => {
      URL.revokeObjectURL(audioUrl);
      reject(e);
    };
    audio.play().catch(reject);
  });
};

const speechGenAudioCache = new Map<string, { buffer: ArrayBuffer; mimeType: string }>();

export type SpeechGenAudioFormat = 'mp3' | 'ogg' | 'opus' | 'wav' | 'flac';

export interface SpeechGenApiOptions {
  token?: string;
  email?: string;
  voice?: string;
  format?: SpeechGenAudioFormat;
  speed?: number;
  pitch?: number;
  volume?: number;
  sample_rate?: number;
  bitrate?: number;
  channels?: number;
  style?: string;
}

export const getSelectedSpeechGenPrefs = (): {
  voice: string;
  format: SpeechGenAudioFormat;
  email: string;
  token: string;
} => {
  try {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem('duowindo6601_user_progress_v1') || localStorage.getItem('duo_user_progress_6601');
      if (raw) {
        const parsed = JSON.parse(raw);
        const voice = typeof parsed?.speechGenVoice === 'string' && parsed.speechGenVoice.trim()
          ? parsed.speechGenVoice.trim()
          : 'Nikolai HD';
        const fmtRaw = String(parsed?.speechGenFormat || 'mp3').toLowerCase();
        const format: SpeechGenAudioFormat = (['mp3', 'ogg', 'opus', 'wav', 'flac'] as const).includes(fmtRaw as SpeechGenAudioFormat)
          ? (fmtRaw as SpeechGenAudioFormat)
          : 'mp3';
        const email = typeof parsed?.speechGenEmail === 'string' && parsed.speechGenEmail.trim()
          ? parsed.speechGenEmail.trim()
          : (localStorage.getItem('speechgen_email') || '').trim();
        const token = typeof parsed?.speechGenToken === 'string' && parsed.speechGenToken.trim()
          ? parsed.speechGenToken.trim()
          : (localStorage.getItem('speechgen_token') || '').trim();
        return { voice, format, email, token };
      }
    }
  } catch {}
  return { voice: 'Nikolai HD', format: 'mp3', email: '', token: '' };
};

export const speakWithSpeechGenApi = async (
  text: string,
  lang: string = 'cu',
  slow: boolean = false,
  voice?: string,
  format?: SpeechGenAudioFormat,
  options?: Partial<SpeechGenApiOptions>
): Promise<void> => {
  if (!text) return;
  const prefs = getSelectedSpeechGenPrefs();
  const effectiveLang = resolveSpeechLanguage(text, lang);
  const rawPreferred = (voice && voice.trim()) ? voice.trim() : (options?.voice || prefs.voice);
  const preferredForLang = (effectiveLang === 'cu' || effectiveLang === 'ru')
    ? (rawPreferred || 'Nikolai HD')
    : (rawPreferred && rawPreferred !== 'Nikolai HD' ? rawPreferred : '');
  const resolvedVoice = resolveSpeechGenCisVoice(effectiveLang, preferredForLang);
  const resolvedFormat: SpeechGenAudioFormat = format || options?.format || prefs.format || 'mp3';
  const token = (options?.token || prefs.token || '').trim();
  const email = (options?.email || prefs.email || '').trim();
  const speed = slow ? 0.78 : (options?.speed ?? 1.0);

  // Normalize Church Slavonic text so SpeechGen pronounces archaic letters and titlos correctly
  const spokenText = effectiveLang === 'cu'
    ? (normalizeChurchSlavonicForTts(text) || text)
    : text;

  // 1. Direct POST request to https://speechgen.io/index.php?r=api/text when credentials are provided
  if (token && email && !token.startsWith('your_') && !email.includes('example.com')) {
    try {
      const postParams = new URLSearchParams({
        token,
        email,
        voice: resolvedVoice,
        text: spokenText,
        format: resolvedFormat,
        speed: String(Number(speed.toFixed(2))),
      });
      if (options?.pitch !== undefined) postParams.set('pitch', String(Math.round(options.pitch)));
      if (options?.volume !== undefined) postParams.set('volume', String(Math.round(options.volume)));
      if (options?.sample_rate !== undefined) postParams.set('sample_rate', String(options.sample_rate));
      if (options?.bitrate !== undefined) postParams.set('bitrate', String(options.bitrate));
      if (options?.channels !== undefined) postParams.set('channels', String(options.channels));
      if (options?.style) postParams.set('style', options.style);

      const response = await fetch('https://speechgen.io/index.php?r=api/text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json',
        },
        body: postParams.toString(),
      });

      if (response.ok) {
        const contentType = String(response.headers.get('content-type') || '').toLowerCase();
        if (contentType.includes('audio/')) {
          const directBuf = await response.arrayBuffer();
          const directBlob = new Blob([directBuf], { type: contentType });
          const directUrl = URL.createObjectURL(directBlob);
          const audio = new Audio(directUrl);
          if (slow) audio.playbackRate = 0.85;
          await new Promise<void>((resolve, reject) => {
            audio.onended = () => { URL.revokeObjectURL(directUrl); resolve(); };
            audio.onerror = (e) => { URL.revokeObjectURL(directUrl); reject(e); };
            audio.play().catch(reject);
          });
          return;
        }

        const data = await response.json().catch(() => null);
        // Process JSON response and obtain audio file link (file or file_cors)
        if (data && String(data.status) === '1') {
          const audioUrl = typeof data.file_cors === 'string' && data.file_cors.trim()
            ? data.file_cors.trim()
            : (typeof data.file === 'string' ? data.file.trim() : '');

          if (audioUrl) {
            const audio = new Audio(audioUrl);
            if (slow) audio.playbackRate = 0.85;
            await new Promise<void>((resolve, reject) => {
              audio.onended = () => resolve();
              audio.onerror = (e) => reject(e);
              audio.play().catch(reject);
            });
            return;
          }
        } else if (data && String(data.status) === '-1') {
          console.warn('[SpeechGen Direct API] Upstream error:', data.error);
        }
      }
    } catch (directErr) {
      console.warn('[SpeechGen Direct API] Direct call failed, proceeding to proxy fallback:', directErr);
    }
  }

  // 2. Proxy endpoint fallback (/api/tts/speechgen) with server env vars, caching, and fallback synthesis
  const cacheKey = `speechgen_${effectiveLang}_${resolvedVoice}_${resolvedFormat}_${text}_${slow}`;
  let entry = speechGenAudioCache.get(cacheKey);
  if (!entry) {
    const res = await fetch('/api/tts/speechgen', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        lang: effectiveLang,
        voice: resolvedVoice,
        format: resolvedFormat,
        speed: slow ? 0.78 : (options?.speed ?? 1.0),
        token: token || undefined,
        email: email || undefined,
        pitch: options?.pitch,
        volume: options?.volume,
        sample_rate: options?.sample_rate,
        bitrate: options?.bitrate,
        channels: options?.channels,
        style: options?.style,
      }),
    });
    if (!res.ok) {
      throw new Error(`SpeechGen API Speech failed (${res.status})`);
    }
    const buffer = await res.arrayBuffer();
    const mimeType = res.headers.get('content-type') || 'audio/mpeg';
    entry = { buffer, mimeType };
    speechGenAudioCache.set(cacheKey, entry);
  }
  const blob = new Blob([entry.buffer], { type: entry.mimeType });
  const audioUrl = URL.createObjectURL(blob);
  const audio = new Audio(audioUrl);
  if (slow) audio.playbackRate = 0.85;
  await new Promise<void>((resolve, reject) => {
    audio.onended = () => {
      URL.revokeObjectURL(audioUrl);
      resolve();
    };
    audio.onerror = (e) => {
      URL.revokeObjectURL(audioUrl);
      reject(e);
    };
    audio.play().catch(reject);
  });
};

const churchSlavonicAudioCache = new Map<string, ArrayBuffer>();

const speakWithChurchSlavonicApi = async (text: string, slow: boolean = false): Promise<void> => {
  if (!text) return;
  const cacheKey = `cu_${text}_${slow}`;
  let arrayBuffer = churchSlavonicAudioCache.get(cacheKey);
  if (!arrayBuffer) {
    const res = await fetch('/api/tts/church-slavonic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang: 'cu' }),
    });
    if (!res.ok) {
      throw new Error(`Church Slavonic TTS failed (${res.status})`);
    }
    arrayBuffer = await res.arrayBuffer();
    churchSlavonicAudioCache.set(cacheKey, arrayBuffer);
  }
  const blob = new Blob([arrayBuffer], { type: 'audio/mpeg' });
  const audioUrl = URL.createObjectURL(blob);
  const audio = new Audio(audioUrl);
  if (slow) audio.playbackRate = 0.78;
  await new Promise<void>((resolve, reject) => {
    audio.onended = () => {
      URL.revokeObjectURL(audioUrl);
      resolve();
    };
    audio.onerror = (e) => {
      URL.revokeObjectURL(audioUrl);
      reject(e);
    };
    audio.play().catch(reject);
  });
};

export const speakWithFishAudio = async (
  text: string,
  lang: string = 'ru',
  slow: boolean = false,
  model: string = 's2.1-pro-free',
  referenceId?: string
): Promise<void> => {
  if (!text) return;
  const effectiveLang = resolveSpeechLanguage(text, lang);
  if (effectiveLang === 'tlh') {
    await playKlingonSpeech(text, slow);
    return;
  }

  let storedUser: any = null;
  try {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem('duowindo6601_user_progress_v1') || localStorage.getItem('duo_user_progress_6601');
      if (raw) storedUser = JSON.parse(raw);
    }
  } catch {}

  const adminFishCfg = getAdminFishConfig();
  const effectiveModel = resolveAllowedFishModel(model || getSelectedFishModel() || 's2.1-pro-free', storedUser);

  // Normalize Church Slavonic text to phonetic Cyrillic so Fish Audio pronounces archaic letters cleanly
  const normalizedText = effectiveLang === 'cu'
    ? (normalizeChurchSlavonicForTts(text) || text)
    : text;

  // Use native per-language Fish Audio voice (or GTTS/phonetic routing handled cleanly on /api/tts/fish)
  // NEVER force English DEFAULT_FISH_REFERENCE_ID ("Adrian") onto non-English courses!
  const targetLangForRef = FISH_NATIVE_LANGS.has(effectiveLang)
    ? effectiveLang
    : (effectiveLang === 'cu' ? 'ru' : resolvePhoneticTtsTarget(normalizedText, effectiveLang, FISH_NATIVE_LANGS).lang);
  const effectiveReferenceId = getFishReferenceIdForLang(
    targetLangForRef,
    adminFishCfg.defaultReferenceId,
    referenceId
  );

  const cacheKey = `fish_${effectiveLang}_${normalizedText}_${slow}_${effectiveModel}_${effectiveReferenceId || 'auto'}`;

  let arrayBuffer = fishAudioCache.get(cacheKey);

  if (!arrayBuffer) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (adminFishCfg.customApiKey && adminFishCfg.customApiKey.startsWith('sk-fish-')) {
      headers['x-fish-api-key'] = adminFishCfg.customApiKey;
    }

    const res = await fetch('/api/tts/fish', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        text: normalizedText,
        format: 'mp3',
        lang: effectiveLang === 'cu' ? 'ru' : effectiveLang,
        model: effectiveModel,
        ...(effectiveReferenceId ? { reference_id: effectiveReferenceId } : {})
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Fish Audio TTS failed (${res.status}): ${errText}`);
    }

    arrayBuffer = await res.arrayBuffer();
    fishAudioCache.set(cacheKey, arrayBuffer);
  }

  const blob = new Blob([arrayBuffer], { type: 'audio/mpeg' });
  const audioUrl = URL.createObjectURL(blob);
  const audio = new Audio(audioUrl);

  if (slow) {
    audio.playbackRate = 0.75;
  }

  await new Promise<void>((resolve, reject) => {
    audio.onended = () => {
      URL.revokeObjectURL(audioUrl);
      resolve();
    };
    audio.onerror = (e) => {
      URL.revokeObjectURL(audioUrl);
      reject(e);
    };
    audio.play().catch(reject);
  });
};

export const speakText = async (
  text: string, 
  lang: string = 'en', 
  slow: boolean = false, 
  voiceName: string = 'Kore', 
  provider: 'offline' | 'fish' | 'fish-drama-3' | 'grok' | 'gemini' | 'google' | 'yandex' | 'system' | 'sapi53' | 'speechgen' = 'gemini'
) => {
  if (!text) return;
  const cleanText = text
    .replace(/\([^)]*\)/g, '') // Remove (text in parentheses) - often translations
    .replace(/\[[^\]]*\]/g, '') // Remove [text in brackets]
    .replace(/Speak clearly and easily in English[:.]?/gi, '')
    .replace(/Say clearly and naturally in [^:]+[:.]?/gi, '')
    .replace(/[:;]\s*$/g, '.') // Ensure it ends with a dot if it ends with colon/semicolon
    .trim();
  if (!cleanText) return;

  const effectiveLang = resolveSpeechLanguage(cleanText, lang);

  if (provider === 'offline' || !isAppOnlineNow()) {
    await speakWithOfflineVoice(cleanText, effectiveLang, slow);
    return;
  }

  if (effectiveLang === 'tlh' || effectiveLang === 'klingon') {
    await playKlingonSpeech(cleanText, slow);
    return;
  }

  if (effectiveLang === 'cu') {
    // If provider is Fish Audio (or fish-drama-3), use Fish Audio S2.1 Pro Free
    if (provider === 'fish' || provider === 'fish-drama-3') {
      try {
        const fishModelToUse = provider === 'fish-drama-3' ? 'drama-3' : 's2.1-pro-free';
        await speakWithFishAudio(cleanText, 'cu', slow, fishModelToUse);
        return;
      } catch (fishErr) {
        console.warn('Fish Audio TTS failed for Church Slavonic, falling back to SpeechGen API Speech:', fishErr);
      }
    }

    // Default / SpeechGen: synthesize using SpeechGen API Speech (Nikolai HD)
    const prefs = getSelectedSpeechGenPrefs();
    const cuVoice = prefs.voice.startsWith('Nikolai') ? prefs.voice : 'Nikolai HD';
    try {
      await speakWithSpeechGenApi(cleanText, 'cu', slow, cuVoice, prefs.format);
      return;
    } catch (e) {
      console.warn('SpeechGen API Speech failed for Church Slavonic, trying Fish Audio fallback:', e);
      try {
        await speakWithFishAudio(cleanText, 'cu', slow, 's2.1-pro-free');
        return;
      } catch {}
      try {
        await speakWithChurchSlavonicApi(cleanText, slow);
        return;
      } catch {}
    }
    await speakWithOfflineVoice(cleanText, 'cu', slow);
    return;
  }

  if (provider === 'speechgen') {
    const normSpeechLang = normalizeCourseLangCode(effectiveLang);
    const isSpeechGenNativeOrEn =
      normSpeechLang === 'cu' ||
      CIS_SPEECHGEN_LANGS.has(normSpeechLang) ||
      ['be', 'ky', 'tg', 'cv', 'tt', 'tab', 'en'].includes(normSpeechLang);
    if (!isSpeechGenNativeOrEn) {
      if (isAppOnlineNow()) {
        try {
          await speakWithGoogleServerTts(cleanText, effectiveLang, slow);
          return;
        } catch {}
        try {
          await speakWithFishAudio(cleanText, effectiveLang, slow, 's2.1-pro-free');
          return;
        } catch {}
      }
      await speakWithOfflineVoice(cleanText, effectiveLang, slow);
      return;
    }
    const prefs = getSelectedSpeechGenPrefs();
    const cisOrPreferredVoice = resolveSpeechGenCisVoice(effectiveLang, prefs.voice);
    try {
      await speakWithSpeechGenApi(cleanText, effectiveLang, slow, cisOrPreferredVoice, prefs.format);
      return;
    } catch (e) {
      console.warn('SpeechGen API Speech failed, falling back to Google TTS / Offline Voice:', e);
      if (isAppOnlineNow()) {
        try {
          await speakWithGoogleServerTts(cleanText, effectiveLang, slow);
          return;
        } catch {}
      }
      await speakWithOfflineVoice(cleanText, effectiveLang, slow);
      return;
    }
  }

  if (provider === 'fish' || provider === 'fish-drama-3') {
    try {
      const fishModelToUse = provider === 'fish-drama-3' ? 'drama-3' : getSelectedFishModel();
      await speakWithFishAudio(cleanText, effectiveLang, slow, fishModelToUse);
      return;
    } catch (e) {
      console.warn("Fish Audio TTS failed, falling back to SpeechGen / Google TTS / Gemini:", e);
      if (isAppOnlineNow()) {
        if (CIS_SPEECHGEN_LANGS.has(normalizeCourseLangCode(effectiveLang))) {
          try {
            await speakWithSpeechGenApi(cleanText, effectiveLang, slow);
            return;
          } catch {}
        }
        try {
          await speakWithGoogleServerTts(cleanText, effectiveLang, slow);
          return;
        } catch {}
      }
    }
  }

  if (provider === 'grok') {
    try {
      await speakWithGrokAudio(cleanText, effectiveLang, slow);
      return;
    } catch (e) {
      console.warn("Grok TTS failed, falling back to Gemini / System:", e);
    }
  }

  if (provider === 'google' && isAppOnlineNow() && effectiveLang !== 'tlh') {
    try {
      await speakWithGoogleServerTts(cleanText, effectiveLang, slow);
      return;
    } catch {
      // Fall back to browser Google voice or CIS SpeechGen below
    }
  }

  if (provider === 'google' || provider === 'yandex' || provider === 'system' || provider === 'sapi53') {
      if (!isAppOnlineNow() || provider === 'system' || provider === 'sapi53') {
        await speakWithOfflineVoice(cleanText, effectiveLang, slow);
        return;
      }
      if (CIS_SPEECHGEN_LANGS.has(normalizeCourseLangCode(effectiveLang)) && provider === 'google') {
        try {
          await speakWithSpeechGenApi(cleanText, effectiveLang, slow);
          return;
        } catch {}
      }
      fallbackSpeak(cleanText, effectiveLang, slow, (provider === 'google' || provider === 'yandex') ? provider : 'system');
      return;
  }

  const normalizedVoice = (!voiceName || voiceName === 'Fola') ? 'Kore' : voiceName;
  const cacheKey = `${cleanText}_${effectiveLang}_${slow}_${normalizedVoice}`;
  if (audioCache.has(cacheKey)) return playWav(audioCache.get(cacheKey)!);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const customKey = getApiKey();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (isValidGoogleApiKeyFormat(customKey)) {
      headers['x-goog-api-key'] = customKey;
    }

    const res = await fetch('/api/gemini/tts', {
      method: 'POST',
      headers,
      body: JSON.stringify({ text: cleanText, voiceName: normalizedVoice, lang: effectiveLang }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      const rawData = data?.audioBase64 || '';
      const mimeType = data?.mimeType || 'audio/pcm;rate=24000';
      if (rawData) {
        if (mimeType.includes('mpeg') || mimeType.includes('mp3') || mimeType.includes('ogg')) {
          const audioUrl = `data:${mimeType};base64,${rawData}`;
          const audio = new Audio(audioUrl);
          if (slow) audio.playbackRate = 0.75;
          await audio.play();
          return;
        }
        let finalBase64 = rawData;
        if (!mimeType.includes('wav') && !rawData.startsWith('UklGR')) {
          const wavBytes = convertToWav(rawData, mimeType);
          let binary = '';
          const len = wavBytes.byteLength;
          for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(wavBytes[i]);
          }
          finalBase64 = btoa(binary);
        }
        audioCache.set(cacheKey, finalBase64);
        cacheOfflineAudioClip(cleanText, effectiveLang, `data:audio/wav;base64,${finalBase64}`);
        return playWav(finalBase64);
      }
    }
    throw new Error(`Gemini TTS status ${res.status}`);
  } catch (error) {
    if (isAppOnlineNow()) {
      try {
        await speakWithGoogleServerTts(cleanText, effectiveLang, slow);
        return;
      } catch {}
      try {
        await speakWithFishAudio(cleanText, effectiveLang, slow, 's2.1-pro-free');
        return;
      } catch (fishErr) {
        console.warn("Fish Audio fallback failed, using Offline Voice:", fishErr);
      }
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      notifyNetworkOffline();
    } else {
      console.warn("TTS failed, using Offline Voice fallback:", error);
    }
    await speakWithOfflineVoice(cleanText, effectiveLang, slow);
  }
};

// --- HYBRID OFFLINE & ONLINE LESSON CACHE ---
const LESSON_CACHE_KEY = 'duowindo_lesson_cache_v2';
const MAX_CACHED_LESSONS = 120;

const readLessonCacheStore = (): Record<string, Exercise[]> => {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(LESSON_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const saveLessonToCache = (subjectId: string, exercise: Exercise, uiLanguage?: string) => {
  try {
    if (typeof localStorage === 'undefined' || !subjectId || !exercise?.originalSentence) return;
    const effectiveUi = (uiLanguage || getActiveAppLanguage() || 'ru').toLowerCase();
    const cacheKey = `${subjectId}::${effectiveUi}`;
    const store = readLessonCacheStore();
    const list = Array.isArray(store[cacheKey]) ? store[cacheKey] : [];
    const deduped = list.filter(item => item.originalSentence !== exercise.originalSentence);
    deduped.unshift({ ...exercise, isCached: true });
    store[cacheKey] = deduped.slice(0, 15);

    const keys = Object.keys(store);
    let total = keys.reduce((acc, k) => acc + (store[k]?.length || 0), 0);
    while (total > MAX_CACHED_LESSONS && keys.length > 0) {
      const oldestKey = keys.pop()!;
      if (oldestKey !== cacheKey && store[oldestKey]?.length) {
        store[oldestKey].pop();
        if (store[oldestKey].length === 0) delete store[oldestKey];
      } else {
        break;
      }
      total = Object.keys(store).reduce((acc, k) => acc + (store[k]?.length || 0), 0);
    }

    localStorage.setItem(LESSON_CACHE_KEY, JSON.stringify(store));
  } catch {}
};

const shownExerciseSentences = new Set<string>();

export const getCachedExercise = (subjectId: string, type?: Exercise['type'], uiLanguage?: string): Exercise | null => {
  try {
    const effectiveUi = (uiLanguage || getActiveAppLanguage() || 'ru').toLowerCase();
    const cacheKey = `${subjectId}::${effectiveUi}`;
    const store = readLessonCacheStore();
    const scoped = Array.isArray(store[cacheKey]) ? store[cacheKey] : [];
    // Legacy keys stored before uiLanguage scoping only apply when UI is Russian
    const list = scoped.length > 0 ? scoped : (effectiveUi === 'ru' && Array.isArray(store[subjectId]) ? store[subjectId] : []);
    const filtered = type ? list.filter(ex => ex.type === type) : list;
    const candidates = filtered.length > 0 ? filtered : list;
    if (candidates.length === 0) return null;
    const unseen = candidates.find(ex => !shownExerciseSentences.has(ex.originalSentence));
    const chosen = unseen || candidates[Math.floor(Math.random() * candidates.length)];
    if (chosen?.originalSentence) shownExerciseSentences.add(chosen.originalSentence);
    return chosen ? { ...chosen, id: crypto.randomUUID(), isCached: true } : null;
  } catch {
    return null;
  }
};

export const getCachedLessonsCount = (subjectId?: string): number => {
  try {
    const store = readLessonCacheStore();
    if (subjectId) {
      const effectiveUi = getActiveAppLanguage().toLowerCase();
      const scopedLen = Array.isArray(store[`${subjectId}::${effectiveUi}`]) ? store[`${subjectId}::${effectiveUi}`].length : 0;
      if (scopedLen > 0) return scopedLen;
      return effectiveUi === 'ru' && Array.isArray(store[subjectId]) ? store[subjectId].length : 0;
    }
    return Object.values(store).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
  } catch {
    return 0;
  }
};

export const clearLessonCache = () => {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(LESSON_CACHE_KEY);
      localStorage.removeItem('duowindo_lesson_cache_v1');
    }
  } catch {}
};

export const preseedDefaultLessonCache = () => {
  // Keeps existing user offline cache intact instead of wiping offline data
};

export const OFFLINE_INTERNET_REQUIRED_MESSAGE =
  'Нет подключения к интернету: эта онлайн-функция может быть недоступна без интернета. Уроки, тренажёры и скачанный офлайн-переводчик работают локально.';

export const isRuntimeOnline = (): boolean => {
  return isAppOnlineNow();
};

export const notifyNetworkOffline = (): void => {
  setAppOnlineState(false, true);
};

export const assertOnlineOrThrow = (): void => {
  if (!isAppOnlineNow()) {
    notifyNetworkOffline();
    throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
  }
};

export const isNetworkDisconnectError = (err: unknown): boolean => {
  if (!isAppOnlineNow()) return true;
  const msg = String((err as any)?.message || err || '').toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('load failed') ||
    msg.includes('err_internet_disconnected') ||
    msg.includes('err_network_changed') ||
    msg.includes('err_connection') ||
    msg.includes('err_timed_out') ||
    msg.includes('econnrefused') ||
    msg.includes('enetunreach') ||
    msg.includes('network request failed') ||
    msg.includes('network timeout') ||
    msg.includes('нет подключения к интернету') ||
    msg.includes('no internet connection')
  );
};

const isCannedConversationStub = (text: string): boolean => {
  const norm = String(text || '').trim().toLowerCase();
  if (!norm) return true;
  return (
    norm.includes('welcome to conversation practice') ||
    norm.includes('how can i help you today') ||
    norm.includes("that's wonderful! tell me more about it") ||
    norm.includes("tell me more about it, i'm listening")
  );
};

export const isHardOutputTooShort = (text: string, minWords: number, minChars: number): boolean => {
  const trimmed = String(text || '').trim();
  if (!trimmed) return true;
  const words = trimmed.split(/\s+/).filter(Boolean).length;
  const hasLineBreaks = trimmed.includes('\n');
  if (words < minWords) return true;
  if (trimmed.length < minChars) return true;
  if (!hasLineBreaks && words < 22) return true;
  return false;
};

export const formatMultiLineHardExercise = (text: string): string => {
  const trimmed = String(text || '').trim();
  if (!trimmed || trimmed.includes('\n')) return trimmed;
  const sentences = trimmed.split(/(?<=[.!?…;:])\s+/).filter(Boolean);
  if (sentences.length >= 2) {
    return sentences.join('\n');
  }
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 18) {
    const p1 = parts.slice(0, Math.ceil(parts.length / 3)).join(' ');
    const p2 = parts.slice(Math.ceil(parts.length / 3), Math.ceil((2 * parts.length) / 3)).join(' ');
    const p3 = parts.slice(Math.ceil((2 * parts.length) / 3)).join(' ');
    return [p1, p2, p3].filter(Boolean).join('\n');
  }
  return trimmed;
};


const buildErgonomicWordBank = (
  translation: string,
  rawBank: string[],
  isNumericOrShortSubject: boolean
): string[] => {
  const words = translation.trim().split(/\s+/).filter(Boolean);
  if (isNumericOrShortSubject || words.length <= 11) {
    const base = rawBank.length > 0 ? rawBank : words;
    return Array.from(new Set(base)).sort(() => Math.random() - 0.5);
  }
  const phrases: string[] = [];
  for (let i = 0; i < words.length; i += 3) {
    phrases.push(words.slice(i, i + 3).join(' '));
  }
  const normalizedWords = new Set(words.map((w) => w.toLowerCase()));
  const extraDistractors = rawBank
    .filter((item) => {
      const cleaned = item.trim();
      return cleaned && !normalizedWords.has(cleaned.toLowerCase()) && !phrases.includes(cleaned);
    })
    .slice(0, 3);
  return [...phrases, ...extraDistractors].sort(() => Math.random() - 0.5);
};

export const SPEAKER_LANG_NAMES: Record<string, string> = {
  ru: 'русский язык (Russian)',
  Russian: 'русский язык (Russian)',
  en: 'English',
  English: 'English',
  de: 'Deutsch (German)',
  fr: 'Français (French)',
  es: 'Español (Spanish)',
  ja: '日本語 (Japanese)',
  zh: '中文 (Chinese)',
  zs: '中文 (Chinese)',
  ar: 'العربية (Arabic)',
  pt: 'Português (Portuguese)',
  it: 'Italiano (Italian)',
  tr: 'Türkçe (Turkish)',
  ko: '한국어 (Korean)',
  hi: 'हिन्दी (Hindi)',
  pl: 'Polski (Polish)',
  id: 'Bahasa Indonesia (Indonesian)',
  bn: 'বাংলা (Bengali)',
  th: 'ไทย (Thai)',
  vi: 'Tiếng Việt (Vietnamese)',
  kk: 'Қазақша (Kazakh)',
  uz: 'Oʻzbekcha (Uzbek)',
  hy: 'Հայերեն (Armenian)',
  ka: 'ქართული (Georgian)',
  az: 'Azərbaycan (Azerbaijani)',
  uk: 'Українська (Ukrainian)',
  be: 'Беларуская (Belarusian)',
  mo: 'Limba moldovenească / Română (Moldavian)',
  ro: 'Română (Romanian)',
  nl: 'Nederlands (Dutch)',
  cs: 'Čeština (Czech)',
  el: 'Ελληνικά (Greek)',
  lt: 'Lietuvių (Lithuanian)',
  lv: 'Latviešu (Latvian)',
  et: 'Eesti (Estonian)',
  tk: 'Türkmençe (Turkmen)',
  ky: 'Кыргызча (Kyrgyz)',
  tg: 'Тоҷикӣ (Tajik)',
  eo: 'Esperanto',
  la: 'Lingua Latina (Latin)',
  sv: 'Svenska (Swedish)',
  no: 'Norsk (Norwegian)',
  tt: 'Татар теле (Tatar)',
  hv: 'Valyrio (High Valyrian)',
  yi: 'ייִдиш (Yiddish)',
  he: 'עברית (Hebrew)',
  hu: 'Magyar (Hungarian)',
  eu: 'Euskara (Basque)',
  fi: 'Suomi (Finnish)',
  nv: 'Diné bizaad (Navajo)',
  is: 'Íslenska (Icelandic)',
  tab: 'Табасаран чӀал (Tabasaran)',
  cv: 'Чӑвашла (Chuvash)',
  cu: 'Словѣ́ньскїй ꙗ҆зы́къ (Church Slavonic)',
  tlh: 'tlhIngan Hol (Klingon)',
};

export const getSpeakerLanguageName = (userLanguage: string = 'ru'): string => {
  const raw = String(userLanguage || '').trim();
  if (!raw) return 'English';
  const lower = raw.toLowerCase();
  if (lower === 'ru' || lower === 'russian') return 'русский язык (Russian)';
  return SPEAKER_LANG_NAMES[raw] || SPEAKER_LANG_NAMES[lower] || 'English';
};

export const generateExercise = async (
    targetSubject: string, subjectId: string, isLanguage: boolean = true,
    type: Exercise['type'] = 'translation', isPro: boolean = false, customTopic?: string,
    userLanguage: string = 'ru',
    difficultyLevel: 'easy' | 'medium' | 'hard' = 'hard'
): Promise<Exercise> => {
  assertOnlineOrThrow();

  const cleanTargetSubject = sanitizeSubjectName(targetSubject);
  const model = (difficultyLevel === 'hard' || isPro) ? MODEL_PRO : MODEL_FREE;
  const topic = (customTopic && customTopic.trim()) ? customTopic : TOPICS[Math.floor(Math.random() * TOPICS.length)];
  const nonce = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  const uiCode = (userLanguage || 'ru').trim().toLowerCase();
  const isRuUi = uiCode === 'ru' || uiCode === 'russian';

  const difficultyInstruction = isRuUi
    ? (difficultyLevel === 'hard'
      ? 'УРОВЕНЬ СЛОЖНОСТИ: СЛОЖНЫЙ УРОВЕНЬ (Hard B2–C1 / Олимпиадный / Профессиональный). ОБЯЗАТЕЛЬНО создавай ДЛИННЫЕ, многострочные, содержательные и глубокие задания ровно в 3–4 логические строки, разделённые переносом строки \\n (не менее 25–45 слов в originalSentence со сложноподчинёнными конструкциями, условиями, аргументацией или многошаговой задачей, и полный развёрнутый перевод/ответ targetTranslation). КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО выдавать короткие простые фразы в 1 строчку или на 4–8 слов!'
      : difficultyLevel === 'medium'
      ? 'УРОВЕНЬ СЛОЖНОСТИ: СРЕДНИЙ УРОВЕНЬ (Medium B1 / Продвинутый базовый). Создавай развёрнутые предложения или структурированные задачи (1–2 строки, 14–22 слова в originalSentence со сложносочинёнными и сложноподчинёнными оборотами, и 10–18 слов в targetTranslation).'
      : 'УРОВЕНЬ СЛОЖНОСТИ: ЛЁГКИЙ УРОВЕНЬ (Easy A1–A2 / Базовый). Создавай понятные, естественные базовые фразы или простые задачи (1 строка, 5–10 слов в originalSentence и 4–9 слов в targetTranslation) с повседневной лексикой и без лишних перегрузок.')
    : (difficultyLevel === 'hard'
      ? 'DIFFICULTY: HARD (B2–C1 / Olympiad / Professional). MUST create LONG, multi-line, rich tasks formatted across 3–4 lines separated by \\n (at least 25–45 words in originalSentence with subordinate clauses, conditions, reasoning, or multi-step logic, and a full detailed targetTranslation). NEVER return a short 1-line or 4–8 word stub!'
      : difficultyLevel === 'medium'
      ? 'DIFFICULTY: MEDIUM (Intermediate B1). Create structured sentences or problems (1–2 lines, 14–22 words in originalSentence and 10–18 words in targetTranslation).'
      : 'DIFFICULTY: EASY (Beginner A1–A2). Create clear, natural everyday phrases or simple tasks (1 line, 5–10 words in originalSentence and 4–9 words in targetTranslation).');

  const translationLangName = getSpeakerLanguageName(userLanguage);
  const strictNonRuRule = !isRuUi
    ? `\nCRITICAL OUTPUT LANGUAGE RULE: Output 100% of "originalSentence", "targetTranslation", and EVERY item in "wordBank" STRICTLY in ${translationLangName} (ISO code: ${userLanguage}). NEVER include any Russian words or Russian sentences.`
    : '';
  const strictTranslationNonRuRule = !isRuUi
    ? `\nCRITICAL TRANSLATION LANGUAGE RULE: Write 100% of "targetTranslation" and EVERY item in "wordBank" STRICTLY in ${translationLangName} (ISO code: ${userLanguage}). NEVER use Russian words in "targetTranslation" or "wordBank", and NEVER put Russian text inside "originalSentence".`
    : '';

  const isChuvash = subjectId === 'cv' || subjectId === 'rf-chuvash' || cleanTargetSubject.toLowerCase().includes('чуваш') || cleanTargetSubject.toLowerCase().includes('chuvash');

  const effectiveType: Exercise['type'] = subjectId === 'tlh' && type === 'speech' ? 'listening' : type;

  let prompt = '';
  if (subjectId === 'tlh') {
    prompt = isRuUi
      ? `Ты создаешь упражнение для курса КЛИНГОНСКОГО ЯЗЫКА (tlhIngan Hol / Klingon language, орфография tlh_Latn по словарю PanderMusubi/klingon и hol.kag.org).
${difficultyInstruction}
Тип упражнения: "${effectiveType}" (режим речи отключён; используются перевод и аудирование).
Обязательно используй строгую каноническую клингонскую орфографию (чувствительную к регистру: D, H, I, Q, S — заглавные; ch, gh, ng, tlh, ’ — канонические графемы; реальные слова вроде nuqneH, Qapla’, tlhIngan Hol, batlh, Duj, HoD, SuvwI’, HIja’, ghobe’, qatlho’, jIyaj, bIQ, Soj, paq, logh).
Тема урока: ${topic}.

Строгая структура JSON:
- originalSentence: аутентичная фраза СТРОГО на клингонском (tlhIngan Hol, tlh_Latn) без перевода в скобках.
- targetTranslation: точный перевод СТРОГО на ${translationLangName}.
- wordBank: массив отдельных слов из targetTranslation плюс 3-4 дистрактора на ${translationLangName}.
Код уникальности: ${nonce}.`
      : `Create an authentic exercise for the KLINGON LANGUAGE course (tlhIngan Hol, canonical tlh_Latn case-sensitive orthography: D, H, I, Q, S uppercase; ch, gh, ng, tlh, ’ graphemes; real words like nuqneH, Qapla’, tlhIngan Hol, batlh, Duj, HoD, SuvwI’, HIja’, ghobe’, qatlho’, jIyaj, bIQ, Soj, paq, logh).
${difficultyInstruction}
Exercise type: "${effectiveType}". Topic: ${topic}.${strictTranslationNonRuRule}
Strict JSON:
- "originalSentence": authentic Klingon phrase (tlhIngan Hol) with NO translation in parentheses and NO Russian.
- "targetTranslation": accurate translation STRICTLY in ${translationLangName}.
- "wordBank": tokens from targetTranslation plus 3–4 plausible distractors STRICTLY in ${translationLangName}.
Unique nonce: ${nonce}.`;
  } else if (subjectId === 'cu') {
    const topicLower = String(topic || '').toLowerCase();
    const isProtoTopic = topicLower.includes('праслав') || topicLower.includes('proto');
    const isBukvitsa49Topic = topicLower.includes('49') || topicLower.includes('буквиц') || topicLower.includes('матриц');
    const isOcsTopic = !isBukvitsa49Topic && (topicLower.includes('старослав') || topicLower.includes('46 букв') || topicLower.includes('кириллиц') || topicLower.includes('ocs'));
    if (isRuUi) {
      const stageDirective = isProtoTopic
        ? 'Ступень курса: ПРАСЛАВЯНСКИЙ ЯЗЫК (*praslověnьskъ). Используй аутентичные праславянские реконструкции с астериском и знаками *ъ, *ь, *ě, *ǫ, *ę (например: *gordъ, *světъ, *slovo, *věra, *rǫka, *pętь, *zemja, *bogъ) и простые учебные сочетания праславянских корней.'
        : isBukvitsa49Topic
          ? 'Ступень курса: ВЕРСИЯ БУКВИЦА (49 букв, матрица 7×7 «Что было → Что осталось»). Используй исторические и образные славянские формы с буквами І, Ї, Ѣ, Ѳ, Ѵ, Ѧ, Ѫ, Ѯ, Ѱ, Ѕ (например: Мїръ, Свѣтъ, Ключъ, Лукъ, Коса, Перо, Слово, Бꙋки) и объяснение различия дореформенных омонимов.'
        : isOcsTopic
          ? 'Ступень курса: СТАРОСЛАВЯНСКИЙ ЯЗЫК (IX–XI вв., старославянская кириллица из 46 букв). Используй древние старославянские формы с юсами и ранней кириллицей (Ѧ, Ѫ, Ѩ, Ѭ, Ѣ, Ꙁ, Ꙇ, Ѿ, Ꙗ, Ь, Ъ, например: Ꙇскони бѣ слово, мѫдръ, пѧть, ꙁємлꙗ, чловѣкъ, градъ).'
          : 'Ступень курса: ЦЕРКОВНОСЛАВЯНСКИЙ ЯЗЫК (Словѣ́ньскїй ꙗ҆зы́къ, синодальный извод с диакритикой Ponomar). Используй подлинную церковнославянскую орфографию (ѣ, і/ї, ѳ, ѵ, ѿ, ѡ, ꙋ, ударения/придыхания, титла вроде Бг҃ъ, Гд҇ь, сло́во, вѣ́ра, жи́знь, свѣ́тъ, нача́ло, сла́ва, а҆́збꙋка).';
      prompt = `Ты создаешь упражнение для Бета-курса СЛАВЯНСКОЙ ТРАДИЦИИ (Праславянский → Старославянский → Буквица 49 → Церковнославянский язык).
${difficultyInstruction}
${stageDirective}
Тема урока: ${topic}. Тип упражнения: "${effectiveType}".

Строгая структура JSON:
- originalSentence: аутентичная фраза СТРОГО на выбранной ступени языка (${isProtoTopic ? 'праславянские формы со звёздочкой *' : isBukvitsa49Topic ? 'церковнославянская / буквичная форма 49 букв' : isOcsTopic ? 'старославянский язык IX–XI вв.' : 'церковнославянский язык'}) без перевода в скобках.
- targetTranslation: точный перевод СТРОГО на ${translationLangName}.
- wordBank: массив отдельных слов из targetTranslation плюс 3-4 дистрактора на ${translationLangName}.
Код уникальности: ${nonce}.`;
    } else {
      const stageDirectiveEn = isProtoTopic
        ? 'Stage: PROTO-SLAVIC (*praslověnьskъ) using authentic asterisk reconstructions (*gordъ, *světъ, *slovo, *věra, *rǫka, *zemja).'
        : isBukvitsa49Topic
          ? 'Stage: BUKVITSA 49-LETTER VERSION (7x7 matrix, 49→33 evolution) using historical Cyrillic forms (І, Ї, Ѣ, Ѳ, Ѵ, Ѧ, Ѫ, Ѯ, Ѱ) and homonym pairs (Мїръ/Миръ, Свѣтъ, Ключъ, Перо, Лукъ).'
        : isOcsTopic
          ? 'Stage: OLD CHURCH SLAVONIC (IX–XI c., 46-letter Cyrillic) with archaic letters (Ѧ, Ѫ, Ѣ, Ꙁ, Ꙇ, Ѿ, Ꙗ).'
          : 'Stage: CHURCH SLAVONIC (Словѣ́ньскїй ꙗ҆зы́къ, Synodal orthography with ѣ, і/ї, ѳ, ѵ, ѿ, ꙋ, Ponomar diacritics).';
      prompt = `Create an authentic exercise for Beta Course SLAVIC TRADITION (Church Slavonic / Bukvitsa 49 / Old Church Slavonic / Proto-Slavic).
${difficultyInstruction}
${stageDirectiveEn}
Topic: ${topic}. Exercise type: "${effectiveType}".${strictTranslationNonRuRule}
Strict JSON:
- "originalSentence": authentic phrase STRICTLY in the selected Slavonic stage (with NO modern translation in parentheses).
- "targetTranslation": accurate translation STRICTLY in ${translationLangName}.
- "wordBank": words from targetTranslation plus 3–4 distractors STRICTLY in ${translationLangName}.
Unique nonce: ${nonce}.`;
    }
  } else if (isChuvash) {
    prompt = isRuUi
      ? `Ты создаешь упражнение для курса ЧУВАШСКОГО ЯЗЫКА (Чӑвашла / Chuvash language).
${difficultyInstruction}
Упражнение должно быть ИСКЛЮЧИТЕЛЬНО на ЧУВАШСКОМ и ${translationLangName} языках.
Тема урока: ${topic}. Тип упражнения: "${effectiveType}".
Обязательно используй настоящие чувашские буквы: Ӑ, Ӗ, Ҫ, Ӳ (например: ырӑ кун, салам, тавах, эпӗ, эсир, вӗренетӗп, юлташ, ҫӗршыв, шкул, кӗнеке, пурнӑҫ, апат, ҫӑкӑр, шыв).

Строгая структура JSON:
- originalSentence: фраза СТРОГО на чувашском языке (Чӑвашла).
- targetTranslation: правильный перевод СТРОГО на ${translationLangName}.
- wordBank: массив отдельных слов из targetTranslation плюс 3-4 похожих слова-дистрактора на ${translationLangName}.
Код уникальности: ${nonce}.`
      : `Create an exercise for the CHUVASH LANGUAGE course (Чӑвашла / Chuvash).
${difficultyInstruction}
Topic: ${topic}. Exercise type: "${effectiveType}".${strictTranslationNonRuRule}
Must use authentic Chuvash letters Ӑ, Ӗ, Ҫ, Ӳ (e.g., ырӑ кун, салам, тавах, эпӗ, эсир, вӗренетӗп, юлташ, шкул, кӗнеке, шыв).
Strict JSON:
- "originalSentence": authentic phrase STRICTLY in Chuvash (Чӑвашла).
- "targetTranslation": accurate translation STRICTLY in ${translationLangName}.
- "wordBank": words from targetTranslation plus 3–4 distractors STRICTLY in ${translationLangName}.
Unique nonce: ${nonce}.`;
  } else if (subjectId === 'hv') {
    prompt = isRuUi
      ? `Ты создаешь упражнение для Бета-курса ВЫСОКОГО ВАЛИРИЙСКОГО ЯЗЫКА (Valyrio / High Valyrian, орфография Дэвида Дж. Питерсона).
${difficultyInstruction}
Тема урока: ${topic}. Тип упражнения: "${effectiveType}".
Используй аутентичную валирийскую лексику и грамматику (Rytsas, Kirimvose, Valar morghulis, Valar dohaeris, Valyrio udrāzmī, zaldrīzes, dāria, issa, kostilus, se, hen, issi, ēza, ñuha).

Строгая структура JSON:
- originalSentence: аутентичная фраза СТРОГО на высоком валирийском языке (Valyrio) без русского или английского текста и без перевода в скобках.
- targetTranslation: точный перевод СТРОГО на ${translationLangName}.
- wordBank: массив отдельных слов из targetTranslation плюс 3-4 дистрактора на ${translationLangName}.
Код уникальности: ${nonce}.`
      : `Create an authentic exercise for Beta Course HIGH VALYRIAN (Valyrio, David J. Peterson orthography: Rytsas, Kirimvose, Valar morghulis, Valar dohaeris, Valyrio udrāzmī, zaldrīzes, dāria, issa, kostilus, se, hen, issi, ēza, ñuha).
${difficultyInstruction}
Topic: ${topic}. Exercise type: "${effectiveType}".${strictTranslationNonRuRule}
Strict JSON:
- "originalSentence": authentic phrase STRICTLY in High Valyrian (Valyrio) with NO translation in parentheses and NO Russian.
- "targetTranslation": accurate translation STRICTLY in ${translationLangName}.
- "wordBank": words from targetTranslation plus 3–4 distractors STRICTLY in ${translationLangName}.
Unique nonce: ${nonce}.`;
  } else if (subjectId === 'math') {
    prompt = `Generate a unique math problem for school course "Mathematics (Grades 1–11)" strictly in ${translationLangName}.${strictNonRuRule}
${difficultyLevel === 'hard'
  ? 'DIFFICULTY: HARD (Grades 8–11, multi-step olympiad problems, logarithms, trigonometry, powers, quadratics, derivatives, formatted in 3–4 lines separated by \\n).'
  : difficultyLevel === 'medium'
  ? 'DIFFICULTY: MEDIUM (Grades 6–9, equations, proportions, percentages, powers, 1–2 lines).'
  : 'DIFFICULTY: EASY (Grades 2–5, arithmetic, fractions, and simple problems).'}
- "originalSentence": math expression or word problem 100% in ${translationLangName}.
- "targetTranslation": exact numeric answer or formula (with unit in ${translationLangName} if applicable).
- "wordBank": array with the exact correct answer token(s) and 3 plausible numeric distractors.
Unique nonce: ${nonce}.`;
  } else if (subjectId === 'music') {
    prompt = `Generate an educational exercise in MUSIC THEORY (notation, solfege, harmony, intervals, chords, rhythm, instruments, composers) strictly in ${translationLangName}.${strictNonRuRule}
${difficultyInstruction}
- "originalSentence": detailed musical scenario or question 100% in ${translationLangName}.
- "targetTranslation": exact answer 100% in ${translationLangName}.
- "wordBank": individual tokens of targetTranslation plus 3–4 plausible distractors in ${translationLangName}.
Unique nonce: ${nonce}.`;
  } else if (subjectId === 'chess') {
    prompt = `Generate an educational exercise in CHESS (tactics, openings, endgame, strategy, checkmate combinations) strictly in ${translationLangName}.${strictNonRuRule}
${difficultyInstruction}
- "originalSentence": detailed chess scenario or puzzle 100% in ${translationLangName}.
- "targetTranslation": exact correct answer 100% in ${translationLangName}.
- "wordBank": individual tokens of targetTranslation plus 3–4 plausible distractors in ${translationLangName}.
Unique nonce: ${nonce}.`;
  } else if (subjectId === 'coding') {
    const codingFocus = (customTopic && customTopic.trim())
      ? customTopic
      : 'Lua (game scripting), Swift & Apple ecosystem (iOS/macOS, Xcode, SwiftUI, UIKit), Android (Kotlin, Java, C++ Android NDK, Gradle, Jetpack Compose, Flutter/React Native, .aab App Bundle, KeyStore .jks, R8/ProGuard)';
    prompt = `Generate a UNIQUE programming & software engineering exercise strictly in ${translationLangName}.${strictNonRuRule}
${difficultyInstruction}
Topic focus: ${codingFocus}.
JSON schema:
- "originalSentence": technical scenario or question (${difficultyLevel === 'hard' ? '3–4 lines separated by \\n, 25–42 words' : difficultyLevel === 'medium' ? '1–2 lines, 14–22 words' : '1 line, 6–11 words'}) 100% in ${translationLangName}.
- "targetTranslation": exact correct answer (${difficultyLevel === 'hard' ? '12–22 words with full explanation' : difficultyLevel === 'medium' ? '8–14 words' : '3–7 words'}) 100% in ${translationLangName}.
- "wordBank": tokens from targetTranslation + 3–4 tech distractors in ${translationLangName}.
Unique nonce: ${nonce}.`;
  } else if (subjectId === 'art' || subjectId === 'logic' || subjectId === 'physics' || subjectId === 'astronomy' || subjectId === 'finance') {
    prompt = `Generate an educational exercise for the subject "${cleanTargetSubject}" strictly in ${translationLangName}.${strictNonRuRule}
${difficultyInstruction}
- "originalSentence": ${difficultyLevel === 'hard' ? 'detailed multi-line problem, scientific case, or analytical breakdown in 3–4 lines (\\n), minimum 24–40 words' : difficultyLevel === 'medium' ? 'structured question or case (1–2 lines, 14–22 words)' : 'clear foundational question (5–10 words)'} 100% in ${translationLangName}.
- "targetTranslation": exact ${difficultyLevel === 'hard' ? 'reasoned answer (12–22 words)' : difficultyLevel === 'medium' ? 'clear answer (7–14 words)' : 'concise answer (3–7 words)'} 100% in ${translationLangName}.
- "wordBank": tokens of targetTranslation + 3–4 plausible distractors in ${translationLangName}.
Unique nonce: ${nonce}.`;
  } else if (isLanguage) {
    const isSameLang = subjectId === userLanguage || (subjectId === 'zh' && uiCode === 'zs');
    const courseLangLabel = SPEAKER_LANG_NAMES[subjectId] || cleanTargetSubject;
    if (isRuUi) {
      prompt = isSameLang
        ? `Сгенерируй УНИКАЛЬНОЕ упражнение типа "${effectiveType}" на языке "${cleanTargetSubject}" (код: ${subjectId}). Тема: ${topic}.
${difficultyInstruction}
Поскольку изучаемый язык совпадает с языком интерфейса (${translationLangName}):
- "originalSentence": ${difficultyLevel === 'hard' ? 'длинный многострочный (3 строки через \\n, 24–40 слов) сложный текст или конструкция на языке ' : difficultyLevel === 'medium' ? 'развёрнутое предложение среднего уровня (1–2 строки, 14–22 слова) на языке ' : 'естественное простое предложение (5–10 слов) на языке '}${cleanTargetSubject}.
- "targetTranslation": синонимичная перефразировка или точное объяснение смысла предложения на ${translationLangName}.
- "wordBank": массив отдельных слов для составления "targetTranslation" + 3-4 дистрактора.
Код уникальности: ${nonce}.`
        : `Сгенерируй СЛУЧАЙНОЕ, УНИКАЛЬНОЕ И РАЗНООБРАЗНОЕ упражнение типа "${effectiveType}" для изучения языка: "${cleanTargetSubject}" (код курса: ${subjectId}). Тема: ${topic}.
${difficultyInstruction}
Изучаемый язык курса: ${courseLangLabel}.
Язык интерфейса/перевода обучающегося: ${translationLangName}.
СТРОГОЕ ПРАВИЛО НАПРАВЛЕНИЯ:
- Поле "originalSentence" ДОЛЖНО быть написано на 100% ТОЛЬКО на изучаемом языке ("${courseLangLabel}", код: ${subjectId}) с использованием его подлинного алфавита/письменности! КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО вставлять русские или английские заголовки, пояснения, мета-описания вроде «Модуль» или перевод в скобках внутри "originalSentence"!
- Поле "targetTranslation" ДОЛЖНО быть точным полным переводом (${difficultyLevel === 'hard' ? 'длинный многосоставный перевод из 18–32 слов' : difficultyLevel === 'medium' ? 'развёрнутый перевод среднего уровня из 11–18 слов' : 'точный перевод из 5–10 слов'}), написанным ТОЛЬКО на языке пользователя (${translationLangName}).
- Поле "wordBank" ДОЛЖНО содержать ВСЕ слова из "targetTranslation" + 3-4 правдоподобных слова-дистрактора на языке пользователя (${translationLangName}).
НЕ меняй языки местами! Код уникальности: ${nonce}.`;
    } else {
      prompt = isSameLang
        ? `Generate a UNIQUE exercise of type "${effectiveType}" in language "${courseLangLabel}" (code: ${subjectId}). Topic: ${topic}.${strictNonRuRule}
${difficultyInstruction}
Since the target language matches the UI language (${translationLangName}):
- "originalSentence": authentic natural text strictly in ${courseLangLabel} (${difficultyLevel === 'hard' ? '3 lines separated by \\n, 24–40 words' : difficultyLevel === 'medium' ? '1–2 lines, 14–22 words' : '1 line, 5–10 words'}).
- "targetTranslation": natural paraphrase or clear meaning explanation STRICTLY in ${translationLangName}.
- "wordBank": words from targetTranslation + 3–4 plausible distractors STRICTLY in ${translationLangName}.
Unique nonce: ${nonce}.`
        : `Generate a RANDOM, UNIQUE exercise of type "${effectiveType}" for learning the language "${courseLangLabel}" (course code: ${subjectId}). Topic: ${topic}.${strictTranslationNonRuRule}
${difficultyInstruction}
Target language being learned: ${courseLangLabel} (code: ${subjectId}).
Student's interface & translation language: ${translationLangName} (ISO code: ${userLanguage}).
STRICT DIRECTION RULE:
- "originalSentence": MUST be written 100% ONLY in the target course language (${courseLangLabel}, code: ${subjectId}) using its authentic native script! NEVER insert Russian words, headers, or parenthetical translations inside "originalSentence".
- "targetTranslation": MUST be an accurate complete translation (${difficultyLevel === 'hard' ? '18–32 words' : difficultyLevel === 'medium' ? '11–18 words' : '5–10 words'}) written STRICTLY in ${translationLangName} (NO Russian unless ${translationLangName} is Russian).
- "wordBank": ALL words of "targetTranslation" + 3–4 plausible distractors written STRICTLY in ${translationLangName}.
Unique nonce: ${nonce}.`;
    }
  } else {
    prompt = `Generate a new UNIQUE task for subject "${cleanTargetSubject}" strictly in ${translationLangName}.${strictNonRuRule} ${difficultyInstruction}
- "originalSentence": ${difficultyLevel === 'hard' ? 'multi-line complex scenario (3 lines with \\n, 24–40 words)' : difficultyLevel === 'medium' ? 'medium-level question (1–2 lines, 14–22 words)' : 'simple question (5–10 words)'} 100% in ${translationLangName}.
- "targetTranslation": correct answer 100% in ${translationLangName}.
- "wordBank": array with correct answer tokens + 3 distractors in ${translationLangName}.
Unique nonce: ${nonce}.`;
  }

  try {
    const requestExercise = async (targetModel: string, extraDirective: string = '') =>
      fetchWithTimeout(callGeminiWithRetry(async () => {
        const ai = createGenAiClient();
        const response = await ai.models.generateContent({
          model: targetModel,
          contents: extraDirective ? `${prompt}\n\n${extraDirective}` : prompt,
          config: { 
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                originalSentence: { type: Type.STRING },
                targetTranslation: { type: Type.STRING },
                wordBank: { type: Type.ARRAY, items: { type: Type.STRING } },
                hints: { type: Type.OBJECT }
              },
              required: ["originalSentence", "targetTranslation", "wordBank"]
            }
          }
        });
        return extractJsonSafe<any>(response.text || '{}', {});
      }), 25000);

    let data = await requestExercise(model);
    let orig = String(data?.originalSentence || '').trim();
    let trans = String(data?.targetTranslation || '').trim();

    const CYRILLIC_COURSES = new Set(['ru', 'uk', 'be', 'kk', 'ky', 'tg', 'tt', 'cv', 'cu', 'tab', 'rf-chuvash', 'rf-tatar']);
    const sLower = (subjectId || '').toLowerCase();
    const isCyrillicCourse = CYRILLIC_COURSES.has(sLower) || sLower.startsWith('rf-');
    const isCyrillicUi = ['ru', 'kk', 'uk', 'be', 'ky', 'tg', 'cu'].includes(uiCode);
    const leakText = !isLanguage || !isCyrillicCourse ? `${orig} ${trans}` : trans;
    const hasCyrillicLeak = !isCyrillicUi && /[А-Яа-яЁё]/.test(leakText);

    if (
      hasCyrillicLeak ||
      (difficultyLevel === 'hard' &&
        (isHardOutputTooShort(orig, 18, 110) || isCannedConversationStub(orig)))
    ) {
      const retryReason = hasCyrillicLeak
        ? `CRITICAL: Your previous output contained Russian/Cyrillic text! Rewrite with ZERO Russian words. Keep "originalSentence" strictly in ${isLanguage ? (SPEAKER_LANG_NAMES[subjectId] || cleanTargetSubject) : translationLangName}, and write "targetTranslation" and "wordBank" 100% strictly in ${translationLangName} (${userLanguage}).`
        : 'IMPORTANT: The previous response was too short! Write "originalSentence" in 3–4 full lines separated by \\n (at least 25–45 words) and provide a complete detailed "targetTranslation"!';
      const retryData = await requestExercise(MODEL_PRO, retryReason);
      const retryOrig = String(retryData?.originalSentence || '').trim();
      const retryTrans = String(retryData?.targetTranslation || '').trim();
      const retryLeakText = !isLanguage || !isCyrillicCourse ? `${retryOrig} ${retryTrans}` : retryTrans;
      if (retryOrig && retryTrans && (!hasCyrillicLeak || !/[А-Яа-яЁё]/.test(retryLeakText))) {
        data = retryData;
        orig = retryOrig;
        trans = retryTrans;
      }
    }

    if (difficultyLevel === 'hard') {
      orig = formatMultiLineHardExercise(orig);
      trans = formatMultiLineHardExercise(trans);
    }

    if (!orig || !trans) {
      throw new Error('Malformed exercise payload');
    }

    const rawBank: string[] = Array.isArray(data?.wordBank)
      ? data.wordBank.map((w: any) => String(w || '').trim()).filter(Boolean)
      : [];
    const bank = buildErgonomicWordBank(trans, rawBank, subjectId === 'math');

    const exercise: Exercise = {
      id: crypto.randomUUID(),
      originalSentence: orig,
      targetTranslation: trans,
      wordBank: bank,
      hints: data?.hints,
      type: effectiveType,
      difficultyLevel
    };
    shownExerciseSentences.add(exercise.originalSentence);
    return exercise;
  } catch (error) {
    if (isNetworkDisconnectError(error) || !isAppOnlineNow()) {
      notifyNetworkOffline();
      throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
    }
    throw error instanceof Error ? error : new Error('Ошибка генерации онлайн-упражнения');
  }
};

export const checkAnswerWithAI = async (
  subject: string,
  userAnswer: string,
  correctAnswer: string,
  isMax: boolean = false,
  userLanguage: string = 'ru'
): Promise<{ isCorrect: boolean; feedback: string; isFallback?: boolean }> => {
  assertOnlineOrThrow();
  const isRuUi = (userLanguage || 'ru').trim().toLowerCase() === 'ru';
  const uiLangName = getSpeakerLanguageName(userLanguage);

  // Simple exact check first (online-only)
  if (!userAnswer) return { isCorrect: false, feedback: isRuUi ? "Ответ не введён" : "No answer provided" };
  const normUser = userAnswer.trim().toLowerCase().replace(/[.,!?;]/g, '');
  const normCorrect = correctAnswer.trim().toLowerCase().replace(/[.,!?;]/g, '');
  
  if (normUser === normCorrect) {
      return { isCorrect: true, feedback: isRuUi ? "Верно!" : "Correct!" };
  }

  try {
    const cleanSubject = sanitizeSubjectName(subject);
    const result = await fetchWithTimeout(callGeminiWithRetry(async () => {
      const ai = createGenAiClient();
      const response = await ai.models.generateContent({
        model: isMax ? MODEL_PRO : MODEL_FREE,
        contents: `I am studying "${cleanSubject}". 
        The target correct answer is: "${correctAnswer}".
        My answer was: "${userAnswer}".
        Is my answer correct or mathematically/semantically equivalent? (Allow small typos, spacing, or formatting differences).
        Return JSON: { "isCorrect": boolean, "feedback": string (write feedback strictly in ${uiLangName}${!isRuUi ? ', NEVER in Russian' : ''}) }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: { type: Type.BOOLEAN },
              feedback: { type: Type.STRING }
            },
            required: ["isCorrect", "feedback"]
          }
        }
      });
      return extractJsonSafe<any>(response.text || '{}', {});
    }), 15000);
    if (typeof result?.isCorrect === 'boolean') {
      return {
        isCorrect: result.isCorrect,
        feedback: String(result.feedback || (result.isCorrect
          ? (isRuUi ? "Верно!" : "Correct!")
          : (isRuUi ? `Правильный ответ: ${correctAnswer}` : `Correct answer: ${correctAnswer}`))),
        isFallback: false
      };
    }
    throw new Error('Invalid check JSON');
  } catch (e) {
    if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
      notifyNetworkOffline();
      throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
    }
    const isCorrect = normUser === normCorrect || (normCorrect.includes(normUser) && normUser.length >= 3);
    return { 
        isCorrect, 
        feedback: isCorrect
          ? (isRuUi ? "Правильно!" : "Correct!")
          : (isRuUi ? `Правильный ответ: ${correctAnswer}` : `Correct answer: ${correctAnswer}`),
        isFallback: false 
    };
  }
};

export const generateLocalMistakeExplanation = (
    original: string, 
    userAnswer: string, 
    correctAnswer: string, 
    userLanguage: string,
    isCorrectAnswer: boolean = false,
    exerciseType?: string
): string => {
    assertOnlineOrThrow();
    const isRu = userLanguage === 'Russian' || userLanguage === 'ru';
    const cleanUser = (userAnswer || "").trim();
    const cleanCorrect = (correctAnswer || "").trim();
    const cleanOriginal = (original || "").trim();

    // 1. Ishihara Test
    if (exerciseType === 'ishihara' || cleanOriginal.toLowerCase().includes('ishihara')) {
        if (isRu) {
            return `⚡ **Разбор DuoWindo6601 (Цветовой тест Ишихары):**\n\n` +
                   `• **Ваш ввод:** "${cleanUser || 'Пусто'}"\n` +
                   `• **Правильное число:** **${cleanCorrect}**\n\n` +
                   `🔍 **Пояснение:** Тестовая таблица Ишихары состоит из разноцветных точек разного диаметра. Число составлено из цветовых оттенков спектра, которые позволяют оценить восприятие красного и зеленого спектров.\n\n` +
                   `📌 **Совет:** Проверяйте таблицы при хорошем освещении экрана.`;
        } else {
            return `⚡ **DuoWindo6601 Breakdown (Ishihara Color Test):**\n\n` +
                   `• **Your input:** "${cleanUser || 'None'}"\n` +
                   `• **Correct number:** **${cleanCorrect}**\n\n` +
                   `🔍 **Explanation:** Ishihara plates use specific color-spectrum dots to test red-green color perception.\n\n` +
                   `📌 **Tip:** View the test plate at eye level with adequate screen brightness.`;
        }
    }

    // 2. Chess Exercises
    if (exerciseType === 'chess') {
        if (isRu) {
            return `⚡ **Анализ позиции DuoWindo6601:**\n\n` +
                   `♟️ **Тема:** Тактический мотив и развитие фигур.\n` +
                   `• **Ключевая идея:** Контроль центральных полей, безопасность короля и создание связок против фигур соперника.\n\n` +
                   `💡 **Совет гроссмейстера:** Перед каждым ходом проверяйте, какие фигуры соперника остались без защиты (висячие фигуры) и есть ли возможность поставить шах или мат.`;
        } else {
            return `⚡ **DuoWindo6601 Chess Analysis:**\n\n` +
                   `♟️ **Topic:** Tactical motif & piece coordination.\n` +
                   `• **Key Idea:** Control central squares, ensure king safety, and seek undefended pieces.\n\n` +
                   `💡 **Grandmaster Tip:** Before committing a move, check for opponent checks, captures, and tactical threats.`;
        }
    }

    // 3. Drawing Exercises
    if (exerciseType === 'drawing') {
        if (isRu) {
            return `⚡ **Разбор написания символа DuoWindo6601:**\n\n` +
                   `• **Символ:** **${cleanCorrect}**\n` +
                   `• **Оригинал:** ${cleanOriginal}\n\n` +
                   `✍️ **Правило написания:** Соблюдайте порядок штрихов — сверху вниз и слева направо. Четкие пропорции помогают мгновенно распознавать символ в текстах.\n\n` +
                   `🌟 **Практика:** Попробуйте нарисовать символ еще раз для закрепления мышечной памяти!`;
        } else {
            return `⚡ **DuoWindo6601 Character Breakdown:**\n\n` +
                   `• **Target Character:** **${cleanCorrect}**\n` +
                   `• **Prompt:** ${cleanOriginal}\n\n` +
                   `✍️ **Stroke Rule:** Write strokes from top to bottom and left to right.\n\n` +
                   `🌟 **Tip:** Repeat the stroke movement to strengthen muscle memory!`;
        }
    }

    // 4. Speech / Pronunciation
    if (exerciseType === 'speech') {
        if (isRu) {
            return `⚡ **Разбор произношения DuoWindo6601:**\n\n` +
                   `• **Произнесенная фраза:** "${cleanUser || 'Речь не распознана'}"\n` +
                   `• **Эталонная фраза:** "${cleanCorrect}"\n\n` +
                   `🎙️ **Рекомендация:** Старайтесь произносить слова плавно, соблюдая ударение в ключевых слогах. Нажмите на иконку динамика 🔊, чтобы прослушать эталонную интонацию еще раз.`;
        } else {
            return `⚡ **DuoWindo6601 Pronunciation Breakdown:**\n\n` +
                   `• **Your Speech:** "${cleanUser || 'No speech detected'}"\n` +
                   `• **Target Phrase:** "${cleanCorrect}"\n\n` +
                   `🎙️ **Tip:** Focus on word stress and syllable rhythm. Tap the speaker icon 🔊 to listen to native audio again.`;
        }
    }

    // 5. General Translation / Multiple choice / Word bank
    const normUser = cleanUser.toLowerCase().replace(/[.,!?;:«»""'']/g, "").trim();
    const normCorrect = cleanCorrect.toLowerCase().replace(/[.,!?;:«»""'']/g, "").trim();

    // When the user answered correctly
    if (isCorrectAnswer || normUser === normCorrect) {
        if (isRu) {
            let res = `🎉 **Отличный ответ! (Разбор DuoWindo6601):**\n\n`;
            res += `• **Исходная фраза:** "${cleanOriginal}"\n`;
            res += `• **Ваш правильный перевод:** "${cleanCorrect}"\n\n`;
            res += `📚 **Грамматический разбор:**\n`;
            res += `Все слова подобраны верно и стоят в правильном грамматическом порядке. Смысловая связь и контекст соблюдены на 100%.\n\n`;
            res += `✨ **Совет:** Продолжайте в том же духе, вы уверенно осваиваете эту тему!`;
            return res;
        } else {
            let res = `🎉 **Great Job! (DuoWindo6601 Breakdown):**\n\n`;
            res += `• **Original:** "${cleanOriginal}"\n`;
            res += `• **Your Correct Translation:** "${cleanCorrect}"\n\n`;
            res += `📚 **Grammar Analysis:**\n`;
            res += `All words and syntax structures are accurately placed with correct agreement.\n\n`;
            res += `✨ **Tip:** Keep this momentum going!`;
            return res;
        }
    }

    // If answer was empty
    if (!cleanUser || cleanUser === "(No speech detected)" || cleanUser === "No input") {
        return isRu
            ? `⚡ **Разбор ответа DuoWindo6601:**\n\nВы не ввели ответ или не выбрали карточки со словами.\n\n✅ **Правильный ответ:** ${cleanCorrect}\n📌 **Оригинальная фраза:** ${cleanOriginal}\n\n💡 **Совет:** Составьте фразу, выбирая предложенные блоки по порядку.`
            : `⚡ **DuoWindo6601 Answer Breakdown:**\n\nNo words or input were selected.\n\n✅ **Correct Answer:** ${cleanCorrect}\n📌 **Original Phrase:** ${cleanOriginal}\n\n💡 **Tip:** Tap the word bank tokens in sequential order.`;
    }

    // Compare words
    const userWords = normUser.split(/\s+/).filter(Boolean);
    const correctWords = normCorrect.split(/\s+/).filter(Boolean);

    const missingWords = correctWords.filter(cw => !userWords.includes(cw));
    const extraWords = userWords.filter(uw => !correctWords.includes(uw));

    if (isRu) {
        let text = `⚡ **Разбор ошибки DuoWindo6601:**\n\n`;
        text += `• **Фраза для перевода:** "${cleanOriginal}"\n`;
        text += `• **Ваш ответ:** "${cleanUser}"\n`;
        text += `• **Правильный эталон:** "${cleanCorrect}"\n\n`;
        
        if (missingWords.length > 0) {
            text += `🔍 **Пропущенные слова:** ${missingWords.map(w => `«${w}»`).join(', ')}\n`;
        }
        if (extraWords.length > 0) {
            text += `⚠️ **Лишние или неточные слова:** ${extraWords.map(w => `«${w}»`).join(', ')}\n`;
        }
        if (missingWords.length === 0 && extraWords.length === 0 && normUser !== normCorrect) {
            text += `🔄 **Порядок слов:** Слова верные, но порядок расположения в предложении отличается от эталона.\n`;
        }
        text += `\n📌 **Совет:** Обратите внимание на согласование частей речи и порядок слов в предложении.`;
        return text;
    } else {
        let text = `⚡ **DuoWindo6601 Mistake Breakdown:**\n\n`;
        text += `• **Original Phrase:** "${cleanOriginal}"\n`;
        text += `• **Your Answer:** "${cleanUser}"\n`;
        text += `• **Target Translation:** "${cleanCorrect}"\n\n`;
        
        if (missingWords.length > 0) {
            text += `🔍 **Missing words:** ${missingWords.map(w => `"${w}"`).join(', ')}\n`;
        }
        if (extraWords.length > 0) {
            text += `⚠️ **Extra or mismatched words:** ${extraWords.map(w => `"${w}"`).join(', ')}\n`;
        }
        if (missingWords.length === 0 && extraWords.length === 0 && normUser !== normCorrect) {
            text += `🔄 **Word Order:** The words are correct, but their order differs from the standard target sentence.\n`;
        }
        text += `\n📌 **Tip:** Compare the word sequence and grammatical structure with the target model.`;
        return text;
    }
};

export const getMistakeExplanation = async (
    original: string, 
    userAnswer: string, 
    correctAnswer: string, 
    userLanguage: string,
    isCorrectAnswer: boolean = false,
    exerciseType?: string,
    _isOffline: boolean = false
): Promise<string> => {
    assertOnlineOrThrow();

    try {
        const ai = createGenAiClient();
        const targetLangName = getSpeakerLanguageName(userLanguage);
        
        const prompt = isCorrectAnswer
          ? `You are DuoWindo6601, a thorough and supportive language tutor.
The student answered CORRECTLY!
Original phrase: "${original}"
Correct answer: "${correctAnswer}"
Provide a rich, multi-line explanation (3–5 clear lines/bullet points, 90–140 words) detailing why this answer is correct, breaking down the grammar rules, word order, nuance/idioms, and giving 1 additional example sentence.
Respond strictly in this language: ${targetLangName}.`
          : `You are DuoWindo6601, a thorough and supportive language tutor.
The student made a mistake in their exercise.
Original phrase: "${original}"
Student's answer: "${userAnswer}"
Correct answer: "${correctAnswer}"

Provide a detailed, structured multi-line explanation (3–5 clear lines/bullet points, 90–150 words) explaining why the student's answer is incorrect, how the grammar, tenses, cases, or vocabulary work here, and provide a practical tip plus 1 helpful example sentence.
Respond strictly in this language: ${targetLangName}.`;

        try {
            const response = await ai.models.generateContent({
                model: MODEL_PRO,
                contents: prompt
            });
            if (response.text?.trim()) return response.text.trim();
        } catch (e1) {
            console.warn("MODEL_PRO explanation failed, trying primary server model...", e1);
            const response = await ai.models.generateContent({
                model: MODEL_FREE,
                contents: prompt
            });
            if (response.text?.trim()) return response.text.trim();
        }
    } catch (err) {
        if (isNetworkDisconnectError(err) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        console.warn("Gemini explanation error:", err);
        throw err;
    }

    throw new Error('Не удалось получить объяснение от сервера AI');
};

export const translateText = async (text: string, targetLang: string, sourceLang?: string): Promise<string> => {
  if (!text || !text.trim()) return "";
  assertOnlineOrThrow();
  const targetLower = targetLang.toLowerCase();
  let langStyleHint = '';
  if (targetLower.includes('valyrian') || targetLower.includes('valyrio') || targetLower.includes('валирий')) {
    langStyleHint = ' Use authentic High Valyrian (Valyrio) grammar and vocabulary with proper macrons (ā, ē, ī, ō, ū, ȳ).';
  } else if (targetLower.includes('klingon') || targetLower.includes('tlhingan') || targetLower.includes('клингон')) {
    langStyleHint = ' Use canonical Klingon (tlhIngan Hol) tlh_Latn case-sensitive orthography (D, H, I, Q, S, ch, gh, ng, tlh, ’).';
  } else if (targetLower.includes('yiddish') || targetLower.includes('идиш') || targetLower.includes('ייִדיш')) {
    langStyleHint = ' Output authentic Yiddish written in standard Hebrew script (ייִדיש).';
  } else if (targetLower.includes('latin') || targetLower.includes('латынь')) {
    langStyleHint = ' Use classical Latin (Lingua Latina) grammar and vocabulary.';
  } else if (targetLower.includes('church slavonic') || targetLower.includes('церковнослав') || targetLower.includes('старослав') || targetLower.includes('праслав') || targetLower.includes('словѣ')) {
    langStyleHint = ' Output authentic Church Slavonic / Old Church Slavonic / Proto-Slavic forms matching the requested historical stage (ѣ, і, ѳ, ꙋ, ѿ, ѡ, юсы ѧ/ѫ or Proto-Slavic *ě/*ǫ/*ę/*ъ/*ь with stress diacritics compatible with Ponomar font).';
  } else if (targetLower.includes('esperanto') || targetLower.includes('эсперанто')) {
    langStyleHint = ' Use standard Esperanto with proper diacritics (ĉ, ĝ, ĥ, ĵ, ŝ, ŭ).';
  }

  try {
    const ai = createGenAiClient();
    const response = await fetchWithTimeout(callGeminiWithRetry(async () => {
        const fromClause = sourceLang && sourceLang !== 'auto' ? `from ${sourceLang} ` : '';
        return ai.models.generateContent({
            model: MODEL_FREE,
            contents: `Translate the following text ${fromClause}into ${targetLang}.${langStyleHint} Preserve tone and natural grammar. ${DUOLINGO_FAMILY_SAFE_AI_RULE} Return ONLY the translation, with no explanation or conversational preamble.\n\nText:\n${text}`
        });
    }), 15000);
    const out = response.text?.trim();
    if (!out) {
      throw new Error('Empty translation response');
    }
    return censorText(out, { source: 'translator', recordAudit: false }).cleanText;
  } catch (e) {
    if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
      notifyNetworkOffline();
      throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
    }
    throw e instanceof Error ? e : new Error('Ошибка онлайн-перевода Gemini AI');
  }
}

export const startRoleplay = async (
    subject: string,
    subjectId: string,
    userLanguage: string = 'ru',
    difficultyLevel: 'easy' | 'medium' | 'hard' = 'hard'
): Promise<Exercise> => {
    assertOnlineOrThrow();

    const cleanSubject = sanitizeSubjectName(subject);
    const sId = (subjectId || '').toLowerCase();
    if (sId === 'tlh') {
        throw new Error(userLanguage === 'en' ? 'Roleplays are restricted for Beta Klingon!' : 'Roleplays ограничены для Бета-курса клингонского языка!');
    }
    const isNonLang = ['math', 'music', 'chess', 'coding', 'art', 'logic', 'physics', 'astronomy', 'finance'].includes(sId) || /матем|музык|шахмат|программ|рисован|каллиграф|логик|физик|астроном|финанс/i.test(subject);
    const uiLangName = getSpeakerLanguageName(userLanguage);
    const isRuUi = userLanguage === 'ru' || userLanguage === 'Russian';
    const isArabic = sId === 'ar' || cleanSubject.toLowerCase().includes('араб') || cleanSubject.toLowerCase().includes('arabic');
    const isChuvash = sId === 'cv' || sId === 'rf-chuvash' || cleanSubject.toLowerCase().includes('чуваш') || cleanSubject.toLowerCase().includes('chuvash');

    const chuvashScenarios = isRuUi
      ? [
          "Саламлашу тата паллашу (Знакомство и приветствие)",
          "Шкулта тата кӗнекесар библиотекара (В школе и библиотеке)",
          "Апатланни тата чей ӗҫни (За чаем и угощением)",
          "Тӑван ялти пурнӑҫ (В родной деревне)"
        ]
      : [
          "Саламлашу тата паллашу (Greetings & Introductions)",
          "Шкулта тата кӗнекесарта (At School & Library)",
          "Апатланни тата чей ӗҫни (Tea & Mealtime)",
          "Тӑван ялти пурнӑҫ (Life in the Village)"
        ];

    const arabicScenarios = isRuUi
      ? [
          "في المقهى (Заказ в арабском кафе)",
          "التعارف والتحية (Знакомство и приветствие)",
          "في السوق والتبضع (В магазине и на рынке)",
          "السفر في المطار (Путешествие и аэропорт)"
        ]
      : [
          "في المقهى (Ordering at an Arabic Café)",
          "التعارف والتحية (Introductions & Greetings)",
          "في السوق والتبضع (Shopping at the Market)",
          "السفر في المطار (Travel & Airport)"
        ];

    const scenario = isChuvash
        ? chuvashScenarios[Math.floor(Math.random() * chuvashScenarios.length)]
        : isArabic
            ? arabicScenarios[Math.floor(Math.random() * arabicScenarios.length)]
            : isNonLang
                ? `${cleanSubject}: ${isRuUi ? 'Глубокий практический разбор темы' : 'In-Depth Interactive Practice'}`
                : `${cleanSubject}: Complex Real-Life Dialogue`;

    const lengthRule = difficultyLevel === 'hard'
        ? 'Write a LONG, rich, expressive multi-line opening (4–6 complex, detailed sentences organized into 2–3 paragraphs separated by \\n\\n) with advanced vocabulary, realistic setting details, and thoughtful open-ended follow-up questions. NEVER write a short 1-2 line response.'
        : difficultyLevel === 'medium'
        ? 'Write a structured, engaging opening (3–4 full sentences across 2 paragraphs separated by \\n\\n) with intermediate B1 vocabulary and a follow-up question.'
        : 'Write a friendly, approachable opening (2–3 clear A1-A2 sentences) with an easy follow-up question.';

    const requestFirstMessage = async (targetModel: string, extraRule: string = '') =>
      fetchWithTimeout(callGeminiWithRetry(async () => {
        const ai = createGenAiClient();
        const prompt = isNonLang
            ? `You are an expert, friendly ${cleanSubject} tutor in an interactive dialogue. Communicate strictly in ${uiLangName}. ${lengthRule}`
            : isChuvash
                ? `You are an articulate native Chuvash (Чӑвашла) conversation tutor. Scenario: "${scenario}". ${lengthRule} Write a vivid, natural Chuvash greeting using authentic Chuvash letters (Ӑ, Ӗ, Ҫ, Ӳ), with translation strictly in ${uiLangName} in parentheses, and ask an engaging question.${!isRuUi ? ' NEVER use Russian.' : ''}`
                : isArabic
                    ? `You are an AI Arabic conversation partner in a roleplay. Scenario: "${scenario}". Greet the student in rich, natural Arabic (with translation in ${uiLangName} in parentheses). When mentioning numbers or prices, display dual numerals: Western/European digits on the left and Eastern Arabic digits on the right (e.g. 1 / ١, 5 / ٥, 10 / ١٠). Do not replace modern European digits. ${lengthRule}${!isRuUi ? ' NEVER use Russian.' : ''}`
                    : `Act as an articulate native tutor who speaks ${cleanSubject} (course code: ${subjectId}). Start a rich, immersive, multi-paragraph conversation STRICTLY in ${cleanSubject} about a concrete realistic scenario. ${lengthRule} STRICT PROHIBITION: NEVER write short generic one-line English greeting stubs or offer generic help; dive straight into a vivid topic and invite the student to reply in detail in ${cleanSubject}.${!isRuUi ? ` For any side translation or hint, use strictly ${uiLangName} and NEVER use Russian.` : ''}`;

        const response = await ai.models.generateContent({
          model: targetModel,
          contents: extraRule ? `${prompt}\n\n${extraRule}` : prompt
        });
        const text = response.text?.trim();
        if (!text) {
            throw new Error('Empty Gemini response');
        }
        return text;
      }), 25000);

    try {
        let firstMessage = await requestFirstMessage(difficultyLevel === 'hard' ? MODEL_PRO : MODEL_FREE);
        if (
          isCannedConversationStub(firstMessage) ||
          (difficultyLevel === 'hard' && isHardOutputTooShort(firstMessage, 22, 130))
        ) {
          const retried = await requestFirstMessage(
            MODEL_PRO,
            `CRITICAL RETRY: Your previous reply was either a banned short stub or too brief. Write 2 full paragraphs (at least 4–6 detailed sentences, 40+ words) STRICTLY in ${isNonLang ? uiLangName : cleanSubject} with concrete details and engaging questions!`
          );
          if (retried && !isCannedConversationStub(retried)) {
            firstMessage = retried;
          }
        }
        return {
            id: crypto.randomUUID(), type: 'roleplay', originalSentence: scenario, targetTranslation: "", wordBank: [],
            difficultyLevel,
            roleplayData: { topic: scenario, messages: [{ role: 'model', text: firstMessage }], userTurn: true }
        };
    } catch (e) {
        if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        throw e;
    }
};

export const replyToRoleplay = async (
    history: RoleplayMessage[],
    userMessageText: string,
    subject: string,
    isMax: boolean,
    userLanguage: string = 'ru',
    subjectId: string = '',
    difficultyLevel: 'easy' | 'medium' | 'hard' = 'hard'
): Promise<RoleplayMessage> => {
    assertOnlineOrThrow();
    const cleanSubject = sanitizeSubjectName(subject);
    const sId = (subjectId || '').toLowerCase();
    const isRuUi = (userLanguage || 'ru').trim().toLowerCase() === 'ru';
    if (sId === 'tlh') {
        throw new Error(!isRuUi ? 'Roleplays are restricted for Beta Klingon!' : 'Roleplays ограничены для Бета-курса клингонского языка!');
    }
    const isNonLang = ['math', 'music', 'chess', 'coding', 'art', 'logic', 'physics', 'astronomy', 'finance'].includes(sId) || /матем|музык|шахмат|программ|рисован|каллиграф|логик|физик|астроном|финанс/i.test(subject);
    const uiLangName = getSpeakerLanguageName(userLanguage);
    const isArabic = sId === 'ar' || cleanSubject.toLowerCase().includes('араб') || cleanSubject.toLowerCase().includes('arabic');
    const isChuvash = sId === 'cv' || sId === 'rf-chuvash' || cleanSubject.toLowerCase().includes('чуваш') || cleanSubject.toLowerCase().includes('chuvash');

    const replyDepthRule = difficultyLevel === 'hard'
        ? 'Write a LONG, detailed, multi-line reply (4–6 rich complex sentences across 2 paragraphs separated by \\n\\n) with nuanced idioms, subordinate clauses, and thought-provoking follow-up questions. NEVER reply with only 1-2 short lines.'
        : difficultyLevel === 'medium'
        ? 'Write a well-structured reply (3–4 full sentences across 2 paragraphs separated by \\n\\n) with intermediate grammar and an engaging follow-up question.'
        : 'Write a clear, supportive reply (2–3 simple sentences) with a straightforward follow-up question.';

    const requestReply = async (preferredModel: string, extraRule: string = '') =>
      fetchWithTimeout(callGeminiWithRetry(async () => {
        const ai = createGenAiClient();
        const context = history.map(m => `${m.role}: ${m.text}`).join('\n');
        const roleInstruction = isNonLang
          ? `You are a knowledgeable ${cleanSubject} tutor. Respond directly to what the user said strictly in ${uiLangName}. ${replyDepthRule}${!isRuUi ? ' NEVER use Russian.' : ''}`
          : isChuvash
            ? `You are a warm, articulate Chuvash language tutor from Cheboksary. Reply in rich natural Chuvash (Чӑвашла) using letters Ӑ, Ӗ, Ҫ, Ӳ with translation in ${uiLangName} in parentheses. ${replyDepthRule}${!isRuUi ? ' NEVER use Russian.' : ''}`
            : isArabic
              ? `You are an articulate Arabic language tutor. Reply in rich natural Arabic with RTL formatting. If numbers, prices or counts are mentioned, use dual Arabic numerals: European/Western digits on the left and Eastern Arabic digits on the right (e.g. 1 / ١, 5 / ٥, 10 / ١٠). Do not break modern digits. ${replyDepthRule} If user made a mistake in Arabic, provide a detailed grammar correction in ${uiLangName}.${!isRuUi ? ' NEVER use Russian.' : ''}`
              : `You are a native tutor in ${cleanSubject}. Reply naturally, richly, and directly to what the user just said STRICTLY in ${cleanSubject}. ${replyDepthRule} STRICT PROHIBITION: NEVER respond with generic one-line English praise or canned filler; always develop the topic in depth in ${cleanSubject}. If the user made any grammar, tense, or vocabulary mistake, explain it thoroughly in "correction" (in ${uiLangName}${!isRuUi ? ', NEVER in Russian' : ''}).`;

        const prompt = `${context}\nUser: ${userMessageText}\n${roleInstruction}\n${DUOLINGO_FAMILY_SAFE_AI_RULE}${extraRule ? `\n${extraRule}` : ''}\nReturn valid JSON: { "text": "...", "correction": "..." }`;

        let response;
        try {
            response = await ai.models.generateContent({
                model: preferredModel,
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: { text: { type: Type.STRING }, correction: { type: Type.STRING } },
                        required: ["text"]
                    }
                }
            });
        } catch (primaryErr) {
            if (preferredModel === MODEL_PRO) {
                response = await ai.models.generateContent({
                    model: MODEL_FREE,
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: { text: { type: Type.STRING }, correction: { type: Type.STRING } },
                            required: ["text"]
                        }
                    }
                });
            } else {
                throw primaryErr;
            }
        }
        const raw = (response.text || '').trim();
        const parsed = extractJsonSafe<any>(raw, null);
        if (parsed && typeof parsed.text === 'string' && parsed.text.trim()) {
            return parsed;
        }
        return { text: raw };
      }), 25000);

    try {
         assertOnlineOrThrow();
         let data = await requestReply((isMax || difficultyLevel === 'hard') ? MODEL_PRO : MODEL_FREE);
         if (
           isCannedConversationStub(data?.text || '') ||
           (difficultyLevel === 'hard' && isHardOutputTooShort(data?.text || '', 20, 120))
         ) {
           const retried = await requestReply(
             MODEL_PRO,
             'CRITICAL RETRY: Your previous reply was too short or used a banned generic stub. Write 2 detailed paragraphs (4–6 rich sentences, 40+ words) directly engaging with the user message!'
           );
           if (retried?.text && !isCannedConversationStub(retried.text)) {
             data = retried;
           }
         }
         if (!data?.text) {
             throw new Error('Empty Gemini roleplay response');
         }
         const safeText = censorText(data.text, { source: 'roleplay', lang: userLanguage, recordAudit: false }).cleanText;
         const safeCorr = data.correction
           ? censorText(data.correction, { source: 'roleplay', lang: userLanguage, recordAudit: false }).cleanText
           : undefined;
         return { role: 'model', text: safeText, correction: safeCorr };
    } catch (e) {
        if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        throw e;
    }
};

const MINIMAL_PAIRS_BANK: Record<string, Array<{ wordA: string; wordB: string; diffRu: string; diffEn: string }>> = {
    eo: [
        { wordA: "ĉielo", wordB: "cielo", diffRu: "ĉielo [небо] (аффриката «ĉ» /ч/) против cielo [цель/мишень] (звук «c» /ц/).", diffEn: "ĉielo [sky] ('ĉ' /tʃ/) vs cielo [target/aim] ('c' /ts/)." },
        { wordA: "ŝipo", wordB: "sipo", diffRu: "ŝipo [корабль] (шипящая «ŝ» /ш/) против sipo [сифон] (свистящая «s» /с/).", diffEn: "ŝipo [ship] ('ŝ' /ʃ/) vs sipo [siphon] ('s' /s/)." },
        { wordA: "ĝardeno", wordB: "jardeno", diffRu: "ĝardeno [сад] (звонкая аффриката «ĝ» /дж/) против jardeno [ярды] (полугласный «j» /й/).", diffEn: "ĝardeno [garden] ('ĝ' /dʒ/) vs jardeno [yards] ('j' /j/)." },
        { wordA: "peco", wordB: "peso", diffRu: "peco [кусок, часть] (звук «c» /ц/) против peso [вес] (звук «s» /с/).", diffEn: "peco [piece] ('c' /ts/) vs peso [weight] ('s' /s/)." },
        { wordA: "koro", wordB: "korvo", diffRu: "koro [сердце] против korvo [ворон] — различие одного слога и согласного звука.", diffEn: "koro [heart] vs korvo [raven/crow]." },
        { wordA: "jaro", wordB: "ĉaro", diffRu: "jaro [год] (звук «j» /й/) против ĉaro [повозка] (звук «ĉ» /ч/).", diffEn: "jaro [year] ('j') vs ĉaro [cart] ('ĉ')." },
        { wordA: "lupo", wordB: "supo", diffRu: "lupo [волк] (звук «l») против supo [суп] (звук «s»).", diffEn: "lupo [wolf] ('l') vs supo [soup] ('s')." }
    ],
    id: [
        { wordA: "apel", wordB: "apel", diffRu: "В индонезийском «apel» с гласной /e/ означает яблоко, а с редуцированной /ə/ — построение/перекличку.", diffEn: "In Indonesian, 'apel' with /e/ is apple, while with /ə/ is roll call/assembly." },
        { wordA: "batu", wordB: "satu", diffRu: "batu [камень] (взрывной звонкий «b») против satu [один] (глухой щелевой «s»).", diffEn: "batu [stone] ('b') vs satu [one] ('s')." },
        { wordA: "pola", wordB: "pula", diffRu: "pola [узор/модель] (гласный «o») против pula [тоже/также] (гласный «u»).", diffEn: "pola [pattern] ('o') vs pula [too/also] ('u')." },
        { wordA: "mari", wordB: "mati", diffRu: "mari [давай/пойдём] (дрожащий «r») против mati [умереть/мёртвый] (взрывной «t»).", diffEn: "mari [come on] ('r') vs mati [dead] ('t')." },
        { wordA: "baca", wordB: "kaca", diffRu: "baca [читать] (звонкий «b») против kaca [стекло/зеркало] (глухой «k»).", diffEn: "baca [read] ('b') vs kaca [glass] ('k')." },
        { wordA: "kiri", wordB: "kira", diffRu: "kiri [лево] (конечный гласный «i») против kira [думать/считать] (гласный «a»).", diffEn: "kiri [left] ('i') vs kira [guess/think] ('a')." }
    ],
    es: [
        { wordA: "pero", wordB: "perro", diffRu: "pero [но] (краткий альвеолярный удар «r») против perro [собака] (яркая раскатистая вибрация «rr»).", diffEn: "pero [but] (single flap 'r') vs perro [dog] (trilled 'rr')." },
        { wordA: "caro", wordB: "carro", diffRu: "caro [дорогой] (одинарная «r») против carro [автомобиль/телега] (двойная «rr»).", diffEn: "caro [expensive] ('r') vs carro [car] ('rr')." },
        { wordA: "casa", wordB: "caza", diffRu: "casa [дом] (альвеолярный [s]) против caza [охота] (межзубный [θ] в Испании).", diffEn: "casa [house] ('s') vs caza [hunt] ('z' /θ/ in Castilian)." },
        { wordA: "peso", wordB: "beso", diffRu: "peso [вес] (глухой [p]) против beso [поцелуй] (звонкий [b]).", diffEn: "peso [weight] ('p') vs beso [kiss] ('b')." },
        { wordA: "año", wordB: "amo", diffRu: "año [год] (палатальный носовой «ñ» /ɲ/) против amo [хозяин/люблю] (губной «m»).", diffEn: "año [year] ('ñ' /ɲ/) vs amo [master/I love] ('m')." },
        { wordA: "cero", wordB: "cerro", diffRu: "cero [ноль] (краткая «r») против cerro [холм] (долгая раскатистая «rr»).", diffEn: "cero [zero] ('r') vs cerro [hill] ('rr')." }
    ],
    it: [
        { wordA: "casa", wordB: "cassa", diffRu: "casa [дом] (одинарная согласная «s») против cassa [касса/ящик] (удвоенная напряженная «ss»).", diffEn: "casa [house] (single 's') vs cassa [cashbox/crate] (geminate 'ss')." },
        { wordA: "note", wordB: "notte", diffRu: "note [ноты] (одинарный звук «t») против note [ночь] (удвоенный смычный звук «tt»).", diffEn: "note [musical notes] ('t') vs notte [night] ('tt')." },
        { wordA: "caro", wordB: "carro", diffRu: "caro [дорогой] (одинарная «r») против carro [повозка] (двойная «rr»).", diffEn: "caro [dear/expensive] ('r') vs carro [cart] ('rr')." },
        { wordA: "sete", wordB: "sette", diffRu: "sete [жажда] (одинарная «t») против sette [семь] (удвоенная «tt»).", diffEn: "sete [thirst] ('t') vs sette [seven] ('tt')." },
        { wordA: "pala", wordB: "palla", diffRu: "pala [лопата] (одинарная «l») против palla [мяч] (удвоенная «ll»).", diffEn: "pala [shovel] ('l') vs palla [ball] ('ll')." },
        { wordA: "rosa", wordB: "rossa", diffRu: "rosa [роза] (звонкая одиночная «s») против rossa [красная] (глухая удвоенная «ss»).", diffEn: "rosa [rose] (single 's') vs rossa [red fem.] (geminate 'ss')." }
    ],
    en: [
        { wordA: "ship", wordB: "sheep", diffRu: "ship [корабль] (краткий расслабленный [ɪ]) против sheep [овца] (долгий напряжённый [iː]).", diffEn: "ship (short lax /ɪ/) vs sheep (long tense /iː/)." },
        { wordA: "bit", wordB: "beat", diffRu: "bit [кусочек] (краткий звук [ɪ]) против beat [бить/ритм] (долгий гласный [iː]).", diffEn: "bit (short /ɪ/) vs beat (long /iː/)." },
        { wordA: "bed", wordB: "bad", diffRu: "bed [кровать] (гласный среднего подъема [e]) против bad [плохой] (широкий открытый [æ]).", diffEn: "bed (mid /e/) vs bad (open /æ/)." },
        { wordA: "tree", wordB: "three", diffRu: "tree [дерево] (взрывной альвеолярный [t]) против three [три] (глухой межзубный [θ]).", diffEn: "tree ('t') vs three ('th' /θ/)." },
        { wordA: "live", wordB: "leave", diffRu: "live [жить] (краткий [ɪ]) против leave [уходить] (долгий [iː]).", diffEn: "live (/lɪv/) vs leave (/liːv/)." },
        { wordA: "desk", wordB: "disk", diffRu: "desk [письменный стол] (гласный [e]) против disk [диск] (гласный [ɪ]).", diffEn: "desk (/e/) vs disk (/ɪ/)." }
    ],
    de: [
        { wordA: "bitten", wordB: "bieten", diffRu: "bitten [просить] (краткий [ɪ]) против bieten [предлагать] (долгий [iː]).", diffEn: "bitten (short /ɪ/) vs bieten (long /iː/)." },
        { wordA: "Stadt", wordB: "Staat", diffRu: "Stadt [город] (краткий открытый [a]) против Staat [государство] (долгий [aː]).", diffEn: "Stadt (short /a/) vs Staat (long /aː/)." },
        { wordA: "Miete", wordB: "Mitte", diffRu: "Miete [аренда] (долгий [iː]) против Mitte [середина] (краткий [ɪ]).", diffEn: "Miete (long /iː/) vs Mitte (short /ɪ/)." },
        { wordA: "Schule", wordB: "Schwüle", diffRu: "Schule [школа] (гласный [uː]) против Schwüle [духота] (умлаут [yː]).", diffEn: "Schule (/uː/) vs Schwüle (/yː/)." }
    ],
    fr: [
        { wordA: "poisson", wordB: "poison", diffRu: "poisson [рыба] (глухой согласный [s]) против poison [яд] (звонкий согласный [z]).", diffEn: "poisson [fish] (voiceless /s/) vs poison [poison] (voiced /z/)." },
        { wordA: "vin", wordB: "vent", diffRu: "vin [вино] (носовой гласный [ɛ̃]) против vent [ветер] (носовой гласный [ɑ̃]).", diffEn: "vin [wine] (nasal /ɛ̃/) vs vent [wind] (nasal /ɑ̃/)." },
        { wordA: "dessus", wordB: "dessous", diffRu: "dessus [наверху/над] (передний огубленный [y]) против dessous [внизу/под] (задний огубленный [u]).", diffEn: "dessus [above] (/y/) vs dessous [below] (/u/)." },
        { wordA: "rose", wordB: "rousse", diffRu: "rose [роза] (звонкий [z]) против rousse [рыжая] (глухой [s]).", diffEn: "rose (/z/) vs rousse (/s/)." }
    ],
    ru: [
        { wordA: "лук", wordB: "луг", diffRu: "«лук» (овощ/оружие) и «луг» (поляна) — оглушение звонкого согласного на конце слова в русском языке.", diffEn: "«лук» (onion/bow) vs «луг» (meadow) — terminal devoicing in Russian." },
        { wordA: "плод", wordB: "плот", diffRu: "«плод» (фрукт/результат) и «плот» (деревянный настил на воде) — парные по глухости-звонкости звуки.", diffEn: "«плод» (fruit) vs «плот» (raft) — voiced/voiceless pair." },
        { wordA: "мел", wordB: "мель", diffRu: "«мел» (твердый звук «л») против «мель» (мягкий звук «ль»).", diffEn: "«мел» (chalk, hard 'l') vs «мель» (shoal, soft 'l')." },
        { wordA: "быть", wordB: "бить", diffRu: "«быть» (твердый губной «б» и звук «ы») против «бить» (мягкий «б'» и гласный «и»).", diffEn: "«быть» (to be, hard 'b') vs «бить» (to hit, soft 'b')." }
    ],
    pt: [
        { wordA: "avô", wordB: "avó", diffRu: "avô [дедушка] (закрытое «ô» /o/) против avó [бабушка] (открытое «ó» /ɔ/).", diffEn: "avô [grandfather] (closed /o/) vs avó [grandmother] (open /ɔ/)." },
        { wordA: "pão", wordB: "pau", diffRu: "pão [хлеб] (носовой дифтонг «ão») против pau [палка] (чистый дифтонг «au»).", diffEn: "pão [bread] (nasal /ɐ̃w̃/) vs pau [stick] (oral /aw/)." },
        { wordA: "sede", wordB: "cede", diffRu: "sede [жажда/штаб] и cede [уступает] — тонкое различие закрытого/открытого гласного и ударения.", diffEn: "sede [thirst] vs cede [yields]." }
    ],
    tr: [
        { wordA: "kar", wordB: "kâr", diffRu: "kar [снег] (краткое твердое «k») против kâr [прибыль] (смягчённое «k» и долгий гласный).", diffEn: "kar [snow] vs kâr [profit] (palatalized 'k')." },
        { wordA: "on", wordB: "ön", diffRu: "on [десять] (гласный заднего ряда «o») против ön [перед] (огубленный передний «ö»).", diffEn: "on [ten] ('o') vs ön [front] ('ö')." },
        { wordA: "kız", wordB: "kıs", diffRu: "kız [девочка] (звонкое «z») против kıs [укороти] (глухое «s»).", diffEn: "kız [girl] ('z') vs kıs [shorten] ('s')." }
    ],
    ar: [
        { wordA: "كلب", wordB: "قلب", diffRu: "كلب [собака] (мягкое «ك» /k/) против قلب [сердце] (глубокий увулярный «ق» /q/).", diffEn: "كلب [dog] (/k/) vs قلب [heart] (uvular /q/)." },
        { wordA: "تين", wordB: "طين", diffRu: "تين [инжир] (обычный «ت» /t/) против طين [глина] (эмфатический «ط» /tˤ/).", diffEn: "تين [fig] (plain /t/) vs طين [clay] (emphatic /tˤ/)." },
        { wordA: "سيف", wordB: "صيف", diffRu: "سيف [меч] (обычный «س» /s/) против صيف [лето] (эмфатический «ص» /sˤ/).", diffEn: "سيف [sword] (/s/) vs صيف [summer] (/sˤ/)." }
    ],
    zh: [
        { wordA: "妈 (mā)", wordB: "马 (mǎ)", diffRu: "mā [мама] (1-й ровный высокий тон) против mǎ [лошадь] (3-й нисходяще-восходящий тон).", diffEn: "mā [mother] (1st tone) vs mǎ [horse] (3rd tone)." },
        { wordA: "买 (mǎi)", wordB: "卖 (mài)", diffRu: "mǎi [покупать] (3-й тон) против mài [продавать] (4-й резкий падающий тон).", diffEn: "mǎi [buy] (3rd tone) vs mài [sell] (4th tone)." },
        { wordA: "是 (shì)", wordB: "十 (shí)", diffRu: "shì [быть] (4-й падающий тон) против shí [десять] (2-й восходящий тон).", diffEn: "shì [be] (4th tone) vs shí [ten] (2nd tone)." }
    ],
    ja: [
        { wordA: "おばさん", wordB: "おばあさん", diffRu: "おばさん [тётя] (краткий гласный «а») против おばあさん [бабушка] (долгий гласный «аа»).", diffEn: "obasan [aunt] (short vowel) vs obaasan [grandmother] (long vowel)." },
        { wordA: "きて", wordB: "きって", diffRu: "きて [приходи] (одиночный «t») против きって [почтовая марка] (удвоенный смычный «tt» с паузой).", diffEn: "kite [come] vs kitte [stamp] (geminate 'tt')." },
        { wordA: "はし", wordB: "はしご", diffRu: "はし [палочки/мост] (высота тона) против はしご [лестница] (добавочный слог).", diffEn: "hashi [chopsticks/bridge] vs hashigo [ladder]." }
    ],
    ko: [
        { wordA: "불", wordB: "뿔", diffRu: "불 [огонь] (простой «ㅂ») против 뿔 [рог] (напряжённый удвоенный «ㅃ»).", diffEn: "불 [fire] (plain ㅂ) vs 뿔 [horn] (tense ㅃ)." },
        { wordA: "달", wordB: "탈", diffRu: "달 [луна] (простой «ㄷ») против 탈 [маска] (придыхательный «ㅌ»).", diffEn: "달 [moon] (plain ㄷ) vs 탈 [mask] (aspirated ㅌ)." },
        { wordA: "방", wordB: "빵", diffRu: "방 [комната] (простой «ㅂ») против 빵 [хлеб] (напряжённый «ㅃ»).", diffEn: "방 [room] (ㅂ) vs 빵 [bread] (ㅃ)." }
    ],
    cv: [
        { wordA: "ҫӑкӑр", wordB: "сакӑр", diffRu: "ҫӑкӑр [хлеб] (мягкий шипящий «ҫ» /ɕ/) против сакӑр [восемь] (твёрдый «с» /s/).", diffEn: "ҫӑкӑр [bread] ('ҫ') vs сакӑр [eight] ('с')." },
        { wordA: "кӳрӗ", wordB: "курӗ", diffRu: "кӳрӗ [сосед] (передний гласный «ӳ» /y/) против курӗ [увидит] (задний «у» /u/).", diffEn: "кӳрӗ [neighbor] ('ӳ') vs курӗ [will see] ('у')." },
        { wordA: "тӑр", wordB: "тур", diffRu: "тӑр [стой] (редуцированный «ӑ») против тур [бог/ветка] (полный «у»).", diffEn: "тӑр [stand] ('ӑ') vs тур ('у')." }
    ],
    uk: [
        { wordA: "кіт", wordB: "кит", diffRu: "кіт [кот] (мягкий «і») против кит [кит] (глубокий передне-средний «и»).", diffEn: "кіт [cat] (/i/) vs кит [whale] (/ɪ/)." },
        { wordA: "синій", wordB: "сильний", diffRu: "синій [синий] против сильний [сильный] — разница в согласном «л».", diffEn: "синій [blue] vs сильний [strong]." }
    ],
    kk: [
        { wordA: "қала", wordB: "қалы", diffRu: "қала [город] (конечный «а») против қалы [ковёр] (конечный «ы»).", diffEn: "қала [city] vs қалы [carpet]." },
        { wordA: "көз", wordB: "сөз", diffRu: "көз [глаз] (начальный «к») против сөз [слово] (начальный «с»).", diffEn: "көз [eye] vs сөз [word]." }
    ],
    pl: [
        { wordA: "kura", wordB: "góra", diffRu: "kura [курица] (глухой «k») против góra [гора] (звонкий «g», «ó» звучит как /u/).", diffEn: "kura [hen] ('k') vs góra [mountain] ('g')." },
        { wordA: "proszę", wordB: "prosie", diffRu: "proszę [пожалуйста] (носовой «ę» / шипящая «sz») против prosie [поросёнок].", diffEn: "proszę [please] vs prosie [piglet]." }
    ],
    hu: [
        { wordA: "kor", wordB: "kór", diffRu: "kor [возраст] (краткий «o») против kór [болезнь] (долгий «ó»).", diffEn: "kor [age] (short 'o') vs kór [disease] (long 'ó')." },
        { wordA: "örül", wordB: "őrül", diffRu: "örül [радуется] (краткий «ö») против őrül [сходит с ума] (долгий «ő»).", diffEn: "örül (short 'ö') vs őrül (long 'ő')." }
    ],
    fi: [
        { wordA: "tuli", wordB: "tuuli", diffRu: "tuli [огонь] (краткий «u») против tuuli [ветер] (долгий «uu»).", diffEn: "tuli [fire] (short 'u') vs tuuli [wind] (long 'uu')." },
        { wordA: "tapa", wordB: "tappa", diffRu: "tapa [привычка] (одиночный «p») против tappa [убить] (долгий «pp»).", diffEn: "tapa [habit] ('p') vs tappa ('pp')." }
    ],
    he: [
        { wordA: "קר", wordB: "כר", diffRu: "קר [холодный] и כר [подушка] — исторически разная артикуляция «ק» и «כ».", diffEn: "קר [cold] vs כר [pillow]." }
    ],
    hi: [
        { wordA: "पल", wordB: "फल", diffRu: "पल [мгновение] (непридыхательный «प» /p/) против फल [фрукт] (придыхательный «फ» /pʰ/).", diffEn: "पल [moment] (unaspirated /p/) vs फल [fruit] (aspirated /pʰ/)." }
    ],
    tlh: [
        { wordA: "Qapla’", wordB: "qaH", diffRu: "Qapla’ [успех!] (увулярная аффриката «Q» /q͡χ/) против qaH [сэр] (глухой взрывной «q» /qʰ/).", diffEn: "Qapla’ [success!] (uvular affricate Q /q͡χ/) vs qaH [sir] (uvular stop q /qʰ/)." },
        { wordA: "HoD", wordB: "ghom", diffRu: "HoD [капитан] (глухой хриплый «H» /x/) против ghom [группа] (звонкий фрикативный «gh» /ɣ/).", diffEn: "HoD [captain] (voiceless H /x/) vs ghom [group] (voiced gh /ɣ/)." },
        { wordA: "tlhIngan", wordB: "tI", diffRu: "tlhIngan [клингон] (латеральная аффриката «tlh» /t͡ɬʰ/) против tI [растение] (взрывной «t» /tʰ/).", diffEn: "tlhIngan [Klingon] (lateral affricate tlh /t͡ɬʰ/) vs tI [plant] (plain t /tʰ/)." },
        { wordA: "Duj", wordB: "juH", diffRu: "Duj [корабль] (ретрофлексный «D» /ɖ/) против juH [дом] (аффриката «j» /d͡ʒ/).", diffEn: "Duj [ship] (retroflex D /ɖ/) vs juH [home] (affricate j /d͡ʒ/)." },
        { wordA: "SoH", wordB: "choH", diffRu: "SoH [ты] (ретрофлексный «S» /ʂ/) против choH [изменение] (аффриката «ch» /t͡ʃ/).", diffEn: "SoH [you] (retroflex S /ʂ/) vs choH [change] (affricate ch /t͡ʃ/)." }
    ],
    cu: [
        { wordA: "мї́ръ", wordB: "ми́ръ", diffRu: "мї́ръ [вселенная / космос через і-десятеричное] против ми́ръ [покой / тишина через и-восьмеричное].", diffEn: "мї́ръ [world] vs ми́ръ [peace]." },
        { wordA: "вѣ́ра", wordB: "мѣ́ра", diffRu: "вѣ́ра [вера] против мѣ́ра [мера] — различие начальных согласных в/м перед гласным ять «ѣ».", diffEn: "вѣ́ра [faith] vs мѣ́ра [measure]." },
        { wordA: "свѣ́тъ", wordB: "совѣ́тъ", diffRu: "свѣ́тъ [свет] (односложное со стечением с-в) против совѣ́тъ [совет] (двусложное с полногласием «со»).", diffEn: "свѣ́тъ [light] vs совѣ́тъ [counsel]." },
        { wordA: "мѫ́ка", wordB: "мꙋ́ка", diffRu: "старослав. мѫ́ка [страдание через юс большой Ѫ / *ǫ] против мꙋ́ка [через ꙋ / у].", diffEn: "OCS мѫ́ка [torment, nasal *ǫ] vs мꙋ́ка [oral u]." },
        { wordA: "гра́дъ", wordB: "го́родъ", diffRu: "неполногласие гра́дъ (старослав. / ц.-слав. из праслав. *gordъ) против полногласия го́родъ.", diffEn: "OCS/CS гра́дъ vs East Slavic го́родъ (from *gordъ)." }
    ]
};

const getCuratedIllusion = (subject: string, subjectId: string, userLanguage: string = 'ru'): { soundText: string; optionA: string; optionB: string; correctOption: 'A' | 'B'; explanation: string } => {
    const sId = (subjectId || '').toLowerCase();
    const sName = sanitizeSubjectName(subject).toLowerCase();
    const isRuUi = (userLanguage || 'ru').trim().toLowerCase() === 'ru';

    let langKey = '';
    if (MINIMAL_PAIRS_BANK[sId]) langKey = sId;
    else if (sId === 'cu' || sName.includes('church slavonic') || sName.includes('церковнослав')) langKey = 'cu';
    else if (sId === 'tlh' || sName.includes('klingon') || sName.includes('клингон')) langKey = 'tlh';
    else if (sId === 'rf-chuvash' || sId === 'cv' || sName.includes('чуваш') || sName.includes('chuvash')) langKey = 'cv';
    else if (sId.includes('eo') || sName.includes('esperanto') || sName.includes('эсперанто')) langKey = 'eo';
    else if (sId.includes('id') || sName.includes('indones') || sName.includes('индонез')) langKey = 'id';
    else if (sId.includes('es') || sName.includes('span') || sName.includes('испан')) langKey = 'es';
    else if (sId.includes('it') || sName.includes('ital') || sName.includes('италь')) langKey = 'it';
    else if (sId.includes('de') || sName.includes('german') || sName.includes('немец')) langKey = 'de';
    else if (sId.includes('fr') || sName.includes('french') || sName.includes('франц')) langKey = 'fr';
    else if (sId.includes('pt') || sName.includes('portug') || sName.includes('португ')) langKey = 'pt';
    else if (sId.includes('tr') || sName.includes('turk') || sName.includes('турец')) langKey = 'tr';
    else if (sId.includes('ar') || sName.includes('arab') || sName.includes('араб')) langKey = 'ar';
    else if (sId.includes('zh') || sName.includes('chin') || sName.includes('китай')) langKey = 'zh';
    else if (sId.includes('ja') || sName.includes('japan') || sName.includes('япон')) langKey = 'ja';
    else if (sId.includes('ko') || sName.includes('korea') || sName.includes('корей')) langKey = 'ko';
    else if (sId.includes('uk') || sName.includes('ukrain') || sName.includes('украин')) langKey = 'uk';
    else if (sId.includes('kk') || sName.includes('kazakh') || sName.includes('казах')) langKey = 'kk';
    else if (sId.includes('pl') || sName.includes('polish') || sName.includes('польск')) langKey = 'pl';
    else if (sId.includes('hu') || sName.includes('hungar') || sName.includes('венгер')) langKey = 'hu';
    else if (sId.includes('fi') || sName.includes('finn') || sName.includes('финск')) langKey = 'fi';
    else if (sId.includes('he') || sName.includes('hebrew') || sName.includes('иврит')) langKey = 'he';
    else if (sId.includes('hi') || sName.includes('hindi') || sName.includes('хинди')) langKey = 'hi';
    else if (sId.includes('ru') || sId.startsWith('rf-') || sName.includes('russ') || sName.includes('русск')) langKey = 'ru';
    else langKey = 'en';

    const pairs = MINIMAL_PAIRS_BANK[langKey] || MINIMAL_PAIRS_BANK.en;
    const item = pairs[Math.floor(Math.random() * pairs.length)];

    const chooseA = Math.random() < 0.5;
    const swapOptions = Math.random() < 0.5;

    const optA = swapOptions ? item.wordB : item.wordA;
    const optB = swapOptions ? item.wordA : item.wordB;
    const correctOption: 'A' | 'B' = chooseA ? 'A' : 'B';
    const soundText = correctOption === 'A' ? optA : optB;

    return {
        soundText,
        optionA: optA,
        optionB: optB,
        correctOption,
        explanation: isRuUi ? item.diffRu : (item.diffEn || item.diffRu)
    };
};

export const generateIllusion = async (subject: string, subjectId: string, userLanguage: string = 'ru'): Promise<Exercise> => {
    assertOnlineOrThrow();
    const cleanSubject = sanitizeSubjectName(subject);
    const uiCode = (userLanguage || 'ru').trim().toLowerCase();
    const isRuUi = uiCode === 'ru' || uiCode === 'russian';
    const uiLangName = getSpeakerLanguageName(userLanguage);
    try {
        const data = await fetchWithTimeout(callGeminiWithRetry(async () => {
            const ai = createGenAiClient();
            const response = await ai.models.generateContent({
                model: MODEL_FREE,
                contents: `Generate a challenging Minimal Pair auditory discrimination exercise for a student learning ${cleanSubject} (code: ${subjectId}).
IMPORTANT RULES:
- NEVER use dummy, placeholder, or generic words like "Test", "Toast", "Sample", or "Hello".
- Provide two real, authentic words in ${cleanSubject} that sound very similar (minimal pair, e.g. vowel length, single vs double consonant, or subtle phoneme contrast).
- Choose one of them as 'soundText' (which the audio will pronounce).
- Set 'optionA' and 'optionB' to the two words.
- Set 'correctOption' to "A" or "B" depending on which one matches 'soundText'.
- Provide a helpful, clear linguistic explanation STRICTLY in ${uiLangName} highlighting the acoustic difference to listen for.${!isRuUi ? ' NEVER write any Russian words in "explanation".' : ''}
Return valid JSON.`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: { soundText: { type: Type.STRING }, optionA: { type: Type.STRING }, optionB: { type: Type.STRING }, correctOption: { type: Type.STRING }, explanation: { type: Type.STRING } },
                        required: ["soundText", "optionA", "optionB", "correctOption", "explanation"]
                    }
                }
            });
            return extractJsonSafe<any>(response.text || '', {});
        }), 12000);

        const badWordRegex = /^(test|toast|sample|hello|dummy)$/i;
        if (!data || !data.soundText || !data.optionA || !data.optionB || badWordRegex.test(String(data.soundText)) || badWordRegex.test(String(data.optionA)) || badWordRegex.test(String(data.optionB))) {
            const curated = getCuratedIllusion(cleanSubject, subjectId, userLanguage);
            return { id: crypto.randomUUID(), type: 'illusion', originalSentence: "Sound Illusion", targetTranslation: "", wordBank: [], illusionData: curated };
        }

        const isCyrillicUi = ['ru', 'kk', 'uk', 'be', 'ky', 'tg', 'cu'].includes(uiCode);
        const rawExpl = String(data.explanation || '').trim();
        const validCorrect: 'A' | 'B' = (data.correctOption === 'B' || data.correctOption === 'b') ? 'B' : 'A';
        const safeExpl = (!isCyrillicUi && /[А-Яа-яЁё]/.test(rawExpl)) || !rawExpl
          ? getCuratedIllusion(cleanSubject, subjectId, userLanguage).explanation
          : rawExpl;
        return {
            id: crypto.randomUUID(),
            type: 'illusion',
            originalSentence: "Sound Illusion",
            targetTranslation: "",
            wordBank: [],
            illusionData: {
                soundText: String(data.soundText),
                optionA: String(data.optionA),
                optionB: String(data.optionB),
                correctOption: validCorrect,
                explanation: safeExpl || (isRuUi ? "Обратите внимание на тонкие различия в произношении звуков." : "Pay close attention to the subtle phonetic contrast.")
            }
        };
    } catch (e) {
        if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        throw e instanceof Error ? e : new Error(isRuUi ? 'Ошибка генерации звуковой иллюзии' : 'Sound illusion generation failed');
    }
};

export const getFallbackCharForLanguage = (subjectId: string): string => {
  const sId = (subjectId || '').toLowerCase();
  if (sId === 'eo') {
    const chars = ['ĉ', 'ĝ', 'ĥ', 'ĵ', 'ŝ', 'ŭ', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V', 'Z'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'id' || sId === 'la' || sId === 'hv' || sId === 'nl') {
    const chars = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'tlh') {
    const chars = ['Q', 'q', 'D', 'H', 'j', 'l', 'm', 'n', 'p', 'r', 'S', 't', 'v', 'w', 'y'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'es') {
    const chars = ['Ñ', 'Á', 'É', 'Í', 'Ó', 'Ú', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V', 'Z'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'pt') {
    const chars = ['Ã', 'Õ', 'Ç', 'Á', 'É', 'Ó', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V', 'Z'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'tr') {
    const chars = ['Ç', 'Ğ', 'İ', 'Ö', 'Ş', 'Ü', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V', 'Y', 'Z'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'pl') {
    const chars = ['Ą', 'Ć', 'Ę', 'Ł', 'Ń', 'Ó', 'Ś', 'Ź', 'Ż', 'A', 'B', 'C', 'D', 'E', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'W', 'Z'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'hu') {
    const chars = ['Á', 'É', 'Í', 'Ó', 'Ö', 'Ő', 'Ú', 'Ü', 'Ű', 'A', 'B', 'C', 'D', 'E', 'G', 'K', 'L', 'M', 'N', 'S', 'T', 'V', 'Z'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'fi' || sId === 'sv' || sId === 'no') {
    const chars = ['Ä', 'Ö', 'Å', 'Ø', 'Æ', 'A', 'B', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V', 'Y'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'is') {
    const chars = ['Þ', 'Ð', 'Æ', 'Ö', 'Á', 'É', 'Í', 'Ó', 'Ú', 'Ý', 'A', 'B', 'D', 'E', 'F', 'G', 'H', 'I', 'K', 'L', 'M', 'N', 'O', 'R', 'S', 'T'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'it') {
    const chars = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'Z'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'de') {
    const chars = ['Ä', 'Ö', 'Ü', 'ß', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V', 'W', 'Z'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'fr') {
    const chars = ['É', 'È', 'Ç', 'À', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V', 'Z'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'cv' || sId === 'rf-chuvash') {
    const chars = ['Ӑ', 'Ӗ', 'Ҫ', 'Ӳ', 'А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З', 'И', 'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ф', 'Х', 'Ц', 'Ч', 'Ш', 'Щ', 'Э', 'Ю', 'Я'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'kk') {
    const chars = ['Ә', 'Ғ', 'Қ', 'Ң', 'Ө', 'Ұ', 'Ү', 'Һ', 'І', 'А', 'Б', 'Д', 'Е', 'Ж', 'К', 'Л', 'М', 'Н', 'О', 'Р', 'С', 'Т'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'uk') {
    const chars = ['Є', 'І', 'Ї', 'Ґ', 'А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З', 'И', 'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'cu') {
    const chars = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'Ѕ', 'З', 'И', 'І', 'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'Ꙋ', 'Ф', 'Х', 'Ѡ', 'Ц', 'Ч', 'Ш', 'Щ', 'Ъ', 'Ы', 'Ь', 'Ѣ', 'Ю', 'Ꙗ', 'Ѧ', 'Ѳ', 'Ѵ'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'ru' || sId === 'be' || sId === 'uz' || sId.startsWith('rf-')) {
    const chars = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З', 'И', 'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ф', 'Х', 'Ц', 'Ч', 'Ш', 'Щ', 'Э', 'Ю', 'Я'];
    return chars[Math.floor(Math.random() * chars.length)];
  }
  if (sId === 'zh') return ['人', '口', '日', '月', '水', '火', '木', '金', '土'][Math.floor(Math.random() * 9)];
  if (sId === 'ja') return ['あ', 'い', 'う', 'え', 'お', 'か', 'き', 'く', 'け', 'こ', 'さ', 'し', 'す', 'せ', 'そ'][Math.floor(Math.random() * 15)];
  if (sId === 'ko') return ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'][Math.floor(Math.random() * 14)];
  if (sId === 'ar') return ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي'][Math.floor(Math.random() * 28)];
  if (sId === 'he' || sId === 'yi') return ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ', 'ק', 'ר', 'ש', 'ת'][Math.floor(Math.random() * 22)];
  if (sId === 'el') return ['Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ζ', 'Η', 'Θ', 'Ι', 'Κ', 'Λ', 'Μ', 'Ν', 'Ξ', 'Ο', 'Π', 'Ρ', 'Σ', 'Τ', 'Υ', 'Φ', 'Χ', 'Ψ', 'Ω'][Math.floor(Math.random() * 24)];
  if (sId === 'hi') return ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'क', 'ख', 'ग', 'घ', 'च', 'ज', 'त', 'द', 'न', 'प', 'ब', 'म', 'र', 'ल', 'स', 'ह'][Math.floor(Math.random() * 22)];
  if (sId === 'th') return ['ก', 'ข', 'ค', 'ง', 'จ', 'ช', 'ด', 'ต', 'น', 'บ', 'ป', 'ม', 'ย', 'ร', 'ล', 'ว', 'ส', 'ห', 'อ'][Math.floor(Math.random() * 19)];
  if (sId === 'math') return ['∑', 'π', '∞', 'Δ', '√', '∫', '≈', '≠'][Math.floor(Math.random() * 8)];
  if (sId === 'music') return ['𝄞', '♪', '♫', '♩', '♭', '♯'][Math.floor(Math.random() * 6)];
  if (sId === 'chess') return ['♔', '♕', '♖', '♗', '♘', '♙'][Math.floor(Math.random() * 6)];

  const latinChars = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
  return latinChars[Math.floor(Math.random() * latinChars.length)];
};

export const generateDrawing = async (
    subject: string,
    subjectId: string,
    specificChar?: string,
    userLanguage: string = 'ru',
    difficultyLevel: 'easy' | 'medium' | 'hard' = 'hard'
): Promise<Exercise> => {
    const cleanSubject = sanitizeSubjectName(subject);
    const uiLangName = getSpeakerLanguageName(userLanguage);
    const isArtCourse = subjectId === 'art' || /рисован|каллиграф|art|calligraph/i.test(cleanSubject);
    const artPool = difficultyLevel === 'hard'
      ? ['永', '龍', 'Φ', 'Ω', 'Ж', 'Щ', '𝄞', '♾']
      : difficultyLevel === 'medium'
      ? ['桜', '山', '川', 'А', 'Д', 'Δ', '☆']
      : ['○', '△', '◇', 'A', 'S', 'О', 'Л'];

    const buildOfflineDrawingExercise = (): Exercise => {
      const char = specificChar
        ? String(specificChar).trim()
        : isArtCourse
        ? artPool[Math.floor(Math.random() * artPool.length)]
        : getFallbackCharForLanguage(subjectId);
      const instr = userLanguage === 'ru'
        ? difficultyLevel === 'hard'
          ? `Офлайн-письмо (Сложный): аккуратно выведите символ «${char}» с соблюдением нажима, наклона и пропорций штрихов.`
          : difficultyLevel === 'medium'
          ? `Офлайн-письмо (Средний): нарисуйте знак «${char}» по порядку основных штрихов.`
          : `Офлайн-письмо (Лёгкий): обведите или напишите букву/символ «${char}».`
        : difficultyLevel === 'hard'
        ? `Offline Writing (Hard): carefully draw "${char}" following stroke balance and proportion.`
        : `Offline Writing: draw the character "${char}".`;
      return {
        id: crypto.randomUUID(),
        type: 'drawing',
        originalSentence: isArtCourse ? `Calligraphy: ${char}` : 'Draw',
        targetTranslation: '',
        wordBank: [],
        difficultyLevel,
        isCached: true,
        drawingData: { character: char, instruction: instr },
      };
    };

    if (!isAppOnlineNow()) {
      return buildOfflineDrawingExercise();
    }

    const diffHint = difficultyLevel === 'hard'
      ? 'Write a detailed 2–3 line calligraphic technique instruction describing brush pressure, stroke angle, entry/exit flourishes, and balance.'
      : difficultyLevel === 'medium'
      ? 'Write a clear 1–2 line drawing/calligraphy instruction mentioning stroke order and proportion.'
      : 'Write a concise, friendly 1-line tracing instruction.';

    try {
        const prompt = isArtCourse
            ? `Generate an Art & Calligraphy drawing/brushwork challenge (difficulty: ${difficultyLevel}). Return JSON with "character" (single expressive calligraphic symbol, kanji, ornate letter, or geometric art motif${specificChar ? `, specifically "${specificChar}"` : ''}) and "instruction" (strictly in ${uiLangName}; ${diffHint}).`
            : specificChar
            ? `Generate a writing challenge for the character "${specificChar}" in ${cleanSubject} (difficulty: ${difficultyLevel}). Give the instruction strictly in ${uiLangName}. ${diffHint} Return JSON.`
            : `Generate a writing challenge for a random letter or character authentic to ${cleanSubject} (code: ${subjectId}, difficulty: ${difficultyLevel}). NEVER output generic test strings like "Test A" or "Test". Return JSON with "character" (single letter/symbol in ${cleanSubject}) and "instruction" (strictly in ${uiLangName}; ${diffHint}).`;

        const data = await fetchWithTimeout(callGeminiWithRetry(async () => {
            const ai = createGenAiClient();
            const response = await ai.models.generateContent({
                model: difficultyLevel === 'hard' ? MODEL_PRO : MODEL_FREE,
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: { character: { type: Type.STRING }, instruction: { type: Type.STRING } },
                        required: ["character", "instruction"]
                    }
                }
            });
            return extractJsonSafe<any>(response.text || '', {});
        }), 12000);

        let character = specificChar ? String(specificChar) : String(data?.character || '').trim();
        let instruction = String(data?.instruction || '').trim();

        if (!character || /^test(\s*a)?$/i.test(character)) {
            character = isArtCourse
              ? artPool[Math.floor(Math.random() * artPool.length)]
              : getFallbackCharForLanguage(subjectId);
            instruction = userLanguage === 'ru'
              ? `Нарисуйте каллиграфический символ: ${character}`
              : `Draw the character: ${character}`;
        }
        if (!instruction) {
            instruction = userLanguage === 'ru'
              ? `Нарисуйте символ: ${character}`
              : `Draw the character: ${character}`;
        }

        return {
          id: crypto.randomUUID(),
          type: 'drawing',
          originalSentence: isArtCourse ? `Calligraphy: ${character}` : "Draw",
          targetTranslation: "",
          wordBank: [],
          difficultyLevel,
          drawingData: { character, instruction }
        };
    } catch (e) {
        if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        throw e instanceof Error ? e : new Error('Ошибка загрузки задания для письма');
    }
};

export const checkDrawing = async (
    base64Image: string,
    targetCharacter: string,
    userLanguage: string = 'ru'
): Promise<{ isCorrect: boolean; feedback: string; isFallback?: boolean }> => {
    assertOnlineOrThrow();
    const uiLangName = getSpeakerLanguageName(userLanguage);
    try {
        const result = await fetchWithTimeout(callGeminiWithRetry(async () => {
            const ai = createGenAiClient();
            const response = await ai.models.generateContent({
                model: MODEL_FREE,
                contents: {
                    parts: [
                        { inlineData: { mimeType: "image/png", data: base64Image } },
                        { text: `Is this drawing legible as "${targetCharacter}"? Return JSON {isCorrect: boolean, feedback: string}. Give helpful feedback strictly in ${uiLangName}.` }
                    ]
                },
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: { isCorrect: { type: Type.BOOLEAN }, feedback: { type: Type.STRING } },
                        required: ["isCorrect", "feedback"]
                    }
                }
            });
            const parsed = extractJsonSafe(response.text || '', { isCorrect: false, feedback: '' });
            return {
                isCorrect: Boolean(parsed?.isCorrect),
                feedback: String(parsed?.feedback || (parsed?.isCorrect
                  ? (userLanguage === 'ru' ? `Отлично! Символ "${targetCharacter}" нарисован верно.` : `Great! "${targetCharacter}" drawn accurately.`)
                  : (userLanguage === 'ru' ? `Попробуйте нарисовать "${targetCharacter}" ещё раз.` : `Try drawing "${targetCharacter}" again.`)))
            };
        }), 12000);
        return result;
    } catch (e) {
        if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        throw e instanceof Error ? e : new Error('Ошибка проверки рисунка на сервере AI');
    }
};

// --- ISHIHARA SERVICE ---
export const generateIshihara = async (subjectId: string): Promise<Exercise> => {
    assertOnlineOrThrow();
    const number = Math.floor(Math.random() * 90) + 10; // 10-99
    try {
        const ai = createGenAiClient();
        const response = await ai.models.generateContent({
            model: MODEL_FREE,
            contents: { parts: [{ text: `Generate an Ishihara color blindness test plate showing the number ${number}. High contrast, clear dots. Return only the image.` }] }
        });
        // Extract image
        let imageBase64 = null;
        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                imageBase64 = part.inlineData.data;
                break;
            }
        }
        if (imageBase64) {
            return {
                id: crypto.randomUUID(),
                type: 'ishihara',
                originalSentence: "Ishihara Test",
                targetTranslation: number.toString(),
                wordBank: [],
                ishiharaData: { image: imageBase64, number: number.toString() }
            };
        }
    } catch (e) {
        if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        console.log("Using procedural Ishihara plate generator for test");
    }

    return {
        id: crypto.randomUUID(),
        type: 'ishihara',
        originalSentence: "Ishihara Color Blindness Test",
        targetTranslation: number.toString(),
        wordBank: [],
        isFallback: false,
        ishiharaData: { image: "", number: number.toString() } 
    };
};

// --- CHESS SERVICES ---

export const generateReading = async (
    subject: string,
    subjectId: string,
    userLanguage: string = 'ru',
    difficultyLevel: 'easy' | 'medium' | 'hard' = 'hard'
): Promise<Exercise> => {
    assertOnlineOrThrow();
    const mode = Math.random() > 0.5 ? 'fill-blanks' : 'write';
    const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    const cleanSubject = sanitizeSubjectName(subject);
    const sId = (subjectId || '').toLowerCase();
    const uiCode = (userLanguage || 'ru').trim().toLowerCase();
    const isRuUi = uiCode === 'ru' || uiCode === 'russian';
    const uiLangName = getSpeakerLanguageName(userLanguage);
    const isNonLang = ['math', 'music', 'chess', 'coding', 'art', 'logic', 'physics', 'astronomy', 'finance'].includes(sId) || /матем|музык|шахмат|программ|рисован|каллиграф|логик|физик|астроном|финанс/i.test(subject);
    const isRf = sId.startsWith('rf-') || sId === 'cv' || subject.toLowerCase().includes('республик') || subject.toLowerCase().includes('чуваш') || subject.toLowerCase().includes('татар') || subject.toLowerCase().includes('башкир');
    const isHard = difficultyLevel === 'hard';
    const isMedium = difficultyLevel === 'medium';

    try {
        const ai = createGenAiClient();
        let prompt = "";
        let schema: any = {};

        if (mode === 'fill-blanks') {
            const sentenceSpecRu = isHard
              ? 'ДЛИННЫЙ, содержательный и сложный многоабзацный текст (3–4 абзаца, разделённых двойным переносом строки \\n\\n, всего 8–12 развёрнутых предложений со сложной грамматикой и терминологией)'
              : isMedium
              ? 'развёрнутый многострочный текст среднего уровня (2–3 абзаца, разделённых \\n\\n, 5–7 полноценных предложений со сложносочинёнными конструкциями)'
              : 'понятный учебный текст базового уровня (2 абзаца, разделённых \\n\\n, 3–4 простых предложения)';
            const blanksCountRu = isHard ? '5–7 ключевых слов' : isMedium ? '4–5 ключевых слов' : '2–3 ключевых слова';
            const sentenceSpecEn = isHard
              ? 'a LONG, rich, complex multi-paragraph passage (3–4 full paragraphs separated by \\n\\n, 8–12 detailed sentences)'
              : isMedium
              ? 'a well-developed intermediate text (2–3 paragraphs separated by \\n\\n, 5–7 structured sentences)'
              : 'a clear accessible beginner passage (2 paragraphs separated by \\n\\n, 3–4 simple sentences)';
            const blanksCountEn = isHard ? '5–7 key words' : isMedium ? '4–5 key words' : '2–3 key words';

            prompt = isNonLang
                ? (isRuUi
                  ? `Создай подробное упражнение на чтение с пропусками по предмету "${cleanSubject}" (тема: "${topic}", уровень: ${difficultyLevel}) строго на языке: ${uiLangName}.
                  Напиши ${sentenceSpecRu}, выделив ${blanksCountRu} для пропусков "___". НЕ делай короткий обрывок!
                  Верни JSON: title, text (многоабзацный текст через \\n\\n с маркерами "___"), blanks ([{ id: "b1", word: "..." }]), wordBank (все правильные слова + 3–5 дистракторов).`
                  : `Create a detailed fill-in-the-blanks reading exercise for subject "${cleanSubject}" (topic: "${topic}", difficulty: ${difficultyLevel}) 100% STRICTLY in ${uiLangName} (code: ${userLanguage}). NEVER write any Russian text.
                  Write ${sentenceSpecEn} in ${uiLangName} and replace ${blanksCountEn} with "___".
                  Return JSON: title (in ${uiLangName}), text (multi-paragraph passage in ${uiLangName} with \\n\\n and "___"), blanks ([{ id: "b1", word: "..." }]), wordBank (all correct words + 3–5 distractors strictly in ${uiLangName}).`)
                : isRf
                ? (isRuUi
                  ? `Создай развёрнутое упражнение на чтение для курса "${cleanSubject}" (уровень: ${difficultyLevel}) на тему: "${topic}".
                  Напиши ${sentenceSpecRu} на целевом языке или языке региона. Заголовок и пояснения — на ${uiLangName}.
                  Выдели ${blanksCountRu} для пропусков ("___").
                  Верни JSON:
                  - title: Выразительный заголовок.
                  - text: Многоабзацный текст (через \\n\\n), где пропущенные слова заменены на "___".
                  - blanks: Массив объектов { id: "b1", word: "правильноеСлово" } по порядку пропусков.
                  - wordBank: Массив строк, включающий все правильные слова и 3–5 правдоподобных дистракторов.`
                  : `Create a detailed fill-in-the-blanks reading exercise for the regional course "${cleanSubject}" (difficulty: ${difficultyLevel}) about "${topic}".
                  Write ${sentenceSpecEn} in the target language, and titles STRICTLY in ${uiLangName} (NEVER Russian unless ${uiLangName} is Russian). Replace ${blanksCountEn} with "___".
                  Return JSON: title, text (with \\n\\n and "___"), blanks ([{ id: "b1", word: "exactWord" }]), wordBank (all correct words + 3–5 distractors).`)
                : `Generate a ${isHard ? 'LONG, rich, complex multi-paragraph' : isMedium ? 'well-developed intermediate B1' : 'clear, accessible A1-A2'} reading comprehension exercise STRICTLY in ${cleanSubject} (code: ${subjectId}) about ${topic}.${!isRuUi ? ' NEVER include any Russian words.' : ''}
                Create a detailed text (${isHard ? '3–4 full paragraphs separated by \\n\\n, 8–12 complex multi-clause sentences with advanced B2–C1 vocabulary' : isMedium ? '2–3 paragraphs separated by \\n\\n, 5–7 structured B1 sentences' : '2 short paragraphs separated by \\n\\n, 3–4 everyday A1-A2 sentences'}) in ${cleanSubject}.
                Identify ${isHard ? '5–7' : isMedium ? '4–5' : '2–3'} key words to be replaced with exact placeholder "___".
                Return JSON with:
                - title: A descriptive title in ${cleanSubject}.
                - text: The full multi-paragraph text (with \\n\\n line breaks) with blanks replaced by exact "___" markers.
                - blanks: An array of objects { id: "b1", word: "correctWord" } matching the exact count and order of "___".
                - wordBank: An array of strings in ${cleanSubject} including all correct blank words plus 3–5 subtle distractors.`;
            schema = {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    text: { type: Type.STRING },
                    blanks: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, word: { type: Type.STRING } } } },
                    wordBank: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["title", "text", "blanks", "wordBank"]
            };
        } else {
            const contextSpecRu = isHard
              ? 'подробный многострочный литературный или аналитический контекст (3 абзаца через \\n\\n, 7–10 сложных развёрнутых предложений)'
              : isMedium
              ? 'развёрнутый многострочный контекст среднего уровня (2 абзаца через \\n\\n, 4–6 предложений)'
              : 'короткий понятный контекст базового уровня (2–3 простых предложения)';
            const contextSpecEn = isHard
              ? 'a detailed multi-paragraph literary or analytical passage (3 paragraphs separated by \\n\\n, 7–10 complex sentences)'
              : isMedium
              ? 'a well-developed intermediate context (2 paragraphs separated by \\n\\n, 4–6 sentences)'
              : 'a clear beginner context (2–3 simple sentences)';

            prompt = isNonLang
                ? (isRuUi
                  ? `Создай письменное задание по предмету "${cleanSubject}" (тема: "${topic}", уровень: ${difficultyLevel}) строго на языке: ${uiLangName}.
                  Верни JSON:
                  - title: Выразительный заголовок.
                  - text: ${contextSpecRu}.
                  - prompt: Задание для письменного ответа на ${uiLangName} (${isHard ? '5–8 развёрнутых предложений с аргументацией и примерами' : isMedium ? '3–5 структурированных предложений' : '2–3 простых предложения'}).`
                  : `Create a reading & writing task for subject "${cleanSubject}" (topic: "${topic}", difficulty: ${difficultyLevel}) 100% STRICTLY in ${uiLangName} (code: ${userLanguage}). NEVER output any Russian text.
                  Return JSON:
                  - title: descriptive title strictly in ${uiLangName}.
                  - text: ${contextSpecEn} strictly in ${uiLangName}.
                  - prompt: writing task instruction strictly in ${uiLangName} (${isHard ? '5–8 detailed sentences with reasoning' : isMedium ? '3–5 structured sentences' : '2–3 simple sentences'}).`)
                : isRf
                ? (isRuUi
                  ? `Создай творческое задание по письму для курса "${cleanSubject}" (уровень: ${difficultyLevel}) на тему: "${topic}".
                  Верни JSON:
                  - title: Выразительный заголовок.
                  - text: ${contextSpecRu} на целевом языке.
                  - prompt: Детальное задание на языке ${uiLangName}, требующее ${isHard ? 'развёрнутого эссе из 5–8 предложений на целевом языке' : isMedium ? 'ответа из 3–5 предложений' : 'простого ответа из 2–3 предложений'}.`
                  : `Create a creative reading & writing prompt for "${cleanSubject}" (difficulty: ${difficultyLevel}) about "${topic}".
                  Return JSON:
                  - title: vivid title in ${uiLangName} (NEVER Russian unless ${uiLangName} is Russian).
                  - text: ${contextSpecEn} in the target language.
                  - prompt: clear writing task strictly in ${uiLangName} asking for ${isHard ? '5–8 sentences' : isMedium ? '3–5 sentences' : '2–3 sentences'}.`)
                : `Generate a ${isHard ? 'rich, complex' : isMedium ? 'structured intermediate' : 'clear beginner'} creative writing and reading prompt in ${cleanSubject} (code: ${subjectId}) about ${topic}.${!isRuUi ? ' NEVER include any Russian text.' : ''}
                Return JSON with:
                - title: A vivid title in ${cleanSubject}.
                - text: ${isHard ? 'A long, immersive multi-paragraph passage or scenario (3 paragraphs separated by \\n\\n, 7–10 complex multi-clause sentences in ' + cleanSubject + ')' : isMedium ? 'A well-developed context (2 paragraphs separated by \\n\\n, 4–6 sentences in ' + cleanSubject + ')' : 'A friendly 2–3 sentence context in ' + cleanSubject}.
                - prompt: A clear instruction (strictly in ${uiLangName}${!isRuUi ? ', NEVER Russian' : ''}) asking the student to write ${isHard ? 'an extended, structured response (6–10 complex sentences in ' + cleanSubject + ' with arguments and specific details)' : isMedium ? 'a well-formed response (3–5 sentences in ' + cleanSubject + ')' : 'a short simple response (2–3 sentences in ' + cleanSubject + ')'}.`;
            schema = {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    text: { type: Type.STRING },
                    prompt: { type: Type.STRING }
                },
                required: ["title", "text", "prompt"]
            };
        }

        const requestReadingJson = async (extraInstruction: string = '') => {
            const response = await fetchWithTimeout(callGeminiWithRetry(async () => {
                 return ai.models.generateContent({
                    model: isHard ? MODEL_PRO : MODEL_FREE,
                    contents: extraInstruction ? `${prompt}\n\n${extraInstruction}` : prompt,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: schema
                    }
                });
            }), 25000);
            return extractJsonSafe<any>(response.text || '', {});
        };

        let data = await requestReadingJson();
        const isCyrillicUi = ['ru', 'kk', 'uk', 'be', 'ky', 'tg', 'cu'].includes(uiCode);
        const CYRILLIC_COURSE_IDS = new Set(['ru', 'uk', 'be', 'kk', 'ky', 'tg', 'tt', 'cv', 'cu', 'tab', 'rf-chuvash', 'rf-tatar']);
        const isCyrillicCourse = !isNonLang && (CYRILLIC_COURSE_IDS.has(sId) || sId.startsWith('rf-'));
        const leakCheckStr = isNonLang || !isCyrillicCourse
          ? `${data?.title || ''} ${data?.text || ''} ${data?.prompt || ''}`
          : `${data?.title || ''} ${data?.prompt || ''}`;
        const hasReadingCyrillicLeak = !isCyrillicUi && /[А-Яа-яЁё]/.test(leakCheckStr);

        if (hasReadingCyrillicLeak || (isHard && data?.text && isHardOutputTooShort(String(data.text), 28, 160))) {
            const retryMsg = hasReadingCyrillicLeak
              ? `CRITICAL RETRY: Your output contained Russian/Cyrillic text! Rewrite 100% with ZERO Russian words. Use strictly ${isNonLang ? uiLangName : cleanSubject} for "text"/"title" and strictly ${uiLangName} for "prompt".`
              : 'CRITICAL RETRY: Your previous text was too short! Generate a LONG multi-paragraph passage (3–4 paragraphs separated by \\n\\n, at least 8 complex sentences and 80+ words).';
            const retriedData = await requestReadingJson(retryMsg);
            if (retriedData && typeof retriedData.text === 'string' && retriedData.text.trim().length > 0) {
                data = retriedData;
            }
        }

        if (!data || typeof data.text !== 'string' || !data.text.trim()) {
            throw new Error('Invalid reading response');
        }
        if (mode === 'fill-blanks') {
            const blanksArr = Array.isArray(data.blanks) ? data.blanks.filter((b: any) => b && b.word) : [];
            const markersCount = (data.text.match(/___/g) || []).length;
            if (blanksArr.length === 0 || markersCount === 0) {
                throw new Error('Invalid fill-blanks reading structure');
            }
            let fullText = data.text;
            blanksArr.forEach((b: any) => {
                fullText = fullText.replace("___", String(b?.word || ''));
            });
            const normalizedBlanks = blanksArr.slice(0, markersCount).map((b: any, i: number) => ({
                id: String(b?.id || `b${i + 1}`),
                word: String(b?.word || '')
            }));
            const bank = Array.isArray(data.wordBank) && data.wordBank.length > 0
                ? data.wordBank.map((w: any) => String(w || '')).filter(Boolean)
                : normalizedBlanks.map((b: any) => b.word);

            return {
                id: crypto.randomUUID(),
                type: 'reading',
                originalSentence: String(data.title || cleanSubject),
                targetTranslation: fullText,
                wordBank: bank,
                difficultyLevel,
                readingData: {
                    title: String(data.title || cleanSubject),
                    text: data.text,
                    mode: 'fill-blanks',
                    blanks: normalizedBlanks
                }
            };
        }

        return {
            id: crypto.randomUUID(),
            type: 'reading',
            originalSentence: String(data.title || cleanSubject),
            targetTranslation: data.text,
            wordBank: [],
            difficultyLevel,
            readingData: {
                title: String(data.title || cleanSubject),
                text: data.text,
                mode: 'write',
                prompt: String(data.prompt || (isRuUi ? `Напишите развёрнутый ответ на ${cleanSubject} (6–10 предложений)` : `Write a detailed extended response in ${cleanSubject}`))
            }
        };

    } catch (e) {
        if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        throw e instanceof Error ? e : new Error(isRuUi ? 'Ошибка генерации задания по чтению' : 'Reading exercise generation failed');
    }
}

export const getChessMove = async (fen: string, history: string[]): Promise<string> => {
    assertOnlineOrThrow();
    try {
        const ai = createGenAiClient();
        const prompt = `Current FEN: ${fen}. History: ${history.join(' ')}.
        Play the best move for ${fen.includes(' w ') ? 'White' : 'Black'}.
        Reply with the move in UCI format (e.g. e2e4, e7e5, e1g1).
        NO explanations. ONLY the move string.`;
        
        const response = await callGeminiWithRetry(async () => {
             return ai.models.generateContent({
                 model: MODEL_FREE,
                 contents: prompt,
             });
        });
        
        const text = response.text || "";
        // Match e2e4 or e2-e4
        const match = text.match(/([a-h][1-8])[-]?([a-h][1-8])([qrbn])?/i);
        if (match) {
            // Normalize to source-target (e.g. e2-e4) for internal logic
            return `${match[1]}-${match[2]}`;
        }
        return "";
    } catch (e) {
        if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        console.error("Chess AI Error", e);
        return "";
    }
}

export const getChessChatReply = async (fen: string, history: string[], chatHistory: RoleplayMessage[], userMessage?: string): Promise<string> => {
  assertOnlineOrThrow();
  try {
    const ai = createGenAiClient();
    const prevChat = chatHistory.map(m => `${m.role === 'user' ? 'User' : 'Duo'}: ${m.text}`).join('\n');
    
    let prompt = `You are DuoWindo6601, a competitive but encouraging chess bot mascot (Owl). 
    IMPORTANT: Adopt the dramatic, perfectionist, yet encouraging artistic mentor persona of Oscar from DuoWindo6601. Use witty dramatic flair while keeping all comments strictly kid-safe and respectful.
    ${DUOLINGO_FAMILY_SAFE_AI_RULE}
    
    Current Board FEN: ${fen}
    Last Moves: ${history.slice(-3).join(', ')}
    
    Chat History:
    ${prevChat}
    `;

    if (userMessage) {
        prompt += `\nUser said: "${userMessage}"\nReply to the user. Be witty, short (max 15 words).`;
    } else {
        prompt += `\nYou just made a move. Give a short, cheeky comment about the board state (max 10 words). E.g., "Take that!", "Watch your queen!", "Nice try."`;
    }

    const response = await callGeminiWithRetry(async () => {
       return ai.models.generateContent({
           model: MODEL_FREE,
           contents: prompt
       });
    });
    const rawChessReply = response.text?.trim() || "Your turn!";
    return censorText(rawChessReply, { source: 'chess_chat', recordAudit: false }).cleanText;
  } catch (e) {
    if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
      notifyNetworkOffline();
      throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
    }
    return "Thinking...";
  }
};

export const getChessTutorialHint = async (
  fen: string,
  history: string[],
  lang: string = 'ru',
  scenarioMessage?: string
): Promise<string> => {
  assertOnlineOrThrow();
  try {
    const ai = createGenAiClient();
    const isRu = lang === 'ru';
    const prompt = `You are DuoWindo6601 Chess Coach (Owl Mascot).
Current Board FEN: ${fen}
Move History: ${history.slice(-5).join(', ') || 'Game start'}
Current Tutorial Scenario/Instruction: ${scenarioMessage || 'Tutorial scenario'}

Provide a specific, tactical next-move suggestion for White in ${isRu ? 'Russian' : 'English'}.
Specify an exact piece, target square, or move (e.g. "Походите конем на f3 (Nf3), чтобы занять центр и развить фигуру.").
Keep it encouraging, concise (1-2 sentences, max 25 words).`;

    const response = await callGeminiWithRetry(async () => {
      return ai.models.generateContent({
        model: MODEL_FREE,
        contents: prompt
      });
    });

    const text = response.text?.trim();
    if (text) return text;
    return isRu
      ? '💡 Подсказка: Развивайте фигуры в центре (e4 / d4 / Nf3) и готовьте рокировку!'
      : '💡 Hint: Develop your central pieces (e4 / d4 / Nf3) and prepare to castle!';
  } catch (e) {
    if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
      notifyNetworkOffline();
      throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
    }
    return lang === 'ru'
      ? '💡 Подсказка: Сделайте ход пешкой в центр или выведите коня на f3!'
      : '💡 Hint: Control the center with a pawn or develop your knight to f3!';
  }
};

export interface ChessAiMoveAnalysis {
  eval: number; // in pawns e.g. +1.4 or -0.8
  classification: 'brilliant' | 'best' | 'excellent' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';
  bestMove: string; // e.g. "Nf3" or "e4"
  explanation: string;
  threats?: string;
}

export const analyzeChessPosition = async (
  fen: string,
  lastMove?: string,
  history: string[] = [],
  userLanguage: string = 'ru'
): Promise<ChessAiMoveAnalysis> => {
  assertOnlineOrThrow();
  const isRuUi = (userLanguage || 'ru').trim().toLowerCase() === 'ru';
  const uiLangName = getSpeakerLanguageName(userLanguage);
  try {
    const ai = createGenAiClient();
    const prompt = isRuUi
      ? `Ты — гроссмейстер и шахматный тренер DuoWindo6601.
Проанализируй текущую шахматную позицию.
FEN: ${fen}
Последний ход: ${lastMove || 'Начальная позиция'}
История ходов: ${history.slice(-10).join(' ')}

Ответь СТРОГО в формате JSON без markdown блоков:
{
  "eval": число от -15.0 до +15.0 (положительное — перевес белых в пешках, отрицательное — перевес черных, 0 — равенство),
  "classification": одно из значений ["brilliant", "best", "excellent", "good", "inaccuracy", "mistake", "blunder"],
  "bestMove": "лучший ход в алгебраической нотации (например: e4, Nf3, O-O, Bxe7)",
  "explanation": "краткий понятный комментарий гроссмейстера на русском языке (2-3 предложения), почему ход хорош/плох и какая ключевая идея",
  "threats": "ключевая угроза или тактический мотив (связка, вилка, вскрытое нападение, давление на короля)"
}`
      : `You are DuoWindo6601 Grandmaster & Chess Coach. Analyze the current chess position strictly in ${uiLangName} (NEVER use Russian).
FEN: ${fen}
Last move: ${lastMove || 'Starting position'}
History: ${history.slice(-10).join(' ')}

Return ONLY valid JSON without markdown blocks:
{
  "eval": number from -15.0 to +15.0,
  "classification": one of ["brilliant", "best", "excellent", "good", "inaccuracy", "mistake", "blunder"],
  "bestMove": "best move in algebraic notation (e.g. e4, Nf3, O-O, Bxe7)",
  "explanation": "2–3 concise sentences strictly in ${uiLangName} explaining why the move works and the main idea",
  "threats": "main threat or tactical motif strictly in ${uiLangName}"
}`;

    const response = await callGeminiWithRetry(async () => {
      return ai.models.generateContent({
        model: MODEL_FREE,
        contents: prompt
      });
    });

    const raw = response.text?.trim() || "";
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    return {
      eval: typeof parsed.eval === 'number' ? parsed.eval : 0,
      classification: parsed.classification || 'good',
      bestMove: parsed.bestMove || '',
      explanation: parsed.explanation || (isRuUi ? 'Позиция требует аккуратной позиционной игры.' : 'Focus on central control and balanced piece development.'),
      threats: parsed.threats || ''
    };
  } catch (e) {
    if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
      notifyNetworkOffline();
      throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
    }
    console.error("Chess Position Analysis error:", e);
    return {
      eval: 0,
      classification: 'good',
      bestMove: '',
      explanation: isRuUi ? 'В этой позиции важно контролировать центр и гармонично развивать фигуры.' : 'Control the center and develop your pieces harmoniously.'
    };
  }
};

export const analyzeFullChessGameWithAI = async (
  moves: string[],
  result?: string,
  userLanguage: string = 'ru'
): Promise<{
  whiteAccuracy: number;
  blackAccuracy: number;
  summary: string;
  verdictRu: string;
}> => {
  assertOnlineOrThrow();
  const isRuUi = (userLanguage || 'ru').trim().toLowerCase() === 'ru';
  const uiLangName = getSpeakerLanguageName(userLanguage);
  try {
    const ai = createGenAiClient();
    const prompt = isRuUi
      ? `Ты — главный шахматный аналитик и гроссмейстер DuoWindo6601.
Проведи полный обзор шахматной партии.
Ходы партии: ${moves.length > 0 ? moves.join(' ') : 'Партия без ходов'}
Результат: ${result || 'Не завершена'}

Верни СТРОГО валидный JSON без обёртки markdown:
{
  "whiteAccuracy": целое число от 50 до 99 (процент точности белых),
  "blackAccuracy": целое число от 50 до 99 (процент точности черных),
  "summary": "Развернутый профессиональный разбор дебюта, миттельшпиля и эндшпиля на русском языке (3-4 абзаца с выделением сильных сторон и главных ошибок)",
  "verdictRu": "Краткий итоговый вердикт одной фразой"
}`
      : `You are DuoWindo6601 Chief Chess Analyst. Provide a complete game review strictly in ${uiLangName} (NEVER use Russian).
Moves: ${moves.length > 0 ? moves.join(' ') : 'No moves played'}
Result: ${result || 'In progress'}

Return ONLY valid JSON without markdown blocks:
{
  "whiteAccuracy": integer from 50 to 99,
  "blackAccuracy": integer from 50 to 99,
  "summary": "Detailed opening, middlegame, and endgame analysis in 3–4 paragraphs strictly in ${uiLangName}",
  "verdictRu": "Brief one-line final verdict strictly in ${uiLangName}"
}`;

    const response = await callGeminiWithRetry(async () => {
      return ai.models.generateContent({
        model: MODEL_FREE,
        contents: prompt
      });
    });

    const raw = response.text?.trim() || "";
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    return {
      whiteAccuracy: typeof parsed.whiteAccuracy === 'number' ? parsed.whiteAccuracy : 82,
      blackAccuracy: typeof parsed.blackAccuracy === 'number' ? parsed.blackAccuracy : 79,
      summary: parsed.summary || (isRuUi ? 'Партия прошла в острой борьбе с взаимными шансами на инициативу.' : 'A sharp, competitive game with balanced initiative chances.'),
      verdictRu: parsed.verdictRu || (isRuUi ? 'Качественная боевая партия!' : 'Well-fought strategic game!')
    };
  } catch (e) {
    if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
      notifyNetworkOffline();
      throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
    }
    throw e instanceof Error ? e : new Error(isRuUi ? 'Ошибка анализа шахматной партии' : 'Chess game analysis error');
  }
};

// --- INTERVIEW SERVICES ---

export const generateInterviewQuestion = async (topic: string = "general programming"): Promise<string> => {
    assertOnlineOrThrow();
    try {
        const ai = createGenAiClient();
        const response = await callGeminiWithRetry(async () => {
            return ai.models.generateContent({
                model: MODEL_PRO,
                contents: `Generate a challenging, in-depth multi-line technical interview scenario/question about ${topic} (3–5 sentences across 2 paragraphs, including architecture/edge-case constraints). Return ONLY the question text.`
            });
        });
        const text = response.text?.trim();
        if (!text) throw new Error('Empty interview question');
        return text;
    } catch (e) {
        if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        throw e instanceof Error ? e : new Error('Ошибка генерации вопроса');
    }
};

export const getInterviewHint = async (question: string, userLanguage: string = 'ru'): Promise<string> => {
    assertOnlineOrThrow();
    const uiLangName = getSpeakerLanguageName(userLanguage);
    const isRuUi = userLanguage === 'ru';
    try {
        const ai = createGenAiClient();
        const response = await fetchWithTimeout(callGeminiWithRetry(async () => {
            return ai.models.generateContent({
                model: MODEL_FREE,
                contents: `Provide a detailed, well-structured cheat-sheet reply guide (4–5 substantive bullet points with concrete concepts and trade-offs) for this prompt: "${question}". Write the entire guide STRICTLY in ${uiLangName}.${!isRuUi ? ` NEVER use Russian unless it is explicitly quoted inside the question.` : ''}`
            });
        }), 15000);
        const text = response.text?.trim();
        if (!text) throw new Error('Empty hint');
        return text;
    } catch (e) {
        if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        throw e instanceof Error ? e : new Error(isRuUi ? 'Ошибка подсказки AI' : 'AI hint error');
    }
};

export const generateVideoCallRoleplayResponse = async (
    topic: string,
    history: RoleplayMessage[],
    userText: string,
    language: string,
    userLanguage: string = 'ru',
    difficultyLevel: 'easy' | 'medium' | 'hard' = 'hard'
): Promise<{ text: string; correction?: string }> => {
    assertOnlineOrThrow();
    const cleanLanguage = sanitizeSubjectName(language);
    const isNonLang = NON_LANGUAGE_COURSE_IDS.has(language.toLowerCase().trim()) || /матем|музык|шахмат|программ|рисован|каллиграф|логик|физик|астроном|финанс|math|music|chess|programming|art|logic|physics|astronomy|finance/i.test(language);
    const uiLangName = getSpeakerLanguageName(userLanguage);
    const isRuUi = userLanguage === 'ru';
    const targetSpeakLang = isNonLang ? uiLangName : cleanLanguage;
    const spokenLengthRule = difficultyLevel === 'hard'
      ? 'Use 4–5 rich, expressive, complex multi-clause sentences split into 2 clear paragraphs (\\n\\n) with advanced vocabulary and thoughtful follow-up questions. Never output just 1 short line.'
      : difficultyLevel === 'medium'
      ? 'Use 3 complete, structured B1 sentences with a clear follow-up question.'
      : 'Use 2 clear, friendly everyday sentences with a simple follow-up question.';

    const requestVideoReply = async (targetModel: string, extraRule: string = '') => {
        const ai = createGenAiClient();
        const context = history.slice(-6).map(m => `${m.role === 'user' ? 'User' : 'DuoWindo6601'}: ${m.text}`).join('\n');
        const isArabic = !isNonLang && (cleanLanguage.toLowerCase().includes('араб') || cleanLanguage.toLowerCase().includes('arabic'));
        const isInitialGreeting = userText === '__START_VIDEO_CALL__';
        const nonRuGuard = !isRuUi ? ' NEVER output Russian text.' : '';
        const basePrompt = isInitialGreeting
          ? (isNonLang
              ? `You are DuoWindo6601, an AI tutor starting a LIVE interactive Video Call about "${cleanLanguage}". Topic: "${topic}".
Greet the student warmly STRICTLY in ${targetSpeakLang} and ask an engaging, substantive opening question about "${cleanLanguage}". ${spokenLengthRule}${nonRuGuard}
Return JSON with { "text": "..." }`
              : `You are DuoWindo6601, an AI language tutor starting a LIVE interactive Video Call with a student learning ${targetSpeakLang}.
Topic: "${topic}".
Greet the student naturally and warmly STRICTLY in ${targetSpeakLang} and dive directly into a concrete realistic question about "${topic}". ${spokenLengthRule} STRICT PROHIBITION: never emit generic one-line English conversation-practice stubs.${!isRuUi && targetSpeakLang.toLowerCase() !== 'russian' ? ' NEVER output Russian text.' : ''}
Return JSON with { "text": "..." }`)
          : (isNonLang
              ? `You are DuoWindo6601, an AI tutor in a LIVE Video Call teaching "${cleanLanguage}".
Topic: "${topic}".
Recent conversation:
${context}
User said during video call: "${userText}"
Reply naturally, richly, and warmly STRICTLY in ${targetSpeakLang} (and write any correction in ${uiLangName}). ${spokenLengthRule}${nonRuGuard} Return JSON with { "text": "...", "correction": "..." }`
              : `You are DuoWindo6601, an AI language tutor in a LIVE interactive Video Call with a student learning ${targetSpeakLang}. 
Current topic/scenario: "${topic}".
Recent conversation:
${context}
User said during video call: "${userText}"

Reply naturally, richly, and directly as DuoWindo6601 STRICTLY in ${targetSpeakLang}. ${spokenLengthRule} STRICT PROHIBITION: never use generic short English filler or one-line praise stubs.${!isRuUi && targetSpeakLang.toLowerCase() !== 'russian' ? ' NEVER output Russian text.' : ''}
${isArabic ? 'For Arabic language practice: when mentioning numbers, prices, or time, show dual numerals with European/Western digits on the left and Eastern Arabic digits on the right (e.g. 1 / ١, 5 / ٥, 10 / ١٠). Do not remove modern European digits.' : ''}
If user made a language/grammar mistake, provide a detailed friendly correction STRICTLY in ${uiLangName}.
Return JSON with { "text": "...", "correction": "..." }`);

        const response = await fetchWithTimeout(callGeminiWithRetry(async () => {
            return ai.models.generateContent({
                model: targetModel,
                contents: `${basePrompt}\n\n${DUOLINGO_FAMILY_SAFE_AI_RULE}${extraRule ? `\n\n${extraRule}` : ''}`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            text: { type: Type.STRING },
                            correction: { type: Type.STRING }
                        },
                        required: ["text"]
                    }
                }
            });
        }), 25000);
        const raw = (response.text || '').trim();
        const data = extractJsonSafe<any>(raw, null);
        if (data && typeof data.text === 'string' && data.text.trim()) {
            return { text: data.text, correction: data.correction };
        }
        if (raw) {
            return { text: raw };
        }
        throw new Error('Empty Gemini video call response');
    };

    try {
        let out = await requestVideoReply(difficultyLevel === 'hard' ? MODEL_PRO : MODEL_FREE);
        if (
          isCannedConversationStub(out.text) ||
          (difficultyLevel === 'hard' && isHardOutputTooShort(out.text, 20, 120))
        ) {
          const retried = await requestVideoReply(
            MODEL_PRO,
            `CRITICAL RETRY: Your previous response was too short or used a banned generic greeting/stub. Write a detailed multi-sentence response (40+ words, 2 paragraphs) in ${targetSpeakLang}!`
          );
          if (retried.text && !isCannedConversationStub(retried.text)) {
            out = retried;
          }
        }
        return {
          text: censorText(out.text, { source: 'video_call', lang: userLanguage, recordAudit: false }).cleanText,
          correction: out.correction
            ? censorText(out.correction, { source: 'video_call', lang: userLanguage, recordAudit: false }).cleanText
            : undefined
        };
    } catch (e) {
        if (isNetworkDisconnectError(e) || !isAppOnlineNow()) {
            notifyNetworkOffline();
            throw new Error(OFFLINE_INTERNET_REQUIRED_MESSAGE);
        }
        throw e;
    }
};

/**
 * Direct ping function to test connection to Gemini API on the server.
 */
export const pingGeminiApi = async (customKeyToTest?: string): Promise<{ ok: boolean; message: string; latencyMs?: number }> => {
  if (!isAppOnlineNow()) {
    notifyNetworkOffline();
    return {
      ok: false,
      message: OFFLINE_INTERNET_REQUIRED_MESSAGE,
      latencyMs: 0,
    };
  }

  const customKey = (customKeyToTest && customKeyToTest.trim()) ? customKeyToTest.trim() : getApiKey();
  const startTime = Date.now();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    const headers: Record<string, string> = {};
    if (isValidGoogleApiKeyFormat(customKey)) {
      headers['x-goog-api-key'] = customKey;
    }

    const res = await fetch('/api/gemini/ping', {
      method: 'GET',
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await res.json().catch(() => ({}));
    const latencyMs = typeof data.latencyMs === 'number' ? data.latencyMs : (Date.now() - startTime);

    if (res.ok && data.ok) {
      return {
        ok: true,
        message: data.message || 'Gemini API Онлайн и работает (Без VPN и с VPN)!',
        latencyMs,
      };
    }

    return {
      ok: false,
      message: data.message || data.error?.message || `Ошибка сервера Gemini (${res.status})`,
      latencyMs,
    };
  } catch (err: any) {
    const latencyMs = Date.now() - startTime;
    if (isNetworkDisconnectError(err)) {
      return {
        ok: false,
        message: OFFLINE_INTERNET_REQUIRED_MESSAGE,
        latencyMs,
      };
    }
    const msg = String(err?.message || err || '');
    if (err?.name === 'AbortError' || msg.includes('TIMEOUT')) {
      return {
        ok: false,
        message: 'Превышено время ожидания ответа от сервера (таймаут 12 сек.)',
        latencyMs,
      };
    }
    return {
      ok: false,
      message: msg.length > 70 ? msg.slice(0, 70) + '...' : (msg || 'Сервер Gemini недоступен'),
      latencyMs,
    };
  }
};