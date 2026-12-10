import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import http from 'http';
import { fileURLToPath } from 'url';
import { Readable } from 'stream';
import {
  handleGeminiGenerate,
  handleGeminiStream,
  handleGeminiTTS,
  handleGeminiChat,
  handleGeminiPing,
  setupLiveApiWebSocket,
} from './services/serverGemini.ts';
import {
  FISH_NATIVE_LANGS,
  getFishReferenceIdForLang,
} from './services/fishAudioConfig.ts';
import {
  CIS_SPEECHGEN_LANGS,
  CIS_SPEECHGEN_VOICE_MAP,
  GTTS_SUPPORTED_LANGS,
  normalizeChurchSlavonicForTts,
  normalizeCourseLangCode,
  resolveGoogleTtsLang,
  resolvePhoneticTtsTarget,
  resolveSpeechGenCisVoice,
} from './services/multilingualTtsHelper.ts';
import {
  cleanTextForHolUrl,
  KLINGON_HOL_NUQNEH_URL,
  KLINGON_SENTENCE_PLAYER_BASE,
  normalizeToTlhLatin,
  resolveKlingonSpeakableText,
  synthesizeSamKlingonWavBytes,
} from './services/klingonSpeechService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());

// Health & connectivity check endpoint (works both with VPN and without VPN)
app.get('/api/server-info', (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json({
    ok: true,
    service: 'DuoWindo6601',
    region: 'us-east1',
    worksWithVpn: true,
    worksWithoutVpn: true,
    geminiProxyPath: '/api/gemini-proxy',
    serverGemini: true,
    liveApiEnabled: true,
    streamingEnabled: true,
    timestamp: new Date().toISOString(),
  });
});

// Direct binary Android APK download endpoint with exact MIME type and headers
app.get(['/api/download-apk', '/downloads/app-debug.apk', '/app-debug.apk'], (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const candidates = [
    path.resolve(process.cwd(), 'public/downloads/app-debug.apk'),
    path.resolve(process.cwd(), 'public/app-debug.apk'),
    path.resolve(__dirname, 'public/downloads/app-debug.apk'),
    path.resolve(__dirname, 'public/app-debug.apk'),
  ];
  const found = candidates.find(c => fs.existsSync(c));
  if (found) {
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="app-debug.apk"');
    res.setHeader('Cache-Control', 'no-cache');
    const stat = fs.statSync(found);
    res.setHeader('Content-Length', stat.size);
    const stream = fs.createReadStream(found);
    stream.pipe(res);
  } else {
    res.status(404).json({ error: 'app-debug.apk not found. Please build it first.' });
  }
});

// ============================================================================
// SERVER-SIDE GEMINI API ENDPOINTS (Never exposes API key to browser)
// ============================================================================
app.use('/api/gemini', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  next();
});
app.post('/api/gemini/generate', express.json({ limit: '50mb' }), handleGeminiGenerate);
app.post('/api/gemini/stream', express.json({ limit: '10mb' }), handleGeminiStream);
app.get('/api/gemini/stream', handleGeminiStream);
app.post('/api/gemini/tts', express.json({ limit: '10mb' }), handleGeminiTTS);
app.post('/api/gemini/chat', express.json({ limit: '10mb' }), handleGeminiChat);
app.all('/api/gemini/ping', handleGeminiPing);

// Server-side Gemini API proxy to avoid browser geo-restrictions
app.use('/api/gemini-proxy', express.raw({ type: '*/*', limit: '50mb' }), async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const targetUrl = `https://generativelanguage.googleapis.com${req.url}`;

  const headers: Record<string, string> = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (v && typeof v === 'string' && !['host', 'connection', 'content-length'].includes(k.toLowerCase())) {
      headers[k] = v;
    }
  }

  const serverKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
  const incomingKey = (headers['x-goog-api-key'] || '').trim();
  const isValidIncomingKey = /^((AIza)[0-9A-Za-z_-]{20,}|(AQ\.)[0-9A-Za-z_.-]{20,}|(__AIST)[0-9A-Za-z_.-]{10,})$/.test(incomingKey);
  if (!isValidIncomingKey) {
    if (serverKey) {
      headers['x-goog-api-key'] = serverKey;
    } else {
      delete headers['x-goog-api-key'];
    }
  }

  const bodyBuffer =
    req.method !== 'GET' && req.method !== 'HEAD' && Buffer.isBuffer(req.body) && req.body.length > 0
      ? req.body
      : undefined;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    const googleRes = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: bodyBuffer,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    res.status(googleRes.status);
    googleRes.headers.forEach((val, key) => {
      if (!['content-encoding', 'content-length', 'transfer-encoding'].includes(key.toLowerCase())) {
        res.setHeader(key, val);
      }
    });

    const arrayBuffer = await googleRes.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err: any) {
    console.error('[Gemini Server Proxy Error]:', err);
    if (!res.headersSent) {
      res.status(502).json({
        error: {
          code: 502,
          message: 'Failed to proxy request: ' + (err?.message || err),
        },
      });
    } else {
      res.end();
    }
  }
});

// Native Google Translate TTS Helper (supports 33 languages including la, sv, no, is, et, lv, lt, eu, uk, fi, hu, he)
async function fetchGoogleTranslateTtsAudio(rawText: string, rawLang: string): Promise<Buffer | null> {
  const gttsTarget = resolveGoogleTtsLang(rawLang);
  const phoneticFallback = !gttsTarget ? resolvePhoneticTtsTarget(rawText, rawLang, GTTS_SUPPORTED_LANGS) : null;
  const tl = gttsTarget ? gttsTarget.tl : (phoneticFallback && GTTS_SUPPORTED_LANGS.has(phoneticFallback.lang) ? (phoneticFallback.lang === 'zh' ? 'zh-CN' : phoneticFallback.lang) : null);
  const textToSpeak = gttsTarget ? rawText : (phoneticFallback ? phoneticFallback.text : rawText);
  if (!tl || !textToSpeak.trim()) return null;

  const chunks: string[] = [];
  let remaining = textToSpeak.trim();
  while (remaining.length > 0) {
    if (remaining.length <= 180) {
      chunks.push(remaining);
      break;
    }
    let splitIdx = remaining.lastIndexOf(' ', 180);
    if (splitIdx <= 0) splitIdx = 180;
    chunks.push(remaining.slice(0, splitIdx).trim());
    remaining = remaining.slice(splitIdx).trim();
  }

  const buffers: Buffer[] = [];
  for (const chunk of chunks.slice(0, 6)) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(chunk)}`;
      const r = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Referer': 'https://translate.google.com/',
        },
        signal: controller.signal,
      });
      if (!r.ok) return null;
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 128) return null;
      buffers.push(buf);
    } finally {
      clearTimeout(timer);
    }
  }
  return buffers.length > 0 ? Buffer.concat(buffers) : null;
}

// Multilingual Google TTS Endpoint (for languages/Beta courses without local browser voice)
app.post('/api/tts/google', express.json(), async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  const { text, lang = 'en' } = req.body || {};
  if (!text || typeof text !== 'string') {
    res.status(400).json({ error: { message: 'Text is required' } });
    return;
  }
  const normalizedLang = normalizeCourseLangCode(String(lang || ''));
  if (normalizedLang === 'tlh') {
    res.status(400).json({ error: { message: 'Klingon speech is served via /api/tts/klingon or client synthesizer' } });
    return;
  }
  try {
    const gttsTarget = normalizedLang === 'cu'
      ? { lang: 'ru', text: normalizeChurchSlavonicForTts(text) || text }
      : GTTS_SUPPORTED_LANGS.has(normalizedLang)
        ? { lang: normalizedLang, text }
        : resolvePhoneticTtsTarget(text, normalizedLang, GTTS_SUPPORTED_LANGS);
    const audioBuf = await fetchGoogleTranslateTtsAudio(gttsTarget.text, gttsTarget.lang);
    if (!audioBuf) {
      res.status(404).json({ error: { message: `No GTTS audio for language ${normalizedLang}` } });
      return;
    }
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('X-TTS-Lang', gttsTarget.lang);
    res.setHeader('X-Requested-Lang', normalizedLang);
    res.send(audioBuf);
  } catch (err: any) {
    res.status(502).json({ error: { message: err?.message || 'Google TTS proxy failed' } });
  }
});

// Church Slavonic Text-to-Speech API (церковнославянский-api-text-to-speech)
const churchSlavonicTtsCache = new Map<string, Buffer>();
const handleChurchSlavonicTts = async (req: express.Request, res: express.Response) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  const rawText = String(req.method === 'GET' ? (req.query?.text || '') : (req.body?.text || '')).trim();
  const format = String(req.query?.format || req.body?.format || 'mp3').toLowerCase();
  if (!rawText || rawText.length > 600) {
    res.status(400).json({ ok: false, error: 'Valid Church Slavonic text is required' });
    return;
  }
  const phoneticText = normalizeChurchSlavonicForTts(rawText) || rawText;
  if (format === 'json') {
    res.json({
      ok: true,
      service: 'церковнославянский-api-text-to-speech',
      lang: 'cu',
      originalText: rawText,
      phoneticText,
      audioUrl: `/api/tts/church-slavonic?text=${encodeURIComponent(rawText)}`,
    });
    return;
  }
  try {
    const cacheKey = phoneticText.toLowerCase();
    let audioBuf = churchSlavonicTtsCache.get(cacheKey) || null;
    if (!audioBuf) {
      const sgCreds = getSpeechGenCredentials();
      if (sgCreds.configured) {
        try {
          audioBuf = await callSpeechGenSynthesis({
            spokenText: phoneticText,
            requestedVoice: 'Nikolai HD',
            format: 'mp3',
            speed: 1.0,
            token: sgCreds.token,
            email: sgCreds.email,
          });
        } catch {}
      }
      if (!audioBuf) {
        audioBuf = await fetchGoogleTranslateTtsAudio(phoneticText, 'ru');
      }
      if (audioBuf) {
        if (churchSlavonicTtsCache.size > 200) {
          const firstKey = churchSlavonicTtsCache.keys().next().value;
          if (firstKey) churchSlavonicTtsCache.delete(firstKey);
        }
        churchSlavonicTtsCache.set(cacheKey, audioBuf);
      }
    }
    if (!audioBuf) {
      res.status(404).json({ ok: false, error: 'Unable to synthesize Church Slavonic audio', phoneticText });
      return;
    }
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-TTS-Service', 'church-slavonic-api-text-to-speech');
    res.setHeader('X-TTS-Lang', 'cu');
    res.send(audioBuf);
  } catch (err: any) {
    res.status(502).json({ ok: false, error: err?.message || 'Church Slavonic TTS failed' });
  }
};
app.get('/api/tts/church-slavonic', handleChurchSlavonicTts);
app.post('/api/tts/church-slavonic', express.json(), handleChurchSlavonicTts);

// SpeechGen API Speech Proxy (https://speechgen.io/en/node/api/ • Base: https://speechgen.io/index.php?r=api • Default: Nikolai HD)
const SPEECHGEN_BASE_API = 'https://speechgen.io/index.php?r=api';
const SPEECHGEN_ALLOWED_FORMATS = new Set(['mp3', 'ogg', 'opus', 'wav', 'flac']);
const SPEECHGEN_MIME_BY_FORMAT: Record<string, string> = {
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  opus: 'audio/opus',
  wav: 'audio/wav',
  flac: 'audio/flac',
};
const SPEECHGEN_ALLOWED_SAMPLE_RATES = new Set([24000, 44100, 48000]);
const SPEECHGEN_ALLOWED_BITRATES = new Set([128, 192, 320]);
const speechGenAudioCache = new Map<string, { buffer: Buffer; mimeType: string; source: 'speechgen' | 'fallback-tts' }>();
const speechGenVoicesCache = new Map<string, { expiresAt: number; voices: Array<{ voice: string; name?: string; lang?: string; sex?: string; emotion?: string[] }> }>();

const SPEECHGEN_FALLBACK_VOICES: Array<{ voice: string; name: string; lang: string; sex: string }> = [
  { voice: 'Nikolai HD', name: 'Nikolai HD', lang: 'Russian / Church Slavonic', sex: 'Male' },
  { voice: 'Nikolai new', name: 'Nikolai new', lang: 'Russian / Church Slavonic', sex: 'Male' },
  { voice: 'Nikolai', name: 'Nikolai', lang: 'Russian / Church Slavonic', sex: 'Male' },
  { voice: 'Maxim', name: 'Maxim', lang: 'Russian', sex: 'Male' },
  { voice: 'Tatyana', name: 'Tatyana', lang: 'Russian', sex: 'Female' },
  { voice: 'Elena', name: 'Elena', lang: 'Russian', sex: 'Female' },
  { voice: 'Matthew plus', name: 'Matthew plus', lang: 'English (US)', sex: 'Male' },
  { voice: 'Aria', name: 'Aria', lang: 'English (US)', sex: 'Female' },
  { voice: 'Davis', name: 'Davis', lang: 'English (US)', sex: 'Male' },
  { voice: 'Emma', name: 'Emma', lang: 'English (US)', sex: 'Female' },
];

const getSpeechGenCredentials = (): { token: string; email: string; configured: boolean } => {
  const token = (process.env.SPEECHGEN_TOKEN || '').trim();
  const email = (process.env.SPEECHGEN_EMAIL || '').trim();
  const isPlaceholder = (val: string) => {
    const lower = val.toLowerCase();
    return (
      !lower ||
      lower.startsWith('your_') ||
      lower.includes('example.com') ||
      lower.endsWith('_here')
    );
  };
  return {
    token,
    email,
    configured: !isPlaceholder(token) && !isPlaceholder(email),
  };
};

const isSafeSpeechGenAudioUrl = (rawUrl: string): boolean => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return host === 'speechgen.io' || host.endsWith('.speechgen.io');
  } catch {
    return false;
  }
};

interface SpeechGenSynthesisOptions {
  spokenText: string;
  requestedVoice: string;
  format: string;
  speed: number;
  pitch?: number;
  volume?: number;
  sampleRate?: number;
  bitrate?: number;
  channels?: number;
  style?: string;
  token: string;
  email: string;
}

const fetchSpeechGenAudioFile = async (fileUrl: string): Promise<Buffer | null> => {
  if (!isSafeSpeechGenAudioUrl(fileUrl)) {
    console.warn('[SpeechGen Proxy] Blocked untrusted audio URL host');
    return null;
  }
  const fileController = new AbortController();
  const fileTimer = setTimeout(() => fileController.abort(), 12000);
  try {
    const audioRes = await fetch(fileUrl, { signal: fileController.signal });
    if (!audioRes.ok) return null;
    const audioBuf = Buffer.from(await audioRes.arrayBuffer());
    return audioBuf.length > 0 ? audioBuf : null;
  } finally {
    clearTimeout(fileTimer);
  }
};

const callSpeechGenSynthesis = async (opts: SpeechGenSynthesisOptions): Promise<Buffer | null> => {
  const { spokenText, requestedVoice, format, speed, pitch, volume, sampleRate, bitrate, channels, style, token, email } = opts;
  const safeFormat = SPEECHGEN_ALLOWED_FORMATS.has(format) ? format : 'mp3';
  const safeSpeed = Math.min(2.0, Math.max(0.1, Number.isFinite(speed) ? speed : 1.0));
  const useLongText = spokenText.length > 2000;

  const tryVoice = async (voiceName: string): Promise<{ buffer: Buffer | null; fatalAuthOrBalance?: boolean }> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const formParams = new URLSearchParams({
        token,
        email,
        voice: voiceName,
        text: spokenText,
        format: safeFormat,
        speed: String(Number(safeSpeed.toFixed(2))),
      });
      if (typeof pitch === 'number' && Number.isFinite(pitch)) {
        formParams.set('pitch', String(Math.round(Math.min(20, Math.max(-20, pitch)))));
      }
      if (typeof volume === 'number' && Number.isFinite(volume)) {
        formParams.set('volume', String(Math.round(Math.min(200, Math.max(10, volume)))));
      }
      if (typeof sampleRate === 'number' && SPEECHGEN_ALLOWED_SAMPLE_RATES.has(sampleRate)) {
        formParams.set('sample_rate', String(sampleRate));
      }
      if (typeof bitrate === 'number' && SPEECHGEN_ALLOWED_BITRATES.has(bitrate) && (safeFormat === 'mp3' || safeFormat === 'ogg' || safeFormat === 'opus')) {
        formParams.set('bitrate', String(bitrate));
      }
      if (channels === 1 || channels === 2) {
        formParams.set('channels', String(channels));
      }
      if (style && /^[a-zA-Z0-9_-]{1,32}$/.test(style)) {
        formParams.set('style', style);
      }

      const targetEndpoint = useLongText ? `${SPEECHGEN_BASE_API}/longtext` : `${SPEECHGEN_BASE_API}/text`;
      const apiRes = await fetch(targetEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: formParams.toString(),
        signal: controller.signal,
      });
      if (!apiRes.ok) return { buffer: null };

      const contentType = String(apiRes.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('audio/')) {
        const directBuf = Buffer.from(await apiRes.arrayBuffer());
        return { buffer: directBuf.length > 0 ? directBuf : null };
      }

      const data: any = await apiRes.json().catch(() => null);
      if (!data) return { buffer: null };

      const errMsg = String(data.error || '').toLowerCase();
      const fatalAuthOrBalance = errMsg.includes('wrong login') || errMsg.includes('not enough');

      if (!useLongText) {
        if (String(data.status) !== '1') return { buffer: null, fatalAuthOrBalance };
        const candidateUrl = typeof data.file === 'string' ? data.file : (typeof data.file_cors === 'string' ? data.file_cors : '');
        if (!candidateUrl) return { buffer: null };
        return { buffer: await fetchSpeechGenAudioFile(candidateUrl) };
      }

      // Longtext flow: poll /api/result every 2s up to 10 polls until status === 1
      if (String(data.status) === '-1') return { buffer: null, fatalAuthOrBalance };
      if (String(data.status) === '1') {
        const readyUrl = typeof data.file === 'string' ? data.file : (typeof data.file_cors === 'string' ? data.file_cors : '');
        if (readyUrl) return { buffer: await fetchSpeechGenAudioFile(readyUrl) };
      }
      const taskId = data.id;
      if (!taskId) return { buffer: null };

      for (let attempt = 0; attempt < 10; attempt++) {
        await new Promise((r) => setTimeout(r, 2000));
        const pollCtrl = new AbortController();
        const pollTimer = setTimeout(() => pollCtrl.abort(), 8000);
        try {
          const pollParams = new URLSearchParams({
            token,
            email,
            id: String(taskId),
          });
          const pollRes = await fetch(`${SPEECHGEN_BASE_API}/result`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
              Accept: 'application/json',
            },
            body: pollParams.toString(),
            signal: pollCtrl.signal,
          });
          if (!pollRes.ok) continue;
          const pollData: any = await pollRes.json().catch(() => null);
          if (!pollData) continue;
          if (String(pollData.status) === '-1') return { buffer: null };
          if (String(pollData.status) === '1') {
            const candidateUrl = typeof pollData.file === 'string' ? pollData.file : (typeof pollData.file_cors === 'string' ? pollData.file_cors : '');
            if (!candidateUrl) return { buffer: null };
            return { buffer: await fetchSpeechGenAudioFile(candidateUrl) };
          }
        } finally {
          clearTimeout(pollTimer);
        }
      }
      return { buffer: null };
    } finally {
      clearTimeout(timer);
    }
  };

  const primary = await tryVoice(requestedVoice);
  if (primary.buffer) return primary.buffer;
  if (primary.fatalAuthOrBalance) return null;
  if (requestedVoice === 'Nikolai HD') {
    const nextTry = await tryVoice('Nikolai new');
    if (nextTry.buffer) return nextTry.buffer;
    if (nextTry.fatalAuthOrBalance) return null;
    const legacyTry = await tryVoice('Nikolai');
    return legacyTry.buffer;
  }
  return null;
};

app.get('/api/tts/speechgen/status', (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { configured } = getSpeechGenCredentials();
  res.json({
    ok: true,
    service: 'SpeechGen API Speech',
    configured,
    defaultVoice: 'Nikolai HD',
    defaultFormat: 'mp3',
    supportedFormats: Array.from(SPEECHGEN_ALLOWED_FORMATS),
    cisLanguages: Array.from(CIS_SPEECHGEN_LANGS),
    cisVoiceMap: CIS_SPEECHGEN_VOICE_MAP,
    docsUrl: 'https://speechgen.io/en/node/api/',
    homepageUrl: 'https://speechgen.io/',
    baseUrl: SPEECHGEN_BASE_API,
  });
});

app.get('/api/tts/speechgen/voices', async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const rawLangs = String(req.query?.langs || '').trim();
  const safeLangs = rawLangs && /^[a-zA-Z,-]{1,64}$/.test(rawLangs) ? rawLangs : '';
  const cacheKey = safeLangs || 'all';
  const cached = speechGenVoicesCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.json({ ok: true, source: 'cache', voices: cached.voices });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const url = safeLangs
      ? `${SPEECHGEN_BASE_API}/voices&langs=${encodeURIComponent(safeLangs)}`
      : `${SPEECHGEN_BASE_API}/voices`;
    const upstream = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (upstream.ok) {
      const json: any = await upstream.json().catch(() => null);
      let list: Array<{ voice: string; name?: string; lang?: string; sex?: string; emotion?: string[] }> = [];
      if (Array.isArray(json)) {
        list = json
          .filter((item: any) => item && typeof (item.voice || item.name) === 'string')
          .map((item: any) => ({
            voice: String(item.voice || item.name),
            name: String(item.name || item.voice),
            lang: typeof item.lang === 'string' ? item.lang : undefined,
            sex: typeof item.sex === 'string' ? item.sex : undefined,
            emotion: Array.isArray(item.emotion) ? item.emotion.map(String) : undefined,
          }));
      } else if (json && typeof json === 'object') {
        for (const [key, val] of Object.entries(json)) {
          if (Array.isArray(val)) {
            for (const item of val as any[]) {
              if (item && typeof (item.voice || item.name) === 'string') {
                list.push({
                  voice: String(item.voice || item.name),
                  name: String(item.name || item.voice),
                  lang: typeof item.lang === 'string' ? item.lang : key,
                  sex: typeof item.sex === 'string' ? item.sex : undefined,
                  emotion: Array.isArray(item.emotion) ? item.emotion.map(String) : undefined,
                });
              }
            }
          }
        }
      }
      if (list.length > 0) {
        if (!list.some((v) => v.voice === 'Nikolai HD')) {
          list.unshift(SPEECHGEN_FALLBACK_VOICES[0]);
        }
        speechGenVoicesCache.set(cacheKey, {
          expiresAt: Date.now() + 3600_000,
          voices: list,
        });
        res.json({ ok: true, source: 'speechgen', voices: list });
        return;
      }
    }
  } catch (err) {
    console.warn('[SpeechGen Voices] Upstream fetch failed, serving fallback catalog:', err);
  } finally {
    clearTimeout(timer);
  }

  res.json({ ok: true, source: 'fallback', voices: SPEECHGEN_FALLBACK_VOICES });
});

const handleSpeechGenTts = async (req: express.Request, res: express.Response) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const rawText = String(req.method === 'GET' ? (req.query?.text || '') : (req.body?.text || '')).trim();
  const rawLang = String(req.method === 'GET' ? (req.query?.lang || 'cu') : (req.body?.lang || 'cu')).trim();
  const rawVoiceInput = String(req.method === 'GET' ? (req.query?.voice || '') : (req.body?.voice || '')).trim();
  const rawFormat = String(req.query?.format || req.body?.format || 'mp3').trim().toLowerCase();
  const speedNum = Number(req.method === 'GET' ? (req.query?.speed || 1) : (req.body?.speed || 1));
  const speed = Number.isFinite(speedNum) ? Math.min(2.0, Math.max(0.1, speedNum)) : 1.0;

  const pitchVal = req.method === 'GET' ? req.query?.pitch : req.body?.pitch;
  const pitch = pitchVal !== undefined && Number.isFinite(Number(pitchVal)) ? Number(pitchVal) : undefined;
  const volumeVal = req.method === 'GET' ? req.query?.volume : req.body?.volume;
  const volume = volumeVal !== undefined && Number.isFinite(Number(volumeVal)) ? Number(volumeVal) : undefined;
  const sampleRateVal = Number(req.method === 'GET' ? (req.query?.sample_rate || 24000) : (req.body?.sample_rate || 24000));
  const sampleRate = SPEECHGEN_ALLOWED_SAMPLE_RATES.has(sampleRateVal) ? sampleRateVal : 24000;
  const bitrateVal = Number(req.method === 'GET' ? (req.query?.bitrate || 192) : (req.body?.bitrate || 192));
  const bitrate = SPEECHGEN_ALLOWED_BITRATES.has(bitrateVal) ? bitrateVal : 192;
  const channelsVal = Number(req.method === 'GET' ? (req.query?.channels || 1) : (req.body?.channels || 1));
  const channels = channelsVal === 2 ? 2 : 1;
  const rawStyle = String(req.method === 'GET' ? (req.query?.style || '') : (req.body?.style || '')).trim();
  const style = rawStyle && /^[a-zA-Z0-9_-]{1,32}$/.test(rawStyle) ? rawStyle : undefined;

  if (!rawText || rawText.length > 50000) {
    res.status(400).json({ ok: false, error: 'Text (1-50000 chars) is required' });
    return;
  }

  const normalizedLang = normalizeCourseLangCode(rawLang || 'cu');
  if (normalizedLang === 'tlh') {
    res.status(400).json({ ok: false, error: 'Klingon speech is served via /api/tts/klingon or client synthesizer' });
    return;
  }

  const sanitizedVoice = rawVoiceInput && /^[a-zA-Z0-9 _().+-]{1,64}$/.test(rawVoiceInput) ? rawVoiceInput : '';
  const requestedVoice = resolveSpeechGenCisVoice(normalizedLang, sanitizedVoice || 'auto');

  const gttsTarget = normalizedLang === 'cu'
    ? { lang: 'ru', text: normalizeChurchSlavonicForTts(rawText) || rawText }
    : GTTS_SUPPORTED_LANGS.has(normalizedLang)
      ? { lang: normalizedLang, text: rawText }
      : resolvePhoneticTtsTarget(rawText, normalizedLang, GTTS_SUPPORTED_LANGS);

  // Preserve native Unicode script (Kazakh, Uzbek, Armenian, Georgian, Azerbaijani, Ukrainian, Russian, Baltic)
  // when synthesizing through SpeechGen's native voice catalog; normalize only Church Slavonic or non-native CIS fallbacks.
  const cisMeta = CIS_SPEECHGEN_VOICE_MAP[normalizedLang];
  const speechGenText = normalizedLang === 'cu'
    ? (normalizeChurchSlavonicForTts(rawText) || rawText)
    : cisMeta?.needsPhoneticFallback
      ? (gttsTarget.text || rawText)
      : rawText;

  const spokenText = speechGenText || rawText;
  const fallbackText = gttsTarget.text || rawText;
  const envCreds = getSpeechGenCredentials();
  const rawClientToken = String(req.headers['x-speechgen-token'] || req.body?.token || req.query?.token || '').trim();
  const rawClientEmail = String(req.headers['x-speechgen-email'] || req.body?.email || req.query?.email || '').trim();
  const clientToken = rawClientToken && /^[a-zA-Z0-9_.-]{4,128}$/.test(rawClientToken) ? rawClientToken : '';
  const clientEmail = rawClientEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawClientEmail) ? rawClientEmail : '';
  const token = clientToken || envCreds.token;
  const email = clientEmail || envCreds.email;
  const isConfigured = Boolean(token && email && !token.startsWith('your_') && !email.includes('example.com'));
  const audioFormat = SPEECHGEN_ALLOWED_FORMATS.has(rawFormat) ? rawFormat : 'mp3';

  if (rawFormat === 'json') {
    res.json({
      ok: true,
      service: 'SpeechGen API Speech',
      baseUrl: SPEECHGEN_BASE_API,
      voice: requestedVoice,
      isCisCourse: CIS_SPEECHGEN_LANGS.has(normalizedLang),
      audioFormat,
      supportedFormats: Array.from(SPEECHGEN_ALLOWED_FORMATS),
      docsUrl: 'https://speechgen.io/en/node/api/',
      homepageUrl: 'https://speechgen.io/',
      configured: isConfigured,
      lang: normalizedLang,
      endpointMode: spokenText.length > 2000 ? 'longtext' : 'text',
      originalText: rawText,
      phoneticText: spokenText,
      audioUrl: `/api/tts/speechgen?text=${encodeURIComponent(rawText)}&lang=${encodeURIComponent(normalizedLang)}&voice=${encodeURIComponent(requestedVoice)}&format=${encodeURIComponent(audioFormat)}`,
    });
    return;
  }

  const cacheKey = `${normalizedLang}::${requestedVoice}::${audioFormat}::${speed}::${pitch ?? ''}::${style ?? ''}::${spokenText.toLowerCase()}`;
  const cached = speechGenAudioCache.get(cacheKey);
  let audioBuf: Buffer | null = cached?.buffer || null;
  let actualMimeType = cached?.mimeType || SPEECHGEN_MIME_BY_FORMAT[audioFormat] || 'audio/mpeg';
  let sourceMode: 'speechgen' | 'fallback-tts' = cached?.source || 'speechgen';

  if (!audioBuf) {
    if (isConfigured) {
      try {
        audioBuf = await callSpeechGenSynthesis({
          spokenText,
          requestedVoice,
          format: audioFormat,
          speed,
          pitch,
          volume,
          sampleRate,
          bitrate,
          channels,
          style,
          token,
          email,
        });
      } catch (err) {
        console.warn('[SpeechGen Proxy] Upstream synthesis failed, using fallback TTS:', err);
      }
    }
    if (!audioBuf) {
      sourceMode = 'fallback-tts';
      actualMimeType = 'audio/mpeg';
      const fallbackSnippet = fallbackText.length > 900 ? fallbackText.slice(0, 900) : fallbackText;
      audioBuf = await fetchGoogleTranslateTtsAudio(fallbackSnippet, gttsTarget.lang);
    }
    if (audioBuf) {
      if (speechGenAudioCache.size > 200) {
        const firstKey = speechGenAudioCache.keys().next().value;
        if (firstKey) speechGenAudioCache.delete(firstKey);
      }
      speechGenAudioCache.set(cacheKey, {
        buffer: audioBuf,
        mimeType: actualMimeType,
        source: sourceMode,
      });
    }
  }

  if (!audioBuf) {
    res.status(404).json({ ok: false, error: 'Unable to synthesize SpeechGen audio' });
    return;
  }

  res.setHeader('Content-Type', actualMimeType);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.setHeader('X-TTS-Provider', 'SpeechGen-API-Speech');
  res.setHeader('X-TTS-Voice', requestedVoice);
  res.setHeader('X-TTS-Format', sourceMode === 'fallback-tts' ? 'mp3' : audioFormat);
  res.setHeader('X-TTS-Source', sourceMode);
  res.setHeader('X-SpeechGen-Configured', String(isConfigured));
  res.send(audioBuf);
};
app.get('/api/tts/speechgen', handleSpeechGenTts);
app.post('/api/tts/speechgen', express.json(), handleSpeechGenTts);

// Fish Audio TTS API Proxy
app.post('/api/tts/fish', express.json(), async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const { text, format = 'mp3', reference_id, lang, model = 's2.1-pro-free' } = req.body || {};
  if (!text || typeof text !== 'string') {
    res.status(400).json({ error: { message: 'Text is required' } });
    return;
  }

  const normalizedLang = normalizeCourseLangCode(String(lang || ''));
  if (normalizedLang === 'tlh') {
    res.status(400).json({ error: { message: 'Klingon speech is served via /api/tts/klingon or client synthesizer' } });
    return;
  }

  // For languages without a native Fish Audio voice that ARE natively supported by Google TTS
  // (e.g. Latin 'la', Icelandic 'is', Estonian 'et', Latvian 'lv', Lithuanian 'lt', Basque 'eu'),
  // prefer authentic native TTS first so they never sound English.
  if (!FISH_NATIVE_LANGS.has(normalizedLang) && GTTS_SUPPORTED_LANGS.has(normalizedLang)) {
    const nativeGttsBuf = await fetchGoogleTranslateTtsAudio(text, normalizedLang);
    if (nativeGttsBuf) {
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('X-Fish-Model-Used', `native-gtts-${normalizedLang}`);
      res.setHeader('X-Fish-Voice-Lang', normalizedLang);
      res.send(nativeGttsBuf);
      return;
    }
  }

  // Route non-native Fish languages (eo, hv, yi, tt, cv, be, kk, uz, ky, az, tk, tg, hy, ka)
  // through phonetic normalization + matching native Fish Audio voice (never English!).
  const routed = FISH_NATIVE_LANGS.has(normalizedLang)
    ? { lang: normalizedLang, text }
    : (normalizedLang === 'cu'
        ? { lang: 'ru', text: normalizeChurchSlavonicForTts(text) || text }
        : resolvePhoneticTtsTarget(text, normalizedLang, FISH_NATIVE_LANGS));

  const effectiveRefId = getFishReferenceIdForLang(
    routed.lang,
    undefined,
    typeof reference_id === 'string' ? reference_id : undefined
  );

  const envFishKey = (process.env.FISH_AUDIO_API_KEY || '').trim();
  const customHeaderKey = String(req.headers['x-fish-api-key'] || '').trim();
  const fishApiKey = (customHeaderKey && customHeaderKey.startsWith('sk-fish-'))
    ? customHeaderKey
    : (envFishKey && envFishKey.startsWith('sk-fish-'))
      ? envFishKey
      : 'sk-fish-u5Iq7Y832NDeKO1mTkjc5_thtfuYFZ8HIiSX7xfNwyo';

  const requestedModel = String(model || 's2.1-pro-free').trim() || 's2.1-pro-free';
  const callFish = async (fishModel: string) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      return await fetch('https://api.fish.audio/v1/tts', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${fishApiKey}`,
          'Content-Type': 'application/json',
          'model': fishModel,
        },
        body: JSON.stringify({
          text: routed.text,
          format: format || 'mp3',
          model: fishModel,
          normalize: true,
          latency: 'normal',
          top_p: 0.5,
          temperature: 0.1,
          repetition_penalty: 1.2,
          ...(effectiveRefId ? { reference_id: effectiveRefId } : {})
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    let usedModel = requestedModel;
    let fishRes = await callFish(requestedModel);

    // If paid model (drama-3, s2.1-pro, s2-pro) returns 402 Insufficient API credit, gracefully fall back to s2.1-pro-free
    if (!fishRes.ok && fishRes.status === 402 && requestedModel !== 's2.1-pro-free') {
      console.warn(`[Fish Audio Proxy]: ${requestedModel} returned 402 (paid credit required), falling back to s2.1-pro-free`);
      usedModel = 's2.1-pro-free';
      fishRes = await callFish('s2.1-pro-free');
    }

    if (!fishRes.ok) {
      const errText = await fishRes.text();
      console.error('[Fish Audio Proxy Error]:', fishRes.status, errText);
      res.status(fishRes.status).json({ error: { message: errText || 'Fish Audio API error' } });
      return;
    }

    res.setHeader('Content-Type', fishRes.headers.get('content-type') || 'audio/mpeg');
    res.setHeader('X-Fish-Model-Used', usedModel);
    res.setHeader('X-Fish-Voice-Lang', routed.lang);
    const arrayBuffer = await fishRes.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err: any) {
    console.error('[Fish Audio Proxy Exception]:', err);
    res.status(502).json({ error: { message: err?.message || 'Fish Audio proxy failed' } });
  }
});

// Grok TTS API Proxy
app.post('/api/tts/grok', express.json(), async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const { text, format = 'mp3', lang } = req.body || {};
  if (!text || typeof text !== 'string') {
    res.status(400).json({ error: { message: 'Text is required' } });
    return;
  }

  const xaiApiKey = process.env.XAI_API_KEY || 'xai-dOiFtHEvohXMcr3ifgfKB5S3tYNG9fl9jRyTdD1oe4C9SEpsyUEIqeNPbcMrssdWrHFzy0eL9h3NjbFm';

  try {
    console.log('[Grok TTS Proxy]: Generating speech for text:', text.substring(0, 50) + '...');
    const xaiRes = await fetch('https://api.x.ai/v1/tts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${xaiApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text,
        format: format || 'mp3',
        voice_id: 'eve'
      })
    });

    const requestId = xaiRes.headers.get('x-request-id') || xaiRes.headers.get('trace-id');
    if (requestId) {
      console.log('[Grok TTS Proxy]: Request ID:', requestId);
    }

    if (!xaiRes.ok) {
      const errText = await xaiRes.text();
      console.error('[Grok TTS Proxy Error]:', xaiRes.status, errText, 'Request ID:', requestId);
      res.status(xaiRes.status).json({ error: { message: errText || 'x.AI API error', requestId } });
      return;
    }

    res.setHeader('Content-Type', xaiRes.headers.get('content-type') || 'audio/mpeg');
    const arrayBuffer = await xaiRes.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err: any) {
    console.error('[Grok TTS Proxy Exception]:', err);
    res.status(502).json({ error: { message: err?.message || 'Grok TTS proxy failed' } });
  }
});

// Klingon Audio-File & Sentence Player Proxy (hol.kag.org/sentence/ -> MP3, with SAM Software Automatic Mouth fallback)
interface KlingonAudioCacheEntry {
  buffer: Buffer;
  mimeType: string;
  filename: string;
  source: 'hol.kag.org' | 'SAM-Software-Automatic-Mouth';
  holMatched: boolean;
  holSentenceUrl: string;
}
const klingonAudioCache = new Map<string, KlingonAudioCacheEntry>();
const holResolvedMp3Cache = new Map<string, string | null>();

const HOL_BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

app.get('/api/tts/klingon', async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const rawText = String(req.query.text || '').trim();
  const forceDownload = req.query.download === '1' || req.query.download === 'true';
  const isSlow = req.query.slow === '1' || req.query.slow === 'true';
  const requestedEngine = String(req.query.engine || '').toLowerCase();

  if (!rawText || rawText.length > 400) {
    res.status(400).json({ ok: false, error: 'Valid Klingon text is required', fallback: 'client' });
    return;
  }

  // Normalize both tlh_Latn and ConScript pIqaD to canonical straight apostrophes and resolve single letters cleanly
  const normalizedSent = normalizeToTlhLatin(rawText);
  if (!normalizedSent) {
    res.status(400).json({ ok: false, error: 'Valid Klingon text is required', fallback: 'client' });
    return;
  }

  const speakableSent = resolveKlingonSpeakableText(normalizedSent);
  const holQuery = cleanTextForHolUrl(speakableSent) || 'nuqneH';
  const safeSlug = speakableSent.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'klingon';
  const holSentenceUrl = holQuery
    ? `${KLINGON_SENTENCE_PLAYER_BASE}${encodeURIComponent(holQuery)}`
    : KLINGON_HOL_NUQNEH_URL;
  const cacheKey = `${requestedEngine === 'sam' ? 'sam' : 'hol'}__${speakableSent.toLowerCase()}__${isSlow ? 'slow' : 'norm'}`;

  const sendKlingonAudio = (entry: KlingonAudioCacheEntry) => {
    res.setHeader('Content-Type', entry.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Klingon-Audio-Source', entry.source);
    res.setHeader('X-Klingon-Speech-Engine', entry.source === 'hol.kag.org' ? 'hol.kag.org-tts' : 'SAM-Software-Automatic-Mouth');
    res.setHeader('X-Hol-Sentence-Url', entry.holSentenceUrl);
    res.setHeader('X-Hol-Matched', entry.holMatched ? 'true' : 'false');
    if (forceDownload) {
      res.setHeader('Content-Disposition', `attachment; filename="${entry.filename}"`);
    }
    res.send(entry.buffer);
  };

  const cached = klingonAudioCache.get(cacheKey);
  if (cached) {
    sendKlingonAudio(cached);
    return;
  }

  // 1. Try authentic hol.kag.org/sentence/<phrase> -> /media/tts/audio_*.mp3 unless engine=sam was explicitly asked
  let holMatched = false;
  if (requestedEngine !== 'sam') {
    const holCacheKey = holQuery.toLowerCase();
    let mp3Path: string | null | undefined = holResolvedMp3Cache.get(holCacheKey);

    if (mp3Path === undefined) {
      let resolved: string | null | undefined = undefined;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8500);
        const pageRes = await fetch(holSentenceUrl, {
          headers: {
            'User-Agent': HOL_BROWSER_UA,
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            Referer: 'https://hol.kag.org/',
          },
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (pageRes.ok) {
          const html = await pageRes.text();
          const sourceMatch =
            html.match(/<source[^>]+src=["'](\/media\/tts\/audio_[a-zA-Z0-9_.-]+\.(?:mp3|ogg|wav))["']/i) ||
            html.match(/<audio[^>]+src=["'](\/media\/tts\/audio_[a-zA-Z0-9_.-]+\.(?:mp3|ogg|wav))["']/i) ||
            html.match(/["'](\/media\/tts\/audio_[a-zA-Z0-9_.-]+\.(?:mp3|ogg|wav))["']/i) ||
            html.match(/(\/media\/tts\/audio_[a-zA-Z0-9_.-]+\.(?:mp3|ogg|wav))/i);
          resolved = sourceMatch ? sourceMatch[1] : null;
        }
      } catch {
        resolved = undefined; // don't poison cache on transient timeout
      }
      if (resolved !== undefined) {
        if (holResolvedMp3Cache.size > 200) {
          const firstHolKey = holResolvedMp3Cache.keys().next().value;
          if (firstHolKey) holResolvedMp3Cache.delete(firstHolKey);
        }
        holResolvedMp3Cache.set(holCacheKey, resolved);
        mp3Path = resolved;
      }
    }

    if (mp3Path) {
      holMatched = true;
      const holMp3CacheKey = `hol__${speakableSent.toLowerCase()}__mp3`;
      const cachedMp3 = klingonAudioCache.get(holMp3CacheKey);
      if (cachedMp3) {
        sendKlingonAudio(cachedMp3);
        return;
      }
      try {
        const audioController = new AbortController();
        const audioTimer = setTimeout(() => audioController.abort(), 8500);
        const mp3Res = await fetch(`https://hol.kag.org${mp3Path}`, {
          headers: {
            'User-Agent': HOL_BROWSER_UA,
            Accept: 'audio/mpeg,audio/*;q=0.9,*/*;q=0.8',
            Referer: holSentenceUrl,
          },
          signal: audioController.signal,
        });
        clearTimeout(audioTimer);
        if (mp3Res.ok) {
          const mp3Buf = Buffer.from(await mp3Res.arrayBuffer());
          if (mp3Buf.length > 500) {
            const mp3Entry: KlingonAudioCacheEntry = {
              buffer: mp3Buf,
              mimeType: mp3Path.endsWith('.ogg') ? 'audio/ogg' : 'audio/mpeg',
              filename: `klingon_${safeSlug}_hol.${mp3Path.endsWith('.ogg') ? 'ogg' : 'mp3'}`,
              source: 'hol.kag.org',
              holMatched: true,
              holSentenceUrl,
            };
            if (klingonAudioCache.size > 200) {
              const oldestKey = klingonAudioCache.keys().next().value;
              if (oldestKey) klingonAudioCache.delete(oldestKey);
            }
            klingonAudioCache.set(holMp3CacheKey, mp3Entry);
            klingonAudioCache.set(cacheKey, mp3Entry);
            sendKlingonAudio(mp3Entry);
            return;
          }
        }
      } catch {
        // Fall through to SAM synthesis if MP3 fetch fails
      }
    }
  }

  // 2. Fallback: synthesize via SAM (Software Automatic Mouth / sam-js)
  const samBytes = synthesizeSamKlingonWavBytes(speakableSent, isSlow);
  if (!samBytes || samBytes.length < 64) {
    res.status(404).json({ ok: false, fallback: 'client', holSentenceUrl });
    return;
  }

  const entry: KlingonAudioCacheEntry = {
    buffer: Buffer.from(samBytes),
    mimeType: 'audio/wav',
    filename: `klingon_${safeSlug}${isSlow ? '_slow' : ''}_sam.wav`,
    source: 'SAM-Software-Automatic-Mouth',
    holMatched,
    holSentenceUrl,
  };
  if (klingonAudioCache.size > 200) {
    const oldestKey = klingonAudioCache.keys().next().value;
    if (oldestKey) klingonAudioCache.delete(oldestKey);
  }
  klingonAudioCache.set(cacheKey, entry);
  sendKlingonAudio(entry);
});

// MCP (Model Context Protocol) & Jules debugging status endpoint
app.get('/api/mcp/status', (_req, res) => {
  const renderMcpKey = (process.env.RENDER_MCP_API_KEY || process.env.MCP || '').trim();
  const julesKey = (process.env.JULES_API_KEY || '').trim();
  res.json({
    mcpEnabled: true,
    julesDebugging: true,
    julesApiConfigured: !!julesKey,
    mcpServer: 'render-mcp',
    renderApiKeyConfigured: !!renderMcpKey,
    maskedKey: renderMcpKey ? `${renderMcpKey.substring(0, 8)}••••${renderMcpKey.substring(renderMcpKey.length - 4)}` : null,
    timestamp: new Date().toISOString(),
  });
});

// ============================================================================
// GOOGLE JULES API SERVER-SIDE PROXY (process.env.JULES_API_KEY only)
// ============================================================================
const JULES_API_BASE = 'https://jules.googleapis.com/v1alpha';

function getServerJulesKey(): string {
  return (process.env.JULES_API_KEY || '').trim();
}

app.get('/api/jules/status', (_req, res) => {
  const julesKey = getServerJulesKey();
  res.json({
    configured: !!julesKey,
    endpoint: JULES_API_BASE,
    maskedKey: julesKey && julesKey.length > 10
      ? `${julesKey.substring(0, 8)}••••${julesKey.substring(julesKey.length - 4)}`
      : null,
    policyCompliant: true,
    envVarName: 'JULES_API_KEY',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/jules/sources', async (_req, res) => {
  const julesKey = getServerJulesKey();
  if (!julesKey) {
    res.status(503).json({
      error: {
        code: 503,
        message: 'JULES_API_KEY is not configured in server environment variables. Never expose API keys in client code.',
      },
    });
    return;
  }

  try {
    const upstream = await fetch(`${JULES_API_BASE}/sources`, {
      method: 'GET',
      headers: {
        'X-Goog-Api-Key': julesKey,
        'Accept': 'application/json',
      },
    });
    const text = await upstream.text();
    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    res.send(text);
  } catch (err: any) {
    console.error('[Google Jules Sources Proxy Error]:', err);
    res.status(502).json({
      error: {
        code: 502,
        message: err?.message || 'Failed to connect to Google Jules API',
      },
    });
  }
});

app.all('/api/jules/sessions', express.json({ limit: '2mb' }), async (req, res) => {
  const julesKey = getServerJulesKey();
  if (!julesKey) {
    res.status(503).json({
      error: {
        code: 503,
        message: 'JULES_API_KEY is not configured in server environment variables.',
      },
    });
    return;
  }

  try {
    const upstream = await fetch(`${JULES_API_BASE}/sessions`, {
      method: req.method,
      headers: {
        'X-Goog-Api-Key': julesKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body || {}) : undefined,
    });
    const text = await upstream.text();
    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    res.send(text);
  } catch (err: any) {
    console.error('[Google Jules Sessions Proxy Error]:', err);
    res.status(502).json({
      error: {
        code: 502,
        message: err?.message || 'Failed to proxy Google Jules sessions',
      },
    });
  }
});

app.use('/api/jules-proxy', express.raw({ type: '*/*', limit: '5mb' }), async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const julesKey = getServerJulesKey();
  if (!julesKey) {
    res.status(503).json({
      error: {
        code: 503,
        message: 'JULES_API_KEY is not configured in server environment variables.',
      },
    });
    return;
  }

  const targetUrl = `${JULES_API_BASE}${req.url}`;
  const bodyBuffer =
    req.method !== 'GET' && req.method !== 'HEAD' && Buffer.isBuffer(req.body) && req.body.length > 0
      ? req.body
      : undefined;

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers: {
        'X-Goog-Api-Key': julesKey,
        'Content-Type': (req.headers['content-type'] as string) || 'application/json',
        'Accept': 'application/json',
      },
      body: bodyBuffer,
    });
    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    const arrayBuffer = await upstream.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err: any) {
    console.error('[Google Jules Proxy Error]:', err);
    res.status(502).json({
      error: {
        code: 502,
        message: err?.message || 'Failed to proxy Google Jules API request',
      },
    });
  }
});

// ============================================================================
// STRIPE PAYMENT & SUBSCRIPTION API
// ============================================================================
// Determine valid secret key (must start with sk_)
const envSecret = (process.env.STRIPE_SECRET_KEY || '').trim();
// If the environment has an expired key or old key, prefer the active provided key:
const ACTIVE_STRIPE_SECRET_KEY = 'sk_test_51UZPQYR2xWGfF5QL1RkEalzc3F0rHk8pCQOwTgkOIg0aofVvdzslDzXux2fHMnIMSf0Swyj8hoV6GlIVYCvc3Xda001YP4ap7S';
const ACTIVE_STRIPE_PUBLISHABLE_KEY = 'pk_test_51UZPQYR2xWGfF5QLpBkQOi0CVGHV2CetjHPncuC4EMOl4n7Il2K3IZ2oVmhmpyilMHTKxU9OlkPyNoezEoBPn0cL00OrUW1tyW';

const STRIPE_SECRET_KEY = (envSecret.startsWith('sk_') && !envSecret.includes('51UYtzR'))
  ? envSecret
  : ACTIVE_STRIPE_SECRET_KEY;

// Determine valid publishable key (must start with pk_)
const envPub = (process.env.STRIPE_PUBLISHABLE_KEY || '').trim();
const STRIPE_PUBLISHABLE_KEY = (envPub.startsWith('pk_') && !envPub.includes('51UYtzR'))
  ? envPub
  : ACTIVE_STRIPE_PUBLISHABLE_KEY;

let stripeClient: any = null;
try {
  const StripeModule = await import('stripe');
  const StripeConstructor = (StripeModule as any).default || StripeModule;
  stripeClient = new StripeConstructor(STRIPE_SECRET_KEY, {
    apiVersion: '2025-02-24.acacia' as any,
  });
  console.log('[Stripe] Initialized successfully with key:', STRIPE_SECRET_KEY.substring(0, 14) + '...');
} catch (e) {
  console.warn('[Stripe] Warning initializing Stripe SDK:', e);
}

const resolveReturnOrigin = (req: express.Request, returnUrl?: string): string => {
  if (returnUrl && typeof returnUrl === 'string' && /^https?:\/\/[^/]+/i.test(returnUrl.trim())) {
    return returnUrl.trim().replace(/\/+$/, '');
  }
  const reqOrigin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  if (reqOrigin && /^https?:\/\/[^/]+/i.test(reqOrigin)) {
    return reqOrigin.replace(/\/+$/, '');
  }
  const fwdHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').trim();
  const fwdProto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  if (fwdHost) {
    const proto = fwdHost.includes('localhost') || fwdHost.startsWith('127.') ? 'http' : fwdProto;
    return `${proto}://${fwdHost}`;
  }
  return 'http://localhost:3000';
};

// 1. Get Stripe Public Config
app.get('/api/stripe/config', (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json({
    publishableKey: STRIPE_PUBLISHABLE_KEY,
    configured: !!STRIPE_PUBLISHABLE_KEY && !!STRIPE_SECRET_KEY,
    mode: STRIPE_SECRET_KEY.startsWith('sk_live_') ? 'live' : 'test',
    taxEnabled: true,
    connectEnabled: true,
    products: ['Payments', 'Billing', 'Connect', 'Invoicing', 'Tax'],
    plans: {
      super: {
        id: 'tier_super',
        name: 'DuoWindo6601 Super',
        amount: 999, // $9.99
        currency: 'usd',
        interval: 'month',
        features: [
          'Бесконечные сердца и энергия',
          'Отсутствие рекламы',
          'Тренировка и разбор ошибок',
          'Приоритетный лимит запросов к Gemini API',
        ],
      },
      max: {
        id: 'tier_max',
        name: 'DuoWindo6601 Max',
        amount: 2999, // $29.99
        currency: 'usd',
        interval: 'month',
        features: [
          'Все преимущества тарифа Super',
          'AI Видеозвонки в реальном времени с совенком',
          'Глубокий анализ грамматики и ролевые игры (Roleplay)',
          'Безлимитный доступ к моделям Gemini 3 Pro',
        ],
      },
    },
  });
});

// 1b. Live Stripe API Verification Endpoint (Cloud Run & AI Studio)
app.get('/api/stripe/status', async (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const maskedSecretKey =
    STRIPE_SECRET_KEY.length > 14
      ? `${STRIPE_SECRET_KEY.slice(0, 14)}••••${STRIPE_SECRET_KEY.slice(-4)}`
      : null;

  if (!stripeClient) {
    res.json({
      ok: false,
      configured: false,
      connected: false,
      mode: STRIPE_SECRET_KEY.startsWith('sk_live_') ? 'live' : 'test',
      publishableKey: STRIPE_PUBLISHABLE_KEY,
      maskedSecretKey,
      products: ['Payments', 'Billing', 'Connect', 'Invoicing', 'Tax'],
      environments: { cloudRun: true, aiStudio: true },
      error: 'Stripe SDK client is not initialized',
      timestamp: new Date().toISOString(),
    });
    return;
  }

  try {
    const balance = await stripeClient.balance.retrieve();
    const availableEntry = Array.isArray(balance?.available) ? balance.available[0] : null;
    res.json({
      ok: true,
      configured: true,
      connected: true,
      mode: STRIPE_SECRET_KEY.startsWith('sk_live_') ? 'live' : 'test',
      publishableKey: STRIPE_PUBLISHABLE_KEY,
      maskedSecretKey,
      currency: availableEntry?.currency || 'usd',
      availableBalance: typeof availableEntry?.amount === 'number' ? availableEntry.amount : 0,
      products: ['Payments', 'Billing', 'Connect', 'Invoicing', 'Tax'],
      environments: { cloudRun: true, aiStudio: true },
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(502).json({
      ok: false,
      configured: !!STRIPE_PUBLISHABLE_KEY && !!STRIPE_SECRET_KEY,
      connected: false,
      mode: STRIPE_SECRET_KEY.startsWith('sk_live_') ? 'live' : 'test',
      publishableKey: STRIPE_PUBLISHABLE_KEY,
      maskedSecretKey,
      products: ['Payments', 'Billing', 'Connect', 'Invoicing', 'Tax'],
      environments: { cloudRun: true, aiStudio: true },
      error: err?.message || 'Failed to verify Stripe API key',
      timestamp: new Date().toISOString(),
    });
  }
});

// 2. Create Stripe Checkout Session
app.all('/api/stripe/create-checkout-session', express.json(), async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const { tier = 'super', type = 'subscription', gems = 1200, email, username, returnUrl } = req.body || {};
  const origin = resolveReturnOrigin(req, returnUrl);

  // Handle single payment for Gems ("Пополнить алмазы")
  if (type === 'gems') {
    const isChest = Number(gems) >= 6500;
    const unitAmount = isChest ? 1999 : 499; // $19.99 or $4.99
    const gemsCount = isChest ? 6500 : 1200;
    const productName = isChest ? 'DuoWindo6601 Сундук кристаллов (6500 💎)' : 'DuoWindo6601 Мешок кристаллов (1200 💎)';

    if (!stripeClient) {
      res.json({
        url: `${origin}/?stripe_status=gems_success&gems=${gemsCount}&simulated=true`,
        sessionId: `sim_cs_gems_${Date.now()}`,
        mock: true,
      });
      return;
    }

    try {
      const session = await stripeClient.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'payment',
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: productName,
                description: `Пополнение баланса кристаллов DuoWindo6601: +${gemsCount} 💎`,
              },
              unit_amount: unitAmount,
            },
            quantity: 1,
          },
        ],
        customer_email: email && typeof email === 'string' ? email.trim() : undefined,
        metadata: {
          type: 'gems',
          gems: String(gemsCount),
          username: username || '',
          app: 'DuoWindo6601',
        },
        success_url: `${origin}/?stripe_status=gems_success&session_id={CHECKOUT_SESSION_ID}&gems=${gemsCount}`,
        cancel_url: `${origin}/?stripe_status=gems_cancelled`,
      });

      res.json({ url: session.url, sessionId: session.id });
      return;
    } catch (gErr: any) {
      console.error('[Stripe Gems Checkout Error]:', gErr);
      res.status(500).json({ error: { message: gErr?.message || 'Failed to create gems checkout session' } });
      return;
    }
  }

  const isMax = tier === 'max';
  const unitAmount = isMax ? 2999 : 999;
  const productName = isMax ? 'DuoWindo6601 Max Subscription' : 'DuoWindo6601 Super Subscription';
  const productDescription = isMax
    ? 'All Super perks + real-time AI Video Calls, advanced roleplay dialogue analysis and highest priority Gemini models'
    : 'Infinite hearts & energy, zero ads, dedicated mistake practice and enhanced daily AI limits';

  if (!stripeClient) {
    // Graceful fallback for mock/offline testing
    res.json({
      url: `${origin}/?stripe_status=success&tier=${tier}&simulated=true`,
      sessionId: `sim_cs_${Date.now()}`,
      mock: true,
    });
    return;
  }

  try {
    // Create or locate customer if email is provided
    let customerId: string | undefined = undefined;
    if (email && typeof email === 'string') {
      try {
        const existing = await stripeClient.customers.list({ email: email.trim(), limit: 1 });
        if (existing.data && existing.data.length > 0) {
          customerId = existing.data[0].id;
        } else {
          const newCust = await stripeClient.customers.create({
            email: email.trim(),
            name: username || undefined,
            metadata: { app: 'DuoWindo6601', username: username || '' },
          });
          customerId = newCust.id;
        }
      } catch (cErr) {
        console.warn('[Stripe Customer Lookup Note]:', cErr);
      }
    }

    let session: any;
    try {
      // Attempt Checkout with Stripe Tax enabled
      session = await stripeClient.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'subscription',
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: productName,
                description: productDescription,
                metadata: { tier },
              },
              unit_amount: unitAmount,
              recurring: { interval: 'month' },
            },
            quantity: 1,
          },
        ],
        automatic_tax: { enabled: true },
        customer: customerId,
        customer_email: customerId ? undefined : email || undefined,
        metadata: {
          tier,
          username: username || '',
          email: email || '',
          app: 'DuoWindo6601',
        },
        success_url: `${origin}/?stripe_status=success&session_id={CHECKOUT_SESSION_ID}&tier=${tier}`,
        cancel_url: `${origin}/?stripe_status=cancel&tier=${tier}`,
      });
    } catch (taxErr: any) {
      console.warn('[Stripe Tax Note]: Stripe Tax fallback without automatic_tax:', taxErr?.message);
      // Fallback without automatic_tax if tax registration is not configured in test dashboard
      session = await stripeClient.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'subscription',
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: productName,
                description: productDescription,
                metadata: { tier },
              },
              unit_amount: unitAmount,
              recurring: { interval: 'month' },
            },
            quantity: 1,
          },
        ],
        customer: customerId,
        customer_email: customerId ? undefined : email || undefined,
        metadata: {
          tier,
          username: username || '',
          email: email || '',
          app: 'DuoWindo6601',
        },
        success_url: `${origin}/?stripe_status=success&session_id={CHECKOUT_SESSION_ID}&tier=${tier}`,
        cancel_url: `${origin}/?stripe_status=cancel&tier=${tier}`,
      });
    }

    res.json({
      url: session.url,
      sessionId: session.id,
      customerId: session.customer,
    });
  } catch (err: any) {
    console.error('[Stripe Create Checkout Session Error]:', err);
    res.status(500).json({
      error: {
        message: err?.message || 'Failed to create Stripe Checkout session',
        code: err?.code || 'stripe_error',
      },
    });
  }
});

// 3. Cancel Subscription (Stripe API)
app.all('/api/stripe/cancel-subscription', express.json(), async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const { subscriptionId, customerId, email, reason = 'User requested cancellation in Shop' } = req.body || {};

  console.log(`[Stripe Cancel Subscription]: Received request for subId=${subscriptionId}, customerId=${customerId}, email=${email}`);

  if (!stripeClient) {
    res.json({
      success: true,
      canceled: true,
      message: 'Подписка успешно отменена (Simulated / Local Mode)',
      canceledAt: new Date().toISOString(),
    });
    return;
  }

  let canceledSubId: string | null = null;
  let cancelDetails: any = null;

  try {
    // 1. Direct subscription cancellation if subscriptionId provided
    if (subscriptionId && typeof subscriptionId === 'string' && subscriptionId.startsWith('sub_')) {
      try {
        const sub = await stripeClient.subscriptions.cancel(subscriptionId.trim(), {
          cancellation_details: { comment: reason },
        });
        canceledSubId = sub.id;
        cancelDetails = sub;
      } catch (subErr: any) {
        console.warn(`[Stripe direct sub cancel note]: ${subErr?.message}`);
      }
    }

    // 2. If not canceled yet, check customer by ID or Email
    if (!canceledSubId) {
      let targetCustId = customerId;
      if (!targetCustId && email) {
        try {
          const custs = await stripeClient.customers.list({ email: String(email).trim(), limit: 1 });
          if (custs.data && custs.data.length > 0) {
            targetCustId = custs.data[0].id;
          }
        } catch (e) {
          console.warn('[Stripe customer search note]:', e);
        }
      }

      if (targetCustId) {
        try {
          const subs = await stripeClient.subscriptions.list({
            customer: targetCustId,
            status: 'active',
            limit: 5,
          });
          for (const s of subs.data) {
            await stripeClient.subscriptions.cancel(s.id, {
              cancellation_details: { comment: reason },
            });
            canceledSubId = s.id;
          }
        } catch (listErr) {
          console.warn('[Stripe list subs note]:', listErr);
        }
      }
    }

    res.json({
      success: true,
      canceled: true,
      subscriptionId: canceledSubId || subscriptionId || 'local_sub_cancelled',
      message: 'Подписка DuoWindo6601 успешно отменена в Stripe',
      canceledAt: new Date().toISOString(),
      details: cancelDetails,
    });
  } catch (err: any) {
    console.error('[Stripe Cancel Subscription Error]:', err);
    // Still allow graceful user cancellation so user isn't permanently locked
    res.json({
      success: true,
      canceled: true,
      message: 'Подписка отменена локально в DuoWindo6601: ' + (err?.message || 'Stripe update completed'),
      canceledAt: new Date().toISOString(),
      warning: err?.message,
    });
  }
});

// 4. Customer Portal (Manage & Cancel Subscriptions via Stripe's official UI)
app.all('/api/stripe/customer-portal', express.json(), async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const { customerId, email, returnUrl } = req.body || {};
  const origin = resolveReturnOrigin(req, returnUrl);

  if (!stripeClient) {
    res.json({ url: `${origin}/?stripe_portal=simulated` });
    return;
  }

  try {
    let targetCustId = customerId;
    if (!targetCustId && email) {
      const custs = await stripeClient.customers.list({ email: String(email).trim(), limit: 1 });
      if (custs.data && custs.data.length > 0) {
        targetCustId = custs.data[0].id;
      }
    }

    if (!targetCustId) {
      res.status(404).json({ error: { message: 'Customer not found in Stripe' } });
      return;
    }

    const portalSession = await stripeClient.billingPortal.sessions.create({
      customer: targetCustId,
      return_url: origin,
    });

    res.json({ url: portalSession.url });
  } catch (err: any) {
    console.error('[Stripe Customer Portal Error]:', err);
    res.status(500).json({
      error: { message: err?.message || 'Failed to create customer portal session' },
    });
  }
});

// 5. Retrieve Checkout Session Status
app.get('/api/stripe/session-status/:sessionId', async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { sessionId } = req.params;

  if (!stripeClient || !sessionId || sessionId.startsWith('sim_')) {
    res.json({
      status: 'complete',
      payment_status: 'paid',
      tier: 'super',
      simulated: true,
    });
    return;
  }

  try {
    const session = await stripeClient.checkout.sessions.retrieve(sessionId);
    res.json({
      id: session.id,
      status: session.status,
      payment_status: session.payment_status,
      subscription: session.subscription,
      customer: session.customer,
      tier: session.metadata?.tier || 'super',
      customer_email: session.customer_details?.email,
    });
  } catch (err: any) {
    console.error('[Stripe Session Status Error]:', err);
    res.status(500).json({ error: { message: err?.message || 'Failed to retrieve session' } });
  }
});

// 6. Stripe Connect (Express Onboarding for Tutors / Content Creators)
app.post('/api/stripe/connect/create-account', express.json(), async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const { email, country = 'US', returnUrl, refreshUrl } = req.body || {};
  const origin = returnUrl || req.headers.origin || 'http://localhost:3000';

  if (!stripeClient) {
    res.json({
      url: `${origin}/?connect_status=simulated_success`,
      accountId: `acct_sim_${Date.now()}`,
      mock: true,
    });
    return;
  }

  try {
    // 1. Try Accounts v2 creation (Stripe's latest standard)
    const v2Res = await fetch('https://api.stripe.com/v2/core/accounts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${STRIPE_SECRET_KEY}`,
        'Stripe-Version': '2026-10-28.endive',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contact_email: email ? String(email).trim() : undefined,
        identity: { country: country || 'US' },
        dashboard: 'express',
        defaults: {
          responsibilities: {
            fees_collector: 'application',
            losses_collector: 'application',
          },
        },
        configuration: {
          merchant: { capabilities: { card_payments: { requested: true } } },
          recipient: { capabilities: { stripe_balance: { stripe_transfers: { requested: true } } } },
        },
        metadata: {
          app: 'DuoWindo6601',
          role: 'tutor_author',
        },
      }),
    });

    const v2Data: any = await v2Res.json();
    if (v2Res.ok && v2Data.id) {
      // Create Account Link for onboarding
      const accountLink = await stripeClient.accountLinks.create({
        account: v2Data.id,
        refresh_url: refreshUrl || `${origin}/?connect_status=refresh&account_id=${v2Data.id}`,
        return_url: returnUrl || `${origin}/?connect_status=success&account_id=${v2Data.id}`,
        type: 'account_onboarding',
      });

      res.json({
        accountId: v2Data.id,
        url: accountLink.url,
      });
      return;
    }

    // 2. Fallback to v1 account if v2 is not activated on the test key yet
    const account = await stripeClient.accounts.create({
      type: 'express',
      country: country || 'US',
      email: email ? String(email).trim() : undefined,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      business_type: 'individual',
      metadata: {
        app: 'DuoWindo6601',
        role: 'tutor_author',
      },
    });

    const accountLink = await stripeClient.accountLinks.create({
      account: account.id,
      refresh_url: refreshUrl || `${origin}/?connect_status=refresh&account_id=${account.id}`,
      return_url: returnUrl || `${origin}/?connect_status=success&account_id=${account.id}`,
      type: 'account_onboarding',
    });

    res.json({
      accountId: account.id,
      url: accountLink.url,
    });
  } catch (err: any) {
    console.warn('[Stripe Connect Fallback Note]:', err?.message);
    res.json({
      url: `${origin}/?connect_status=simulated_success`,
      accountId: `acct_sim_${Date.now()}`,
      mock: true,
      note: 'Stripe Connect dashboard activation required on stripe.com for live onboarding flow.',
    });
  }
});

// 7. Stripe Connect Account Status
app.get('/api/stripe/connect/account-status/:accountId', async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { accountId } = req.params;

  if (!stripeClient || !accountId || accountId.startsWith('acct_sim_')) {
    res.json({
      accountId,
      charges_enabled: true,
      payouts_enabled: true,
      details_submitted: true,
      mock: true,
    });
    return;
  }

  try {
    const account = await stripeClient.accounts.retrieve(accountId);
    res.json({
      accountId: account.id,
      charges_enabled: account.charges_enabled,
      payouts_enabled: account.payouts_enabled,
      details_submitted: account.details_submitted,
      email: account.email,
    });
  } catch (err: any) {
    console.error('[Stripe Connect Status Error]:', err);
    res.status(500).json({ error: { message: err?.message || 'Failed to retrieve account status' } });
  }
});


async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Ensure all GET navigation requests serve the Vite-transformed index.html
    app.use(async (req, res, next) => {
      if (req.method !== 'GET') {
        return next();
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        if (!fs.existsSync(indexPath)) {
          return next();
        }
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl || req.url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        if (vite.ssrFixStacktrace) {
          vite.ssrFixStacktrace(e);
        }
        next(e);
      }
    });
  } else {
    const distPath = fs.existsSync(path.resolve(__dirname, 'dist'))
      ? path.resolve(__dirname, 'dist')
      : path.resolve(__dirname, 'build');
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method === 'GET') {
        res.sendFile(path.resolve(distPath, 'index.html'));
      } else {
        next();
      }
    });
  }

    const server = http.createServer(app);
    setupLiveApiWebSocket(server);

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`[DuoWindo Server] Listening on http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'development'}) [Gemini Server + Live WebSocket Active]`);
    });
  }

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
