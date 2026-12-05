import fs from 'fs';
import path from 'path';
import type { Express, Request, Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { getLevelMeta, getLegacyTierForLevelNumber } from '../src/utils/peoplesLevels';

export interface LanguageSecretsDeps {
  resolveGeminiClient: (userId?: string) => {
    client: GoogleGenAI | null;
    connected: boolean;
    source: 'custom' | 'env' | 'none';
    maskedKey: string;
    rawKey?: string;
  };
  loadDB: () => any;
  saveDB: (db: any) => void;
  isAdminEmail?: (email: string) => boolean;
}

const ttsCache = new Map<string, string>();
const CACHE_FILE_PATH = path.resolve(process.cwd(), 'data', 'language-secrets-cache.json');

interface SecretsPackCache {
  categories: Record<string, any[]>;
  meta: Record<string, Record<string, { title: string; subtitle: string }>>;
  ui: Record<string, Record<string, string>>;
}

function loadPackCache(): SecretsPackCache {
  try {
    if (fs.existsSync(CACHE_FILE_PATH)) {
      const raw = fs.readFileSync(CACHE_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      return {
        categories: parsed?.categories && typeof parsed.categories === 'object' ? parsed.categories : {},
        meta: parsed?.meta && typeof parsed.meta === 'object' ? parsed.meta : {},
        ui: parsed?.ui && typeof parsed.ui === 'object' ? parsed.ui : {},
      };
    }
  } catch {
    // ignore corrupt cache read
  }
  return { categories: {}, meta: {}, ui: {} };
}

function savePackCache(cache: SecretsPackCache): void {
  try {
    const dir = path.dirname(CACHE_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(CACHE_FILE_PATH, JSON.stringify(cache), 'utf-8');
  } catch {
    // ignore non-critical disk write errors
  }
}

async function translateSingleGtxFallback(text: string, targetLang: string): Promise<string> {
  const clean = String(text || '').trim();
  if (!clean) return clean;
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(clean)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) return clean;
    const data: any = await resp.json();
    if (Array.isArray(data?.[0])) {
      const joined = data[0]
        .map((seg: any) => (Array.isArray(seg) ? String(seg[0] || '') : ''))
        .join('')
        .trim();
      return joined || clean;
    }
  } catch {
    // ignore network failure
  }
  return clean;
}

const WORLD_LANG_META: Record<string, { nameEn: string; nativeName: string; nameAr: string }> = {
  ar: { nameEn: 'Arabic', nativeName: 'العربية', nameAr: 'العربية' },
  en: { nameEn: 'English', nativeName: 'English', nameAr: 'الإنجليزية' },
  fr: { nameEn: 'French', nativeName: 'Français', nameAr: 'الفرنسية' },
  it: { nameEn: 'Italian', nativeName: 'Italiano', nameAr: 'الإيطالية' },
  'zh-CN': { nameEn: 'Simplified Chinese (Mandarin)', nativeName: '中文 (简体)', nameAr: 'الصينية' },
  'zh-TW': { nameEn: 'Traditional Chinese', nativeName: '中文 (繁體)', nameAr: 'الصينية التقليدية' },
  de: { nameEn: 'German', nativeName: 'Deutsch', nameAr: 'الألمانية' },
  ru: { nameEn: 'Russian', nativeName: 'Русский', nameAr: 'الروسية' },
  ja: { nameEn: 'Japanese', nativeName: '日本語', nameAr: 'اليابانية' },
  ko: { nameEn: 'Korean', nativeName: '한국어', nameAr: 'الكورية' },
  hi: { nameEn: 'Hindi', nativeName: 'हिन्दी', nameAr: 'الهندية' },
  el: { nameEn: 'Greek', nativeName: 'Ελληνικά', nameAr: 'اليونانية' },
  es: { nameEn: 'Spanish', nativeName: 'Español', nameAr: 'الإسبانية' },
  pt: { nameEn: 'Portuguese', nativeName: 'Português', nameAr: 'البرتغالية' },
  tr: { nameEn: 'Turkish', nativeName: 'Türkçe', nameAr: 'التركية' },
  fa: { nameEn: 'Persian (Farsi)', nativeName: 'فارسی', nameAr: 'الفارسية' },
  ku: { nameEn: 'Kurdish', nativeName: 'کوردی', nameAr: 'الكردية' },
  ur: { nameEn: 'Urdu', nativeName: 'اردو', nameAr: 'الأردية' },
  ps: { nameEn: 'Pashto', nativeName: 'پښتو', nameAr: 'البشتونية' },
  nl: { nameEn: 'Dutch', nativeName: 'Nederlands', nameAr: 'الهولندية' },
  pl: { nameEn: 'Polish', nativeName: 'Polski', nameAr: 'البولندية' },
  sv: { nameEn: 'Swedish', nativeName: 'Svenska', nameAr: 'السويدية' },
  no: { nameEn: 'Norwegian', nativeName: 'Norsk', nameAr: 'النرويجية' },
  da: { nameEn: 'Danish', nativeName: 'Dansk', nameAr: 'الدنماركية' },
  fi: { nameEn: 'Finnish', nativeName: 'Suomi', nameAr: 'الفنلندية' },
  uk: { nameEn: 'Ukrainian', nativeName: 'Українська', nameAr: 'الأوكرانية' },
  cs: { nameEn: 'Czech', nativeName: 'Čeština', nameAr: 'التشيكية' },
  ro: { nameEn: 'Romanian', nativeName: 'Română', nameAr: 'الرومانية' },
  hu: { nameEn: 'Hungarian', nativeName: 'Magyar', nameAr: 'المجرية' },
  id: { nameEn: 'Indonesian', nativeName: 'Bahasa Indonesia', nameAr: 'الإندونيسية' },
  ms: { nameEn: 'Malay', nativeName: 'Bahasa Melayu', nameAr: 'الملايوية' },
  th: { nameEn: 'Thai', nativeName: 'ไทย', nameAr: 'التايلاندية' },
  vi: { nameEn: 'Vietnamese', nativeName: 'Tiếng Việt', nameAr: 'الفيتنامية' },
  bn: { nameEn: 'Bengali', nativeName: 'বাংলা', nameAr: 'البنغالية' },
  ta: { nameEn: 'Tamil', nativeName: 'தமிழ்', nameAr: 'التاميلية' },
  te: { nameEn: 'Telugu', nativeName: 'తెలుగు', nameAr: 'التيلوغوية' },
  mr: { nameEn: 'Marathi', nativeName: 'मराठी', nameAr: 'الماراثية' },
  gu: { nameEn: 'Gujarati', nativeName: 'ગુજરાતી', nameAr: 'الغوجاراتية' },
  pa: { nameEn: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', nameAr: 'البنجابية' },
  ne: { nameEn: 'Nepali', nativeName: 'नेपाली', nameAr: 'النيبالية' },
  si: { nameEn: 'Sinhala', nativeName: 'සිංහල', nameAr: 'السنهالية' },
  my: { nameEn: 'Burmese', nativeName: 'မြန်မာဘာသာ', nameAr: 'البورمية' },
  km: { nameEn: 'Khmer', nativeName: 'ខ្មែរ', nameAr: 'الخميرية' },
  he: { nameEn: 'Hebrew', nativeName: 'עברית', nameAr: 'العبرية' },
  sw: { nameEn: 'Swahili', nativeName: 'Kiswahili', nameAr: 'السواحيلية' },
  az: { nameEn: 'Azerbaijani', nativeName: 'Azərbaycan', nameAr: 'الأذربيجانية' },
  uz: { nameEn: 'Uzbek', nativeName: 'Oʻzbekcha', nameAr: 'الأوزبكية' },
  kk: { nameEn: 'Kazakh', nativeName: 'Қазақша', nameAr: 'الكازاخية' },
  mn: { nameEn: 'Mongolian', nativeName: 'Монгол', nameAr: 'المنغولية' },
  ka: { nameEn: 'Georgian', nativeName: 'ქართული', nameAr: 'الجورجية' },
  hy: { nameEn: 'Armenian', nativeName: 'Հայերեն', nameAr: 'الأرمينية' },
  bg: { nameEn: 'Bulgarian', nativeName: 'Български', nameAr: 'البلغارية' },
  sr: { nameEn: 'Serbian', nativeName: 'Српски', nameAr: 'الصربية' },
  hr: { nameEn: 'Croatian', nativeName: 'Hrvatski', nameAr: 'الكرواتية' },
  sk: { nameEn: 'Slovak', nativeName: 'Slovenčina', nameAr: 'السلوفاكية' },
  sl: { nameEn: 'Slovenian', nativeName: 'Slovenščina', nameAr: 'السلوفينية' },
  bs: { nameEn: 'Bosnian', nativeName: 'Bosanski', nameAr: 'البوسنية' },
  sq: { nameEn: 'Albanian', nativeName: 'Shqip', nameAr: 'الألبانية' },
  mk: { nameEn: 'Macedonian', nativeName: 'Македонски', nameAr: 'المقدونية' },
  et: { nameEn: 'Estonian', nativeName: 'Eesti', nameAr: 'الإستونية' },
  lv: { nameEn: 'Latvian', nativeName: 'Latviešu', nameAr: 'اللاتفية' },
  lt: { nameEn: 'Lithuanian', nativeName: 'Lietuvių', nameAr: 'الليتوانية' },
  is: { nameEn: 'Icelandic', nativeName: 'Íslenska', nameAr: 'الآيسلندية' },
  ga: { nameEn: 'Irish', nativeName: 'Gaeilge', nameAr: 'الأيرلندية' },
  cy: { nameEn: 'Welsh', nativeName: 'Cymraeg', nameAr: 'الويلزية' },
  mt: { nameEn: 'Maltese', nativeName: 'Malti', nameAr: 'المالطية' },
  ca: { nameEn: 'Catalan', nativeName: 'Català', nameAr: 'الكتالونية' },
  tl: { nameEn: 'Filipino (Tagalog)', nativeName: 'Filipino', nameAr: 'الفلبينية' },
  am: { nameEn: 'Amharic', nativeName: 'አማርኛ', nameAr: 'الأمهرية' },
  ha: { nameEn: 'Hausa', nativeName: 'Hausa', nameAr: 'الهوسا' },
  yo: { nameEn: 'Yoruba', nativeName: 'Yorùbá', nameAr: 'اليوروبا' },
  zu: { nameEn: 'Zulu', nativeName: 'isiZulu', nameAr: 'الزولو' },
  af: { nameEn: 'Afrikaans', nativeName: 'Afrikaans', nameAr: 'الأفريقانية' },
  so: { nameEn: 'Somali', nativeName: 'Soomaali', nameAr: 'الصومالية' },
};

function getLangSpec(code: string | undefined, fallback = 'en') {
  const clean = String(code || fallback).trim() || fallback;
  return WORLD_LANG_META[clean] || { nameEn: clean, nativeName: clean, nameAr: clean };
}

function buildMultilingualTeachingGuide(nativeLangCode: string, targetLangCode: string): string {
  const nLang = getLangSpec(nativeLangCode, 'ar');
  const tLang = getLangSpec(targetLangCode, 'en');

  return `
CRITICAL TEACHING & PHONETIC SCRIPT RULES:
- Native Language (learner's language for ALL meanings, phonetic letters, tips, and grammar explanations): ${nLang.nameEn} (${nLang.nativeName}, code "${nativeLangCode}").
- Target Language (the language being learned): ${tLang.nameEn} (${tLang.nativeName}, code "${targetLangCode}").

Follow this exact teaching method (inspired by natural everyday speech coaching):
1. Target sentence ("english" / target phrase): Must be written naturally in everyday spoken ${tLang.nameEn} (${tLang.nativeName}), using natural street/daily speech (with a polite formal variant note if useful).
2. Native Meaning ("arabicMeaning" / meaning): Write clearly in ${nLang.nameEn} (${nLang.nativeName}).
3. Native-Script Phonetic Pronunciation ("arabicPhonetic" / phonetic reading): Spell out the EXACT spoken pronunciation of the ${tLang.nameEn} sentence using ONLY the alphabet/script of ${nLang.nameEn} (${nLang.nativeName})!
   - If Native = Arabic & Target = French, example: "Bonjour mon ami" -> "بُونْجُور مُونَامِي".
   - If Native = English & Target = Turkish, example: "Günaydın, nasılsın?" -> "gyu-nay-DUHN, na-suhl-SUHN?".
   - If Native = Arabic & Target = English, example: "My name is Ghufran" -> "ماي نيم إز غُفْران".
   - Use syllable hyphens or clear diacritics appropriate to ${nLang.nameEn} script so a native speaker of ${nLang.nameEn} can pronounce it effortlessly on sight.
4. Pronunciation Secret & Common Mistake Alert ("pronunciationTip"): Write in ${nLang.nameEn} explaining exact mouth/tongue sounds, silent letters, and common traps to avoid.
5. Spelling & Simple Grammar ("spellingAndGrammar"): Write in ${nLang.nameEn} explaining how the phrase is written and its simple grammar pattern.
`.trim();
}

function safeParseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

async function generateLanguageJson(
  activeAi: GoogleGenAI,
  contents: any,
  responseSchema: any
): Promise<string | undefined> {
  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  let lastErr: any = null;
  for (const modelName of modelsToTry) {
    try {
      const config: any = {
        responseMimeType: 'application/json',
        responseSchema,
      };
      if (modelName === 'gemini-4-hydrogen') {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      }
      const resp = await activeAi.models.generateContent({
        model: modelName,
        contents,
        config,
      });
      if (resp?.text) return resp.text;
    } catch (err: any) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('All Gemini models temporarily unavailable');
}

export function registerLanguageSecretsRoutes(app: Express, deps: LanguageSecretsDeps): void {
  const { resolveGeminiClient, loadDB, saveDB } = deps;

  // 1. Load user Tongues of Peoples state (includes language pair, infinite level progress, badges/certificates)
  app.get('/api/language-secrets/state', (req: Request, res: Response) => {
    try {
      const userId = String(req.query.userId || 'local_user').trim() || 'local_user';
      const db = loadDB();
      const map = db.languageSecretsStates && typeof db.languageSecretsStates === 'object' ? db.languageSecretsStates : {};
      const state = map[userId] || {
        selectedLevel: 'all',
        activeLevelNumber: 1,
        unlockedMaxLevel: 1,
        levelCompletedIds: {},
        earnedCertificates: [],
        favorites: [],
        practicedIds: [],
        pronunciationScores: {},
        quizBestScores: {},
        customCategories: [],
      };
      return res.json({ success: true, state });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to load state' });
    }
  });

  // 2. Save user Tongues of Peoples state (persists language pair, infinite level progress, certificates, favorites)
  app.post('/api/language-secrets/state', (req: Request, res: Response) => {
    try {
      const { userId = 'local_user', state } = req.body || {};
      const ownerKey = String(userId || 'local_user').trim() || 'local_user';
      if (!state || typeof state !== 'object') {
        return res.status(400).json({ success: false, error: 'State payload is required' });
      }
      const db = loadDB();
      if (!db.languageSecretsStates || typeof db.languageSecretsStates !== 'object') {
        db.languageSecretsStates = {};
      }
      const cleanActiveLevel =
        typeof state.activeLevelNumber === 'number' && Number.isFinite(state.activeLevelNumber)
          ? Math.max(1, Math.min(10000, Math.floor(state.activeLevelNumber)))
          : 1;
      const cleanUnlockedMax =
        typeof state.unlockedMaxLevel === 'number' && Number.isFinite(state.unlockedMaxLevel)
          ? Math.max(1, Math.min(10000, Math.floor(state.unlockedMaxLevel)))
          : 1;
      const cleanLevelCompletedIds: Record<number, string[]> = {};
      if (state.levelCompletedIds && typeof state.levelCompletedIds === 'object') {
        for (const [k, v] of Object.entries(state.levelCompletedIds)) {
          const lvlNum = Math.floor(Number(k));
          if (lvlNum >= 1 && Array.isArray(v)) {
            cleanLevelCompletedIds[lvlNum] = v.filter((x) => typeof x === 'string').slice(0, 2000);
          }
        }
      }
      db.languageSecretsStates[ownerKey] = {
        ...(typeof state.nativeLang === 'string' && state.nativeLang.trim()
          ? { nativeLang: state.nativeLang.trim() }
          : {}),
        ...(typeof state.targetLang === 'string' && state.targetLang.trim()
          ? { targetLang: state.targetLang.trim() }
          : {}),
        selectedLevel: ['zero', 'beginner', 'intermediate', 'advanced', 'all'].includes(state.selectedLevel)
          ? state.selectedLevel
          : 'all',
        activeLevelNumber: cleanActiveLevel,
        unlockedMaxLevel: cleanUnlockedMax,
        levelCompletedIds: cleanLevelCompletedIds,
        earnedCertificates: Array.isArray(state.earnedCertificates) ? state.earnedCertificates.slice(0, 500) : [],
        favorites: Array.isArray(state.favorites) ? state.favorites.slice(0, 1000) : [],
        practicedIds: Array.isArray(state.practicedIds) ? state.practicedIds.slice(0, 2000) : [],
        pronunciationScores:
          state.pronunciationScores && typeof state.pronunciationScores === 'object' ? state.pronunciationScores : {},
        quizBestScores:
          state.quizBestScores && typeof state.quizBestScores === 'object' ? state.quizBestScores : {},
        customCategories: Array.isArray(state.customCategories) ? state.customCategories.slice(0, 30) : [],
        updatedAt: new Date().toISOString(),
      };
      saveDB(db);
      return res.json({ success: true, state: db.languageSecretsStates[ownerKey] });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to save state' });
    }
  });

  // 3. Multilingual v1beta TTS endpoint for crisp pronunciation in ANY target language
  app.post('/api/language-secrets/tts', async (req: Request, res: Response) => {
    try {
      const { text, targetLang = 'en', slow = false, userId } = req.body || {};
      const cleanText = typeof text === 'string' ? text.trim().slice(0, 500) : '';
      const cleanTargetLang = String(targetLang || 'en').trim() || 'en';
      if (!cleanText) {
        return res.status(400).json({ success: false, error: 'Text is required' });
      }
      const status = resolveGeminiClient(userId);
      const apiKey = status.rawKey || process.env.GEMINI_API_KEY || '';
      if (!status.connected || !apiKey) {
        return res.json({ success: false, fallbackToBrowserSpeech: true });
      }

      const modeKey = slow ? 'slow' : 'normal';
      const cacheKey = `${cleanTargetLang}::${modeKey}::${cleanText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        return res.json({ success: true, audioBase64: cached, mimeType: 'audio/wav', cached: true });
      }

      const tLang = getLangSpec(cleanTargetLang, 'en');
      const ttsAi = new GoogleGenAI({
        apiKey,
        apiVersion: 'v1beta',
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const ttsModels = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
      let base64Audio: string | undefined;
      for (const ttsModel of ttsModels) {
        try {
          const response = await Promise.race([
            ttsAi.models.generateContent({
              model: ttsModel,
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: cleanText,
                      speechMetadata: {
                        style: slow
                          ? `Clear, slow, distinctly articulated native ${tLang.nameEn} (${tLang.nativeName}) language teacher`
                          : `Clear, natural everyday native ${tLang.nameEn} (${tLang.nativeName}) speaker`,
                      } as any,
                    },
                  ],
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                  },
                },
              } as any,
            }),
            new Promise<never>((_, reject) => setTimeout(() => reject(new Error('TTS timeout')), 14000)),
          ]);
          base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (base64Audio) break;
        } catch {
          // try fallback tts model
        }
      }
      if (base64Audio) {
        if (ttsCache.size >= 150) {
          const oldest = ttsCache.keys().next().value;
          if (oldest) ttsCache.delete(oldest);
        }
        ttsCache.set(cacheKey, base64Audio);
        return res.json({ success: true, audioBase64: base64Audio, mimeType: 'audio/wav' });
      }
      return res.json({ success: false, fallbackToBrowserSpeech: true });
    } catch {
      return res.json({ success: false, fallbackToBrowserSpeech: true });
    }
  });

  // 4. Localize Category & Section Titles & Subtitles + UI dictionary into ANY chosen Native Language (cached)
  app.post('/api/language-secrets/adapt-meta', async (req: Request, res: Response) => {
    try {
      const {
        nativeLang = 'ar',
        categories = [],
        sections = [],
        uiTemplate = null,
        userId,
      } = req.body || {};
      const cleanNative = String(nativeLang || 'ar').trim();

      const itemsToTranslate = [
        ...(Array.isArray(categories)
          ? categories.map((c: any) => ({
              id: String(c.id),
              titleEn: String(c.titleEn || c.titleAr || ''),
              subtitleEn: String(c.subtitleEn || c.subtitleAr || ''),
            }))
          : []),
        ...(Array.isArray(sections)
          ? sections.map((sec: any) => ({
              id: `sec_${String(sec.id)}`,
              titleEn: String(sec.titleEn || sec.titleAr || ''),
              subtitleEn: String(sec.subtitleEn || sec.subtitleAr || ''),
            }))
          : []),
      ];

      const cache = loadPackCache();
      const existingMeta = cache.meta[cleanNative] || {};
      const existingUi = (cache.ui && cache.ui[cleanNative]) || {};

      const missingItems = itemsToTranslate.filter((it) => it.titleEn && !existingMeta[it.id]);

      const uiEntries: Array<{ key: string; text: string }> = [];
      if (uiTemplate && typeof uiTemplate === 'object') {
        for (const [k, v] of Object.entries(uiTemplate)) {
          if (typeof v === 'string' && v.trim() && !existingUi[k]) {
            uiEntries.push({ key: k, text: v });
          }
        }
      }

      if (missingItems.length === 0 && uiEntries.length === 0) {
        return res.json({
          success: true,
          localizedMeta: Object.keys(existingMeta).length > 0 ? existingMeta : null,
          localizedUi: Object.keys(existingUi).length > 0 ? existingUi : null,
          cached: true,
        });
      }

      const { client: activeAi, connected } = resolveGeminiClient(userId);
      const nSpec = getLangSpec(cleanNative, 'en');

      const nextMeta: Record<string, { title: string; subtitle: string }> = { ...existingMeta };
      const nextUi: Record<string, string> = { ...existingUi };
      let updatedAny = false;

      if (connected && activeAi) {
        if (missingItems.length > 0) {
          try {
            const prompt = `
Translate these language-learning domain and section titles and short subtitles naturally into ${nSpec.nameEn} (${nSpec.nativeName}, code "${cleanNative}").
Keep domain meaning crystal clear and concise. Do NOT leave any word in English or Arabic unless it is natural in ${nSpec.nameEn}.
Input items JSON:
${JSON.stringify(missingItems)}
            `.trim();

            const rawText = await generateLanguageJson(activeAi, prompt, {
              type: Type.OBJECT,
              properties: {
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      subtitle: { type: Type.STRING },
                    },
                    required: ['id', 'title', 'subtitle'],
                  },
                },
              },
              required: ['items'],
            });

            const parsed = safeParseJson<{ items?: Array<{ id: string; title: string; subtitle: string }> }>(
              rawText,
              {}
            );
            if (Array.isArray(parsed.items)) {
              for (const item of parsed.items) {
                if (item?.id && item?.title) {
                  nextMeta[item.id] = { title: item.title, subtitle: item.subtitle || '' };
                  updatedAny = true;
                }
              }
            }
          } catch {
            // fallback handled below
          }
        }

        if (uiEntries.length > 0) {
          try {
            const uiPrompt = `
Translate EVERY UI string below naturally into ${nSpec.nameEn} (${nSpec.nativeName}, code "${cleanNative}").
CRITICAL RULES:
- Keep EVERY placeholder inside curly braces EXACTLY unchanged: {nativeName}, {targetName}, {levelTitle}, {categoryTitle}, {count}, {query}, {name}, {n}, {lockedTitle}, {activeTitle}, {hint}, {remaining}, {meaning}.
- Translate into natural, friendly, modern ${nSpec.nameEn}. Leave ZERO English words untranslated.
- Keep exact same "key" values and count (${uiEntries.length} items).
Input JSON:
${JSON.stringify(uiEntries)}
            `.trim();

            const rawUiText = await generateLanguageJson(activeAi, uiPrompt, {
              type: Type.OBJECT,
              properties: {
                entries: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      key: { type: Type.STRING },
                      text: { type: Type.STRING },
                    },
                    required: ['key', 'text'],
                  },
                },
              },
              required: ['entries'],
            });

            const parsedUi = safeParseJson<{ entries?: Array<{ key: string; text: string }> }>(rawUiText, {});
            if (Array.isArray(parsedUi.entries)) {
              for (const ent of parsedUi.entries) {
                if (ent?.key && ent?.text) {
                  nextUi[ent.key] = ent.text;
                  updatedAny = true;
                }
              }
            }
          } catch {
            // fallback handled below
          }
        }
      }

      // Lightweight fallback via Google GTX for any items not translated by Gemini
      const stillMissingMeta = missingItems.filter((it) => !nextMeta[it.id]);
      if (stillMissingMeta.length > 0) {
        const gtxResults = await Promise.all(
          stillMissingMeta.map(async (it) => ({
            id: it.id,
            title: await translateSingleGtxFallback(it.titleEn, cleanNative),
            subtitle: it.subtitleEn ? await translateSingleGtxFallback(it.subtitleEn, cleanNative) : '',
          }))
        );
        for (const r of gtxResults) {
          nextMeta[r.id] = { title: r.title, subtitle: r.subtitle };
          updatedAny = true;
        }
      }

      const stillMissingUi = uiEntries.filter((it) => !nextUi[it.key]);
      if (stillMissingUi.length > 0 && stillMissingUi.length <= 120) {
        for (let i = 0; i < stillMissingUi.length; i += 12) {
          const slice = stillMissingUi.slice(i, i + 12);
          const translatedSlice = await Promise.all(
            slice.map(async (it) => ({
              key: it.key,
              text: await translateSingleGtxFallback(it.text, cleanNative),
            }))
          );
          for (const tr of translatedSlice) {
            nextUi[tr.key] = tr.text;
            updatedAny = true;
          }
        }
      }

      if (updatedAny) {
        if (!cache.meta) cache.meta = {};
        if (!cache.ui) cache.ui = {};
        if (Object.keys(nextMeta).length > 0) cache.meta[cleanNative] = nextMeta;
        if (Object.keys(nextUi).length > 0) cache.ui[cleanNative] = nextUi;
        savePackCache(cache);
      }

      return res.json({
        success: true,
        localizedMeta: Object.keys(nextMeta).length > 0 ? nextMeta : null,
        localizedUi: Object.keys(nextUi).length > 0 ? nextUi : null,
      });
    } catch {
      return res.json({ success: true, localizedMeta: null, localizedUi: null });
    }
  });

  // 5. Adapt all 50+ domain-pure Q&A dialogue cards (including any new dynamic sentences) to ANY (nativeLang, targetLang) pair
  app.post('/api/language-secrets/adapt-category', async (req: Request, res: Response) => {
    try {
      const { categoryId, categoryTitle = '', nativeLang = 'ar', targetLang = 'en', sentences = [], userId } =
        req.body || {};
      const cleanNative = String(nativeLang || 'ar').trim();
      const cleanTarget = String(targetLang || 'en').trim();

      if (!Array.isArray(sentences) || sentences.length === 0) {
        return res.status(400).json({ success: false, error: 'Sentences list is required' });
      }

      const expectsDialogue = Boolean(sentences[0]?.dialogue?.length);
      const cacheKey = `v2::${cleanNative}::${cleanTarget}::${categoryId || 'single'}`;
      const cache = loadPackCache();
      const cachedPack: any[] = Array.isArray(cache.categories[cacheKey]) ? cache.categories[cacheKey] : [];
      const cachedById = new Map<string, any>();
      for (const cItem of cachedPack) {
        if (cItem?.id) cachedById.set(cItem.id, cItem);
      }

      const missingSentences: any[] = [];
      for (const s of sentences) {
        // Already native to this exact pair (e.g., built-in ar->en when active is ar->en, or dynamic matching exact pair)
        if (cleanNative === 'ar' && cleanTarget === 'en' && !s.isDynamic) continue;
        if (s.isDynamic && s.nativeLang === cleanNative && s.targetLang === cleanTarget) continue;

        const cachedItem = cachedById.get(s.id);
        const needsDialogue = Boolean(s.dialogue?.length);
        if (!cachedItem || (needsDialogue && !cachedItem.dialogue?.length)) {
          missingSentences.push(s);
        }
      }

      if (missingSentences.length === 0) {
        const resultList = sentences.map((orig: any) => cachedById.get(orig.id) || orig);
        if (!expectsDialogue || Boolean(resultList[0]?.dialogue?.length)) {
          return res.json({ success: true, sentences: resultList, cached: true });
        }
      }

      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!connected || !activeAi) {
        return res.status(503).json({
          success: false,
          error: 'يتطلب تحويل الدروس إلى اللغات المختارة اتصال Gemini النشط.',
        });
      }

      const nSpec = getLangSpec(cleanNative, 'ar');
      const tSpec = getLangSpec(cleanTarget, 'en');
      const teachingGuide = buildMultilingualTeachingGuide(cleanNative, cleanTarget);

      const batchSchema = {
        type: Type.OBJECT,
        properties: {
          sentences: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                english: { type: Type.STRING },
                arabicMeaning: { type: Type.STRING },
                arabicPhonetic: { type: Type.STRING },
                pronunciationTip: { type: Type.STRING },
                spellingAndGrammar: { type: Type.STRING },
              },
              required: ['id', 'english', 'arabicMeaning', 'arabicPhonetic', 'pronunciationTip', 'spellingAndGrammar'],
            },
          },
        },
        required: ['sentences'],
      };

      const adaptSlice = async (slice: Array<{ id: string; conceptEn: string; conceptAr: string }>) => {
        const prompt = `
Adapt this exact domain-pure list of conversational Q&A turns from domain "${categoryTitle || categoryId}".
Target Language (write into field "english"): ${tSpec.nameEn} (${tSpec.nativeName}).
Native Explanation Language (write into fields "arabicMeaning", "arabicPhonetic", "pronunciationTip", "spellingAndGrammar"): ${nSpec.nameEn} (${nSpec.nativeName}).

${teachingGuide}

Rules:
- Keep the EXACT same "id" for each item! Output the exact same count (${slice.length} items) in the same order.
- Stay 100% pure to this domain's exact meaning — do NOT swap topics.
- Preserve question marks (?) on questions so Q&A dialogue flow stays natural.
- "arabicPhonetic" MUST be written in ${nSpec.nameEn} (${nSpec.nativeName}) script showing how the ${tSpec.nameEn} line is pronounced!

Input items JSON:
${JSON.stringify(slice)}
        `.trim();

        const rawBatchText = await generateLanguageJson(activeAi, prompt, batchSchema);
        const parsed = safeParseJson<{ sentences?: any[] }>(rawBatchText, {});
        return Array.isArray(parsed.sentences) ? parsed.sentences : [];
      };

      // Flatten all dialogue turns cleanly for missing sentences so every Q&A turn gets full multilingual adaptation
      const sourceToAdapt = missingSentences.length > 0 ? missingSentences : sentences;
      const turnInputs: Array<{ id: string; conceptEn: string; conceptAr: string }> = [];
      for (const orig of sourceToAdapt) {
        if (Array.isArray(orig.dialogue) && orig.dialogue.length > 0) {
          for (let ti = 0; ti < orig.dialogue.length; ti++) {
            const turn = orig.dialogue[ti];
            turnInputs.push({
              id: `${orig.id}__t__${ti}`,
              conceptEn: String(turn.english || orig.english || ''),
              conceptAr: String(turn.arabicMeaning || orig.arabicMeaning || ''),
            });
          }
        } else {
          turnInputs.push({
            id: String(orig.id),
            conceptEn: String(orig.english || ''),
            conceptAr: String(orig.arabicMeaning || ''),
          });
        }
      }

      // Process in parallel chunks of <= 26 items for speed & zero timeouts
      const chunkSize = 26;
      const chunks: Array<Array<{ id: string; conceptEn: string; conceptAr: string }>> = [];
      for (let i = 0; i < turnInputs.length; i += chunkSize) {
        chunks.push(turnInputs.slice(i, i + chunkSize));
      }

      const chunkResults = await Promise.all(chunks.map((ch) => adaptSlice(ch)));
      const flatResults = chunkResults.flat();
      const byId = new Map<string, any>();
      for (const r of flatResults) {
        if (r?.id) byId.set(r.id, r);
      }

      const merged = sentences.map((orig: any) => {
        if (orig.isDynamic && orig.nativeLang === cleanNative && orig.targetLang === cleanTarget) {
          return orig;
        }
        if (cleanNative === 'ar' && cleanTarget === 'en' && !orig.isDynamic) {
          return orig;
        }
        const alreadyCached = cachedById.get(orig.id);
        if (alreadyCached && (!orig.dialogue?.length || Boolean(alreadyCached.dialogue?.length))) {
          return alreadyCached;
        }

        if (Array.isArray(orig.dialogue) && orig.dialogue.length > 0) {
          const matchedTurnIdx = orig.dialogue.findIndex(
            (t: any) => String(t.english || '').trim() === String(orig.english || '').trim()
          );
          const adaptedDialogue = orig.dialogue.map((turn: any, ti: number) => {
            const adaptedTurn = byId.get(`${orig.id}__t__${ti}`);
            if (!adaptedTurn) return turn;
            return {
              ...turn,
              english: String(adaptedTurn.english || turn.english).trim(),
              arabicMeaning: String(adaptedTurn.arabicMeaning || turn.arabicMeaning).trim(),
              arabicPhonetic: String(adaptedTurn.arabicPhonetic || turn.arabicPhonetic).trim(),
              pronunciationTip: String(adaptedTurn.pronunciationTip || turn.pronunciationTip).trim(),
              spellingAndGrammar: String(adaptedTurn.spellingAndGrammar || turn.spellingAndGrammar).trim(),
            };
          });
          const primary = adaptedDialogue[matchedTurnIdx >= 0 ? matchedTurnIdx : 0] || orig;
          return {
            ...orig,
            nativeLang: cleanNative,
            targetLang: cleanTarget,
            english: String(primary.english || orig.english).trim(),
            arabicMeaning: String(primary.arabicMeaning || orig.arabicMeaning).trim(),
            arabicPhonetic: String(primary.arabicPhonetic || orig.arabicPhonetic).trim(),
            pronunciationTip: String(primary.pronunciationTip || orig.pronunciationTip).trim(),
            spellingAndGrammar: String(primary.spellingAndGrammar || orig.spellingAndGrammar).trim(),
            dialogue: adaptedDialogue,
          };
        }

        const adapted = byId.get(orig.id);
        if (!adapted) return orig;
        return {
          ...orig,
          nativeLang: cleanNative,
          targetLang: cleanTarget,
          english: String(adapted.english || orig.english).trim(),
          arabicMeaning: String(adapted.arabicMeaning || orig.arabicMeaning).trim(),
          arabicPhonetic: String(adapted.arabicPhonetic || orig.arabicPhonetic).trim(),
          pronunciationTip: String(adapted.pronunciationTip || orig.pronunciationTip).trim(),
          spellingAndGrammar: String(adapted.spellingAndGrammar || orig.spellingAndGrammar).trim(),
        };
      });

      if (categoryId && categoryId !== 'daily_single' && byId.size > 0) {
        cache.categories[cacheKey] = merged;
        savePackCache(cache);
      }

      return res.json({ success: true, sentences: merged });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to adapt language pack' });
    }
  });

  // 6. Evaluate student's recorded pronunciation in ANY targetLang, returning score /10 + coaching in nativeLang
  app.post('/api/language-secrets/evaluate-pronunciation', async (req: Request, res: Response) => {
    try {
      const {
        audioBase64,
        mimeType = 'audio/webm',
        targetSentence,
        targetEnglish,
        targetLang = 'en',
        nativeMeaning,
        arabicMeaning = '',
        nativeLang = 'ar',
        userId,
      } = req.body || {};

      const cleanTarget = String(targetSentence || targetEnglish || '').trim();
      const cleanMeaning = String(nativeMeaning || arabicMeaning || '').trim();
      const cleanTargetLang = String(targetLang || 'en').trim() || 'en';
      const cleanNativeLang = String(nativeLang || 'ar').trim() || 'ar';

      if (!audioBase64 || !cleanTarget) {
        return res.status(400).json({ success: false, error: 'Audio recording and target sentence are required' });
      }
      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!connected || !activeAi) {
        return res.status(503).json({
          success: false,
          error: 'Active Gemini connection required for speech scoring.',
        });
      }

      const cleanBase64 = String(audioBase64).replace(/^data:[^;]+;base64,/, '');
      const safeMime = String(mimeType).startsWith('audio/') ? String(mimeType).split(';')[0] : 'audio/webm';
      const tSpec = getLangSpec(cleanTargetLang, 'en');
      const nSpec = getLangSpec(cleanNativeLang, 'ar');
      const guide = buildMultilingualTeachingGuide(cleanNativeLang, cleanTargetLang);

      const prompt = `
You are an encouraging, ultra-precise ${tSpec.nameEn} (${tSpec.nativeName}) pronunciation coach teaching a speaker of ${nSpec.nameEn} (${nSpec.nativeName}).
The student tried to speak this target sentence aloud in ${tSpec.nameEn}:
Target Sentence (${tSpec.nameEn}): "${cleanTarget}"
Meaning (${nSpec.nameEn}): "${cleanMeaning}"

Listen carefully to the student's recorded audio and evaluate their actual pronunciation honestly and accurately.
${guide}

Return STRICT JSON matching the schema:
- score: number from 0 to 10 (in 0.5 steps) based on clarity, accent accuracy, vowels/consonants, and missing/mispronounced words.
- spokenTranscript: exact transcription of what the student actually spoke in the audio.
- overallFeedback: clear, warm explanation written ENTIRELY in ${nSpec.nameEn} (${nSpec.nativeName}), pointing out exact mistakes and how to pronounce them correctly.
- correctedPhonetic: full phonetic spelling of "${cleanTarget}" written in ${nSpec.nameEn} (${nSpec.nativeName}) alphabet/script!
- mistakes: array of specific word-level mistakes heard. Write "correctWay" in ${nSpec.nameEn} and "arabicPhoneticTip" in ${nSpec.nameEn} script! (Empty array if score >= 9.5 and flawless.)
- encouragement: short motivating closing sentence in ${nSpec.nameEn}.
      `.trim();

      const rawEvalText = await generateLanguageJson(
        activeAi,
        {
          parts: [
            { inlineData: { mimeType: safeMime, data: cleanBase64 } },
            { text: prompt },
          ],
        },
        {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            spokenTranscript: { type: Type.STRING },
            overallFeedback: { type: Type.STRING },
            correctedPhonetic: { type: Type.STRING },
            mistakes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  whatYouSaid: { type: Type.STRING },
                  correctWay: { type: Type.STRING },
                  arabicPhoneticTip: { type: Type.STRING },
                },
                required: ['word', 'whatYouSaid', 'correctWay', 'arabicPhoneticTip'],
              },
            },
            encouragement: { type: Type.STRING },
          },
          required: ['score', 'spokenTranscript', 'overallFeedback', 'correctedPhonetic', 'mistakes', 'encouragement'],
        }
      );

      const parsed = safeParseJson<any>(rawEvalText, null);
      if (!parsed || typeof parsed.score !== 'number') {
        return res.status(502).json({ success: false, error: 'Could not analyze audio clearly. Try again.' });
      }
      const clampedScore = Math.max(0, Math.min(10, Math.round(parsed.score * 10) / 10));
      return res.json({
        success: true,
        feedback: {
          ...parsed,
          score: clampedScore,
          source: 'gemini',
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Pronunciation check failed' });
    }
  });

  // 7. Freeform Voice Coach for ANY (nativeLang, targetLang) pair
  app.post('/api/language-secrets/voice-coach', async (req: Request, res: Response) => {
    try {
      const { audioBase64, mimeType = 'audio/webm', nativeLang = 'ar', targetLang = 'en', userId } = req.body || {};
      if (!audioBase64) {
        return res.status(400).json({ success: false, error: 'Audio is required' });
      }
      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!connected || !activeAi) {
        return res.status(503).json({
          success: false,
          error: 'Active Gemini connection required for Voice Lab.',
        });
      }

      const cleanBase64 = String(audioBase64).replace(/^data:[^;]+;base64,/, '');
      const safeMime = String(mimeType).startsWith('audio/') ? String(mimeType).split(';')[0] : 'audio/webm';
      const nSpec = getLangSpec(nativeLang, 'ar');
      const tSpec = getLangSpec(targetLang, 'en');
      const guide = buildMultilingualTeachingGuide(nativeLang, targetLang);

      const prompt = `
Listen to the user's audio recording carefully.
Learner's Native Language: ${nSpec.nameEn} (${nSpec.nativeName}).
Target Language they are learning: ${tSpec.nameEn} (${tSpec.nativeName}).

The user either:
(A) Spoke in ${nSpec.nameEn} wanting to learn how to say that exact idea in natural everyday ${tSpec.nameEn}, OR
(B) Tried speaking in ${tSpec.nameEn} (possibly with mistakes) wanting correction, scoring, and coaching explained in ${nSpec.nameEn}.

${guide}

Return STRICT JSON:
- detectedTranscript: verbatim words spoken by the user in the audio.
- detectedLanguage: language code detected (e.g. "${nativeLang}", "${targetLang}", or "mixed").
- naturalEnglish: the natural everyday spoken sentence in ${tSpec.nameEn} (${tSpec.nativeName}).
- formalEnglish: clean polite/formal alternative in ${tSpec.nameEn}.
- arabicMeaning: accurate meaning in ${nSpec.nameEn} (${nSpec.nativeName}).
- arabicPhonetic: full phonetic pronunciation of naturalEnglish written in ${nSpec.nameEn} script!
- pronunciationTip: specific pronunciation tip written in ${nSpec.nameEn}.
- spellingAndGrammar: spelling & simple grammar rule explained in ${nSpec.nameEn}.
- correctionNotes: friendly detailed coaching notes written in ${nSpec.nameEn}.
- score: number from 0 to 10 ONLY if they attempted speaking ${tSpec.nameEn} (or null if they spoke purely ${nSpec.nameEn}).
      `.trim();

      const rawCoachText = await generateLanguageJson(
        activeAi,
        {
          parts: [
            { inlineData: { mimeType: safeMime, data: cleanBase64 } },
            { text: prompt },
          ],
        },
        {
          type: Type.OBJECT,
          properties: {
            detectedTranscript: { type: Type.STRING },
            detectedLanguage: { type: Type.STRING },
            naturalEnglish: { type: Type.STRING },
            formalEnglish: { type: Type.STRING },
            arabicMeaning: { type: Type.STRING },
            arabicPhonetic: { type: Type.STRING },
            pronunciationTip: { type: Type.STRING },
            spellingAndGrammar: { type: Type.STRING },
            correctionNotes: { type: Type.STRING },
            score: { type: Type.NUMBER, nullable: true },
          },
          required: [
            'detectedTranscript',
            'detectedLanguage',
            'naturalEnglish',
            'formalEnglish',
            'arabicMeaning',
            'arabicPhonetic',
            'pronunciationTip',
            'spellingAndGrammar',
            'correctionNotes',
          ],
        }
      );

      const parsed = safeParseJson<any>(rawCoachText, null);
      if (!parsed || !parsed.naturalEnglish) {
        return res.status(502).json({ success: false, error: 'Could not transcribe audio clip clearly.' });
      }
      return res.json({ success: true, result: parsed });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Voice coach failed' });
    }
  });

  // 8. Smart AI Word/Phrase Search Translator for ANY (nativeLang, targetLang) pair (complete Q&A dialogues)
  app.post('/api/language-secrets/search-translate', async (req: Request, res: Response) => {
    try {
      const { query, nativeLang = 'ar', targetLang = 'en', userId } = req.body || {};
      const cleanQuery = String(query || '').trim().slice(0, 200);
      if (!cleanQuery) {
        return res.status(400).json({ success: false, error: 'Search query is required' });
      }
      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!connected || !activeAi) {
        return res.status(503).json({
          success: false,
          error: 'Active Gemini connection required for instant AI search translation.',
        });
      }

      const nSpec = getLangSpec(nativeLang, 'ar');
      const tSpec = getLangSpec(targetLang, 'en');
      const guide = buildMultilingualTeachingGuide(nativeLang, targetLang);

      const prompt = `
The learner (native language: ${nSpec.nameEn}) searched for this word/phrase to learn how to use it in ${tSpec.nameEn}: "${cleanQuery}".
Provide 3 practical everyday real-world Q&A dialogue cards in ${tSpec.nameEn} (${tSpec.nativeName}) across beginner, intermediate, and polite contexts.
Each card MUST include:
- top-level "english", "arabicMeaning", "arabicPhonetic", "pronunciationTip", "spellingAndGrammar"
- AND "dialogue": an array of 3 conversational turns with roles: "question", "answer", "alt_answer", each containing complete "english", "arabicMeaning", "arabicPhonetic", "pronunciationTip", "spellingAndGrammar".
Field mapping:
- "english": sentence in ${tSpec.nameEn}
- "arabicMeaning": meaning in ${nSpec.nameEn}
- "arabicPhonetic": phonetic pronunciation written in ${nSpec.nameEn} script
- "pronunciationTip": phonetic trick in ${nSpec.nameEn}
- "spellingAndGrammar": simple grammar note in ${nSpec.nameEn}
${guide}
Return STRICT JSON array under "results".
      `.trim();

      const turnSchema = {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          english: { type: Type.STRING },
          arabicMeaning: { type: Type.STRING },
          arabicPhonetic: { type: Type.STRING },
          pronunciationTip: { type: Type.STRING },
          spellingAndGrammar: { type: Type.STRING },
        },
        required: ['role', 'english', 'arabicMeaning', 'arabicPhonetic', 'pronunciationTip', 'spellingAndGrammar'],
      };

      const rawSearchText = await generateLanguageJson(activeAi, prompt, {
        type: Type.OBJECT,
        properties: {
          results: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                level: { type: Type.STRING },
                english: { type: Type.STRING },
                arabicMeaning: { type: Type.STRING },
                arabicPhonetic: { type: Type.STRING },
                pronunciationTip: { type: Type.STRING },
                spellingAndGrammar: { type: Type.STRING },
                dialogue: {
                  type: Type.ARRAY,
                  items: turnSchema,
                },
              },
              required: [
                'level',
                'english',
                'arabicMeaning',
                'arabicPhonetic',
                'pronunciationTip',
                'spellingAndGrammar',
                'dialogue',
              ],
            },
          },
        },
        required: ['results'],
      });

      const parsed = safeParseJson<{ results?: any[] }>(rawSearchText, {});
      const list = Array.isArray(parsed.results) ? parsed.results : [];
      return res.json({ success: true, results: list });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'AI search failed' });
    }
  });

  // 9. User Creates Own Custom Category -> Generates 50 Domain-Pure Q&A Conversations in ANY (nativeLang, targetLang) pair
  app.post('/api/language-secrets/generate-category', async (req: Request, res: Response) => {
    try {
      const { categoryName, nativeLang = 'ar', targetLang = 'en', userId } = req.body || {};
      const cleanName = String(categoryName || '').trim().slice(0, 80);
      if (!cleanName) {
        return res.status(400).json({ success: false, error: 'Category name is required' });
      }
      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!connected || !activeAi) {
        return res.status(503).json({
          success: false,
          error: 'Active Gemini connection required to generate a custom 50-sentence domain.',
        });
      }

      const nSpec = getLangSpec(nativeLang, 'ar');
      const tSpec = getLangSpec(targetLang, 'en');
      const guide = buildMultilingualTeachingGuide(nativeLang, targetLang);

      const turnSchema = {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          english: { type: Type.STRING },
          arabicMeaning: { type: Type.STRING },
          arabicPhonetic: { type: Type.STRING },
          pronunciationTip: { type: Type.STRING },
          spellingAndGrammar: { type: Type.STRING },
        },
        required: ['role', 'english', 'arabicMeaning', 'arabicPhonetic', 'pronunciationTip', 'spellingAndGrammar'],
      };

      const schema = {
        type: Type.OBJECT,
        properties: {
          titleAr: { type: Type.STRING },
          titleEn: { type: Type.STRING },
          subtitleAr: { type: Type.STRING },
          subtitleEn: { type: Type.STRING },
          sentences: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                level: { type: Type.STRING },
                english: { type: Type.STRING },
                arabicMeaning: { type: Type.STRING },
                arabicPhonetic: { type: Type.STRING },
                pronunciationTip: { type: Type.STRING },
                spellingAndGrammar: { type: Type.STRING },
                dialogue: {
                  type: Type.ARRAY,
                  items: turnSchema,
                },
              },
              required: [
                'level',
                'english',
                'arabicMeaning',
                'arabicPhonetic',
                'pronunciationTip',
                'spellingAndGrammar',
                'dialogue',
              ],
            },
          },
        },
        required: ['titleAr', 'titleEn', 'subtitleAr', 'subtitleEn', 'sentences'],
      };

      const generateBatch = async (batchNum: 1 | 2 | 3 | 4) => {
        const levelDirective =
          batchNum === 1
            ? 'Generate EXACTLY 13 Q&A dialogue items: 10 at level "zero" (core starter words/short questions+answers) and 3 at level "beginner".'
            : batchNum === 2
            ? 'Generate EXACTLY 12 Q&A dialogue items: all 12 at level "beginner" (everyday short street questions & replies).'
            : batchNum === 3
            ? 'Generate EXACTLY 13 Q&A dialogue items: all 13 at level "intermediate" (practical situational Q&A conversations).'
            : 'Generate EXACTLY 12 Q&A dialogue items: 2 at level "intermediate" and 10 at level "advanced" (professional specialized Q&A).';

        const prompt = `
Create a language-learning category strictly specialized ONLY in: "${cleanName}".
Target Language (for "english" field): ${tSpec.nameEn} (${tSpec.nativeName}).
Native Language (for "arabicMeaning", "arabicPhonetic", "pronunciationTip", "spellingAndGrammar", "titleAr", "subtitleAr"): ${nSpec.nameEn} (${nSpec.nativeName}).
CRITICAL RULE: Do NOT mix any unrelated topics! 100% of items MUST belong strictly to "${cleanName}" using natural everyday spoken ${tSpec.nameEn}.
Every item MUST include a complete 3-turn "dialogue" array: role "question", role "answer", and role "alt_answer".
${levelDirective}
${guide}
Return STRICT JSON matching the schema. Keep each field concise, accurate, and crystal clear.
        `.trim();

        const rawBatchText = await generateLanguageJson(activeAi, prompt, schema);
        return safeParseJson<any>(rawBatchText, null);
      };

      const [b1, b2, b3, b4] = await Promise.all([
        generateBatch(1),
        generateBatch(2),
        generateBatch(3),
        generateBatch(4),
      ]);
      const catId = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const combinedRaw = [
        ...(b1?.sentences || []),
        ...(b2?.sentences || []),
        ...(b3?.sentences || []),
        ...(b4?.sentences || []),
      ];

      if (combinedRaw.length === 0) {
        return res.status(502).json({ success: false, error: 'Failed to generate domain sentences.' });
      }

      const validLevels = new Set(['zero', 'beginner', 'intermediate', 'advanced']);
      const validRoles = new Set(['question', 'answer', 'alt_answer']);
      const sentences = combinedRaw.map((item: any, idx: number) => {
        const sentenceId = `${catId}_${String(idx + 1).padStart(2, '0')}`;
        const rawDialogue = Array.isArray(item.dialogue) ? item.dialogue : [];
        const dialogue = rawDialogue
          .filter((t: any) => t && String(t.english || '').trim())
          .map((t: any, ti: number) => {
            const role = validRoles.has(String(t.role))
              ? String(t.role)
              : ti === 0
              ? 'question'
              : ti === 1
              ? 'answer'
              : 'alt_answer';
            return {
              id: `${sentenceId}_t${ti + 1}`,
              role,
              speakerLabelAr:
                role === 'question' ? 'السؤال' : role === 'alt_answer' ? 'رد بديل' : 'الإجابة',
              speakerLabelEn:
                role === 'question' ? 'Question' : role === 'alt_answer' ? 'Alternative Reply' : 'Answer',
              english: String(t.english || '').trim(),
              arabicMeaning: String(t.arabicMeaning || '').trim(),
              arabicPhonetic: String(t.arabicPhonetic || '').trim(),
              pronunciationTip: String(t.pronunciationTip || '').trim(),
              spellingAndGrammar: String(t.spellingAndGrammar || '').trim(),
            };
          });

        return {
          id: sentenceId,
          categoryId: catId,
          level: validLevels.has(String(item.level))
            ? item.level
            : idx < 10
            ? 'zero'
            : idx < 25
            ? 'beginner'
            : idx < 40
            ? 'intermediate'
            : 'advanced',
          english: String(item.english || dialogue[0]?.english || '').trim(),
          arabicMeaning: String(item.arabicMeaning || dialogue[0]?.arabicMeaning || '').trim(),
          arabicPhonetic: String(item.arabicPhonetic || dialogue[0]?.arabicPhonetic || '').trim(),
          pronunciationTip: String(item.pronunciationTip || dialogue[0]?.pronunciationTip || '').trim(),
          spellingAndGrammar: String(item.spellingAndGrammar || dialogue[0]?.spellingAndGrammar || '').trim(),
          ...(dialogue.length >= 2 ? { dialogue } : {}),
        };
      });

      const metaSource = b1 || b2 || b3 || b4;
      const category = {
        id: catId,
        titleAr: String(metaSource?.titleAr || cleanName).trim(),
        titleEn: String(metaSource?.titleEn || cleanName).trim(),
        subtitleAr: String(metaSource?.subtitleAr || `${cleanName}`).trim(),
        subtitleEn: String(metaSource?.subtitleEn || `Everyday & specialized ${tSpec.nameEn} for ${cleanName}`).trim(),
        iconName: 'Sparkles',
        accentColor: 'cyan',
        sceneTheme: 'custom',
        isCustom: true,
        nativeLang,
        targetLang,
        sentences,
      };

      return res.json({ success: true, category });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to generate custom category' });
    }
  });

  // =========================================================================
  // TONGUES OF PEOPLES (لسان الشعوب) — Endless Library, Search, Suggest, Numbers & Admin Approval
  // =========================================================================

  const CANONICAL_TAXONOMY = [
    { id: 'home', titleAr: 'البيت والمعيشة اليومية', titleEn: 'Home & Everyday Living', sections: ['greetings', 'guests', 'cooking', 'daily_life', 'family_intro'] },
    { id: 'basics', titleAr: 'أساسيات التواصل والأرقام', titleEn: 'Basics & Numbers', sections: [] },
    { id: 'family', titleAr: 'العائلة والوالدان', titleEn: 'Family & Parents', sections: [] },
    { id: 'friends', titleAr: 'الأصدقاء والدردشة', titleEn: 'Friends & Casual Chat', sections: [] },
    { id: 'feelings', titleAr: 'المشاعر والأحاسيس', titleEn: 'Feelings & Moods', sections: [] },
    { id: 'university', titleAr: 'المدرسة والجامعة والنجاح', titleEn: 'School, University & Success', sections: [] },
    { id: 'work', titleAr: 'العمل ومقابلات التوظيف', titleEn: 'Work & Job Interviews', sections: [] },
    { id: 'restaurant', titleAr: 'المطاعم والطلبات', titleEn: 'Restaurants & Ordering', sections: [] },
    { id: 'shopping', titleAr: 'الأسواق والشراء والأسعار', titleEn: 'Shopping & Prices', sections: [] },
    { id: 'travel', titleAr: 'السفر والطرق والمواصلات', titleEn: 'Travel & Directions', sections: [] },
    { id: 'airport_hotel', titleAr: 'المطارات والفنادق', titleEn: 'Airports & Hotels', sections: [] },
    { id: 'hospital', titleAr: 'المستشفى والطوارئ الصحية', titleEn: 'Hospital & Health', sections: [] },
    { id: 'pharmacy', titleAr: 'الصيدلية والأدوية', titleEn: 'Pharmacy & Medicine', sections: [] },
    { id: 'emotions', titleAr: 'التعاطف والمواساة والاعتذار', titleEn: 'Empathy & Apology', sections: [] },
    { id: 'culture_slang', titleAr: 'التعبيرات الدارجة والأمثال', titleEn: 'Everyday Slang & Culture', sections: [] },
    { id: 'street_taxi', titleAr: 'الشارع والتاكسي والزحام', titleEn: 'Street, Taxi & Traffic', sections: [] },
    { id: 'banks_gov', titleAr: 'البنوك والدوائر الرسمية', titleEn: 'Banks & Government Offices', sections: [] },
    { id: 'social_events', titleAr: 'المناسبات والزواج والعزاء', titleEn: 'Occasions, Weddings & Condolences', sections: [] },
    { id: 'worship_faith', titleAr: 'المسجد والكنيسة والعبادات', titleEn: 'Mosque, Church & Faith', sections: [] },
    { id: 'sports_fitness', titleAr: 'الرياضة والنادي الصحي', titleEn: 'Sports & Fitness', sections: [] },
    { id: 'phone_internet', titleAr: 'الهاتف والإنترنت والتقنية', titleEn: 'Phone, Internet & Tech', sections: [] },
  ];

  function ensureLibrary(db: any) {
    if (!db.languageLibrary || typeof db.languageLibrary !== 'object') {
      db.languageLibrary = {
        permanentSentences: [],
        submissions: [],
        dynamicCategories: [],
        numbersFeed: [],
      };
    }
    if (!Array.isArray(db.languageLibrary.permanentSentences)) db.languageLibrary.permanentSentences = [];
    if (!Array.isArray(db.languageLibrary.submissions)) db.languageLibrary.submissions = [];
    if (!Array.isArray(db.languageLibrary.dynamicCategories)) db.languageLibrary.dynamicCategories = [];
    if (!Array.isArray(db.languageLibrary.numbersFeed)) db.languageLibrary.numbersFeed = [];
    return db.languageLibrary as {
      permanentSentences: any[];
      submissions: any[];
      dynamicCategories: any[];
      numbersFeed: any[];
    };
  }

  function normalizeQaDialogue(sentenceId: string, item: any) {
    const validRoles = new Set(['question', 'answer', 'alt_answer']);
    const rawDialogue = Array.isArray(item?.dialogue) ? item.dialogue : [];
    const dialogue = rawDialogue
      .filter((t: any) => t && String(t.english || '').trim())
      .map((t: any, ti: number) => {
        const role = validRoles.has(String(t.role))
          ? String(t.role)
          : ti === 0
          ? 'question'
          : ti === 1
          ? 'answer'
          : 'alt_answer';
        return {
          id: `${sentenceId}_t${ti + 1}`,
          role,
          speakerLabelAr:
            role === 'question' ? 'السؤال' : role === 'alt_answer' ? 'رد بديل' : 'الإجابة',
          speakerLabelEn:
            role === 'question' ? 'Question' : role === 'alt_answer' ? 'Alternative Reply' : 'Answer',
          english: String(t.english || '').trim(),
          arabicMeaning: String(t.arabicMeaning || '').trim(),
          arabicPhonetic: String(t.arabicPhonetic || '').trim(),
          pronunciationTip: String(t.pronunciationTip || '').trim(),
          spellingAndGrammar: String(t.spellingAndGrammar || '').trim(),
        };
      });
    return dialogue;
  }

  function checkAdminAccess(req: Request): boolean {
    const headerEmail = String(req.headers['x-admin-email'] || '').trim();
    if (!headerEmail) return false;
    if (typeof deps.isAdminEmail === 'function') {
      return deps.isAdminEmail(headerEmail);
    }
    return false;
  }

  // 10. Load global permanent sentences, dynamic categories, numbers feed, and caller's own pending submissions
  app.get('/api/language-secrets/library', (req: Request, res: Response) => {
    try {
      const userId = String(req.query.userId || '').trim();
      const db = loadDB();
      const lib = ensureLibrary(db);
      const userPendingSubmissions = userId
        ? lib.submissions.filter((s: any) => s.authorId === userId && s.status === 'pending')
        : [];
      return res.json({
        success: true,
        library: {
          permanentSentences: lib.permanentSentences,
          dynamicCategories: lib.dynamicCategories,
          numbersFeed: lib.numbersFeed,
          userPendingSubmissions,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to load library' });
    }
  });

  // 11. Endless non-repeating Q&A generator inside any (levelNumber, categoryId, sectionId) — auto-saved permanently to DB
  app.post('/api/language-secrets/generate-more', async (req: Request, res: Response) => {
    try {
      const {
        categoryId = 'home',
        sectionId,
        categoryTitle = '',
        levelNumber = 1,
        nativeLang = 'ar',
        targetLang = 'en',
        existingEnglishList = [],
        count = 3,
        userId,
      } = req.body || {};

      const cleanCategoryId = String(categoryId || 'home').trim() || 'home';
      const cleanSectionId = sectionId ? String(sectionId).trim() : undefined;
      const cleanLevelNumber = Math.max(1, Math.min(10000, Math.floor(Number(levelNumber) || 1)));
      const levelMeta = getLevelMeta(cleanLevelNumber);
      const safeCount = Math.min(6, Math.max(2, Number(count) || 3));

      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!connected || !activeAi) {
        return res.status(503).json({
          success: false,
          error: 'يتطلب توليد جمل لا نهائية جديدة اتصال Gemini النشط.',
        });
      }

      const db = loadDB();
      const lib = ensureLibrary(db);

      const nSpec = getLangSpec(nativeLang, 'ar');
      const tSpec = getLangSpec(targetLang, 'en');
      const guide = buildMultilingualTeachingGuide(nativeLang, targetLang);

      const existingSet = new Set<string>(
        [
          ...(Array.isArray(existingEnglishList) ? existingEnglishList : []),
          ...lib.permanentSentences
            .filter(
              (s: any) =>
                s.categoryId === cleanCategoryId &&
                (!cleanSectionId || s.sectionId === cleanSectionId) &&
                (!s.levelNumber || Number(s.levelNumber) === cleanLevelNumber)
            )
            .map((s: any) => s.english),
        ]
          .map((x: any) => String(x || '').trim().toLowerCase())
          .filter(Boolean)
      );

      const avoidSample = Array.from(existingSet).slice(-35);
      const turnSchema = {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          english: { type: Type.STRING },
          arabicMeaning: { type: Type.STRING },
          arabicPhonetic: { type: Type.STRING },
          pronunciationTip: { type: Type.STRING },
          spellingAndGrammar: { type: Type.STRING },
        },
        required: ['role', 'english', 'arabicMeaning', 'arabicPhonetic', 'pronunciationTip', 'spellingAndGrammar'],
      };

      const schema = {
        type: Type.OBJECT,
        properties: {
          sentences: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                english: { type: Type.STRING },
                arabicMeaning: { type: Type.STRING },
                arabicPhonetic: { type: Type.STRING },
                pronunciationTip: { type: Type.STRING },
                spellingAndGrammar: { type: Type.STRING },
                dialogue: {
                  type: Type.ARRAY,
                  items: turnSchema,
                },
              },
              required: [
                'english',
                'arabicMeaning',
                'arabicPhonetic',
                'pronunciationTip',
                'spellingAndGrammar',
                'dialogue',
              ],
            },
          },
        },
        required: ['sentences'],
      };

      const prompt = `
Generate EXACTLY ${safeCount} BRAND-NEW, ultra-practical everyday real-life Q&A dialogue situations strictly within:
Curriculum Level: ${levelMeta.titleEn} (${levelMeta.titleAr}) — Difficulty Calibration: ${levelMeta.aiDifficultyDirective}
Domain: "${categoryTitle || cleanCategoryId}"${cleanSectionId ? ` (Subsection: "${cleanSectionId}")` : ''}.
Target Language (write into field "english"): ${tSpec.nameEn} (${tSpec.nativeName}).
Native Language (write into "arabicMeaning", "arabicPhonetic", "pronunciationTip", "spellingAndGrammar"): ${nSpec.nameEn} (${nSpec.nativeName}).

CRITICAL RULES:
1. Every item MUST match the exact difficulty & style of ${levelMeta.titleEn}:
   - Level 1: ultra-easy 3–7 word beginner lines.
   - Level 2–3: warm conversational home/daily exchanges.
   - Level 4–7: practical public, work, medical, travel, bank & service exchanges.
   - Level 8–10+: deep, idiomatic native-speaker fluency.
2. Every item MUST be a complete natural 3-turn Q&A conversation ("question", "answer", "alt_answer") inside "dialogue".
3. Top-level "english", "arabicMeaning", "arabicPhonetic", "pronunciationTip", "spellingAndGrammar" should mirror turn 1 (the headline question/phrase).
4. NEVER repeat or lightly rephrase ANY of these already-seen phrases:
${JSON.stringify(avoidSample)}
5. Uniqueness seed: ${Date.now()}_${Math.random().toString(36).slice(2, 8)}

${guide}
Return STRICT JSON matching the schema.
      `.trim();

      const rawText = await generateLanguageJson(activeAi, prompt, schema);
      const parsed = safeParseJson<{ sentences?: any[] }>(rawText, {});
      const nowIso = new Date().toISOString();

      const freshItems: any[] = [];
      for (let i = 0; i < (parsed.sentences || []).length; i++) {
        const item = parsed.sentences![i];
        const headline = String(item?.english || item?.dialogue?.[0]?.english || '').trim();
        if (!headline || existingSet.has(headline.toLowerCase())) continue;
        existingSet.add(headline.toLowerCase());

        const sentenceId = `dyn_l${cleanLevelNumber}_${cleanCategoryId}_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`;
        const dialogue = normalizeQaDialogue(sentenceId, item);

        const built = {
          id: sentenceId,
          categoryId: cleanCategoryId,
          ...(cleanSectionId ? { sectionId: cleanSectionId } : {}),
          level: levelMeta.legacyTier,
          levelNumber: cleanLevelNumber,
          english: headline,
          arabicMeaning: String(item.arabicMeaning || dialogue[0]?.arabicMeaning || '').trim(),
          arabicPhonetic: String(item.arabicPhonetic || dialogue[0]?.arabicPhonetic || '').trim(),
          pronunciationTip: String(item.pronunciationTip || dialogue[0]?.pronunciationTip || '').trim(),
          spellingAndGrammar: String(item.spellingAndGrammar || dialogue[0]?.spellingAndGrammar || '').trim(),
          ...(dialogue.length >= 2 ? { dialogue } : {}),
          nativeLang,
          targetLang,
          isDynamic: true,
          source: 'generated_more',
          status: 'approved',
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        freshItems.push(built);
      }

      if (freshItems.length > 0) {
        lib.permanentSentences.push(...freshItems);
        saveDB(db);
      }

      return res.json({ success: true, sentences: freshItems });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to generate new sentences' });
    }
  });

  // Helper to translate + auto-classify any user phrase or smart search query (domain + infinite levelNumber)
  async function translateAndClassifySentence(
    activeAi: GoogleGenAI,
    rawQuery: string,
    nativeLang: string,
    targetLang: string,
    dynamicCategories: any[],
    requestedLevelNumber?: number
  ) {
    const nSpec = getLangSpec(nativeLang, 'ar');
    const tSpec = getLangSpec(targetLang, 'en');
    const guide = buildMultilingualTeachingGuide(nativeLang, targetLang);
    const hasPinnedLevel = typeof requestedLevelNumber === 'number' && Number.isFinite(requestedLevelNumber) && requestedLevelNumber >= 1;
    const pinnedMeta = hasPinnedLevel ? getLevelMeta(requestedLevelNumber!) : null;

    const taxonomySummary = [
      ...CANONICAL_TAXONOMY,
      ...dynamicCategories.map((c: any) => ({
        id: c.id,
        titleAr: c.titleAr,
        titleEn: c.titleEn,
        sections: [],
      })),
    ];

    const turnSchema = {
      type: Type.OBJECT,
      properties: {
        role: { type: Type.STRING },
        english: { type: Type.STRING },
        arabicMeaning: { type: Type.STRING },
        arabicPhonetic: { type: Type.STRING },
        pronunciationTip: { type: Type.STRING },
        spellingAndGrammar: { type: Type.STRING },
      },
      required: ['role', 'english', 'arabicMeaning', 'arabicPhonetic', 'pronunciationTip', 'spellingAndGrammar'],
    };

    const schema = {
      type: Type.OBJECT,
      properties: {
        categoryId: { type: Type.STRING },
        sectionId: { type: Type.STRING, nullable: true },
        createNewCategory: { type: Type.BOOLEAN },
        newCategoryTitleAr: { type: Type.STRING, nullable: true },
        newCategoryTitleEn: { type: Type.STRING, nullable: true },
        newCategorySubtitleAr: { type: Type.STRING, nullable: true },
        newCategorySubtitleEn: { type: Type.STRING, nullable: true },
        level: { type: Type.STRING },
        levelNumber: { type: Type.INTEGER },
        english: { type: Type.STRING },
        arabicMeaning: { type: Type.STRING },
        arabicPhonetic: { type: Type.STRING },
        pronunciationTip: { type: Type.STRING },
        spellingAndGrammar: { type: Type.STRING },
        dialogue: {
          type: Type.ARRAY,
          items: turnSchema,
        },
      },
      required: [
        'categoryId',
        'createNewCategory',
        'level',
        'levelNumber',
        'english',
        'arabicMeaning',
        'arabicPhonetic',
        'pronunciationTip',
        'spellingAndGrammar',
        'dialogue',
      ],
    };

    const levelInstruction = pinnedMeta
      ? `Target Curriculum Level (PINNED by user): ${pinnedMeta.levelNumber} (${pinnedMeta.titleEn}) — ${pinnedMeta.aiDifficultyDirective}. Set "levelNumber": ${pinnedMeta.levelNumber} and "level": "${pinnedMeta.legacyTier}".`
      : `Task 3 — Curriculum Level Classification (1 to 10):
Assign the exact integer "levelNumber" (1..10):
- 1: Ultra-easy starter basics (greetings, name, age, bathroom, single short questions)
- 2: Slightly longer simple daily sentences (cooking today, going to market)
- 3: Home & guest hospitality conversations
- 4: Street, market, taxi & restaurant exchanges
- 5: Work, school, university & job interviews
- 6: Hospital, pharmacy, travel & airports
- 7: Banks, government offices, hotels, phone & internet
- 8: Occasions, weddings, family, friends, condolences, sports, mosque/church
- 9: Advanced opinions, emotions, long discussions, teaching
- 10: Native-speaker professional & idiomatic mastery`;

    const prompt = `
A learner (native language: ${nSpec.nameEn} / ${nSpec.nativeName}) entered this sentence or search word:
"${rawQuery}"
Target language to teach: ${tSpec.nameEn} (${tSpec.nativeName}).

Task 1 — Translation & Complete Q&A Conversation:
- Create an authentic, natural 3-turn everyday Q&A dialogue ("question", "answer", "alt_answer") directly centered on "${rawQuery}".
- If "${rawQuery}" is a question, Turn 1 is that question, Turn 2 is the natural reply, Turn 3 is an alternative reply.
- If "${rawQuery}" is a single word or statement, craft the most useful daily-life question + answer using it naturally.
- Top-level "english", "arabicMeaning", "arabicPhonetic", "pronunciationTip", "spellingAndGrammar" must represent the primary line clearly.

Task 2 — Auto-Classification into Existing Category & Section:
Pick the BEST matching category ID from this taxonomy:
${JSON.stringify(taxonomySummary)}
- If it belongs to "home", also set "sectionId" to one of: "greetings", "guests", "cooking", "daily_life", "family_intro".
- ONLY set "createNewCategory": true (with a clean new slug like "pet_care", "gardening", "tailoring") if NO existing category fits at all! Otherwise set "createNewCategory": false and use the matching existing categoryId.

${levelInstruction}

${guide}
Return STRICT JSON matching the schema.
    `.trim();

    const rawText = await generateLanguageJson(activeAi, prompt, schema);
    return safeParseJson<any>(rawText, null);
  }

  // 12. Prominent Smart Search Fallback ("NEVER say not found"): generates Q&A + auto-categorizes + assigns levelNumber + queues for admin approval
  app.post('/api/language-secrets/smart-search', async (req: Request, res: Response) => {
    try {
      const { query, nativeLang = 'ar', targetLang = 'en', userId = 'local_user', authorName = 'مستخدم' } = req.body || {};
      const cleanQuery = String(query || '').trim().slice(0, 300);
      if (!cleanQuery) {
        return res.status(400).json({ success: false, error: 'Search query is required' });
      }

      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!connected || !activeAi) {
        return res.status(503).json({
          success: false,
          error: 'يتطلب البحث الذكي وترجمة الجملة غير الموجودة اتصال Gemini النشط.',
        });
      }

      const db = loadDB();
      const lib = ensureLibrary(db);

      const parsed = await translateAndClassifySentence(activeAi, cleanQuery, nativeLang, targetLang, lib.dynamicCategories);
      if (!parsed || !parsed.english) {
        return res.status(502).json({ success: false, error: 'تعذر ترجمة وتصنيف العبارة، حاول مجدداً.' });
      }

      let assignedCategoryId = String(parsed.categoryId || 'basics').trim() || 'basics';
      let assignedCategoryObj: any = [...CANONICAL_TAXONOMY, ...lib.dynamicCategories].find(
        (c: any) => c.id === assignedCategoryId
      );

      if (parsed.createNewCategory && !assignedCategoryObj) {
        const slug = assignedCategoryId.toLowerCase().replace(/[^a-z0-9_]/g, '_') || `topic_${Date.now()}`;
        assignedCategoryId = slug.startsWith('dyn_') ? slug : `dyn_${slug}`;
        assignedCategoryObj = {
          id: assignedCategoryId,
          titleAr: String(parsed.newCategoryTitleAr || cleanQuery.slice(0, 40)).trim(),
          titleEn: String(parsed.newCategoryTitleEn || cleanQuery.slice(0, 40)).trim(),
          subtitleAr: String(parsed.newCategorySubtitleAr || 'خانة يومية جديدة مضافة تلقائياً').trim(),
          subtitleEn: String(parsed.newCategorySubtitleEn || 'Auto-created everyday life category').trim(),
          iconName: 'Sparkles',
          accentColor: 'cyan',
          sceneTheme: 'custom',
          isDynamic: true,
          nativeLang,
          targetLang,
          sentences: [],
          createdAt: new Date().toISOString(),
        };
        lib.dynamicCategories.push(assignedCategoryObj);
      } else if (!assignedCategoryObj) {
        assignedCategoryId = 'basics';
        assignedCategoryObj = CANONICAL_TAXONOMY.find((c) => c.id === 'basics');
      }

      const assignedLevelNumber = Math.max(1, Math.min(10000, Math.floor(Number(parsed.levelNumber) || 1)));
      const levelMeta = getLevelMeta(assignedLevelNumber);
      const subId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const dialogue = normalizeQaDialogue(subId, parsed);
      const nowIso = new Date().toISOString();

      const sentence = {
        id: subId,
        categoryId: assignedCategoryId,
        ...(assignedCategoryId === 'home' && parsed.sectionId ? { sectionId: String(parsed.sectionId) } : {}),
        level: levelMeta.legacyTier,
        levelNumber: assignedLevelNumber,
        english: String(parsed.english).trim(),
        arabicMeaning: String(parsed.arabicMeaning || cleanQuery).trim(),
        arabicPhonetic: String(parsed.arabicPhonetic || '').trim(),
        pronunciationTip: String(parsed.pronunciationTip || '').trim(),
        spellingAndGrammar: String(parsed.spellingAndGrammar || '').trim(),
        ...(dialogue.length >= 2 ? { dialogue } : {}),
        nativeLang,
        targetLang,
        isDynamic: true,
        status: 'pending',
        source: 'smart_search',
        authorName: String(authorName || 'مستخدم').slice(0, 120),
        createdAt: nowIso,
      };

      const submission = {
        ...sentence,
        authorId: String(userId || 'local_user'),
        categoryTitleAr: assignedCategoryObj?.titleAr || assignedCategoryId,
        categoryTitleEn: assignedCategoryObj?.titleEn || assignedCategoryId,
        updatedAt: nowIso,
      };

      lib.submissions.unshift(submission);
      saveDB(db);

      return res.json({
        success: true,
        sentence,
        submission,
        assignedCategory: assignedCategoryObj,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Smart search failed' });
    }
  });

  // 13. Instant Translate Draft for "أضف جملتك" (preview before submitting for approval, with chosen levelNumber)
  app.post('/api/language-secrets/translate-draft', async (req: Request, res: Response) => {
    try {
      const { nativeText, nativeLang = 'ar', targetLang = 'en', levelNumber = 1, userId } = req.body || {};
      const cleanText = String(nativeText || '').trim().slice(0, 400);
      if (!cleanText) {
        return res.status(400).json({ success: false, error: 'اكتب جملة في لغتك أولاً.' });
      }
      const cleanLevelNumber = Math.max(1, Math.min(10000, Math.floor(Number(levelNumber) || 1)));
      const levelMeta = getLevelMeta(cleanLevelNumber);

      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!connected || !activeAi) {
        return res.status(503).json({
          success: false,
          error: 'يتطلب ترجمة الجملة اتصال Gemini النشط.',
        });
      }

      const db = loadDB();
      const lib = ensureLibrary(db);
      const parsed = await translateAndClassifySentence(
        activeAi,
        cleanText,
        nativeLang,
        targetLang,
        lib.dynamicCategories,
        cleanLevelNumber
      );
      if (!parsed || !parsed.english) {
        return res.status(502).json({ success: false, error: 'تعذر ترجمة الجملة، حاول مجدداً.' });
      }

      const draftId = `draft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const dialogue = normalizeQaDialogue(draftId, parsed);

      const assignedCategory =
        [...CANONICAL_TAXONOMY, ...lib.dynamicCategories].find((c: any) => c.id === parsed.categoryId) ||
        (parsed.createNewCategory
          ? {
              id: String(parsed.categoryId || 'custom_topic'),
              titleAr: String(parsed.newCategoryTitleAr || cleanText.slice(0, 35)),
              titleEn: String(parsed.newCategoryTitleEn || cleanText.slice(0, 35)),
              subtitleAr: String(parsed.newCategorySubtitleAr || 'خانة جديدة مقترحة'),
              subtitleEn: String(parsed.newCategorySubtitleEn || 'Suggested new category'),
              isNew: true,
            }
          : CANONICAL_TAXONOMY[1]);

      return res.json({
        success: true,
        draft: {
          id: draftId,
          categoryId: assignedCategory.id,
          sectionId: assignedCategory.id === 'home' && parsed.sectionId ? String(parsed.sectionId) : undefined,
          level: levelMeta.legacyTier,
          levelNumber: cleanLevelNumber,
          english: String(parsed.english).trim(),
          arabicMeaning: String(parsed.arabicMeaning || cleanText).trim(),
          arabicPhonetic: String(parsed.arabicPhonetic || '').trim(),
          pronunciationTip: String(parsed.pronunciationTip || '').trim(),
          spellingAndGrammar: String(parsed.spellingAndGrammar || '').trim(),
          ...(dialogue.length >= 2 ? { dialogue } : {}),
          nativeLang,
          targetLang,
        },
        assignedCategory,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to translate sentence' });
    }
  });

  // 14. Suggest Sentence ("اقترح هذه الجملة") — Saves into DB queue with levelNumber + auto-creates category if needed -> Admin approval
  app.post('/api/language-secrets/suggest-sentence', async (req: Request, res: Response) => {
    try {
      const {
        nativeText,
        draft,
        assignedCategory,
        levelNumber,
        nativeLang = 'ar',
        targetLang = 'en',
        userId = 'local_user',
        authorName = 'مستخدم',
      } = req.body || {};

      const cleanLevelNumber = Math.max(
        1,
        Math.min(10000, Math.floor(Number(levelNumber ?? draft?.levelNumber) || 1))
      );
      const levelMeta = getLevelMeta(cleanLevelNumber);

      const db = loadDB();
      const lib = ensureLibrary(db);

      let resolvedDraft = draft;
      let resolvedCategory = assignedCategory;

      if (!resolvedDraft?.english) {
        const cleanText = String(nativeText || '').trim().slice(0, 400);
        if (!cleanText) {
          return res.status(400).json({ success: false, error: 'Sentence content is required' });
        }
        const { client: activeAi, connected } = resolveGeminiClient(userId);
        if (!connected || !activeAi) {
          return res.status(503).json({ success: false, error: 'Active Gemini connection required.' });
        }
        const parsed = await translateAndClassifySentence(
          activeAi,
          cleanText,
          nativeLang,
          targetLang,
          lib.dynamicCategories,
          cleanLevelNumber
        );
        if (!parsed?.english) {
          return res.status(502).json({ success: false, error: 'Could not translate suggestion' });
        }
        resolvedDraft = parsed;
      }

      let catId = String(resolvedDraft.categoryId || resolvedCategory?.id || 'basics').trim() || 'basics';
      let existingCat = [...CANONICAL_TAXONOMY, ...lib.dynamicCategories].find((c: any) => c.id === catId);

      if (!existingCat) {
        const slug = catId.toLowerCase().replace(/[^a-z0-9_]/g, '_') || `topic_${Date.now()}`;
        catId = slug.startsWith('dyn_') ? slug : `dyn_${slug}`;
        existingCat = {
          id: catId,
          titleAr: String(resolvedCategory?.titleAr || resolvedDraft.newCategoryTitleAr || 'موضوع يومي جديد').trim(),
          titleEn: String(resolvedCategory?.titleEn || resolvedDraft.newCategoryTitleEn || 'New Everyday Topic').trim(),
          subtitleAr: String(resolvedCategory?.subtitleAr || resolvedDraft.newCategorySubtitleAr || 'خانة مضافة باقتراح المستخدمين').trim(),
          subtitleEn: String(resolvedCategory?.subtitleEn || resolvedDraft.newCategorySubtitleEn || 'Community-suggested topic').trim(),
          iconName: 'Sparkles',
          accentColor: 'cyan',
          sceneTheme: 'custom',
          isDynamic: true,
          nativeLang,
          targetLang,
          sentences: [],
          createdAt: new Date().toISOString(),
        };
        lib.dynamicCategories.push(existingCat);
      }

      const subId = `sug_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const dialogue = normalizeQaDialogue(subId, resolvedDraft);
      const nowIso = new Date().toISOString();

      const submission = {
        id: subId,
        authorId: String(userId || 'local_user'),
        authorName: String(authorName || 'مستخدم').slice(0, 120),
        categoryId: catId,
        ...(catId === 'home' && resolvedDraft.sectionId ? { sectionId: String(resolvedDraft.sectionId) } : {}),
        categoryTitleAr: existingCat.titleAr,
        categoryTitleEn: existingCat.titleEn,
        level: levelMeta.legacyTier,
        levelNumber: cleanLevelNumber,
        nativeLang,
        targetLang,
        english: String(resolvedDraft.english).trim(),
        arabicMeaning: String(resolvedDraft.arabicMeaning || nativeText || '').trim(),
        arabicPhonetic: String(resolvedDraft.arabicPhonetic || '').trim(),
        pronunciationTip: String(resolvedDraft.pronunciationTip || '').trim(),
        spellingAndGrammar: String(resolvedDraft.spellingAndGrammar || '').trim(),
        ...(dialogue.length >= 2 ? { dialogue } : {}),
        status: 'pending',
        source: 'suggest',
        isDynamic: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      lib.submissions.unshift(submission);
      saveDB(db);

      return res.json({
        success: true,
        submission,
        assignedCategory: existingCat,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to submit sentence suggestion' });
    }
  });

  // Shared helper for translating ANY unlimited number into words + phonetics + everyday Q&A dialogue scoped to levelNumber
  async function buildNumberLesson(
    activeAi: GoogleGenAI,
    cleanNumber: string,
    nativeLang: string,
    targetLang: string,
    levelNumber = 1
  ) {
    const nSpec = getLangSpec(nativeLang, 'ar');
    const tSpec = getLangSpec(targetLang, 'en');
    const guide = buildMultilingualTeachingGuide(nativeLang, targetLang);
    const levelMeta = getLevelMeta(levelNumber);

    const turnSchema = {
      type: Type.OBJECT,
      properties: {
        role: { type: Type.STRING },
        english: { type: Type.STRING },
        arabicMeaning: { type: Type.STRING },
        arabicPhonetic: { type: Type.STRING },
        pronunciationTip: { type: Type.STRING },
        spellingAndGrammar: { type: Type.STRING },
      },
      required: ['role', 'english', 'arabicMeaning', 'arabicPhonetic', 'pronunciationTip', 'spellingAndGrammar'],
    };

    const schema = {
      type: Type.OBJECT,
      properties: {
        wordsTarget: { type: Type.STRING },
        meaningNative: { type: Type.STRING },
        phoneticNative: { type: Type.STRING },
        pronunciationTip: { type: Type.STRING },
        grammarNote: { type: Type.STRING },
        sentence: {
          type: Type.OBJECT,
          properties: {
            level: { type: Type.STRING },
            english: { type: Type.STRING },
            arabicMeaning: { type: Type.STRING },
            arabicPhonetic: { type: Type.STRING },
            pronunciationTip: { type: Type.STRING },
            spellingAndGrammar: { type: Type.STRING },
            dialogue: {
              type: Type.ARRAY,
              items: turnSchema,
            },
          },
          required: [
            'level',
            'english',
            'arabicMeaning',
            'arabicPhonetic',
            'pronunciationTip',
            'spellingAndGrammar',
            'dialogue',
          ],
        },
      },
      required: ['wordsTarget', 'meaningNative', 'phoneticNative', 'pronunciationTip', 'grammarNote', 'sentence'],
    };

    const prompt = `
Teach this EXACT number regardless of how large, small, decimal, or complex it is: "${cleanNumber}".
Target Language: ${tSpec.nameEn} (${tSpec.nativeName}).
Native Explanation Language: ${nSpec.nameEn} (${nSpec.nativeName}).
Curriculum Level: ${levelMeta.titleEn} (${levelMeta.titleAr}) — ${levelMeta.aiDifficultyDirective}

Requirements:
1. "wordsTarget": Spell out the EXACT full number "${cleanNumber}" cleanly in words in ${tSpec.nameEn}.
2. "meaningNative": Write the full meaning of "${cleanNumber}" in ${nSpec.nameEn}.
3. "phoneticNative": Spell out the EXACT spoken pronunciation of "wordsTarget" using ONLY ${nSpec.nameEn} alphabet/script!
4. "pronunciationTip": Clear tip in ${nSpec.nameEn} on rhythm, grouping (thousands/millions/billions/trillions/decimals), or tricky sounds.
5. "grammarNote": Clear grammar/spelling note in ${nSpec.nameEn} about reading numbers of this scale in ${tSpec.nameEn}.
6. "sentence": A complete, realistic 3-turn daily-life Q&A dialogue ("question", "answer", "alt_answer") calibrated to ${levelMeta.titleEn} using this EXACT number naturally.

${guide}
Return STRICT JSON matching the schema.
    `.trim();

    const rawText = await generateLanguageJson(activeAi, prompt, schema);
    return safeParseJson<any>(rawText, null);
  }

  // 15. Unlimited Numbers Translator — accepts ANY integer/decimal/huge number -> words + phonetics + Q&A + auto-saves in its levelNumber
  app.post('/api/language-secrets/number-translate', async (req: Request, res: Response) => {
    try {
      const { numberInput, levelNumber = 1, nativeLang = 'ar', targetLang = 'en', userId } = req.body || {};
      const cleanLevelNumber = Math.max(1, Math.min(10000, Math.floor(Number(levelNumber) || 1)));
      const levelMeta = getLevelMeta(cleanLevelNumber);
      const cleanNumber = String(numberInput ?? '')
        .replace(/[,_\s]+/g, '')
        .trim()
        .slice(0, 60);

      if (!cleanNumber || !/^-?\d+(\.\d+)?$/.test(cleanNumber)) {
        return res.status(400).json({
          success: false,
          error: 'يرجى إدخال رقم صحيح أو عشري صالح (بأي حجم).',
        });
      }

      const db = loadDB();
      const lib = ensureLibrary(db);

      const cachedNum = lib.numbersFeed.find(
        (n: any) =>
          n.numberInput === cleanNumber &&
          n.nativeLang === nativeLang &&
          n.targetLang === targetLang &&
          (n.levelNumber || 1) === cleanLevelNumber
      );
      if (cachedNum) {
        return res.json({ success: true, result: cachedNum, cached: true });
      }

      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!connected || !activeAi) {
        return res.status(503).json({
          success: false,
          error: 'يتطلب تحويل الأرقام الكبيرة إلى كلمات ونطق صوتي اتصال Gemini النشط.',
        });
      }

      const parsed = await buildNumberLesson(activeAi, cleanNumber, nativeLang, targetLang, cleanLevelNumber);
      if (!parsed || !parsed.wordsTarget) {
        return res.status(502).json({ success: false, error: 'تعذر نطق الرقم الآن، حاول مجدداً.' });
      }

      const numId = `num_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const dialogue = normalizeQaDialogue(`${numId}_s`, parsed.sentence);
      const nowIso = new Date().toISOString();

      const sentenceCard = {
        id: `${numId}_s`,
        categoryId: 'basics',
        level: levelMeta.legacyTier,
        levelNumber: cleanLevelNumber,
        english: String(parsed.sentence?.english || parsed.wordsTarget).trim(),
        arabicMeaning: String(parsed.sentence?.arabicMeaning || parsed.meaningNative).trim(),
        arabicPhonetic: String(parsed.sentence?.arabicPhonetic || parsed.phoneticNative).trim(),
        pronunciationTip: String(parsed.sentence?.pronunciationTip || parsed.pronunciationTip).trim(),
        spellingAndGrammar: String(parsed.sentence?.spellingAndGrammar || parsed.grammarNote).trim(),
        ...(dialogue.length >= 2 ? { dialogue } : {}),
        nativeLang,
        targetLang,
        isDynamic: true,
        source: 'number',
        status: 'approved',
        createdAt: nowIso,
      };

      const result = {
        id: numId,
        numberInput: cleanNumber,
        levelNumber: cleanLevelNumber,
        nativeLang,
        targetLang,
        wordsTarget: String(parsed.wordsTarget).trim(),
        meaningNative: String(parsed.meaningNative).trim(),
        phoneticNative: String(parsed.phoneticNative).trim(),
        pronunciationTip: String(parsed.pronunciationTip).trim(),
        grammarNote: String(parsed.grammarNote).trim(),
        sentence: sentenceCard,
        createdAt: nowIso,
      };

      lib.numbersFeed.unshift(result);
      lib.permanentSentences.push(sentenceCard);
      saveDB(db);

      return res.json({ success: true, result });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Number conversion failed' });
    }
  });

  // 16. Unlimited "رقم جديد" Endless Number + Daily Q&A Generator scoped to levelNumber
  app.post('/api/language-secrets/number-next', async (req: Request, res: Response) => {
    try {
      const { levelNumber = 1, nativeLang = 'ar', targetLang = 'en', existingNumbers = [], userId } = req.body || {};
      const cleanLevelNumber = Math.max(1, Math.min(10000, Math.floor(Number(levelNumber) || 1)));
      const levelMeta = getLevelMeta(cleanLevelNumber);

      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!connected || !activeAi) {
        return res.status(503).json({
          success: false,
          error: 'يتطلب توليد رقم جديد غير مكرر اتصال Gemini النشط.',
        });
      }

      const db = loadDB();
      const lib = ensureLibrary(db);

      const used = new Set<string>([
        ...(Array.isArray(existingNumbers) ? existingNumbers.map((x: any) => String(x)) : []),
        ...lib.numbersFeed.map((n: any) => String(n.numberInput)),
      ]);

      // Progressive scales calibrated gently toward levelNumber while still embracing huge unlimited numbers
      const allScales = [
        () => String(Math.floor(Math.random() * 89) + 11),
        () => String(Math.floor(Math.random() * 899) + 101),
        () => String(Math.floor(Math.random() * 89999) + 1000),
        () => `${(Math.floor(Math.random() * 999) + 1)}.${Math.floor(Math.random() * 89) + 10}`,
        () => String(Math.floor(Math.random() * 89000000) + 1000000),
        () => String(Math.floor(Math.random() * 9000000000) + 1000000000),
      ];
      const pool =
        cleanLevelNumber <= 2
          ? allScales.slice(0, 3)
          : cleanLevelNumber <= 5
          ? allScales.slice(1, 5)
          : allScales;

      let chosen = '';
      for (let attempt = 0; attempt < 24; attempt++) {
        const candidate = pool[Math.floor(Math.random() * pool.length)]();
        if (!used.has(candidate)) {
          chosen = candidate;
          break;
        }
      }
      if (!chosen) {
        chosen = String(Date.now() % 9876543210);
      }

      const parsed = await buildNumberLesson(activeAi, chosen, nativeLang, targetLang, cleanLevelNumber);
      if (!parsed || !parsed.wordsTarget) {
        return res.status(502).json({ success: false, error: 'تعذر توليد رقم جديد الآن.' });
      }

      const numId = `num_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const dialogue = normalizeQaDialogue(`${numId}_s`, parsed.sentence);
      const nowIso = new Date().toISOString();

      const sentenceCard = {
        id: `${numId}_s`,
        categoryId: 'basics',
        level: levelMeta.legacyTier,
        levelNumber: cleanLevelNumber,
        english: String(parsed.sentence?.english || parsed.wordsTarget).trim(),
        arabicMeaning: String(parsed.sentence?.arabicMeaning || parsed.meaningNative).trim(),
        arabicPhonetic: String(parsed.sentence?.arabicPhonetic || parsed.phoneticNative).trim(),
        pronunciationTip: String(parsed.sentence?.pronunciationTip || parsed.pronunciationTip).trim(),
        spellingAndGrammar: String(parsed.sentence?.spellingAndGrammar || parsed.grammarNote).trim(),
        ...(dialogue.length >= 2 ? { dialogue } : {}),
        nativeLang,
        targetLang,
        isDynamic: true,
        source: 'number',
        status: 'approved',
        createdAt: nowIso,
      };

      const result = {
        id: numId,
        numberInput: chosen,
        levelNumber: cleanLevelNumber,
        nativeLang,
        targetLang,
        wordsTarget: String(parsed.wordsTarget).trim(),
        meaningNative: String(parsed.meaningNative).trim(),
        phoneticNative: String(parsed.phoneticNative).trim(),
        pronunciationTip: String(parsed.pronunciationTip).trim(),
        grammarNote: String(parsed.grammarNote).trim(),
        sentence: sentenceCard,
        createdAt: nowIso,
      };

      lib.numbersFeed.unshift(result);
      lib.permanentSentences.push(sentenceCard);
      saveDB(db);

      return res.json({ success: true, result });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to generate next number' });
    }
  });

  // 17. Admin Queue — List pending/approved/rejected user & smart-search submissions (requires admin header check)
  app.get('/api/language-secrets/admin/submissions', (req: Request, res: Response) => {
    if (!checkAdminAccess(req)) {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    try {
      const db = loadDB();
      const lib = ensureLibrary(db);
      return res.json({
        success: true,
        submissions: lib.submissions,
        permanentSentences: lib.permanentSentences,
        dynamicCategories: lib.dynamicCategories,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to fetch submissions' });
    }
  });

  // 18. Admin Approve / Edit & Approve — Promotes submission to permanent global library
  app.post('/api/language-secrets/admin/submissions/:id/approve', (req: Request, res: Response) => {
    if (!checkAdminAccess(req)) {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    try {
      const { id } = req.params;
      const edits = req.body || {};
      const db = loadDB();
      const lib = ensureLibrary(db);
      const idx = lib.submissions.findIndex((s: any) => s.id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, error: 'Submission not found' });
      }

      const sub = lib.submissions[idx];
      const nowIso = new Date().toISOString();
      const editedLevelNum =
        typeof edits.levelNumber === 'number' && Number.isFinite(edits.levelNumber) && edits.levelNumber >= 1
          ? Math.min(10000, Math.floor(edits.levelNumber))
          : sub.levelNumber || 1;
      const updated = {
        ...sub,
        ...(typeof edits.english === 'string' && edits.english.trim() ? { english: edits.english.trim() } : {}),
        ...(typeof edits.arabicMeaning === 'string' && edits.arabicMeaning.trim()
          ? { arabicMeaning: edits.arabicMeaning.trim() }
          : {}),
        ...(typeof edits.arabicPhonetic === 'string' ? { arabicPhonetic: edits.arabicPhonetic.trim() } : {}),
        ...(typeof edits.pronunciationTip === 'string' ? { pronunciationTip: edits.pronunciationTip.trim() } : {}),
        ...(typeof edits.spellingAndGrammar === 'string'
          ? { spellingAndGrammar: edits.spellingAndGrammar.trim() }
          : {}),
        ...(typeof edits.categoryId === 'string' && edits.categoryId.trim()
          ? { categoryId: edits.categoryId.trim() }
          : {}),
        ...(typeof edits.sectionId === 'string' ? { sectionId: edits.sectionId.trim() || undefined } : {}),
        levelNumber: editedLevelNum,
        level: getLegacyTierForLevelNumber(editedLevelNum),
        ...(Array.isArray(edits.dialogue) && edits.dialogue.length > 0 ? { dialogue: edits.dialogue } : {}),
        ...(typeof edits.adminNote === 'string' ? { adminNote: edits.adminNote.trim() } : {}),
        status: 'approved',
        updatedAt: nowIso,
      };

      const catMatch = [...CANONICAL_TAXONOMY, ...lib.dynamicCategories].find(
        (c: any) => c.id === updated.categoryId
      );
      if (catMatch) {
        updated.categoryTitleAr = catMatch.titleAr;
        updated.categoryTitleEn = catMatch.titleEn;
      }

      lib.submissions[idx] = updated;

      const permItem = {
        ...updated,
        isDynamic: true,
      };
      const existingPermIdx = lib.permanentSentences.findIndex((p: any) => p.id === updated.id);
      if (existingPermIdx >= 0) {
        lib.permanentSentences[existingPermIdx] = permItem;
      } else {
        lib.permanentSentences.unshift(permItem);
      }

      saveDB(db);
      return res.json({ success: true, submission: updated, permanentItem: permItem });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Approval failed' });
    }
  });

  // 19. Admin Reject Submission
  app.post('/api/language-secrets/admin/submissions/:id/reject', (req: Request, res: Response) => {
    if (!checkAdminAccess(req)) {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    try {
      const { id } = req.params;
      const { adminNote } = req.body || {};
      const db = loadDB();
      const lib = ensureLibrary(db);
      const idx = lib.submissions.findIndex((s: any) => s.id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, error: 'Submission not found' });
      }

      lib.submissions[idx] = {
        ...lib.submissions[idx],
        status: 'rejected',
        ...(typeof adminNote === 'string' ? { adminNote: adminNote.trim() } : {}),
        updatedAt: new Date().toISOString(),
      };
      lib.permanentSentences = lib.permanentSentences.filter((p: any) => p.id !== id);
      saveDB(db);

      return res.json({ success: true, submission: lib.submissions[idx] });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Rejection failed' });
    }
  });

  // 20. Admin Delete Permanent Sentence
  app.delete('/api/language-secrets/admin/permanent/:id', (req: Request, res: Response) => {
    if (!checkAdminAccess(req)) {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    try {
      const { id } = req.params;
      const db = loadDB();
      const lib = ensureLibrary(db);
      lib.permanentSentences = lib.permanentSentences.filter((p: any) => p.id !== id);
      saveDB(db);
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Delete failed' });
    }
  });
}
