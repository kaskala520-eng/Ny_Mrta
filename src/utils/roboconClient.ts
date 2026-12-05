import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createWorker } from 'tesseract.js';
import { WORLD_LANGUAGES, detectLanguageCode, isRtlLangCode, resolveLangCode } from './clientTranslator';
import { base64WavToBlob } from './roboconMediaExtractor';

export type RoboConVoicePersona = 'Puck' | 'Zephyr' | 'Kore' | 'Charon' | 'Fenrir';

export const ROBOCON_VOICE_PERSONAS: Array<{ id: RoboConVoicePersona; labelAr: string; labelEn: string }> = [
  { id: 'Puck', labelAr: 'باك (ودود ومتحمس)', labelEn: 'Puck (Friendly)' },
  { id: 'Zephyr', labelAr: 'زيفير (متزن وواضح)', labelEn: 'Zephyr (Clear)' },
  { id: 'Kore', labelAr: 'كوري (دافئ وناعم)', labelEn: 'Kore (Warm)' },
  { id: 'Charon', labelAr: 'شارون (عميق ووقور)', labelEn: 'Charon (Deep)' },
  { id: 'Fenrir', labelAr: 'فنرير (حيوي وسريع)', labelEn: 'Fenrir (Energetic)' },
];

if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

export interface RoboConEquationBoard {
  givens: string;
  required: string;
  law: string;
  steps: string[];
  result: string;
}

export interface RoboConExperimentPlan {
  tools: string[];
  steps: string[];
  outcome: string;
}

export interface RoboConLessonStep {
  topicTitle?: string;
  isBlurry?: boolean;
  coreIdea?: string;
  openWhiteboard?: boolean;
  spokenText: string;
  writtenSubtitleText: string;
  encouragementBadge: string;
  visualDescription?: string;
  equationBoard?: RoboConEquationBoard | null;
  whiteboardSvg?: string;
  diagramBreakdown?: string[];
  experimentPlan?: RoboConExperimentPlan | null;
  realLifeExample?: string;
  sayAfterMePhrase: string;
  stepQuestion: string;
  requiresRetry: boolean;
  stepNumber: number;
  detectedLanguage?: string;
}

/**
 * Sanitize inline SVG generated for the RoboCon Whiteboard so it renders cleanly & safely
 */
export function sanitizeRoboConSvg(rawSvg?: string): string {
  const s = (rawSvg || '').trim();
  if (!s || !s.toLowerCase().includes('<svg')) return '';
  const start = s.toLowerCase().indexOf('<svg');
  const end = s.toLowerCase().lastIndexOf('</svg>');
  if (start === -1 || end === -1 || end <= start) return '';
  let fragment = s.slice(start, end + 6);
  fragment = fragment
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
    .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, '')
    .replace(/javascript:/gi, '');
  if (!/class=/i.test(fragment.slice(0, fragment.indexOf('>')))) {
    fragment = fragment.replace('<svg', '<svg class="w-full h-auto max-h-[260px]"');
  }
  return fragment;
}

export interface RoboConChatTurn {
  id: string;
  role: 'robocon' | 'student';
  text: string;
  lesson?: RoboConLessonStep;
  timestamp: string;
}

export function getRoboConGreeting(langCodeOrLabel: string): string {
  const code = resolveLangCode(langCodeOrLabel).toLowerCase();
  if (code === 'auto') {
    return 'أهلاً بك! أنا روبوكون — منصة ذكاء اصطناعي متطورة تتحدث معك نصاً وصوتاً مثل ChatGPT وتدعم جميع لغات العالم. اسألني أي شيء أو ارفع صورة أو ملفاً أو صوتاً أو فيديو لنبدأ فوراً!';
  }
  if (code === 'ar') {
    return 'أهلاً بك يا صديقي، أنا روبوكون — مساعدك الذكي المتطور للنص والصوت. اسألني في أي مجال، أو ارفع صورة أو ملفاً أو فيديو أو صوتاً وسأفهمه وأشرحه لك فوراً!';
  }
  if (code === 'en') {
    return "Hello! I'm RoboCon, your advanced text & voice AI assistant supporting all world languages. Ask me anything, chat live by voice, or upload any image, file, audio, or video!";
  }
  if (code === 'fr') {
    return "Bonjour ! Je suis RoboCon, votre assistant IA avancé (texte et voix) qui maîtrise toutes les langues du monde. Posez-moi une question ou envoyez une image, un fichier, un audio ou une vidéo !";
  }
  if (code === 'tr') {
    return 'Merhaba! Ben RoboCon, dünyadaki tüm dilleri destekleyen gelişmiş sesli ve yazılı yapay zekâ asistanın. İstediğini sor veya dosya, resim, ses ya da video yükle!';
  }
  if (code === 'ku') {
    return 'سڵاو! من رۆبۆکۆنم، سەکۆی زیرەکی دەستکردی پێشکەوتوو بە دەنگ و نووسین بۆ هەموو زمانەکانی جیهان. هەر پرسیارێکت هەیە بیکە یان وێنە و فایل و ڤیدیۆ بنێرە!';
  }
  if (code === 'de') {
    return 'Hallo! Ich bin RoboCon, dein fortschrittlicher Text- und Sprach-KI-Assistent für alle Sprachen der Welt. Frag mich alles oder lade Bilder, Dateien, Audio oder Videos hoch!';
  }
  if (code === 'es') {
    return '¡Hola! Soy RoboCon, tu asistente de IA avanzado de texto y voz compatible con todos los idiomas del mundo. ¡Pregúntame lo que quieras o sube cualquier imagen, archivo, audio o video!';
  }
  if (code === 'fa') {
    return 'سلام! من روبوکان هستم، دستیار پیشرفته هوش مصنوعی متنی و صوتی با پشتیبانی از همه زبان‌های دنیا. هر سوالی داری بپرس یا تصویر، فایل، صدا یا ویدیو آپلود کن!';
  }
  const match = WORLD_LANGUAGES.find((l) => l.code.toLowerCase() === code);
  const label = match ? match.nativeName : langCodeOrLabel;
  return `RoboCon (${label}): Hello! Ask me anything by text or voice in ${label}, or upload any image, document, audio, or video!`;
}

export function getRoboConSpeechLangTag(langCodeOrLabel: string, sampleText: string = ''): string {
  let code = resolveLangCode(langCodeOrLabel).toLowerCase();
  if (code === 'auto') {
    code = (sampleText ? detectLanguageCode(sampleText) : 'ar').toLowerCase();
  }
  const map: Record<string, string> = {
    ar: 'ar-SA',
    en: 'en-US',
    fr: 'fr-FR',
    es: 'es-ES',
    de: 'de-DE',
    tr: 'tr-TR',
    fa: 'fa-IR',
    ku: 'ckb-IQ',
    it: 'it-IT',
    ru: 'ru-RU',
    'zh-cn': 'zh-CN',
    'zh-tw': 'zh-TW',
    ja: 'ja-JP',
    ko: 'ko-KR',
    hi: 'hi-IN',
    pt: 'pt-BR',
    ur: 'ur-PK',
    ps: 'ps-AF',
    nl: 'nl-NL',
    pl: 'pl-PL',
    sv: 'sv-SE',
    no: 'nb-NO',
    da: 'da-DK',
    fi: 'fi-FI',
    uk: 'uk-UA',
    cs: 'cs-CZ',
    ro: 'ro-RO',
    hu: 'hu-HU',
    id: 'id-ID',
    ms: 'ms-MY',
    th: 'th-TH',
    vi: 'vi-VN',
    bn: 'bn-BD',
    ta: 'ta-IN',
    te: 'te-IN',
    mr: 'mr-IN',
    gu: 'gu-IN',
    pa: 'pa-IN',
    ne: 'ne-NP',
    si: 'si-LK',
    my: 'my-MM',
    km: 'km-KH',
    he: 'he-IL',
    sw: 'sw-KE',
    el: 'el-GR',
    az: 'az-AZ',
    uz: 'uz-UZ',
    kk: 'kk-KZ',
    mn: 'mn-MN',
    ka: 'ka-GE',
    hy: 'hy-AM',
    bg: 'bg-BG',
    sr: 'sr-RS',
    hr: 'hr-HR',
    sk: 'sk-SK',
    sl: 'sl-SI',
    bs: 'bs-BA',
    sq: 'sq-AL',
    mk: 'mk-MK',
    et: 'et-EE',
    lv: 'lv-LV',
    lt: 'lt-LT',
    is: 'is-IS',
    ga: 'ga-IE',
    cy: 'cy-GB',
    mt: 'mt-MT',
    ca: 'ca-ES',
    tl: 'fil-PH',
    am: 'am-ET',
    ha: 'ha-NG',
    yo: 'yo-NG',
    zu: 'zu-ZA',
    af: 'af-ZA',
    so: 'so-SO',
  };
  return map[code] || code || 'ar-SA';
}

export function getRoboConLanguageDisplay(langCodeOrLabel: string): {
  code: string;
  label: string;
  isRTL: boolean;
} {
  const code = resolveLangCode(langCodeOrLabel);
  if (code === 'auto') {
    return {
      code: 'auto',
      label: 'تلقائي · Auto (جميع لغات العالم)',
      isRTL: true,
    };
  }
  const match = WORLD_LANGUAGES.find((l) => l.code.toLowerCase() === code.toLowerCase());
  return {
    code,
    label: match ? `${match.nativeName} (${match.labelAr})` : langCodeOrLabel,
    isRTL: isRtlLangCode(code),
  };
}

/**
 * Slice extracted multi-page document text strictly to the requested page range [from..to]
 */
export function sliceTextByPageRange(
  fullText: string,
  totalPages: number,
  mode: 'all' | 'range',
  fromPage: number,
  toPage: number
): string {
  const clean = (fullText || '').trim();
  if (!clean || mode === 'all' || totalPages <= 1) {
    return clean;
  }

  const safeFrom = Math.max(1, Math.min(totalPages, Math.floor(fromPage || 1)));
  const safeTo = Math.max(safeFrom, Math.min(totalPages, Math.floor(toPage || safeFrom)));

  // Check if text has explicit "--- صفحة X / Page X ---" markers
  const markerRegex = /---\s*صفحة\s*(\d+)\s*\/\s*Page\s*\d+\s*---/gi;
  const matches = Array.from(clean.matchAll(markerRegex));

  if (matches.length > 0) {
    const sections: string[] = [];
    for (let i = 0; i < matches.length; i++) {
      const pageNum = parseInt(matches[i][1], 10);
      const startIdx = matches[i].index ?? 0;
      const endIdx = i + 1 < matches.length ? (matches[i + 1].index ?? clean.length) : clean.length;
      if (pageNum >= safeFrom && pageNum <= safeTo) {
        sections.push(clean.slice(startIdx, endIdx).trim());
      }
    }
    if (sections.length > 0) {
      return sections.join('\n\n');
    }
  }

  // Fallback for Word / TXT multi-page: split evenly into virtual pages
  const words = clean.split(/\s+/);
  const wordsPerPage = Math.max(80, Math.ceil(words.length / Math.max(1, totalPages)));
  const startWord = (safeFrom - 1) * wordsPerPage;
  const endWord = Math.min(words.length, safeTo * wordsPerPage);
  const sliced = words.slice(startWord, endWord).join(' ').trim();
  return sliced || clean;
}

/**
 * Render exact PDF pages in range [fromPage..toPage] to PNGs (for scanned diagrams, images, handwritten notes)
 */
export async function renderPdfRangeThumbnails(
  file: File,
  fromPage: number,
  toPage: number,
  maxImages: number = 4
): Promise<Array<{ pageNumber: number; dataUrl: string }>> {
  try {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
    const total = pdf.numPages || 1;
    const start = Math.max(1, Math.min(total, fromPage));
    const end = Math.max(start, Math.min(total, toPage, start + maxImages - 1));
    const output: Array<{ pageNumber: number; dataUrl: string }> = [];

    for (let p = start; p <= end; p++) {
      const page = await pdf.getPage(p);
      const viewport = page.getViewport({ scale: 1.35 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      output.push({
        pageNumber: p,
        dataUrl: canvas.toDataURL('image/png', 0.88),
      });
    }
    return output;
  } catch (err) {
    console.warn('Could not render PDF page thumbnails:', err);
    return [];
  }
}

/**
 * Synchronized Audio + Live Subtitle Player
 * Attempts high-quality Gemini TTS first, falls back to SpeechSynthesis seamlessly.
 * Calls `onWordProgress(revealedCharCount)` in exact real-time sync with voice output!
 */
export class RoboConVoiceController {
  private currentAudio: HTMLAudioElement | null = null;
  private syncTimer: ReturnType<typeof setInterval> | null = null;
  private safetyTimer: ReturnType<typeof setTimeout> | null = null;
  private audioCache = new Map<string, string>();
  private aiTtsCooldownUntil = 0;
  private stopped = false;
  private paused = false;

  // Resumable playback tracking
  private activeFullText = '';
  private activeLanguage = 'ar';
  private activeRate = 0.95;
  private activeRevealed = 0;
  private activeBaseOffset = 0;
  private activeOnProgress?: (len: number) => void;
  private activeBrowserDone?: () => void;
  private browserSpeechActive = false;

  stop() {
    this.stopped = true;
    this.paused = false;
    this.browserSpeechActive = false;
    this.activeBrowserDone = undefined;
    if (this.syncTimer !== null) {
      globalThis.clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
    if (this.safetyTimer !== null) {
      globalThis.clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.src = '';
      } catch {
        // Ignore cleanup errors
      }
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  /**
   * Pause active RoboCon voice & subtitle progression cleanly without losing position
   */
  pause() {
    if (this.stopped || this.paused) return;
    this.paused = true;

    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
      } catch {
        // Ignore
      }
    }

    if (this.browserSpeechActive) {
      if (this.syncTimer !== null) {
        globalThis.clearInterval(this.syncTimer);
        this.syncTimer = null;
      }
      if (this.safetyTimer !== null) {
        globalThis.clearTimeout(this.safetyTimer);
        this.safetyTimer = null;
      }
      this.activeBaseOffset = Math.max(0, Math.min(this.activeFullText.length, this.activeRevealed));
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
    }
  }

  /**
   * Resume RoboCon voice & subtitle reveal from the exact paused position
   */
  resume() {
    if (this.stopped || !this.paused) return;
    this.paused = false;

    if (this.currentAudio) {
      try {
        void this.currentAudio.play();
      } catch {
        // Ignore
      }
      return;
    }

    if (this.browserSpeechActive && this.activeBrowserDone) {
      const remaining = this.activeFullText.slice(this.activeBaseOffset);
      if (!remaining.trim()) {
        this.activeOnProgress?.(this.activeFullText.length);
        this.activeBrowserDone();
        return;
      }
      this.startBrowserUtteranceSegment(
        remaining,
        this.activeBaseOffset,
        this.activeFullText.length,
        this.activeLanguage,
        this.activeRate,
        this.activeOnProgress,
        this.activeBrowserDone
      );
    }
  }

  async fetchAudioWavBlob(
    text: string,
    language: string,
    voiceName: string = 'Puck',
    userId?: string
  ): Promise<{ blob: Blob | null; quotaExhausted?: boolean }> {
    const cleanText = (text || '').trim();
    if (!cleanText) return { blob: null };
    const cacheKey = `${voiceName}::${language}::${cleanText}`;
    const cached = this.audioCache.get(cacheKey);
    if (cached) {
      return { blob: base64WavToBlob(cached, 'audio/wav') };
    }

    if (Date.now() <= this.aiTtsCooldownUntil) {
      return { blob: null, quotaExhausted: true };
    }

    try {
      const resp = await fetch('/api/robocon/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText, language, voiceName, userId }),
      });
      if (!resp.ok) return { blob: null };
      const data = await resp.json();
      if (data?.quotaExhausted) {
        this.aiTtsCooldownUntil = Date.now() + 15 * 60 * 1000;
      }
      if (data?.success && data?.audioBase64) {
        if (this.audioCache.size >= 40) {
          const firstKey = this.audioCache.keys().next().value;
          if (firstKey) this.audioCache.delete(firstKey);
        }
        this.audioCache.set(cacheKey, data.audioBase64);
        return { blob: base64WavToBlob(data.audioBase64, 'audio/wav') };
      }
      return { blob: null, quotaExhausted: Boolean(data?.quotaExhausted) };
    } catch {
      return { blob: null };
    }
  }

  async speakWithSyncedSubtitles(options: {
    text: string;
    language: string;
    voiceName?: string;
    rate?: number;
    useNaturalAiVoice?: boolean;
    userId?: string;
    onStart?: () => void;
    onProgress?: (revealedLength: number) => void;
    onEnd?: () => void;
  }): Promise<void> {
    this.stop();
    this.stopped = false;
    this.paused = false;

    const {
      text,
      language,
      voiceName = 'Puck',
      rate = 0.95,
      useNaturalAiVoice = true,
      userId,
      onStart,
      onProgress,
      onEnd,
    } = options;

    const cleanText = (text || '').trim();
    if (!cleanText) {
      onEnd?.();
      return;
    }

    const effectiveLang =
      resolveLangCode(language) === 'auto' ? detectLanguageCode(cleanText) : language;

    this.activeFullText = cleanText;
    this.activeLanguage = effectiveLang;
    this.activeRate = rate;
    this.activeRevealed = 0;
    this.activeBaseOffset = 0;

    const trackedProgress = (count: number) => {
      const clamped = Math.max(0, Math.min(cleanText.length, count));
      this.activeRevealed = clamped;
      onProgress?.(clamped);
    };
    this.activeOnProgress = trackedProgress;

    onStart?.();
    trackedProgress(0);

    const cacheKey = `${voiceName}::${language}::${cleanText}`;
    const cachedWav = this.audioCache.get(cacheKey);

    // 1. Play cached Gemini WAV immediately when available
    if (cachedWav && useNaturalAiVoice) {
      const played = await this.playWavWithSync(cachedWav, cleanText.length, rate, trackedProgress);
      if (played) {
        if (!this.stopped) {
          trackedProgress(cleanText.length);
          onEnd?.();
        }
        return;
      }
    }

    // 2. Try Gemini Natural TTS audio when online, requested, and not in quota cooldown
    if (
      useNaturalAiVoice &&
      Date.now() > this.aiTtsCooldownUntil &&
      typeof navigator !== 'undefined' &&
      navigator.onLine !== false
    ) {
      try {
        const resp = await fetch('/api/robocon/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: cleanText, language: effectiveLang, voiceName, userId }),
        });

        if (!this.stopped && resp.ok) {
          const data = await resp.json();
          if (data?.quotaExhausted) {
            this.aiTtsCooldownUntil = Date.now() + 15 * 60 * 1000;
          }
          if (data?.success && data?.audioBase64) {
            if (this.audioCache.size >= 40) {
              const firstKey = this.audioCache.keys().next().value;
              if (firstKey) this.audioCache.delete(firstKey);
            }
            this.audioCache.set(cacheKey, data.audioBase64);

            const played = await this.playWavWithSync(
              data.audioBase64,
              cleanText.length,
              rate,
              trackedProgress
            );
            if (played) {
              if (!this.stopped) {
                trackedProgress(cleanText.length);
                onEnd?.();
              }
              return;
            }
          }
        }
      } catch {
        // Fall through to browser speechSynthesis silently
      }
    }

    if (this.stopped) return;

    // 3. Reliable Browser SpeechSynthesis with pause/resume + boundary + fallback word progression
    await this.playBrowserSpeechWithSync(cleanText, effectiveLang, rate, trackedProgress);
    if (!this.stopped) {
      trackedProgress(cleanText.length);
      onEnd?.();
    }
  }

  private playWavWithSync(
    base64Wav: string,
    totalChars: number,
    rate: number,
    onProgress?: (revealedLength: number) => void
  ): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        const audio = new Audio(`data:audio/wav;base64,${base64Wav}`);
        audio.playbackRate = Math.max(0.75, Math.min(1.4, rate));
        this.currentAudio = audio;

        const cleanup = (ok: boolean) => {
          if (this.syncTimer !== null) {
            globalThis.clearInterval(this.syncTimer);
            this.syncTimer = null;
          }
          this.currentAudio = null;
          resolve(ok);
        };

        audio.onplay = () => {
          if (this.syncTimer !== null) {
            globalThis.clearInterval(this.syncTimer);
          }
          this.syncTimer = globalThis.setInterval(() => {
            if (this.stopped || this.paused || !audio.duration || !Number.isFinite(audio.duration)) return;
            const ratio = Math.min(1, audio.currentTime / audio.duration);
            onProgress?.(Math.ceil(ratio * totalChars));
          }, 70);
        };

        audio.onended = () => {
          if (this.paused) return;
          cleanup(true);
        };
        audio.onerror = () => cleanup(false);

        if (!this.paused) {
          audio.play().catch(() => cleanup(false));
        }
      } catch {
        resolve(false);
      }
    });
  }

  private playBrowserSpeechWithSync(
    text: string,
    language: string,
    rate: number,
    onProgress?: (revealedLength: number) => void
  ): Promise<void> {
    return new Promise((resolve) => {
      this.browserSpeechActive = true;
      let resolved = false;
      const done = () => {
        if (resolved) return;
        resolved = true;
        this.browserSpeechActive = false;
        this.activeBrowserDone = undefined;
        resolve();
      };
      this.activeBrowserDone = done;

      this.startBrowserUtteranceSegment(
        text,
        0,
        text.length,
        language,
        rate,
        onProgress,
        done
      );
    });
  }

  private startBrowserUtteranceSegment(
    segmentText: string,
    baseOffset: number,
    fullTotalLength: number,
    language: string,
    rate: number,
    onProgress: ((revealedLength: number) => void) | undefined,
    done: () => void
  ) {
    if (this.syncTimer !== null) {
      globalThis.clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
    if (this.safetyTimer !== null) {
      globalThis.clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      let idx = baseOffset;
      const step = Math.max(3, Math.ceil(segmentText.length / 45));
      this.syncTimer = globalThis.setInterval(() => {
        if (this.stopped) {
          if (this.syncTimer) globalThis.clearInterval(this.syncTimer);
          done();
          return;
        }
        if (this.paused) return;
        idx = Math.min(fullTotalLength, idx + step);
        onProgress?.(idx);
        if (idx >= fullTotalLength) {
          if (this.syncTimer) globalThis.clearInterval(this.syncTimer);
          done();
        }
      }, 70);
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(segmentText);
      const langTag = getRoboConSpeechLangTag(language);
      utterance.lang = langTag;
      utterance.rate = Math.max(0.7, Math.min(1.3, rate));
      utterance.pitch = 1.02;

      const voices = window.speechSynthesis.getVoices();
      const shortLang = langTag.split('-')[0].toLowerCase();
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === langTag.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(shortLang));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      let boundaryFired = false;
      let syntheticChars = baseOffset;
      const estDurationMs = Math.max(2000, ((segmentText.length / 13) * 1000) / utterance.rate);
      const tickMs = 90;
      const charsPerTick = Math.max(2, (segmentText.length / estDurationMs) * tickMs);

      this.syncTimer = globalThis.setInterval(() => {
        if (this.stopped || this.paused || boundaryFired) return;
        syntheticChars = Math.min(fullTotalLength, syntheticChars + charsPerTick);
        onProgress?.(Math.floor(syntheticChars));
      }, tickMs);

      utterance.onboundary = (ev) => {
        if (this.stopped || this.paused) return;
        if (typeof ev.charIndex === 'number') {
          boundaryFired = true;
          const len = Math.max(1, ev.charLength || 1);
          onProgress?.(Math.min(fullTotalLength, baseOffset + ev.charIndex + len));
        }
      };

      const finishSegment = () => {
        if (this.paused) return;
        if (this.syncTimer !== null) {
          globalThis.clearInterval(this.syncTimer);
          this.syncTimer = null;
        }
        if (this.safetyTimer !== null) {
          globalThis.clearTimeout(this.safetyTimer);
          this.safetyTimer = null;
        }
        done();
      };

      this.safetyTimer = globalThis.setTimeout(finishSegment, estDurationMs + 3500);
      utterance.onend = finishSegment;
      utterance.onerror = finishSegment;

      if (!this.paused) {
        window.speechSynthesis.speak(utterance);
      }
    } catch {
      done();
    }
  }
}

/**
 * Compile all studied RoboCon steps & boards into clean downloadable text for PDF / Word / TXT
 */
export function buildRoboConStudyExportText(options: {
  turns: RoboConChatTurn[];
  sourceTitle: string;
  languageLabel: string;
  pageRangeLabel: string;
}): string {
  const { turns, sourceTitle, languageLabel, pageRangeLabel } = options;
  const lines: string[] = [
    `# روبوكون - RoboCon (صديقك الذي يفهمك)`,
    `المادة الدراسية: ${sourceTitle || 'نص مباشر'}`,
    `نطاق الصفحات: ${pageRangeLabel}`,
    `اللغة المختارة: ${languageLabel}`,
    `التاريخ: ${new Date().toLocaleDateString()}`,
    `--------------------------------------------------`,
    '',
  ];

  turns.forEach((turn, idx) => {
    if (turn.role === 'student') {
      lines.push(`الطالب: ${turn.text}`);
      lines.push('');
      return;
    }

    const l = turn.lesson;
    lines.push(`## الخطوة ${l?.stepNumber || idx + 1} - شرح روبوكون`);
    lines.push(l?.writtenSubtitleText || turn.text);

    if (l?.visualDescription) {
      lines.push('');
      lines.push(`### وصف الصورة / المشهد:`);
      lines.push(l.visualDescription);
    }

    if (l?.equationBoard) {
      lines.push('');
      lines.push(`### لوحة المعادلة والحل:`);
      lines.push(`- المعطيات: ${l.equationBoard.givens}`);
      lines.push(`- المطلوب: ${l.equationBoard.required}`);
      lines.push(`- القانون: ${l.equationBoard.law}`);
      lines.push(`- الحل خطوة بخطوة:`);
      l.equationBoard.steps.forEach((s) => lines.push(`  • ${s}`));
      lines.push(`- الناتج النهائي: ${l.equationBoard.result}`);
    }

    if (l?.experimentPlan) {
      lines.push('');
      lines.push(`### التجربة العملية:`);
      if (l.experimentPlan.tools?.length) {
        lines.push(`- الأدوات: ${l.experimentPlan.tools.join('، ')}`);
      }
      if (l.experimentPlan.steps?.length) {
        lines.push(`- الخطوات:`);
        l.experimentPlan.steps.forEach((s) => lines.push(`  • ${s}`));
      }
      if (l.experimentPlan.outcome) {
        lines.push(`- النتيجة: ${l.experimentPlan.outcome}`);
      }
    }

    if (l?.diagramBreakdown && l.diagramBreakdown.length > 0) {
      lines.push('');
      lines.push(`### شرح الرسم التوضيحي والمخطط:`);
      l.diagramBreakdown.forEach((item) => lines.push(`- ${item}`));
    }

    if (l?.realLifeExample) {
      lines.push('');
      lines.push(`### مثال من الحياة اليومية:`);
      lines.push(l.realLifeExample);
    }

    if (l?.sayAfterMePhrase) {
      lines.push('');
      lines.push(`ردد معي: "${l.sayAfterMePhrase}"`);
    }
    if (l?.stepQuestion) {
      lines.push(`سؤال الفهم: ${l.stepQuestion}`);
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  });

  return lines.join('\n').trim();
}

/**
 * Clean 1-click plain conversation transcript builder for copying the chat cleanly
 */
export function buildRoboConCopyConversationText(options: {
  turns: RoboConChatTurn[];
  greetingText: string;
  studentLabel?: string;
}): string {
  const { turns, greetingText, studentLabel = 'الطالب' } = options;
  if (!turns || turns.length === 0) {
    return `روبوكون - RoboCon:\n${greetingText}`;
  }

  return turns
    .map((t) => {
      const speaker = t.role === 'student' ? studentLabel : 'روبوكون (RoboCon)';
      const timePart = t.timestamp ? ` [${t.timestamp}]` : '';
      return `${speaker}${timePart}:\n${formatRoboConTurnForCopy(t)}`;
    })
    .join('\n\n────────────────────\n\n');
}

/**
 * Format a single RoboCon reply turn cleanly (main answer, core idea, equation board, diagram breakdown, real-life example, question)
 */
export function formatRoboConTurnForCopy(t: RoboConChatTurn): string {
  const l = t.lesson;
  const blocks: string[] = [l?.writtenSubtitleText || t.text];
  if (l?.coreIdea && !(l.writtenSubtitleText || '').includes(l.coreIdea)) {
    blocks.push(`💡 الفكرة الأساسية: ${l.coreIdea}`);
  }
  if (l?.equationBoard) {
    blocks.push(
      `📐 المعطيات: ${l.equationBoard.givens} | المطلوب: ${l.equationBoard.required} | القانون: ${l.equationBoard.law}\nالحل:\n${(l.equationBoard.steps || []).map((s) => `• ${s}`).join('\n')}\nالناتج النهائي: ${l.equationBoard.result}`
    );
  }
  if (l?.diagramBreakdown && l.diagramBreakdown.length > 0) {
    blocks.push(`📊 شرح الرسم التوضيحي:\n${l.diagramBreakdown.map((d) => `• ${d}`).join('\n')}`);
  }
  if (l?.realLifeExample) {
    blocks.push(`🌍 مثال من الحياة: ${l.realLifeExample}`);
  }
  if (l?.sayAfterMePhrase) {
    blocks.push(`🗣️ ردد معي: "${l.sayAfterMePhrase}"`);
  }
  if (l?.stepQuestion) {
    blocks.push(`❓ ${l.stepQuestion}`);
  }
  return blocks.filter(Boolean).join('\n\n');
}

/**
 * Automatically detect script direction ('rtl' | 'ltr') for any world language text block
 */
export function detectRoboConTextDirection(text: string, fallbackIsRTL: boolean = true): 'rtl' | 'ltr' {
  const sample = String(text || '').trim();
  if (!sample) return fallbackIsRTL ? 'rtl' : 'ltr';
  const rtlMatches = sample.match(/[\u0591-\u07FF\uFB1D-\uFDFD\uFE70-\uFEFC]/g) || [];
  const ltrMatches = sample.match(/[A-Za-z\u00C0-\u024F\u0400-\u04FF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF\u0900-\u097F\u0E00-\u0E7F]/g) || [];
  if (rtlMatches.length === 0 && ltrMatches.length === 0) {
    return fallbackIsRTL ? 'rtl' : 'ltr';
  }
  if (rtlMatches.length > 0 && ltrMatches.length === 0) return 'rtl';
  if (ltrMatches.length > 0 && rtlMatches.length === 0) return 'ltr';
  return rtlMatches.length >= ltrMatches.length * 0.35 ? 'rtl' : 'ltr';
}

export interface ClientImageOcrResult {
  extractedText: string;
  equations: string[];
  numbers: string[];
  isBlurry: boolean;
  confidence: number;
  summaryText: string;
}

/**
 * Measure image edge sharpness using Canvas gradient variance so we only flag genuinely blurry images
 */
async function estimateImageBlurriness(dataUrl: string): Promise<{ isBlurry: boolean; width: number; height: number }> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image load failed'));
      el.src = dataUrl;
    });
    const w = Math.min(320, Math.max(32, img.naturalWidth || img.width || 200));
    const h = Math.min(320, Math.max(32, img.naturalHeight || img.height || 200));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { isBlurry: false, width: w, height: h };
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    let totalDiff = 0;
    let count = 0;
    for (let y = 1; y < h - 1; y += 2) {
      for (let x = 1; x < w - 1; x += 2) {
        const idx = (y * w + x) * 4;
        const idxR = (y * w + (x + 1)) * 4;
        const idxD = ((y + 1) * w + x) * 4;
        const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        const lumR = 0.299 * data[idxR] + 0.587 * data[idxR + 1] + 0.114 * data[idxR + 2];
        const lumD = 0.299 * data[idxD] + 0.587 * data[idxD + 1] + 0.114 * data[idxD + 2];
        totalDiff += Math.abs(lum - lumR) + Math.abs(lum - lumD);
        count++;
      }
    }
    const avgEdge = count > 0 ? totalDiff / count : 15;
    const tooSmall = (img.naturalWidth || 0) < 160 || (img.naturalHeight || 0) < 120;
    return {
      isBlurry: tooSmall || avgEdge < 6.5,
      width: img.naturalWidth || w,
      height: img.naturalHeight || h,
    };
  } catch {
    return { isBlurry: false, width: 0, height: 0 };
  }
}

/**
 * Browser-side OCR using Tesseract.js (eng+ara) whenever server Vision API is unavailable or rate-limited
 */
export async function extractImageOcrClientSide(
  imageDataUrl: string,
  fileName: string = 'image'
): Promise<ClientImageOcrResult> {
  const blurCheck = await estimateImageBlurriness(imageDataUrl);
  let rawText = '';
  let confidence = 0;

  try {
    const worker = await createWorker('eng+ara');
    try {
      const res = await worker.recognize(imageDataUrl);
      rawText = String(res?.data?.text || '').trim();
      confidence = Number(res?.data?.confidence || 0);
    } finally {
      await worker.terminate();
    }
  } catch {
    try {
      const workerEn = await createWorker('eng');
      try {
        const res = await workerEn.recognize(imageDataUrl);
        rawText = String(res?.data?.text || '').trim();
        confidence = Number(res?.data?.confidence || 0);
      } finally {
        await workerEn.terminate();
      }
    } catch {
      rawText = '';
    }
  }

  const lines = rawText
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const equations = lines.filter((l) => /[=+\-*/^×÷√∑]|(\d+\s*[a-zA-Z\u0600-\u06FF])/.test(l));
  const numbers = Array.from(new Set(rawText.match(/\d+(?:[.,]\d+)?/g) || []));
  const topicGuess = lines[0]?.slice(0, 70) || fileName;
  const lowReadable = rawText.replace(/\s+/g, '').length < 8 || confidence < 32;
  const isBlurry = blurCheck.isBlurry || lowReadable;

  const summaryParts = [
    `الموضوع: ${topicGuess}`,
    isBlurry ? '[حالة الصورة: غير واضحة قليلاً]' : '',
    rawText ? `النصوص المستخرجة:\n${rawText}` : '',
    equations.length ? `المعادلات والأرقام:\n${equations.map((e) => `- ${e}`).join('\n')}` : '',
    numbers.length ? `الأرقام الظاهرة: ${numbers.slice(0, 20).join('، ')}` : '',
  ].filter(Boolean);

  return {
    extractedText: rawText,
    equations,
    numbers,
    isBlurry,
    confidence,
    summaryText: summaryParts.join('\n').trim(),
  };
}


