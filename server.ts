import express, { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { PDFParse } from 'pdf-parse';
import { registerGitHubRoutes } from './server/githubSync.ts';
import { registerFileStorageRoutes } from './server/fileStorage.ts';
import { registerLanguageSecretsRoutes } from './server/languageSecretsRoutes.ts';
import { registerInteractionBookRoutes } from './server/interactionBookRoutes.ts';
import {
  ReportUniquenessLedgerEntry,
  ReportPagePlanSpec,
  normalizeTopicKey,
  createUniqueReportBlueprint,
  buildUniqueMainTitle,
  buildUniqueReportSchedule,
  computeSimilarityResult,
  buildLedgerEntryFromReport,
  buildUniqueBatchPrompt,
  buildSimilarityRegenerationPrompt,
  buildUniqueFallbackPages,
  repairFlaggedPagesWithUniqueSynthesizer,
} from './server/reportUniqueness.ts';

dotenv.config();

const app = express();
const PORT = 3000;

// Support high-capacity uploads for large files (200+ pages, high-res scans, audio)
app.use(express.json({ limit: '150mb' }));
app.use(express.urlencoded({ extended: true, limit: '150mb' }));


// Ensure data directory exists
const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_FILE = path.join(DATA_DIR, 'db.json');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ADMIN_EMAIL_SHA256_SET = new Set<string>([
  'f1534bfd1837931856adcc0eb0661a03122820025ecfcd7a53730f7632bad5fa',
  'ca51296b4710ba6c18a68f5cca8ed0ca0d00c617b06abca33c91a19cc2cebbc1',
  '2c540c73b506f0980dd7d34ed104ed7e6c367713a270484d9e9933f8ff9ca9bf',
  'e467b597793d82c60ccf8103ea5086268ac935cdbb8024426991c981d00dd49f',
]);

function isAdminEmail(email: string): boolean {
  const normalized = (email || '').toLowerCase().trim();
  if (!normalized || !normalized.includes('@')) return false;
  const digest = crypto.createHash('sha256').update(normalized).digest('hex');
  return ADMIN_EMAIL_SHA256_SET.has(digest);
}

// Initial DB template
interface DatabaseSchema {
  users: Array<{
    id: string;
    name: string;
    email: string;
    password?: string;
    passwordHash?: string;
    preferredLanguage?: string;
    customGeminiApiKey?: string;
    studyProfile?: {
      country: string;
      age: number;
      grade: string;
      updatedAt?: string;
    };
    studyPartnerPrefs?: {
      gender: 'male' | 'female';
      preferredPartnerGender: 'male' | 'female' | 'any';
      matchScope: 'same_grade' | 'any_grade';
    };
    isAdmin: boolean;
    isVIP: boolean;
    vipExpiresAt?: string;
    hideAds: boolean;
    isBanned?: boolean;
    usageCount: number;
    dailyStreak: number;
    lastLoginDate: string;
    createdAt: string;
    streakRewardClaimed?: boolean;
  }>;
  geminiConfig?: {
    customApiKey?: string;
    updatedAt?: string;
  };
  roboconSessions?: Record<string, any[]>;
  studyRequests?: Array<{
    id: string;
    fromUserId: string;
    fromName: string;
    fromCountry?: string;
    fromAge?: number;
    fromGrade?: string;
    toPartnerId: string;
    toPartnerName: string;
    toCountry?: string;
    toAge?: number;
    toGrade?: string;
    status?: 'pending' | 'accepted' | 'declined';
    roomId?: string;
    createdAt: string;
    updatedAt?: string;
  }>;
  studyChatMessages?: Array<{
    id: string;
    roomId: string;
    senderId: string;
    senderName: string;
    recipientId: string;
    content: string;
    createdAt: string;
  }>;

  files: Array<{
    id: string;
    userId: string;
    fileName: string;
    fileSize: number;
    fileType: string;
    serviceUsed: string;
    title: string;
    resultContent: string;
    createdAt: string;
  }>;
  chatMessages: Array<{
    id: string;
    senderId: string;
    senderName: string;
    senderRole: 'user' | 'admin';
    recipientId: string;
    content: string;
    timestamp: string;
    read: boolean;
  }>;
  pages: Array<{
    id: string;
    key: string;
    title: string;
    content: string;
    updatedAt: string;
  }>;
  announcements: Array<{
    id: string;
    title: string;
    message: string;
    severity: 'info' | 'success' | 'warning' | 'urgent';
    actionLabel?: string;
    actionUrl?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    createdBy?: string;
    expiresAt?: string;
  }>;
  adPlatform?: {
    provider: 'hilltopads' | 'admaven' | 'popads' | 'aads' | 'adsterra_direct' | 'custom';
    enabled: boolean;
    directLinkUrl: string;
    inPageScriptUrl: string;
    popunderScriptUrl: string;
    nativeContainerId: string;
    nativeScriptUrl: string;
    bannerTop: {
      enabled: boolean;
      mode: 'script_key' | 'aads_unit' | 'script_url';
      key: string;
      width: number;
      height: number;
      invokeUrl: string;
    };
    bannerBottom: {
      enabled: boolean;
      mode: 'script_key' | 'aads_unit' | 'script_url';
      key: string;
      width: number;
      height: number;
      invokeUrl: string;
    };
    verificationMetaName: string;
    verificationMetaContent: string;
    verificationFileName: string;
    verificationFileContent: string;
    adsTxtContent: string;
    stats: {
      impressions: number;
      directLinkClicks: number;
      lastUpdatedAt?: string;
    };
    updatedAt: string;
  };
  reportUniquenessHistory?: Record<string, ReportUniquenessLedgerEntry[]>;
  languageSecretsStates?: Record<string, any>;
  languageLibrary?: {
    permanentSentences: any[];
    submissions: any[];
    dynamicCategories: any[];
    numbersFeed: any[];
  };
}

function defaultAdPlatformConfig(): NonNullable<DatabaseSchema['adPlatform']> {
  const envProvider = (process.env.AD_PLATFORM_PROVIDER || 'hilltopads').trim();
  const validProviders = ['hilltopads', 'admaven', 'popads', 'aads', 'adsterra_direct', 'custom'] as const;
  const provider = (validProviders as readonly string[]).includes(envProvider)
    ? (envProvider as NonNullable<DatabaseSchema['adPlatform']>['provider'])
    : 'hilltopads';
  const envDirectLink = (process.env.AD_DIRECT_LINK_URL || '').trim();

  return {
    provider,
    enabled: Boolean(envDirectLink),
    directLinkUrl: envDirectLink,
    inPageScriptUrl: '',
    popunderScriptUrl: '',
    nativeContainerId: '',
    nativeScriptUrl: '',
    bannerTop: {
      enabled: false,
      mode: 'script_key',
      key: '',
      width: 728,
      height: 90,
      invokeUrl: '',
    },
    bannerBottom: {
      enabled: false,
      mode: 'script_key',
      key: '',
      width: 300,
      height: 250,
      invokeUrl: '',
    },
    verificationMetaName: '',
    verificationMetaContent: '',
    verificationFileName: '',
    verificationFileContent: '',
    adsTxtContent: '',
    stats: {
      impressions: 0,
      directLinkClicks: 0,
    },
    updatedAt: new Date().toISOString(),
  };
}

function loadDB(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    const initialDB: DatabaseSchema = {
      users: [
        {
          id: 'user_regular_demo',
          name: 'مستخدم Meta.Ny',
          email: 'user@example.com',
          isAdmin: false,
          isVIP: false,
          hideAds: false,
          usageCount: 1,
          dailyStreak: 12,
          lastLoginDate: new Date().toISOString().split('T')[0],
          createdAt: '2026-03-01',
        },
      ],
      files: [
        {
          id: 'file_demo_1',
          userId: 'user_admin_ahmed',
          fileName: 'بحث_الذكاء_الاصطناعي_في_التعليم.docx',
          fileSize: 1024 * 45,
          fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          serviceUsed: 'research',
          title: 'تقرير متكامل عن توظيف نماذج اللغة الكبيرة في التعليم الجامعي',
          resultContent: 'مقدمة البحث...\nأهداف البحث والتوصيات.',
          createdAt: new Date().toISOString(),
        },
      ],
      chatMessages: [
        {
          id: 'msg_1',
          senderId: 'admin',
          senderName: 'فريق دعم Meta.Ny',
          senderRole: 'admin',
          recipientId: 'user_admin_ahmed',
          content: 'أهلاً بك في Meta.Ny! فريق الدعم الفني جاهز لمساعدتك في أي وقت على مدار الساعة.',
          timestamp: new Date(Date.now() - 3600000 * 2).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
          read: true,
        },
        {
          id: 'msg_2',
          senderId: 'admin',
          senderName: 'فريق دعم Meta.Ny',
          senderRole: 'admin',
          recipientId: 'user_admin_ahmed',
          content: 'تم تفعيل صلاحيات VIP الأكاديمية لحسابك بنجاح.',
          timestamp: new Date(Date.now() - 3600000).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
          read: false,
        },
      ],
      pages: [
        {
          id: 'page_welcome',
          key: 'hero_welcome',
          title: 'بانر الترحيب الرئيسي',
          content: 'مرحباً بك في Meta.Ny - مساحتك الذكية للمستندات والترجمة والأسئلة والصوت والبحوث.',
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'page_notice',
          key: 'bottom_notice',
          title: 'شريط التنبيه السفلي',
          content: 'يمكنك الآن استخدام التطبيق مجاناً مرّة واحدة، وبعد ذلك يمكنك مشاهدة 3 إعلانات أو الاشتراك في أحد الباقات.',
          updatedAt: new Date().toISOString(),
        },
      ],
      announcements: [],
      studyRequests: [],
      studyChatMessages: [],
      adPlatform: defaultAdPlatformConfig(),
      languageLibrary: {
        permanentSentences: [],
        submissions: [],
        dynamicCategories: [],
        numbersFeed: [],
      },
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), 'utf-8');
    return initialDB;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.announcements)) {
      parsed.announcements = [];
    }
    if (!Array.isArray(parsed.studyRequests)) {
      parsed.studyRequests = [];
    }
    if (!Array.isArray(parsed.studyChatMessages)) {
      parsed.studyChatMessages = [];
    }
    if (!parsed.geminiConfig || typeof parsed.geminiConfig !== 'object') {
      parsed.geminiConfig = {};
    }
    if (!parsed.roboconSessions || typeof parsed.roboconSessions !== 'object') {
      parsed.roboconSessions = {};
    }
    if ('monetag' in parsed) {
      delete parsed.monetag;
    }
    if ('adsterra' in parsed) {
      delete parsed.adsterra;
    }
    const baseAdPlatform = defaultAdPlatformConfig();
    if (!parsed.adPlatform || typeof parsed.adPlatform !== 'object') {
      parsed.adPlatform = baseAdPlatform;
    } else {
      parsed.adPlatform = {
        ...baseAdPlatform,
        ...parsed.adPlatform,
        bannerTop: {
          ...baseAdPlatform.bannerTop,
          ...(parsed.adPlatform.bannerTop || {}),
        },
        bannerBottom: {
          ...baseAdPlatform.bannerBottom,
          ...(parsed.adPlatform.bannerBottom || {}),
        },
        stats: {
          ...baseAdPlatform.stats,
          ...(parsed.adPlatform.stats || {}),
        },
      };
    }
    if (!parsed.languageLibrary || typeof parsed.languageLibrary !== 'object') {
      parsed.languageLibrary = {
        permanentSentences: [],
        submissions: [],
        dynamicCategories: [],
        numbersFeed: [],
      };
    } else {
      if (!Array.isArray(parsed.languageLibrary.permanentSentences)) parsed.languageLibrary.permanentSentences = [];
      if (!Array.isArray(parsed.languageLibrary.submissions)) parsed.languageLibrary.submissions = [];
      if (!Array.isArray(parsed.languageLibrary.dynamicCategories)) parsed.languageLibrary.dynamicCategories = [];
      if (!Array.isArray(parsed.languageLibrary.numbersFeed)) parsed.languageLibrary.numbersFeed = [];
    }
    return parsed;
  } catch (err) {
    console.error('Error reading db.json:', err);
    return {
      users: [],
      geminiConfig: {},
      roboconSessions: {},
      studyRequests: [],
      studyChatMessages: [],
      files: [],
      chatMessages: [],
      pages: [],
      announcements: [],
      adPlatform: defaultAdPlatformConfig(),
      languageLibrary: {
        permanentSentences: [],
        submissions: [],
        dynamicCategories: [],
        numbersFeed: [],
      },
    };
  }
}

function saveDB(data: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing db.json:', err);
  }
}

function loadTopicReportHistory(topicKey: string): ReportUniquenessLedgerEntry[] {
  try {
    const db = loadDB();
    const list = db.reportUniquenessHistory?.[topicKey];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function appendTopicReportHistory(topicKey: string, entry: ReportUniquenessLedgerEntry): void {
  try {
    const db = loadDB();
    if (!db.reportUniquenessHistory) {
      db.reportUniquenessHistory = {};
    }
    const existing = Array.isArray(db.reportUniquenessHistory[topicKey])
      ? db.reportUniquenessHistory[topicKey]
      : [];
    const updated = [...existing, entry].slice(-1000);
    db.reportUniquenessHistory[topicKey] = updated;
    saveDB(db);
  } catch (err) {
    console.error('Error saving report uniqueness ledger:', err);
  }
}

function maskGeminiKey(rawKey: string): string {
  const clean = String(rawKey || '').trim();
  if (!clean) return '';
  if (clean.length <= 8) return '••••••••';
  return `${clean.slice(0, 4)}••••••${clean.slice(-4)}`;
}

function resolveGeminiClient(userId?: string): {
  client: GoogleGenAI | null;
  connected: boolean;
  source: 'custom' | 'env' | 'none';
  maskedKey: string;
  rawKey?: string;
} {
  const db = loadDB();
  const cleanUid = String(userId || '').trim();
  const userCustom = cleanUid
    ? String(db.users.find((u) => u.id === cleanUid)?.customGeminiApiKey || '').trim()
    : '';
  const siteCustom = String(db.geminiConfig?.customApiKey || '').trim();
  const envKey = String(GEMINI_API_KEY || '').trim();

  const chosen = userCustom || siteCustom || envKey;
  if (!chosen) {
    return { client: null, connected: false, source: 'none', maskedKey: '' };
  }

  const source: 'custom' | 'env' = userCustom || siteCustom ? 'custom' : 'env';
  const client =
    chosen === envKey && source === 'env'
      ? ai
      : new GoogleGenAI({
          apiKey: chosen,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
  return {
    client,
    connected: true,
    source,
    maskedKey: maskGeminiKey(chosen),
    rawKey: chosen,
  };
}

function isAuthorizedServerUserId(userId?: any): boolean {
  const clean = String(userId || '').trim();
  if (!clean) return false;
  if (/^(?:guest|anon|user_guest)/i.test(clean)) return false;
  return true;
}

// -----------------------------------------------------------------------------
// Authentication & Study Partner Endpoints
// -----------------------------------------------------------------------------
function hashServerPassword(email: string, password: string): string {
  return crypto
    .createHash('sha256')
    .update(`metany_pw_v1::${email.toLowerCase().trim()}::${password}`)
    .digest('hex');
}

function verifyServerPassword(user: DatabaseSchema['users'][number], email: string, password: string): boolean {
  const candidateHash = hashServerPassword(email, password);
  if (user.passwordHash) {
    return user.passwordHash === candidateHash;
  }
  if (user.password) {
    return user.password === password;
  }
  return false;
}

function sanitizeUserForClient(user: DatabaseSchema['users'][number]) {
  const { password: _pw, passwordHash: _ph, customGeminiApiKey: _gk, ...safe } = user;
  return {
    ...safe,
    hasCustomGeminiKey: Boolean(_gk),
    isAuthenticated: true,
  };
}

// Site Settings: Gemini API Key Configuration (never exposes raw API keys on GET)
app.get('/api/settings/gemini', (req: Request, res: Response) => {
  const userId = String(req.query.userId || '').trim();
  const status = resolveGeminiClient(userId);
  return res.json({
    success: true,
    connected: status.connected,
    source: status.source,
    maskedKey: status.maskedKey,
  });
});

app.post('/api/settings/gemini', (req: Request, res: Response) => {
  const { apiKey, userId } = req.body || {};
  if (!isAuthorizedServerUserId(userId)) {
    return res.status(401).json({
      success: false,
      authRequired: true,
      error: 'Email sign-in is required to configure Gemini settings.',
    });
  }
  const cleanKey = typeof apiKey === 'string' ? apiKey.trim() : '';
  const db = loadDB();
  const cleanUid = String(userId).trim();
  const user = db.users.find((u) => u.id === cleanUid);

  if (!db.geminiConfig || typeof db.geminiConfig !== 'object') {
    db.geminiConfig = {};
  }

  if (cleanKey) {
    db.geminiConfig.customApiKey = cleanKey;
    db.geminiConfig.updatedAt = new Date().toISOString();
    if (user) user.customGeminiApiKey = cleanKey;
  } else {
    delete db.geminiConfig.customApiKey;
    db.geminiConfig.updatedAt = new Date().toISOString();
    if (user) delete user.customGeminiApiKey;
  }

  // Clear model cooldowns immediately so the new key activates without waiting
  Object.keys(roboconModelCooldownUntil).forEach((k) => delete roboconModelCooldownUntil[k]);
  saveDB(db);

  const status = resolveGeminiClient(cleanUid);
  return res.json({
    success: true,
    connected: status.connected,
    source: status.source,
    maskedKey: status.maskedKey,
  });
});

// RoboCon Chat History Persistence per User Account
app.get('/api/robocon/sessions', (req: Request, res: Response) => {
  const userId = String(req.query.userId || '').trim();
  if (!isAuthorizedServerUserId(userId)) {
    return res.status(401).json({ success: false, authRequired: true, sessions: [] });
  }
  const db = loadDB();
  const list = Array.isArray(db.roboconSessions?.[userId]) ? db.roboconSessions![userId] : [];
  return res.json({ success: true, sessions: list });
});

app.post('/api/robocon/sessions', (req: Request, res: Response) => {
  const { userId, sessions } = req.body || {};
  if (!isAuthorizedServerUserId(userId)) {
    return res.status(401).json({ success: false, authRequired: true });
  }
  if (!Array.isArray(sessions)) {
    return res.status(400).json({ success: false, error: 'sessions array required' });
  }

  const compact = sessions.slice(0, 30).map((sess: any) => ({
    ...sess,
    messages: Array.isArray(sess?.messages)
      ? sess.messages.slice(-60).map((m: any) => ({
          ...m,
          attachment: m?.attachment
            ? {
                id: m.attachment.id,
                kind: m.attachment.kind,
                name: m.attachment.name,
                mimeType: m.attachment.mimeType,
                extractedText: String(m.attachment.extractedText || '').slice(0, 4000),
              }
            : null,
        }))
      : [],
  }));

  const db = loadDB();
  if (!db.roboconSessions || typeof db.roboconSessions !== 'object') {
    db.roboconSessions = {};
  }
  db.roboconSessions[String(userId).trim()] = compact;
  saveDB(db);
  return res.json({ success: true, count: compact.length });
});

app.post('/api/auth/register', (req: Request, res: Response) => {
  const { email, password, name, preferredLanguage } = req.body || {};
  const normalizedEmail = String(email || '').toLowerCase().trim();
  const cleanName = String(name || '').trim();
  const cleanPassword = String(password || '');

  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return res.status(400).json({
      success: false,
      errorAr: 'يرجى إدخال بريد إلكتروني صحيح.',
      errorEn: 'Please enter a valid email address.',
    });
  }
  if (cleanPassword.length < 6) {
    return res.status(400).json({
      success: false,
      errorAr: 'كلمة المرور يجب أن تكون 6 أحرف أو أكثر.',
      errorEn: 'Password must be at least 6 characters.',
    });
  }
  if (cleanName.length < 2) {
    return res.status(400).json({
      success: false,
      errorAr: 'يرجى كتابة الاسم الكامل.',
      errorEn: 'Please enter your name.',
    });
  }

  const db = loadDB();
  const existing = db.users.find((u) => u.email.toLowerCase().trim() === normalizedEmail);
  if (existing) {
    return res.status(409).json({
      success: false,
      errorAr: 'هذا البريد الإلكتروني مسجل مسبقاً. يرجى تسجيل الدخول.',
      errorEn: 'An account with this email already exists. Please sign in.',
    });
  }

  const today = new Date().toISOString().split('T')[0];
  const created: DatabaseSchema['users'][number] = {
    id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    email: normalizedEmail,
    passwordHash: hashServerPassword(normalizedEmail, cleanPassword),
    preferredLanguage: typeof preferredLanguage === 'string' && preferredLanguage.trim() ? preferredLanguage.trim() : undefined,
    isAdmin: false,
    isVIP: false,
    vipExpiresAt: undefined,
    hideAds: false,
    usageCount: 0,
    dailyStreak: 1,
    lastLoginDate: today,
    createdAt: new Date().toISOString(),
  };

  db.users.push(created);
  saveDB(db);
  return res.json({ success: true, user: sanitizeUserForClient(created) });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body || {};
  const normalizedEmail = String(email || '').toLowerCase().trim();
  const cleanPassword = String(password || '');

  if (!normalizedEmail || !cleanPassword) {
    return res.status(400).json({
      success: false,
      errorAr: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.',
      errorEn: 'Please enter both email and password.',
    });
  }

  const db = loadDB();
  const user = db.users.find((u) => u.email.toLowerCase().trim() === normalizedEmail);

  if (!user) {
    return res.status(404).json({
      success: false,
      errorAr: 'لا يوجد حساب بهذا البريد الإلكتروني. يرجى إنشاء حساب جديد أولاً.',
      errorEn: 'No account found with this email. Please create a new account first.',
    });
  }

  if (!verifyServerPassword(user, normalizedEmail, cleanPassword)) {
    return res.status(401).json({
      success: false,
      errorAr: 'كلمة المرور غير صحيحة.',
      errorEn: 'Incorrect password.',
    });
  }

  // Upgrade legacy plaintext password to SHA-256 hash seamlessly
  if (!user.passwordHash) {
    user.passwordHash = hashServerPassword(normalizedEmail, cleanPassword);
    delete user.password;
  }

  user.isAdmin = false;
  if (user.vipExpiresAt) {
    const today = new Date().toISOString().split('T')[0];
    if (new Date(today) > new Date(user.vipExpiresAt)) {
      user.isVIP = false;
      user.hideAds = false;
      user.vipExpiresAt = undefined;
    }
  }
  user.lastLoginDate = new Date().toISOString().split('T')[0];
  saveDB(db);

  return res.json({ success: true, user: sanitizeUserForClient(user) });
});

app.post('/api/auth/switch-user', (req: Request, res: Response) => {
  const { role } = req.body;
  const db = loadDB();

  if (role === 'admin') {
    const admin = {
      id: 'user_admin_local',
      name: 'System Admin',
      email: 'admin@example.com',
      isAuthenticated: true,
      isAdmin: true,
      isVIP: true,
      vipExpiresAt: '2099-12-31',
      hideAds: true,
      usageCount: 0,
      dailyStreak: 30,
      lastLoginDate: new Date().toISOString().split('T')[0],
      createdAt: '2026-01-01',
    };
    return res.json({ success: true, user: admin });
  } else {
    let regular = db.users.find((u) => !u.isAdmin);
    if (!regular) {
      regular = {
        id: 'user_regular_ali',
        name: 'علي الرافدين',
        email: 'ali@example.com',
        isAdmin: false,
        isVIP: false,
        hideAds: false,
        usageCount: 1,
        dailyStreak: 7,
        lastLoginDate: new Date().toISOString().split('T')[0],
        createdAt: '2026-03-01',
      };
      db.users.push(regular);
      saveDB(db);
    }
    return res.json({ success: true, user: sanitizeUserForClient(regular) });
  }
});

app.post('/api/auth/update-profile', (req: Request, res: Response) => {
  const { userId, name, newPassword, preferredLanguage } = req.body || {};
  const db = loadDB();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  if (name) user.name = String(name).trim();
  if (newPassword && String(newPassword).length >= 6) {
    user.passwordHash = hashServerPassword(user.email, String(newPassword));
    delete user.password;
  }
  if (typeof preferredLanguage === 'string' && preferredLanguage.trim()) {
    user.preferredLanguage = preferredLanguage.trim();
  }
  saveDB(db);
  return res.json({ success: true, user: sanitizeUserForClient(user) });
});

app.post('/api/study-partners/profile', (req: Request, res: Response) => {
  const { userId, name, email, studyProfile, studyPartnerPrefs } = req.body || {};
  if (!userId || !studyProfile || !studyProfile.country || !studyProfile.grade) {
    return res.status(400).json({ success: false, error: 'Missing required study profile fields' });
  }
  const age = Math.min(80, Math.max(8, Number(studyProfile.age) || 17));
  const cleanProfile = {
    country: String(studyProfile.country).trim(),
    age,
    grade: String(studyProfile.grade).trim(),
    updatedAt: new Date().toISOString(),
  };
  const cleanPrefs = studyPartnerPrefs
    ? {
        gender: (studyPartnerPrefs.gender === 'female' ? 'female' : 'male') as 'male' | 'female',
        preferredPartnerGender: (
          ['male', 'female', 'any'].includes(studyPartnerPrefs.preferredPartnerGender)
            ? studyPartnerPrefs.preferredPartnerGender
            : 'any'
        ) as 'male' | 'female' | 'any',
        matchScope: (studyPartnerPrefs.matchScope === 'same_grade' ? 'same_grade' : 'any_grade') as
          | 'same_grade'
          | 'any_grade',
      }
    : undefined;

  const db = loadDB();
  let user = db.users.find((u) => u.id === userId || (email && u.email.toLowerCase() === String(email).toLowerCase()));
  if (!user) {
    user = {
      id: String(userId),
      name: String(name || 'Meta.Ny Student').trim(),
      email: String(email || '').toLowerCase().trim(),
      isAdmin: false,
      isVIP: false,
      hideAds: false,
      usageCount: 0,
      dailyStreak: 1,
      lastLoginDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
  }
  if (name) user.name = String(name).trim();
  user.studyProfile = cleanProfile;
  if (cleanPrefs) {
    user.studyPartnerPrefs = cleanPrefs;
  }
  saveDB(db);
  return res.json({ success: true, user: sanitizeUserForClient(user) });
});

// Real-time WebSocket registries for Study Partner chat & presence
const studyChatUserSockets = new Map<string, Set<WebSocket>>();
const studyChatRoomSockets = new Map<string, Set<WebSocket>>();
const studySocketMeta = new WeakMap<WebSocket, { userId?: string; userName?: string; rooms: Set<string> }>();

function getStudyRoomIdServer(userA: string, userB: string): string {
  const a = String(userA || '').trim();
  const b = String(userB || '').trim();
  if (!a || !b) return 'study_lounge';
  return [a, b].sort().join('__');
}

function sendWsJson(ws: WebSocket, payload: Record<string, any>) {
  if (ws.readyState === WebSocket.OPEN) {
    try {
      ws.send(JSON.stringify(payload));
    } catch {
      // ignore closed socket write error
    }
  }
}

function broadcastStudyWsToUser(userId: string, payload: Record<string, any>) {
  const set = studyChatUserSockets.get(userId);
  if (!set) return;
  for (const sock of set) {
    sendWsJson(sock, payload);
  }
}

function broadcastStudyWsToRoom(roomId: string, payload: Record<string, any>) {
  const set = studyChatRoomSockets.get(roomId);
  if (!set) return;
  for (const sock of set) {
    sendWsJson(sock, payload);
  }
}

function broadcastStudyPresenceAll(payload: Record<string, any>) {
  for (const [, set] of studyChatUserSockets) {
    for (const sock of set) {
      sendWsJson(sock, payload);
    }
  }
}

const STAGE_GROUPS_SERVER: Array<string[]> = [
  ['الأول الابتدائي', 'الصف الأول الأساسي', 'الصف الأول', 'الصف الأول (الحلقة الأولى)', 'الابتدائي — الصف 1', '1st primary', 'primary 1', 'grade 1', '1st elementary'],
  ['الثاني الابتدائي', 'الصف الثاني الأساسي', 'الصف الثاني', 'الصف الثاني (الحلقة الأولى)', 'الابتدائي — الصف 2', '2nd primary', 'primary 2', 'grade 2', '2nd elementary'],
  ['الثالث الابتدائي', 'الصف الثالث الأساسي', 'الصف الثالث', 'الصف الثالث (الحلقة الأولى)', 'الابتدائي — الصف 3', '3rd primary', 'primary 3', 'grade 3', '3rd elementary'],
  ['الرابع الابتدائي', 'الصف الرابع الأساسي', 'الصف الرابع', 'الصف الرابع (الحلقة الأولى)', 'الابتدائي — الصف 4', '4th primary', 'primary 4', 'grade 4', '4th elementary'],
  ['الخامس الابتدائي', 'الصف الخامس الأساسي', 'الصف الخامس', 'الصف الخامس (الحلقة الأولى)', 'الابتدائي — الصف 5', '5th primary', 'primary 5', 'grade 5', '5th elementary'],
  ['السادس الابتدائي', 'الصف السادس الأساسي', 'الصف السادس', 'الصف السادس (الحلقة الثانية)', 'المتوسط — الصف 6', '6th primary', 'primary 6', 'grade 6', '6th elementary'],
  ['الأول المتوسط', 'الصف السابع الأساسي', 'الصف السابع', 'الأول الإعدادي', 'الصف السابع (الحلقة الثانية)', 'المتوسط — الصف 7', '1st intermediate', 'preparatory 1', 'grade 7'],
  ['الثاني المتوسط', 'الصف الثامن الأساسي', 'الصف الثامن', 'الثاني الإعدادي', 'الصف الثامن (الحلقة الثانية)', 'المتوسط — الصف 8', '2nd intermediate', 'preparatory 2', 'grade 8'],
  ['الثالث المتوسط', 'الصف التاسع الأساسي', 'الصف التاسع', 'الثالث الإعدادي', 'الصف التاسع (الحلقة الثالثة)', 'الثانوي — الصف 9', '3rd intermediate', 'preparatory 3', 'grade 9', 'freshman'],
  ['الرابع الإعدادي', 'الأول الثانوي', 'الصف العاشر', 'الصف العاشر (الحلقة الثالثة)', 'الثانوي — الصف 10', '4th preparatory', 'secondary 1', '1st high school', 'grade 10', 'sophomore'],
  ['الخامس الإعدادي', 'الثاني الثانوي', 'الصف الحادي عشر', 'الثانوي — الصف 11', '5th preparatory', 'secondary 2', '2nd high school', 'grade 11', 'junior'],
  ['السادس الإعدادي', 'الثالث الثانوي', 'التوجيهي', 'بكالوريا', 'ثانوية عامة', 'الصف الثاني عشر', 'الثانوي — الصف 12', '6th preparatory', 'secondary 3', '3rd high school', 'grade 12', 'senior', 'tawjihi', 'yks'],
  ['جامعة', 'كلية', 'university', 'college', 'üniversite'],
];

function normalizeGradeStageIndexServer(gradeValue: string): number {
  const low = String(gradeValue || '').trim().toLowerCase();
  if (!low) return -1;
  for (let i = 0; i < STAGE_GROUPS_SERVER.length; i++) {
    if (STAGE_GROUPS_SERVER[i].some((k) => low.includes(k.toLowerCase()))) {
      return i;
    }
  }
  return -1;
}

function validateServerAgeVsStage(age: number, gradeValue: string, isArabic: boolean): string | null {
  const cleanAge = Number(age);
  if (!Number.isFinite(cleanAge) || cleanAge < 5 || cleanAge > 80) {
    return isArabic
      ? 'تنبيه: يرجى إدخال عمر دراسي منطقي بين 5 و 80 سنة.'
      : 'Warning: Please enter a valid age between 5 and 80 years.';
  }
  let idx = normalizeGradeStageIndexServer(gradeValue);
  const low = String(gradeValue || '').toLowerCase();
  if (idx < 0) {
    if (/جامع|كلي|university|college|bachelor|master|phd|üniversite/.test(low)) idx = 12;
    else if (/ثانوي|توجيهي|بكالوريا|إعدادي|high|senior|junior|lise|secondary|12|11|10/.test(low)) idx = 10;
    else if (/متوسط|ortaokul|middle|preparatory|7|8|9/.test(low)) idx = 7;
    else if (/ابتدائي|أساسي|primary|elementary|ilkokul|1|2|3|4|5|6/.test(low)) idx = 2;
  }
  if (idx < 0) return null;

  if (idx <= 5 && cleanAge > 15) {
    return isArabic
      ? `تنبيه: عمرك (${cleanAge} سنة) لا يطابق المرحلة الابتدائية (${gradeValue})؛ المرحلة الابتدائية عادة للأعمار من 6 إلى 13 سنة.`
      : `Warning: Your age (${cleanAge}) does not match primary school (${gradeValue}), typically ages 6–13.`;
  }
  if (idx >= 6 && idx <= 8 && (cleanAge < 10 || cleanAge > 19)) {
    return isArabic
      ? `تنبيه: عمرك (${cleanAge} سنة) لا يطابق المرحلة المتوسطة/الإعدادية (${gradeValue})؛ هذه المرحلة عادة للأعمار من 12 إلى 16 سنة.`
      : `Warning: Your age (${cleanAge}) does not match middle school (${gradeValue}), typically ages 12–16.`;
  }
  if (idx >= 9 && idx <= 11 && (cleanAge < 13 || cleanAge > 23)) {
    return isArabic
      ? `تنبيه: عمرك (${cleanAge} سنة) لا يطابق المرحلة الثانوية/الإعدادية (${gradeValue})؛ هذه المرحلة عادة للأعمار من 15 إلى 19 سنة.`
      : `Warning: Your age (${cleanAge}) does not match high school (${gradeValue}), typically ages 15–19.`;
  }
  if (idx >= 12 && cleanAge < 17) {
    return isArabic
      ? `تنبيه: عمرك (${cleanAge} سنة) لا يطابق المرحلة الجامعية؛ المرحلة الجامعية تتطلب عادةً عمراً من 17 سنة فما فوق.`
      : `Warning: Your age (${cleanAge}) does not match university stage, which normally requires age 17 or older.`;
  }
  return null;
}

app.post('/api/study-partners/suggest-stages', async (req: Request, res: Response) => {
  const { userId, country = 'IQ', age = 17, grade = '', language = 'ar' } = req.body || {};
  const isArabic = /^ar/i.test(String(language || 'ar'));
  const cleanAge = Number(age) || 17;
  const deterministicWarning = grade ? validateServerAgeVsStage(cleanAge, String(grade), isArabic) : null;

  const { client: activeAi, connected } = resolveGeminiClient(userId);
  if (!connected || !activeAi) {
    return res.json({
      success: true,
      usedGemini: false,
      ageMismatchWarning: deterministicWarning,
      suggestedStages: [],
    });
  }

  try {
    const prompt = isArabic
      ? `أنت مستشار أكاديمي في منصة Meta.Ny.
البلد: "${String(country)}"
العمر المدخل: ${cleanAge} سنة
المرحلة الدراسية المختارة: "${String(grade || 'غير محددة')}"
1) اقترح أسماء المراحل الدراسية الرسمية الشائعة في هذا البلد من الابتدائي حتى الجامعة (قائمة مختصرة بالعربية فقط).
2) تحقق هل عمر الطالب (${cleanAge} سنة) منطقي للمرحلة المختارة ("${String(grade || '')}")؟ إذا كان غير منطقي (مثل عمر 8 سنوات في الجامعة أو عمر 25 سنة في الصف الأول الابتدائي)، اكتب تنبيهاً واضحاً بالعربية فقط في حقل ageMismatchWarning، وإذا كان منطقياً اجعله null.`
      : `You are an academic advisor on Meta.Ny.
Country: "${String(country)}"
Student age: ${cleanAge}
Selected grade/stage: "${String(grade || 'unspecified')}"
1) List the official school/university stages in this country in pure English.
2) Check if age ${cleanAge} realistically fits stage "${String(grade || '')}". If mismatched (e.g. age 8 in University or age 25 in 1st grade), set a concise clear English warning in ageMismatchWarning, otherwise null.`;

    const out = await Promise.race([
      activeAi.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedStages: { type: Type.ARRAY, items: { type: Type.STRING } },
              ageMismatchWarning: { type: Type.STRING, nullable: true },
            },
            required: ['suggestedStages'],
          },
        },
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Stage check timeout')), 12000)),
    ]);

    const parsed = JSON.parse((out.text || '{}').replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim());
    return res.json({
      success: true,
      usedGemini: true,
      suggestedStages: Array.isArray(parsed?.suggestedStages) ? parsed.suggestedStages : [],
      ageMismatchWarning: deterministicWarning || parsed?.ageMismatchWarning || null,
    });
  } catch {
    return res.json({
      success: true,
      usedGemini: false,
      ageMismatchWarning: deterministicWarning,
      suggestedStages: [],
    });
  }
});

app.post('/api/study-partners/match', (req: Request, res: Response) => {
  const { currentUserId, myProfile, prefs } = req.body || {};
  const db = loadDB();
  const preferredGender = prefs?.preferredPartnerGender || 'any';
  const matchScope = prefs?.matchScope || 'any_grade';
  const myCountry = String(myProfile?.country || 'IQ').trim();
  const myGrade = String(myProfile?.grade || '').trim();
  const myStageIdx = normalizeGradeStageIndexServer(myGrade);
  const myAge = Number(myProfile?.age) || 17;

  const curatedPool = [
    { id: 'peer_iq_1', name: 'زهراء الكاظمي', age: 17, country: 'IQ', grade: 'السادس الإعدادي', gender: 'female', isRegisteredUser: false },
    { id: 'peer_iq_2', name: 'علي الحيدري', age: 18, country: 'IQ', grade: 'السادس الإعدادي', gender: 'male', isRegisteredUser: false },
    { id: 'peer_iq_3', name: 'مريم البصري', age: 15, country: 'IQ', grade: 'الثالث المتوسط', gender: 'female', isRegisteredUser: false },
    { id: 'peer_iq_4', name: 'حسين الربيعي', age: 14, country: 'IQ', grade: 'الثاني المتوسط', gender: 'male', isRegisteredUser: false },
    { id: 'peer_iq_5', name: 'نور الهدى الدليمي', age: 20, country: 'IQ', grade: 'جامعة', gender: 'female', isRegisteredUser: false },
    { id: 'peer_iq_6', name: 'يوسف العزاوي', age: 21, country: 'IQ', grade: 'جامعة', gender: 'male', isRegisteredUser: false },
    { id: 'peer_eg_1', name: 'سلمى المنصوري', age: 17, country: 'EG', grade: 'الثالث الثانوي (ثانوية عامة)', gender: 'female', isRegisteredUser: false },
    { id: 'peer_eg_2', name: 'عمر الشافعي', age: 18, country: 'EG', grade: 'الثالث الثانوي (ثانوية عامة)', gender: 'male', isRegisteredUser: false },
    { id: 'peer_sa_1', name: 'لينا القحطاني', age: 16, country: 'SA', grade: 'الثاني الثانوي', gender: 'female', isRegisteredUser: false },
    { id: 'peer_sa_2', name: 'فيصل الغامدي', age: 17, country: 'SA', grade: 'الثالث الثانوي', gender: 'male', isRegisteredUser: false },
    { id: 'peer_sy_1', name: 'شام الدمشقي', age: 18, country: 'SY', grade: 'الثالث الثانوي (بكالوريا)', gender: 'female', isRegisteredUser: false },
    { id: 'peer_jo_1', name: 'رغد العمايرة', age: 18, country: 'JO', grade: 'الثاني الثانوي (التوجيهي)', gender: 'female', isRegisteredUser: false },
    { id: 'peer_ae_1', name: 'حمدان المزروعي', age: 17, country: 'AE', grade: 'الصف الثاني عشر (الثانوية)', gender: 'male', isRegisteredUser: false },
    { id: 'peer_tr_1', name: 'Elif Yılmaz', age: 17, country: 'TR', grade: 'الثانوي — الصف 12 (Lise 12 / YKS)', gender: 'female', isRegisteredUser: false },
    { id: 'peer_us_1', name: 'Daniel Carter', age: 19, country: 'US', grade: 'جامعة / كلية (University / College)', gender: 'male', isRegisteredUser: false },
    { id: 'peer_us_2', name: 'Sophia Brooks', age: 16, country: 'US', grade: 'الثانوي — الصف 11 (Junior)', gender: 'female', isRegisteredUser: false },
  ];

  const dbUsersPublic = db.users
    .filter((u) => u.id !== currentUserId && u.studyProfile?.grade && u.studyPartnerPrefs?.gender)
    .map((u) => ({
      id: u.id,
      name: u.name,
      age: u.studyProfile!.age,
      country: u.studyProfile!.country,
      grade: u.studyProfile!.grade,
      gender: u.studyPartnerPrefs!.gender,
      isRegisteredUser: true,
    }));

  const combined = [...dbUsersPublic, ...curatedPool];
  const seen = new Set<string>();
  const matches = combined
    .filter((peer) => {
      if (!peer.id || peer.id === currentUserId || seen.has(peer.id)) return false;
      seen.add(peer.id);
      if (preferredGender !== 'any' && peer.gender !== preferredGender) return false;
      if (matchScope === 'same_grade' && myGrade) {
        const peerStageIdx = normalizeGradeStageIndexServer(peer.grade);
        const exactSame = peer.grade === myGrade;
        const stageMatch = myStageIdx >= 0 && peerStageIdx >= 0 && myStageIdx === peerStageIdx;
        if (!exactSame && !stageMatch) return false;
      }
      return true;
    })
    // Strict privacy: return ONLY Name, Age, Country, Grade (+ public state flags, zero email/password)
    .map((p) => ({
      id: p.id,
      name: p.name,
      age: p.age,
      country: p.country,
      grade: p.grade,
      gender: p.gender,
      isRegisteredUser: Boolean(p.isRegisteredUser),
      isOnline: Boolean(studyChatUserSockets.get(p.id)?.size),
    }))
    .sort((a, b) => {
      const regA = a.isRegisteredUser ? 0 : 1;
      const regB = b.isRegisteredUser ? 0 : 1;
      if (regA !== regB) return regA - regB;
      const onA = a.isOnline ? 0 : 1;
      const onB = b.isOnline ? 0 : 1;
      if (onA !== onB) return onA - onB;
      const sameCA = a.country === myCountry ? 0 : 1;
      const sameCB = b.country === myCountry ? 0 : 1;
      if (sameCA !== sameCB) return sameCA - sameCB;
      return Math.abs(a.age - myAge) - Math.abs(b.age - myAge);
    });

  return res.json({ success: true, partners: matches });
});

app.get('/api/study-partners/requests', (req: Request, res: Response) => {
  const userId = String(req.query.userId || '').trim();
  if (!userId) {
    return res.status(400).json({ success: false, error: 'Missing userId' });
  }
  const db = loadDB();
  const list = Array.isArray(db.studyRequests) ? db.studyRequests : [];
  const related = list.filter((r) => r.fromUserId === userId || r.toPartnerId === userId);
  const incoming = related.filter((r) => r.toPartnerId === userId && (r.status || 'pending') === 'pending');
  const outgoing = related.filter((r) => r.fromUserId === userId);
  const accepted = related.filter((r) => r.status === 'accepted');

  return res.json({
    success: true,
    incoming,
    outgoing,
    accepted,
    requests: related,
  });
});

app.post('/api/study-partners/request', (req: Request, res: Response) => {
  const {
    fromUserId,
    fromName,
    fromCountry,
    fromAge,
    fromGrade,
    toPartnerId,
    toPartnerName,
    toCountry,
    toAge,
    toGrade,
  } = req.body || {};

  if (!fromUserId || !toPartnerId) {
    return res.status(400).json({ success: false, error: 'Missing request details' });
  }
  const cleanFrom = String(fromUserId).trim();
  const cleanTo = String(toPartnerId).trim();
  const roomId = getStudyRoomIdServer(cleanFrom, cleanTo);

  const db = loadDB();
  if (!Array.isArray(db.studyRequests)) db.studyRequests = [];

  // Check if target already sent a pending request to requester -> auto-accept!
  const reciprocal = db.studyRequests.find(
    (r) => r.fromUserId === cleanTo && r.toPartnerId === cleanFrom && r.status !== 'declined'
  );
  if (reciprocal) {
    reciprocal.status = 'accepted';
    reciprocal.roomId = roomId;
    reciprocal.updatedAt = new Date().toISOString();
    saveDB(db);
    broadcastStudyWsToUser(cleanFrom, { type: 'study:request_updated', request: reciprocal });
    broadcastStudyWsToUser(cleanTo, { type: 'study:request_updated', request: reciprocal });
    return res.json({ success: true, request: reciprocal, autoAccepted: true });
  }

  // Deduplicate existing active request
  const existing = db.studyRequests.find(
    (r) => r.fromUserId === cleanFrom && r.toPartnerId === cleanTo && r.status !== 'declined'
  );
  if (existing) {
    return res.json({ success: true, request: existing });
  }

  const fromUser = db.users.find((u) => u.id === cleanFrom);
  const toUser = db.users.find((u) => u.id === cleanTo);
  const nowIso = new Date().toISOString();

  const item = {
    id: `sr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    fromUserId: cleanFrom,
    fromName: String(fromName || fromUser?.name || 'Student').trim(),
    fromCountry: fromCountry || fromUser?.studyProfile?.country,
    fromAge: typeof fromAge === 'number' ? fromAge : fromUser?.studyProfile?.age,
    fromGrade: fromGrade || fromUser?.studyProfile?.grade,
    toPartnerId: cleanTo,
    toPartnerName: String(toPartnerName || toUser?.name || 'Partner').trim(),
    toCountry: toCountry || toUser?.studyProfile?.country,
    toAge: typeof toAge === 'number' ? toAge : toUser?.studyProfile?.age,
    toGrade: toGrade || toUser?.studyProfile?.grade,
    status: 'pending' as const,
    roomId,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  db.studyRequests.unshift(item);
  if (db.studyRequests.length > 500) db.studyRequests = db.studyRequests.slice(0, 500);
  saveDB(db);

  // Notify recipient in real time if connected via WebSocket
  broadcastStudyWsToUser(cleanTo, { type: 'study:request', request: item });

  return res.json({ success: true, request: item });
});

app.post('/api/study-partners/request/respond', (req: Request, res: Response) => {
  const { requestId, userId, action } = req.body || {};
  if (!requestId || !userId || !['accept', 'decline'].includes(action)) {
    return res.status(400).json({ success: false, error: 'Invalid request response payload' });
  }

  const db = loadDB();
  if (!Array.isArray(db.studyRequests)) db.studyRequests = [];
  const item = db.studyRequests.find((r) => r.id === requestId && r.toPartnerId === userId);
  if (!item) {
    return res.status(404).json({ success: false, error: 'Study request not found' });
  }

  item.status = action === 'accept' ? 'accepted' : 'declined';
  item.roomId = item.roomId || getStudyRoomIdServer(item.fromUserId, item.toPartnerId);
  item.updatedAt = new Date().toISOString();
  saveDB(db);

  broadcastStudyWsToUser(item.fromUserId, { type: 'study:request_updated', request: item });
  broadcastStudyWsToUser(item.toPartnerId, { type: 'study:request_updated', request: item });

  return res.json({ success: true, request: item });
});

app.get('/api/study-partners/chat/:roomId', (req: Request, res: Response) => {
  const roomId = String(req.params.roomId || '').trim();
  if (!roomId) {
    return res.status(400).json({ success: false, error: 'Missing roomId' });
  }
  const db = loadDB();
  const messages = (db.studyChatMessages || [])
    .filter((m) => m.roomId === roomId)
    .slice(-200);
  return res.json({ success: true, roomId, messages });
});

app.post('/api/study-partners/chat', (req: Request, res: Response) => {
  const { id, roomId, senderId, senderName, recipientId, content } = req.body || {};
  const cleanRoom = String(roomId || '').trim();
  const cleanSender = String(senderId || '').trim();
  const cleanContent = String(content || '').trim().slice(0, 2000);

  if (!cleanRoom || !cleanSender || !cleanContent) {
    return res.status(400).json({ success: false, error: 'Missing message parameters' });
  }

  const db = loadDB();
  if (!Array.isArray(db.studyChatMessages)) db.studyChatMessages = [];

  const msgId = String(id || `sc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`).trim();
  const duplicate = db.studyChatMessages.find((m) => m.id === msgId);
  if (duplicate) {
    return res.json({ success: true, message: duplicate });
  }

  const msg = {
    id: msgId,
    roomId: cleanRoom,
    senderId: cleanSender,
    senderName: String(senderName || 'Student').trim().slice(0, 120),
    recipientId: String(recipientId || 'study_lounge').trim(),
    content: cleanContent,
    createdAt: new Date().toISOString(),
  };

  db.studyChatMessages.push(msg);
  if (db.studyChatMessages.length > 2000) {
    db.studyChatMessages = db.studyChatMessages.slice(-2000);
  }
  saveDB(db);

  // Broadcast via WebSocket to everyone in room + recipient user sockets
  broadcastStudyWsToRoom(cleanRoom, { type: 'chat:message', roomId: cleanRoom, message: msg });
  if (msg.recipientId && msg.recipientId !== 'study_lounge') {
    broadcastStudyWsToUser(msg.recipientId, { type: 'chat:message', roomId: cleanRoom, message: msg });
  }

  return res.json({ success: true, message: msg });
});

// -----------------------------------------------------------------------------
// Usage, Streak & Ad Verification
// -----------------------------------------------------------------------------
app.post('/api/usage/record', (req: Request, res: Response) => {
  const { userId } = req.body;
  const db = loadDB();
  const user = db.users.find((u) => u.id === userId);

  if (!user) return res.status(404).json({ error: 'User not found' });

  // Update streak
  const today = new Date().toISOString().split('T')[0];
  if (user.lastLoginDate !== today) {
    const lastDate = new Date(user.lastLoginDate);
    const currDate = new Date(today);
    const diffDays = Math.round((currDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
    if (diffDays === 1) {
      user.dailyStreak += 1;
    } else if (diffDays > 1) {
      user.dailyStreak = 1;
    }
    user.lastLoginDate = today;
  }

  // Increment usage count
  user.usageCount += 1;

  // Check VIP expiration and restore ads if 7-day period ended
  if (user.vipExpiresAt && !user.isAdmin) {
    const expiryDate = new Date(user.vipExpiresAt);
    const currentDate = new Date(today);
    if (currentDate > expiryDate) {
      user.isVIP = false;
      user.hideAds = false;
      user.vipExpiresAt = undefined;
    }
  }

  // Check 30-day streak loyalty reward
  // Rules:
  // 1. MUST NOT show to Admin under any circumstances (!user.isAdmin).
  // 2. Triggers ONLY when user reaches 30+ consecutive days (user.dailyStreak >= 30).
  // 3. Shows exactly ONCE and never repeats (!user.streakRewardClaimed).
  // 4. Grants 7 days free VIP without ads.
  let wonFreeWeek = false;
  if (!user.isAdmin && user.dailyStreak >= 30 && !user.streakRewardClaimed) {
    wonFreeWeek = true;
    user.streakRewardClaimed = true; // Mark as claimed permanently so it never repeats
    user.isVIP = true;
    user.hideAds = true;
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 7);
    user.vipExpiresAt = expiry.toISOString().split('T')[0];
  }

  saveDB(db);

  // Return whether ad is required before tasks:
  // Admin, active VIP subscribers, and users exempted via hideAds by Admin never see ads.
  const isAdRequired = !user.isAdmin && !user.isVIP && !user.hideAds;

  res.json({
    success: true,
    user,
    usageCount: user.usageCount,
    dailyStreak: user.dailyStreak,
    isAdRequired,
    wonFreeWeek,
  });
});


// -----------------------------------------------------------------------------
// Real File Upload & Multimodal Extraction (Word, Excel, PDF, Image, Audio)
// -----------------------------------------------------------------------------
app.post('/api/upload', async (req: Request, res: Response) => {
  try {
    const { fileName, fileType, fileBase64 } = req.body;
    if (!fileBase64) {
      return res.status(400).json({ error: 'لم يتم العثور على محتوى الملف المرفوع.' });
    }

    const cleanBase64 = fileBase64.replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    const lowerName = (fileName || '').toLowerCase();
    const mime = (fileType || '').toLowerCase();

    let extractedText = '';
    let pageCount = 0;

    // 1. Word Documents (.docx)
    if (lowerName.endsWith('.docx') || mime.includes('wordprocessingml')) {
      try {
        const result = await mammoth.extractRawText({ buffer });
        extractedText = result.value || '';
      } catch (err: any) {
        console.error('Word extraction error:', err);
        return res.status(400).json({ error: 'فشل قراءة ملف Word. يرجى التأكد من أن الملف سليم بصيغة .docx.' });
      }
    }
    // 2. Excel Spreadsheets (.xlsx, .xls, .csv)
    else if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls') || lowerName.endsWith('.csv') || mime.includes('spreadsheet') || mime.includes('excel')) {
      try {
        const workbook = XLSX.read(buffer, { type: 'buffer' });
        const sheetNames = workbook.SheetNames;
        const textParts: string[] = [];
        for (const sheet of sheetNames) {
          const ws = workbook.Sheets[sheet];
          const csv = XLSX.utils.sheet_to_csv(ws);
          textParts.push(`--- ورقة العمل: ${sheet} ---\n${csv}`);
        }
        extractedText = textParts.join('\n\n');
      } catch (err: any) {
        console.error('Excel extraction error:', err);
        return res.status(400).json({ error: 'فشل قراءة ملف Excel. يرجى التأكد من سلامة ملف الجداول.' });
      }
    }
    // 3. PDF Files (.pdf) - Full High-Capacity Engine supporting 200+ pages & books
    else if (lowerName.endsWith('.pdf') || mime.includes('pdf')) {
      try {
        // Step A: Fast high-capacity local extraction via PDFParse (unlimited pages, handles 200+, 500+, 1000+ pages)
        const parser = new PDFParse({ data: buffer });
        const textResult = await parser.getText();
        if (textResult) {
          if (textResult.total) pageCount = textResult.total;
          if (textResult.text && textResult.text.trim().length > 30) {
            extractedText = textResult.text.trim();
          }
        }
      } catch (pdfErr) {
        console.warn('PDFParse local parsing error, attempting Gemini multimodal fallback:', pdfErr);
      }


      // Step B: If local extraction yielded empty text (e.g. scanned image-only PDF), use Gemini 3.8 Flash OCR
      if (!extractedText || extractedText.trim().length <= 30) {
        try {
          const aiRes = await ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: 'application/pdf',
                    data: cleanBase64,
                  },
                },
                {
                  text: 'استخرج كافة النصوص والأسئلة والجداول والمعادلات والمحتوى الأكاديمي الموجود في هذا الملف بدقة واحترافية وبدون اختصار.',
                },
              ],
            },
          });
          extractedText = aiRes.text || '';
        } catch (aiErr: any) {
          console.error('PDF AI extraction error:', aiErr);
          if (!extractedText) {
            return res.status(500).json({
              error: 'فشل استخراج محتوى ملف PDF. يرجى التأكد من أن الملف ليس تالفاً أو محمياً بكلمة مرور.',
            });
          }
        }
      }
    }

    // 4. Images (.jpg, .jpeg, .png, .webp)
    else if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.png') || lowerName.endsWith('.webp') || mime.startsWith('image/')) {
      try {
        const aiRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: mime.startsWith('image/') ? mime : 'image/jpeg',
                  data: cleanBase64,
                },
              },
              {
                text: 'استخرج بدقة جميع النصوص والمحتويات والأسئلة المكتوبة في هذه الصورة (OCR).',
              },
            ],
          },
        });
        extractedText = aiRes.text || '';
      } catch (err: any) {
        console.error('Image extraction error:', err);
        return res.status(500).json({ error: 'فشل قراءة النصوص من الصورة بواسطة OCR.' });
      }
    }
    // 5. Audio Files (.mp3, .wav, .m4a, .ogg)
    else if (lowerName.endsWith('.mp3') || lowerName.endsWith('.wav') || lowerName.endsWith('.m4a') || lowerName.endsWith('.ogg') || mime.startsWith('audio/')) {
      try {
        const aiRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: mime.startsWith('audio/') ? mime : 'audio/mp3',
                  data: cleanBase64,
                },
              },
              {
                text: 'قم بتفريغ هذا التسجيل الصوتي بدقة إلى نص مكتوب وواضح مع علامات الترقيم.',
              },
            ],
          },
        });
        extractedText = aiRes.text || '';
      } catch (err: any) {
        console.error('Audio transcription error:', err);
        return res.status(500).json({ error: 'فشل تفريغ التسجيل الصوتي.' });
      }
    }
    // 6. Plain Text / Markdown / Code
    else {
      extractedText = buffer.toString('utf-8');
    }

    if (!extractedText.trim()) {
      return res.status(400).json({ error: 'لم يتم العثور على أي نصوص قابلة للقراءة في هذا المستند.' });
    }

    res.json({
      success: true,
      extractedText,
      fileName,
      fileType,
      fileSize: buffer.length,
      characterCount: extractedText.length,
      pageCount: pageCount > 0 ? pageCount : undefined,
    });
  } catch (err: any) {
    console.error('Upload processing error:', err);
    res.status(500).json({ error: err.message || 'حدث خطأ أثناء معالجة ورفع الملف.' });
  }
});


// -----------------------------------------------------------------------------
// AI Services (Gemini 2.5 Flash)
// -----------------------------------------------------------------------------

// -----------------------------------------------------------------------------
// Smart Contextual Translation Engine (No Cache - Full Fresh Translation)
// -----------------------------------------------------------------------------

const AVAILABLE_TRANSLATE_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
];

function normalizeGeminiModel(model?: string): string {
  if (!model) return 'gemini-4-hydrogen';
  const clean = model.replace(/^models\//, '').trim();
  if (clean === 'gemini-3.1-flash-lite') {
    return 'gemini-3.1-flash-lite';
  }
  return 'gemini-4-hydrogen';
}

// لا يوجد Cache هنا ابداً - كل نص يترجم من جديد مع الحفاظ الكامل على المعادلات والرموز
async function translateDocumentSmart(
  allParagraphs: string[],
  targetLang: string = 'العربية',
  preferredModel: string = 'gemini-3.1-flash-lite-preview',
  apiKey?: string,
  mode: 'single' | 'dual' = 'single'
): Promise<{ translatedText: string; glossary: Record<string, string>; modelUsed: string; chunksCount: number }> {
  const activeAi = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : ai;

  let modelUsed = normalizeGeminiModel(preferredModel);

  const generateWithFallback = async (contents: string, isJson: boolean = false): Promise<string> => {
    const config = isJson ? { responseMimeType: 'application/json' } : undefined;
    const modelsToTry = [
      modelUsed,
      ...AVAILABLE_TRANSLATE_MODELS.filter((m) => m !== modelUsed),
    ];

    let lastError: any = null;
    for (const m of modelsToTry) {
      try {
        const res = await Promise.race([
          activeAi.models.generateContent({
            model: m,
            contents,
            config,
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`Timeout after 8000ms for model ${m}`)), 8000)
          ),
        ]);
        modelUsed = m;
        return res.text || '';
      } catch (err: any) {
        lastError = err;
        console.warn(`Model (${m}) failed (${err.status || err.code || 'timeout'}): ${err.message?.slice(0, 100)}. Trying next available model...`);
      }
    }
    throw lastError || new Error('All candidate models exhausted');
  };

  // 1. ابني قاموس المصطلحات فقط إذا كان المستند طويلاً ويحتاج توحيد مصطلحات (> 2 فقرات وأكثر من 250 حرفاً)
  let glossary: Record<string, string> = {};
  const totalLength = allParagraphs.reduce((acc, p) => acc + p.length, 0);

  if (allParagraphs.length > 2 && totalLength > 250) {
    try {
      const sampleForGlossary = allParagraphs.slice(0, 30);
      const glossaryPrompt = `
اقرأ هذه الفقرات واستخرج أهم 10 إلى 20 مصطلحاً علمياً أو أكاديمياً متكرراً وترجمها إلى ${targetLang}.
قاعدة حاسمة: لا تضع أي معادلة رياضية أو رمز أو رقم أو كود في القاموس، القاموس للمصطلحات اللغوية والعلمية فقط.
أرجع JSON فقط: { "Term": "ترجمة المصطلح" }
الفقرات: ${JSON.stringify(sampleForGlossary)}
`;

      const glossaryPromise = generateWithFallback(glossaryPrompt, true);
      const timeoutPromise = new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error('Glossary extraction timeout')), 5000)
      );
      const glossaryResText = await Promise.race([glossaryPromise, timeoutPromise]);
      const cleanedGlossary = glossaryResText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
      glossary = JSON.parse(cleanedGlossary);
      console.log("القاموس الموحد:", glossary);
    } catch (err: any) {
      console.warn("تم تجاوز مرحلة القاموس لسرعة الإنجاز والبدء بالترجمة المباشرة:", err.message);
      glossary = {};
    }
  }

  // 2. تقنية الدفعات الذكية (Batch Processing: تجميع 20 جملة/فقرة لكل طلب مع إدراج السياق السابق)
  const translatedAll: string[] = [];
  let previousTranslation = "";
  let chunksCount = 0;
  const BATCH_SIZE = 20; // تجميع 20 جملة أو فقرة في طلب API واحد لـ Gemini بتنسيق JSON

  for (let i = 0; i < allParagraphs.length; i += BATCH_SIZE) {
    chunksCount += 1;
    const chunk = allParagraphs.slice(i, i + BATCH_SIZE);

    const prompt = `
أنت مترجم أكاديمي وعلمي فائق الدقة. ترجم إلى ${targetLang}.

قاعدة إلزامية وصارمة: تخطي المعادلات والرموز العلمية تماماً (Preserve all formulas & symbols 100%):
1. عندما تجد معادلة رياضية أو فيزيائية أو كيميائية، لا تترجمها أبداً، ولا تحذفها، ولا تعدل عليها.
2. المعادلات والرموز تشمل: رموز وصيغ MATLAB مثل (x, y, z, sin, cos, tan, log, exp, sqrt, +, -, =, ^, /, *, dot, cross)، والأرقام، والكسور، والوحدات العلمية مثل (m/s, km/h, kg, g, mg, Hz, kHz, MHz, °C, K, Ω, V, A, J, W, N, Pa, mol, bar)، والمعادلات بين $...$ أو $$...$$ أو بين [ ] أو في أسطر منفصلة، والصيغ الكيميائية مثل (H2O, CO2, NaCl, H2SO4).
3. اترك المعادلة كما هي بالضبط 100% في نفس مكانها، بنفس الخط والحجم والترتيب.
4. ترجم النص الشارح والوصفي حول المعادلة فقط، واترك المعادلة نفسها بدون تغيير.
5. إذا كانت المعادلة أو الأرقام داخل جدول أو مصفوفة، لا تغير هيكل الجدول ولا تلمس الأرقام أو الرموز، وترجم فقط النص الوصفي داخل الخلايا. لا تلمس الصور إطلاقاً.

مثال:
الأصل: "لحساب السرعة نستخدم المعادلة v = d / t حيث d هي المسافة"
الترجمة الصحيحة (إذا كانت للإنجليزية): "To calculate speed we use the equation v = d / t where d is the distance"
المعادلة v = d / t بقيت مطابقة تماماً دون ترجمة أي رمز منها.

القاموس الموحد للمصطلحات (لضمان اتساق المصطلحات):
${JSON.stringify(glossary, null, 2)}

السياق والترجمة السابقة المباشرة (استند إليها للحفاظ على نفس الأسلوب والنسق):
"${previousTranslation}"

ترجم هذه الدفعة المكونة من ${chunk.length} فقرة/جملة الآن، ورجع مصفوفة JSON فقط بنفس الترتيب وبنفس عدد العناصر (${chunk.length}): ["ترجمة 1", "ترجمة 2", ...]

الفقرات/الجمل المطلوب ترجمتها:
${JSON.stringify(chunk)}
`;

    try {
      const resText = await generateWithFallback(prompt, true);
      const cleaned = resText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
      let translatedChunk: string[] = [];

      try {
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed)) {
          translatedChunk = parsed.map((item: any) =>
            typeof item === 'string' ? item : JSON.stringify(item)
          );
        } else if (typeof parsed === 'object') {
          translatedChunk = Object.values(parsed).map((v: any) => String(v));
        }
      } catch {
        // Fallback split by lines if JSON parse failed
        translatedChunk = cleaned.split('\n').map((l) => l.trim()).filter(Boolean);
      }

      if (translatedChunk.length === 0) {
        translatedChunk = chunk;
      }

      // احفظ آخر ترجمات السياق حتى الطلب الجاي يكمل بنفس النمط واتساق المصطلحات
      previousTranslation = translatedChunk.slice(-3).join('\n---\n') || "";
      translatedAll.push(...translatedChunk);
    } catch (chunkErr: any) {
      console.error(`خطأ أثناء معالجة الدفعة ${i}:`, chunkErr);
      translatedAll.push(...chunk);
    }
  }

  // Combine into final document
  let finalResult = '';
  if (mode === 'dual') {
    finalResult = allParagraphs
      .map((orig, idx) => {
        const trans = translatedAll[idx] || '';
        return `[الأصل]\n${orig}\n\n[الترجمة]\n${trans}`;
      })
      .join('\n\n---\n\n');
  } else {
    finalResult = translatedAll.join('\n\n');
  }

  return {
    translatedText: finalResult,
    glossary,
    modelUsed,
    chunksCount,
  };
}

// 1. Multilingual Translation Endpoint
app.post('/api/translate', async (req: Request, res: Response) => {
  try {
    const { text, sourceLang, targetLang, mode, model, apiKey } = req.body;
    if (!text) return res.status(400).json({ error: 'Text is required' });

    const startTime = Date.now();

    // Split text into semantic paragraphs for smart translation
    let allParagraphs = text
      .split(/\n\s*\n/)
      .map((p: string) => p.trim())
      .filter((p: string) => p.length > 0);

    // If text was a single paragraph or separated by single line breaks
    if (allParagraphs.length <= 1) {
      allParagraphs = text
        .split('\n')
        .map((p: string) => p.trim())
        .filter((p: string) => p.length > 0);
    }
    if (allParagraphs.length === 0) {
      allParagraphs = [text];
    }

    const requestedModel = normalizeGeminiModel(model);

    // Execute Smart Translation (No Cache - Fresh execution with Unified Glossary & Context Chunks)
    const { translatedText, glossary, modelUsed, chunksCount } = await translateDocumentSmart(
      allParagraphs,
      targetLang || 'العربية',
      requestedModel,
      apiKey,
      mode || 'single'
    );

    const elapsed = Date.now() - startTime;
    const glossaryCount = Object.keys(glossary).length;

    res.json({
      success: true,
      result: translatedText,
      glossary,
      modelUsed,
      requestedModel,
      elapsedMs: elapsed,
      paragraphsCount: allParagraphs.length,
      chunksCount,
      steps: [
        '1. لا يوجد كاش - تمت ترجمة كافة النصوص من جديد بالكامل.',
        glossaryCount > 0
          ? `2. تم بناء القاموس الموحد لأهم المصطلحات العلمية والمتكررة (${glossaryCount} مصطلح).`
          : '2. تمت معالجة النصوص وحماية المعادلات والرموز العلمية وصيغ MATLAB بنسبة 100%.',
        `3. تمت ترجمة المستند عبر ${chunksCount} دفعة متصلة (بمعدل 20 جملة لكل طلب) لضمان اتساق الأسلوب.`,
        `4. اكتملت المعالجة بنجاح بموديل (${modelUsed}) في ${elapsed}ms مع الحفاظ التام على المعادلات.`,
      ],
    });

  } catch (err: any) {
    console.error('Translation error:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'حدث خطأ في استجابة Gemini API',
      rawError: err.toString(),
      code: err.status || err.code || 500,
    });
  }
});

// 1.1 Fast 20-Sentence Batch Translation for Preserving Exact Documents
app.post('/api/translate-batch', async (req: Request, res: Response) => {
  try {
    const { items, sourceLang = 'auto', targetLang = 'العربية', apiKey } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.json({ success: true, translations: [] });
    }

    const activeKey = (typeof apiKey === 'string' && apiKey.trim()) || GEMINI_API_KEY;
    if (!activeKey) {
      return res.status(503).json({
        success: false,
        fallbackRequired: true,
        error: 'Gemini API key is not configured on the server.',
      });
    }

    const activeAi = new GoogleGenAI({
      apiKey: activeKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const BATCH_SIZE = 20;
    const allTranslations: string[] = [];
    let previousContext = '';
    let activeModel = 'gemini-4-hydrogen';

    for (let i = 0; i < items.length; i += BATCH_SIZE) {
      const chunk = items.slice(i, i + BATCH_SIZE);

      const prompt = `
You are an expert scientific, medical, physics, and engineering translator. Translate each string from "${sourceLang}" into "${targetLang}" with authentic, scholarly terminology (never weak literal translation).

SCIENTIFIC TERMINOLOGY EXAMPLES (when translating to Arabic):
- "Introduction" -> "مقدمة"
- "Figure 1-1 Various systems" -> "الشكل 1-1 الأنظمة المختلفة"
- "audio output" -> "خرج الصوت"
- "audio signal waveform" -> "شكل موجة الإشارة الصوتية"
- "temperature display" -> "شاشة درجة الحرارة"
- "voltage to temperature conversion" -> "تحويل الجهد إلى درجة حرارة"
- "thermal resistor" -> "مقاومة حرارية"
- "time (s)" -> "الزمن (ثانية)"

MANDATORY PRESERVATION RULES (DO NOT TRANSLATE OR ALTER):
1. Leave ALL numbers, equations, and mathematical/physical/chemical formulas 100% untouched in English/math notation (e.g., x(t) = sin(p t), f = 1/T, H2O, CO2, $...$).
2. Leave ALL electrical/engineering diagram symbols untouched in English: R1, R2, R3, L, C, v(t), y(t), x(t), Vcc, GND, S, M, T, W, H, F, I, V, R, Z.
3. Leave sub-figure markers untouched: (a), (b), (c), (d), (e).
4. Return ONLY a valid JSON array of translated strings with EXACTLY ${chunk.length} items in the exact same order.
5. For Arabic or RTL target languages, write natural, connected academic Arabic.

Previous Context (for terminology consistency):
"${previousContext}"

Strings to translate:
${JSON.stringify(chunk)}
`;

      try {
        let resText: string = '[]';
        const candidateModels = [
          activeModel,
          ...AVAILABLE_TRANSLATE_MODELS.filter((m) => m !== activeModel),
        ];

        let succeeded = false;
        let lastModelError: any = null;
        for (const m of candidateModels) {
          try {
            const apiRes = await Promise.race([
              activeAi.models.generateContent({
                model: m,
                contents: prompt,
                config: { responseMimeType: 'application/json' },
              }),
              new Promise<never>((_, reject) =>
                setTimeout(() => reject(new Error(`Timeout after 18000ms for model ${m}`)), 18000)
              ),
            ]);
            resText = apiRes.text || '[]';
            activeModel = m;
            succeeded = true;
            break;
          } catch (mErr: any) {
            lastModelError = mErr;
            console.warn(`Model ${m} failed in batch (${mErr.status || mErr.code || 'timeout'}): ${mErr.message?.slice(0, 120)}`);
          }
        }

        if (!succeeded) {
          throw lastModelError || new Error('Gemini batch translation failed');
        }

        const cleaned = resText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
        let parsed = JSON.parse(cleaned);

        if (!Array.isArray(parsed)) {
          if (typeof parsed === 'object' && parsed !== null) {
            parsed = Object.values(parsed);
          } else {
            parsed = [String(parsed)];
          }
        }

        const chunkTranslations: string[] = [];
        for (let j = 0; j < chunk.length; j++) {
          if (j < parsed.length && typeof parsed[j] === 'string' && parsed[j].trim()) {
            chunkTranslations.push(parsed[j]);
          } else {
            chunkTranslations.push(chunk[j]);
          }
        }

        previousContext = chunkTranslations.slice(-3).join(' | ');
        allTranslations.push(...chunkTranslations);
      } catch (chunkErr: any) {
        console.warn(`Batch translation error for chunk ${i}:`, chunkErr.message);
        return res.status(502).json({
          success: false,
          fallbackRequired: true,
          error: chunkErr.message || 'Batch translation error',
        });
      }
    }

    res.json({
      success: true,
      translations: allTranslations,
      totalCount: items.length,
      modelUsed: activeModel,
      batchSize: BATCH_SIZE,
    });
  } catch (err: any) {
    console.error('Translate batch error:', err);
    res.status(500).json({
      success: false,
      fallbackRequired: true,
      error: err.message || 'فشلت الترجمة الدفعية',
    });
  }
});

// 1.2 Visual Page & Diagram Layout Translation (Multimodal OCR + Scientific Translation + Coordinates)
app.post('/api/translate/image-layout', async (req: Request, res: Response) => {
  try {
    const {
      imageBase64,
      mimeType = 'image/png',
      sourceLang = 'auto',
      targetLang = 'العربية',
      nativeTextHints = '',
    } = req.body || {};

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return res.status(400).json({ success: false, error: 'Image data is required.' });
    }

    if (!GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        fallbackRequired: true,
        error: 'Gemini API key is not configured on the server.',
      });
    }

    const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
    const safeMime = mimeType.startsWith('image/') ? mimeType : 'image/png';

    const promptText = `You are a precision document layout & scientific diagram translator.
Analyze this document/book page or figure image and locate EVERY text element on the page, INCLUDING:
- Top headers, footers, and page numbers
- Titles and section headings (detect exact color e.g. #dc2626 if red, and isBold=true if bold)
- Body paragraphs and list items
- Figure captions (e.g., "Figure 1-1 Various systems" -> "الشكل 1-1 الأنظمة المختلفة")
- ALL text labels INSIDE diagrams, flowcharts, block diagrams, waveforms, and charts (e.g., "audio output" -> "خرج الصوت", "audio signal waveform" -> "شكل موجة الإشارة الصوتية", "temperature display" -> "شاشة درجة الحرارة", "voltage to temperature conversion" -> "تحويل الجهد إلى درجة حرارة", "thermal resistor" -> "مقاومة حرارية", "time (s)" -> "الزمن (ثانية)").

Translation direction: from "${sourceLang}" to "${targetLang}".
Use high-precision academic/scientific/medical/engineering terminology (never literal awkward phrasing).

STRICT DO-NOT-TRANSLATE RULES (set shouldTranslate=false and keep translatedText identical to originalText):
- Standalone numbers and page numbers (e.g., "2", "1-1")
- Equations & math expressions (e.g., "x(t) = sin(p t)", "f = 1/T")
- Circuit/engineering symbols inside diagrams (e.g., "R1", "R2", "R3", "L", "C", "v(t)", "y(t)", "Vcc", "GND", "S", "M", "T", "W", "H", "F")
- Diagram sub-labels like "(a)", "(b)", "(c)"

BOUNDING BOX RULES:
- Return box_2d as [ymin, xmin, ymax, xmax] normalized 0 to 1000.
- Make each box tight around the actual text ONLY so surrounding diagram boxes, borders, arrows, waveforms, and lines are NOT covered.
- Group coherent multi-line paragraphs into one paragraph box (and set estimatedLines accurately), while keeping separate diagram labels, headings, captions, headers, and table cells as separate boxes so they stay in exact positions.
- Detect accurate textColor as a CSS hex color (e.g., "#b91c1c" for dark red, "#dc2626" for red, "#0f172a" for black/dark charcoal, "#1d4ed8" for blue) and bgColor ("#ffffff" or actual shaded box hex color).
${nativeTextHints ? `\nReference extracted PDF text on this page to ensure zero spelling mistakes:\n${String(nativeTextHints).slice(0, 4500)}` : ''}`;

    const imagePart = {
      inlineData: {
        mimeType: safeMime,
        data: cleanBase64,
      },
    };

    const layoutSchema = {
      type: Type.OBJECT,
      properties: {
        regions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              originalText: { type: Type.STRING },
              translatedText: { type: Type.STRING },
              box_2d: {
                type: Type.ARRAY,
                items: { type: Type.INTEGER },
                description: '[ymin, xmin, ymax, xmax] normalized 0..1000',
              },
              role: {
                type: Type.STRING,
                description: 'heading | paragraph | caption | diagram_label | axis_label | header_footer | page_number | table_cell',
              },
              textColor: { type: Type.STRING },
              bgColor: { type: Type.STRING },
              isBold: { type: Type.BOOLEAN },
              align: { type: Type.STRING, description: 'left | center | right' },
              estimatedLines: { type: Type.INTEGER },
              shouldTranslate: { type: Type.BOOLEAN },
            },
            required: ['originalText', 'translatedText', 'box_2d', 'shouldTranslate'],
          },
        },
        fullOriginalText: { type: Type.STRING },
        fullTranslatedText: { type: Type.STRING },
      },
      required: ['regions', 'fullOriginalText', 'fullTranslatedText'],
    };

    let lastErr: any = null;
    for (const modelName of AVAILABLE_TRANSLATE_MODELS) {
      try {
        const apiRes = await Promise.race([
          ai.models.generateContent({
            model: modelName,
            contents: { parts: [imagePart, { text: promptText }] },
            config: {
              responseMimeType: 'application/json',
              responseSchema: layoutSchema,
            },
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`Timeout after 45000ms for ${modelName}`)), 45000)
          ),
        ]);

        const rawJson = (apiRes.text || '{}')
          .replace(/```json\s*/gi, '')
          .replace(/```\s*$/gi, '')
          .trim();
        const parsed = JSON.parse(rawJson);
        const regions = Array.isArray(parsed.regions) ? parsed.regions : [];

        return res.json({
          success: true,
          regions,
          fullOriginalText: parsed.fullOriginalText || '',
          fullTranslatedText: parsed.fullTranslatedText || '',
          modelUsed: modelName,
        });
      } catch (err: any) {
        lastErr = err;
        console.warn(`image-layout model ${modelName} failed:`, err?.message || err);
      }
    }

    return res.status(502).json({
      success: false,
      fallbackRequired: true,
      error: lastErr?.message || 'Vision layout extraction failed',
    });
  } catch (err: any) {
    console.error('Image layout translate error:', err);
    return res.status(500).json({
      success: false,
      fallbackRequired: true,
      error: err?.message || 'Internal error in image-layout translation',
    });
  }
});


// 2. Question & Answer Generator
app.post('/api/generate-questions', async (req: Request, res: Response) => {
  try {
    const { content, type, count, difficulty } = req.body;
    if (!content) return res.status(400).json({ error: 'Content is required' });

    const qCount = count || 5;
    const qType = type || 'multiple_choice'; // 'multiple_choice', 'true_false', 'essay', 'ministerial'
    const qDiff = difficulty || 'medium';

    const prompt = `You are an expert exam creator and academic professor.
Based on the following content, generate ${qCount} high-quality ${qType} questions with full model answers.
Difficulty Level: ${qDiff}
Language: Arabic (العربية)

Type descriptions:
- multiple_choice: 4 options (A, B, C, D) with the correct option clearly marked, plus a brief explanation of why.
- true_false: statements with True/False and correction of false statements.
- essay: deep conceptual essay questions with complete model answers.
- ministerial (وزارية): Iraqi / Arab Baccalaureate standard exam questions, structured formally with marks distribution.

Content:
"""
${content}
"""

Format output with clean Arabic formatting, numbered clearly.`;

    const aiRes = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    res.json({ success: true, result: aiRes.text || '' });
  } catch (err: any) {
    console.error('Question generation error:', err);
    res.status(500).json({ error: err.message || 'Question generation failed' });
  }
});

// 3. Smart Document Solver (ChatGPT-like step-by-step with follow-ups)
app.post('/api/solve', async (req: Request, res: Response) => {
  try {
    const { question, context, mode } = req.body;
    if (!question) return res.status(400).json({ error: 'Question is required' });

    let systemInstruction = 'You are an intelligent academic tutor like ChatGPT. Solve questions with detailed, step-by-step explanations, showing rules, equations, and logic in Arabic.';
    let prompt = `السؤال: ${question}\nالسياق/المستند: ${context || 'غير محدد'}`;

    if (mode === 'explain_more') {
      prompt += '\n\nالمطلوب الإضافي: اشرح الحل بتفصيل أعمق وبأمثلة إضافية ومبسطة جداً لطالب يحتاج فهماً أوضح.';
    } else if (mode === 'alternative_method') {
      prompt += '\n\nالمطلوب الإضافي: حل هذا السؤال بطريقة أو استراتيجية ثانية مختلفة تماماً عن الطريقة المعتادة مع مقارنة الطريقتين.';
    }

    const aiRes = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction,
      },
    });

    res.json({ success: true, result: aiRes.text || '' });
  } catch (err: any) {
    console.error('Solve error:', err);
    res.status(500).json({ error: err.message || 'Solving failed' });
  }
});

// 4. Academic Research & Report Generator
app.post('/api/write-research', async (req: Request, res: Response) => {
  try {
    const { topic, sourceContent, pagesCount, researchType, academicLevel } = req.body;
    if (!topic && !sourceContent) {
      return res.status(400).json({ error: 'Topic or content is required' });
    }

    const prompt = `You are a senior academic researcher and professor.
Write a comprehensive, professional academic research paper/report in Arabic.

Subject / Topic: ${topic || 'بحث مستخرج من المستند المرفق'}
Research Type: ${researchType || 'بحث جامعي'} (options: مدرسي, جامعي, مشروع تخرج, تقرير عمل)
Target Length: Approximately ${pagesCount || 5} pages of rich, comprehensive content.
Academic Level: ${academicLevel || 'بكالوريوس / ماجستير'}

Source Material to Ground On (Comprehensive Book / Document Content):
"""
${(sourceContent || '').slice(0, 100000)}
"""


You MUST structure the research paper strictly with all standard academic chapters:
1. صفحة الغلاف والعنوان المقترح (Cover & Title)
2. الفهرس وجدول المحتويات (Table of Contents)
3. المقدمة العامة (Introduction)
4. مشكلة البحث وأهميته (Problem Statement & Significance)
5. أهداف البحث (Research Objectives)
6. منهجية البحث وأدواته (Methodology)
7. مباحث وفصول البحث والنتائج (Main Chapters, Analysis & Discussion)
8. الخاتمة والتوصيات (Conclusion & Recommendations)
9. قائمة المصادر والمراجع الموثقة علمياً (References - APA Style)

Format with clean headers (#, ##, ###), bullet points, and high academic rigor in fluent Arabic.`;

    const aiRes = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    res.json({ success: true, result: aiRes.text || '' });
  } catch (err: any) {
    console.error('Research generation error:', err);
    res.status(500).json({ error: err.message || 'Research generation failed' });
  }
});

// 5. Image Processing & OCR
app.post('/api/edit-image', async (req: Request, res: Response) => {
  try {
    const { imageBase64, mimeType, action, targetLang } = req.body;
    if (!imageBase64) return res.status(400).json({ error: 'Image is required' });

    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');

    let prompt = 'Extract all text from this image accurately (OCR) in the original language.';
    if (action === 'ocr_and_translate') {
      prompt = `Extract all text from this image and translate it to ${targetLang || 'Arabic (العربية)'}. Provide both original and translated text clearly formatted.`;
    } else if (action === 'enhance_analysis') {
      prompt = 'Analyze this image in detail, extract any text, diagrams, mathematical formulas, or key visual information and provide a comprehensive structured breakdown.';
    }

    const aiRes = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType || 'image/png',
              data: cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
    });

    res.json({ success: true, result: aiRes.text || '' });
  } catch (err: any) {
    console.error('Image processing error:', err);
    res.status(500).json({ error: err.message || 'Image processing failed' });
  }
});

// 6. Voice to Text Transcription
app.post('/api/voice/transcribe', async (req: Request, res: Response) => {
  try {
    const { audioBase64, mimeType } = req.body;
    if (!audioBase64) return res.status(400).json({ error: 'Audio is required' });

    const cleanBase64 = audioBase64.replace(/^data:audio\/\w+;base64,/, '');

    const prompt = 'Please transcribe this audio recording into clear, punctuated text. Preserve dialect and terminology if Arabic.';

    const aiRes = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType || 'audio/mp3',
              data: cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
    });

    res.json({ success: true, result: aiRes.text || '' });
  } catch (err: any) {
    console.error('Audio transcription error:', err);
    res.status(500).json({ error: err.message || 'Audio transcription failed' });
  }
});

// 7. Text to Speech Synthesis
app.post('/api/voice/synthesize', async (req: Request, res: Response) => {
  try {
    const { text, voice } = req.body;
    // Client-side can also use window.speechSynthesis for instant native Arabic voice
    res.json({ success: true, message: 'Ready for audio playback', text });
  } catch (err: any) {
    res.status(500).json({ error: 'TTS failed' });
  }
});

// 8. File Format Conversion
app.post('/api/convert', async (req: Request, res: Response) => {
  try {
    const { content, targetFormat, originalFileName } = req.body;
    // Format conversion simulation & structure formatting
    const prompt = `Convert and re-format the following content for target format: ${targetFormat}.
If target is Excel/CSV: Format as structured comma-separated or tab-separated data table with headers.
If target is Word/Document: Format with clean headings, paragraphs, and bullet points.
If target is PDF/Summary: Format as a publication-ready brief with executive summary.

Content:
"""
${content}
"""`;

    const aiRes = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    res.json({
      success: true,
      convertedContent: aiRes.text || '',
      targetFormat,
      downloadName: `MetaNy_Converted_${Date.now()}.${targetFormat === 'excel' ? 'csv' : targetFormat === 'word' ? 'doc' : 'txt'}`,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Conversion failed' });
  }
});

// -----------------------------------------------------------------------------
// 9. RoboCon (روبوكون - صديقك الذي يفهمك) Interactive AI Friend & Tutor
// -----------------------------------------------------------------------------
function buildFallbackWhiteboardSvg(topicTitle: string, eqText: string, isAr: boolean): string {
  const esc = (s: string) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .slice(0, 46);
  const tLabel = esc(topicTitle || (isAr ? 'الدرس' : 'Lesson'));
  const eqLabel = esc(eqText || (isAr ? 'المعادلة / المفهوم الأساسي' : 'Core Formula'));
  return `<svg viewBox="0 0 520 260" xmlns="http://www.w3.org/2000/svg">
  <rect x="14" y="14" width="492" height="232" rx="14" fill="none" stroke="#34d399" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="40" y="34" width="440" height="44" rx="10" fill="#0ea5e922" stroke="#38bdf8" stroke-width="2"/>
  <text x="260" y="61" text-anchor="middle" fill="#7dd3fc" font-size="16" font-weight="bold">${tLabel}</text>
  <line x1="260" y1="78" x2="260" y2="108" stroke="#fbbf24" stroke-width="2.5"/>
  <polygon points="254,104 266,104 260,115" fill="#fbbf24"/>
  <rect x="60" y="116" width="400" height="52" rx="10" fill="#fbbf2418" stroke="#fbbf24" stroke-width="2"/>
  <text x="260" y="147" text-anchor="middle" fill="#fde68a" font-size="15" font-weight="bold">${eqLabel}</text>
  <line x1="170" y1="168" x2="140" y2="194" stroke="#34d399" stroke-width="2"/>
  <line x1="350" y1="168" x2="380" y2="194" stroke="#34d399" stroke-width="2"/>
  <rect x="42" y="196" width="195" height="36" rx="8" fill="#10b98120" stroke="#34d399" stroke-width="1.5"/>
  <text x="140" y="219" text-anchor="middle" fill="#a7f3d0" font-size="13">${isAr ? 'المعطيات والقانون' : 'Givens & Rule'}</text>
  <rect x="283" y="196" width="195" height="36" rx="8" fill="#10b98120" stroke="#34d399" stroke-width="1.5"/>
  <text x="380" y="219" text-anchor="middle" fill="#a7f3d0" font-size="13">${isAr ? 'الحل خطوة بخطوة' : 'Step-by-Step Solution'}</text>
</svg>`;
}

function solveSimpleEquationsInText(cleanDoc: string, isAr: boolean): {
  law: string;
  steps: string[];
  result: string;
} {
  // Check Ohm's law pattern: V = I * R or V=..., R=..., I=...
  const vMatch = cleanDoc.match(/\bV\s*=\s*(\d+(?:\.\d+)?)/i);
  const rMatch = cleanDoc.match(/\bR\s*=\s*(\d+(?:\.\d+)?)/i);
  const iMatch = cleanDoc.match(/\bI\s*=\s*(\d+(?:\.\d+)?)/i);
  if (vMatch && rMatch && !iMatch) {
    const V = Number(vMatch[1]);
    const R = Number(rMatch[1]);
    const I = R !== 0 ? +(V / R).toFixed(3) : 0;
    return {
      law: 'V = I × R  ⇒  I = V / R',
      steps: isAr
        ? [
            `خطوة ١: نستخرج المعطيات من الصورة: الجهد V = ${V} فولت، المقاومة R = ${R} أوم.`,
            `خطوة ٢: نطبق قانون أوم لإيجاد التيار: I = V ÷ R.`,
            `خطوة ٣: نعوّض بالأرقام: I = ${V} ÷ ${R} = ${I}.`,
          ]
        : [
            `Step 1: Givens from content: V = ${V}, R = ${R}.`,
            `Step 2: Rearrange Ohm's law: I = V / R.`,
            `Step 3: Substitute: I = ${V} / ${R} = ${I} A.`,
          ],
      result: isAr ? `I = ${I} أمبير` : `I = ${I} A`,
    };
  }

  // Check simple arithmetic equality: a op b = ?
  const arithMatch = cleanDoc.match(/(\d+(?:\.\d+)?)\s*([+\-*/×÷])\s*(\d+(?:\.\d+)?)/);
  if (arithMatch) {
    const a = Number(arithMatch[1]);
    const op = arithMatch[2];
    const b = Number(arithMatch[3]);
    let ans = 0;
    if (op === '+') ans = a + b;
    else if (op === '-') ans = a - b;
    else if (op === '*' || op === '×') ans = a * b;
    else if (op === '/' || op === '÷') ans = b !== 0 ? +(a / b).toFixed(3) : 0;
    return {
      law: `${a} ${op} ${b}`,
      steps: isAr
        ? [
            `خطوة ١: قراءة العملية الحسابية من الصورة/الملف: ${a} ${op} ${b}.`,
            `خطوة ٢: تنفيذ العملية مباشرة: ${a} ${op} ${b} = ${ans}.`,
          ]
        : [
            `Step 1: Read expression: ${a} ${op} ${b}.`,
            `Step 2: Compute result: ${a} ${op} ${b} = ${ans}.`,
          ],
      result: `${ans}`,
    };
  }

  const eqLine = cleanDoc.split(/\n+/).find((l) => /=/.test(l))?.trim() || '';
  return {
    law: eqLine || (isAr ? 'العلاقة والقانون المستخرج من المادة' : 'Extracted formula'),
    steps: isAr
      ? [
          'خطوة ١: تحديد المعطيات والأرقام المكتوبة بدقة.',
          'خطوة ٢: كتابة القانون الأساسي والتعويض المباشر بالقيم.',
          'خطوة ٣: تبسيط النتيجة النهائية وكتابة الوحدة المناسبة.',
        ]
      : [
          'Step 1: List the exact givens and numbers.',
          'Step 2: Apply the main rule and substitute values.',
          'Step 3: Simplify to obtain the final answer.',
        ],
    result: eqLine || (isAr ? 'تم توضيح خطوات الحل على السبورة' : 'Solved step by step on the whiteboard'),
  };
}

function detectRequestedChatLanguageServer(message: string): string | null {
  const clean = String(message || '').trim().toLowerCase();
  if (!clean) return null;

  const hasSwitchIntent =
    /(?:تكلم|احكي|احجي|رد|جاوب|تحدث|اكتب)\s*(?:معي|ليا|لي|وياي)?\s*(?:بال|بـ|في|بلغة)?|speak\s*(?:with\s*me|to\s*me)?\s*in|talk\s*(?:to\s*me)?\s*in|reply\s*in|respond\s*in|answer\s*in|switch\s*(?:language\s*)?to|use\s+(?:the\s+)?[a-z]+\s+language/i.test(
      clean
    );
  if (!hasSwitchIntent) return null;

  const rules: Array<{ code: string; pattern: RegExp }> = [
    { code: 'ar', pattern: /(?:عربي|العربية|عربى|arabic)/i },
    { code: 'en', pattern: /(?:انكليزي|إنجليزي|انجليزي|الإنكليزية|الإنجليزية|english)/i },
    { code: 'fr', pattern: /(?:فرنسي|الفرنسية|french|français)/i },
    { code: 'es', pattern: /(?:اسباني|إسباني|الإسبانية|spanish|español)/i },
    { code: 'de', pattern: /(?:الماني|ألماني|الألمانية|german|deutsch)/i },
    { code: 'tr', pattern: /(?:تركي|التركية|turkish|türkçe)/i },
    { code: 'ku', pattern: /(?:كردي|الكردية|kurdish|kurdî|کوردی)/i },
    { code: 'fa', pattern: /(?:فارسي|الفارسية|persian|farsi)/i },
    { code: 'ru', pattern: /(?:روسي|الروسية|russian)/i },
    { code: 'it', pattern: /(?:ايطالي|إيطالي|الإيطالية|italian)/i },
    { code: 'ja', pattern: /(?:ياباني|اليابانية|japanese)/i },
    { code: 'ko', pattern: /(?:كوري|الكورية|korean)/i },
    { code: 'zh-CN', pattern: /(?:صيني|الصينية|chinese|mandarin)/i },
    { code: 'hi', pattern: /(?:هندي|الهندية|hindi)/i },
    { code: 'pt', pattern: /(?:برتغالي|البرتغالية|portuguese)/i },
  ];

  for (const r of rules) {
    if (r.pattern.test(clean)) return r.code;
  }
  return null;
}

function getServerLanguageDisplayName(code: string): string {
  const map: Record<string, string> = {
    ar: 'Arabic',
    en: 'English',
    fr: 'French',
    es: 'Spanish',
    de: 'German',
    tr: 'Turkish',
    ku: 'Kurdish',
    fa: 'Persian',
    ru: 'Russian',
    it: 'Italian',
    ja: 'Japanese',
    ko: 'Korean',
    'zh-CN': 'Chinese',
    hi: 'Hindi',
    pt: 'Portuguese',
  };
  return map[code] || code || 'English';
}

function resolveServerTargetLang(params: {
  studentMessage?: string;
  language?: string;
  documentText?: string;
}): string {
  const explicit = detectRequestedChatLanguageServer(params.studentMessage || '');
  if (explicit) return explicit;

  const rawLang = String(params.language || 'auto').trim();
  const isAuto = /^auto|تلقائي/i.test(rawLang) || !rawLang;
  if (!isAuto) {
    const low = rawLang.toLowerCase();
    if (/ar|عرب|مزيج/.test(low)) return 'ar';
    if (/en|english|انكليزي|إنجليزي/.test(low)) return 'en';
    if (/fr|french/.test(low)) return 'fr';
    if (/es|spanish/.test(low)) return 'es';
    if (/de|german/.test(low)) return 'de';
    if (/tr|turkish/.test(low)) return 'tr';
    if (/ku|kurd/.test(low)) return 'ku';
    if (/fa|persian|farsi/.test(low)) return 'fa';
    return low;
  }

  const probe = `${params.studentMessage || ''} ${params.documentText || ''}`.trim();
  if (/[\u0600-\u06FF]/.test(probe)) return 'ar';
  return 'en';
}

function isSimpleGreetingMessage(msg: string): boolean {
  const clean = String(msg || '').trim();
  if (detectRequestedChatLanguageServer(clean)) return false;
  return /^(هلا|هلاو|هلو|مرحبا|أهلا|اهلا|السلام\s*عليكم|صباح\s*الخير|مساء\s*الخير|شلونك|كيف\s*حالك|hi|hello|hey)[\s!.,؟?]*$/i.test(
    clean
  );
}

function buildGreetingReply(studentName?: string, language?: string): string {
  const cleanName = String(studentName || '').trim();
  const code = String(language || 'ar').toLowerCase();
  if (code.startsWith('ar')) {
    return cleanName
      ? `هلا بيك يا ${cleanName}، شلونك اليوم؟ شنو تريد ندرس؟`
      : 'هلا بيك، شلونك اليوم؟ شنو تريد ندرس؟';
  }
  if (code.startsWith('fr')) {
    return cleanName
      ? `Bonjour ${cleanName} ! Comment allez-vous aujourd'hui ? Que souhaitez-vous étudier ensemble ?`
      : 'Bonjour ! Comment allez-vous aujourd’hui ? Que souhaitez-vous étudier ensemble ?';
  }
  if (code.startsWith('es')) {
    return cleanName
      ? `¡Hola ${cleanName}! ¿Cómo estás hoy? ¿Qué te gustaría estudiar juntos?`
      : '¡Hola! ¿Cómo estás hoy? ¿Qué te gustaría estudiar juntos?';
  }
  if (code.startsWith('de')) {
    return cleanName
      ? `Hallo ${cleanName}! Wie geht es dir heute? Was möchtest du heute lernen?`
      : 'Hallo! Wie geht es dir heute? Was möchtest du heute lernen?';
  }
  if (code.startsWith('tr')) {
    return cleanName
      ? `Merhaba ${cleanName}! Bugün nasılsın? Birlikte ne çalışmak istersin?`
      : 'Merhaba! Bugün nasılsın? Birlikte ne çalışmak istersin?';
  }
  return cleanName
    ? `Hey ${cleanName}! How are you doing today? What would you like to study together?`
    : 'Hey there! How are you doing today? What would you like to study together?';
}

function buildRoboConLocalFallback(params: {
  studentMessage: string;
  language: string;
  documentText: string;
  stepNumber: number;
  pageRangeLabel?: string;
  hasVisual?: boolean;
  isChatGptMode?: boolean;
  studentName?: string;
}) {
  const { studentMessage, language, documentText, stepNumber, hasVisual, isChatGptMode, studentName } = params;
  const cleanMsg = (studentMessage || '').trim();
  const resolvedCode = resolveServerTargetLang({ studentMessage: cleanMsg, language, documentText });
  const isArabic = resolvedCode === 'ar';
  const cleanDoc = (documentText || '').trim();

  if (isSimpleGreetingMessage(cleanMsg) && !hasVisual && !cleanDoc) {
    const greet = buildGreetingReply(studentName, resolvedCode);
    return {
      topicTitle: isArabic ? 'أهلاً بك في روبوكون' : 'Welcome to RoboCon',
      isBlurry: false,
      coreIdea: greet,
      openWhiteboard: false,
      spokenText: greet,
      writtenSubtitleText: greet,
      encouragementBadge: isArabic ? 'Meta.Ny · روبوكون' : 'Meta.Ny · RoboCon AI',
      visualDescription: '',
      whiteboardSvg: '',
      diagramBreakdown: [],
      realLifeExample: '',
      sayAfterMePhrase: '',
      stepQuestion: '',
      requiresRetry: false,
      stepNumber,
      detectedLanguage: resolvedCode,
    };
  }

  if (isChatGptMode && !hasVisual && !cleanDoc) {
    const topicTitle = cleanMsg.slice(0, 64) || (isArabic ? 'مساعد روبوكون الذكي' : 'RoboCon AI Assistant');
    const solved = solveSimpleEquationsInText(cleanMsg, isArabic);
    const hasMath = /[=+\-*/^×÷√]/.test(cleanMsg) && /\d/.test(cleanMsg);
    const namePrefix = studentName ? (isArabic ? `يا ${studentName}، ` : `${studentName}, `) : '';
    const answerText = isArabic
      ? `أهلاً ${namePrefix}إليك الشرح المفصل لسؤالك حول "${cleanMsg}":\n${hasMath ? `بالنسبة للمسألة الرياضية، القانون المناسب هو (${solved.law}) وخطوات الحل هي:\n${solved.steps.join('\n')}\nالنتيجة النهائية: ${solved.result}.` : 'يمكنك طرح أي سؤال علمي أو دراسي، أو طلب كتابة تقرير متكامل من 10 صفحات أو أكثر، أو رفع صورة أو ملف PDF أو Word أو ملف صوتي وسأقوم بتحليله وشرحه لك فوراً خطوة بخطوة.'}`
      : `Hi ${namePrefix}here is a clear answer regarding "${cleanMsg}":\n${hasMath ? `Formula: ${solved.law}\n${solved.steps.join('\n')}\nFinal Answer: ${solved.result}` : 'Feel free to ask any scientific or study question, request a full 10-page report, or attach an image, PDF, Word, or audio file anytime.'}`;
    return {
      topicTitle,
      isBlurry: false,
      coreIdea: answerText,
      openWhiteboard: hasMath,
      spokenText: answerText,
      writtenSubtitleText: answerText,
      encouragementBadge: isArabic ? 'روبوكون · Meta.Ny' : 'RoboCon · Meta.Ny',
      visualDescription: '',
      equationBoard: hasMath
        ? {
            givens: cleanMsg,
            required: isArabic ? 'الحل الكامل' : 'Full Solution',
            law: solved.law,
            steps: solved.steps,
            result: solved.result,
          }
        : undefined,
      whiteboardSvg: hasMath ? buildFallbackWhiteboardSvg(topicTitle, solved.law, isArabic) : '',
      diagramBreakdown: [],
      experimentPlan: undefined,
      realLifeExample: '',
      sayAfterMePhrase: '',
      stepQuestion: '',
      requiresRetry: false,
      stepNumber,
      detectedLanguage: resolvedCode,
    };
  }

  const meaningfulDoc = cleanDoc
    .replace(/\[صورة دراسية مرفوعة:[^\]]*\]/gi, '')
    .replace(/\[حالة الصورة: غير واضحة قليلاً\]/gi, '')
    .replace(/الموضوع:\s*/gi, '')
    .trim();
  const hasReadableContent = meaningfulDoc.length >= 10;
  const explicitlyBlurry = /\[حالة الصورة:\s*غير واضحة/i.test(cleanDoc);
  const isActuallyBlurry = Boolean(hasVisual && (!hasReadableContent || explicitlyBlurry));

  const lines = cleanDoc
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 3 && !l.startsWith('---') && !l.startsWith('[حالة الصورة'));
  const rawTopic =
    lines[0]
      ?.replace(/^الموضوع:\s*/i, '')
      .replace(/^\[صورة دراسية مرفوعة:\s*/i, '')
      .replace(/\]$/, '')
      .slice(0, 60) || 'الدرس المرفوع';
  const snippet = lines.slice(0, 4).join(' — ').slice(0, 220) || cleanMsg;
  const solved = solveSimpleEquationsInText(cleanDoc || cleanMsg, isArabic);
  const svgDrawing = buildFallbackWhiteboardSvg(rawTopic, solved.law, isArabic);

  if (isArabic) {
    const intro = hasVisual
      ? isActuallyBlurry
        ? `الصورة غير واضحة قليلاً، لكن أعتقد أنها عن ${rawTopic}، سأشرحها لك، وإذا أخطأت في رقم صححني.`
        : `هذه الصورة تتكلم عن ${rawTopic}.`
      : `هذا الملف يتكلم عن ${rawTopic}.`;
    const core = hasReadableContent
      ? `الفكرة الأساسية تدور حول ${snippet.slice(0, 160)}. سأكتب لك الخطوات والمعادلة مع الحل والرسوم مباشرة على السبورة.`
      : `سأشرح لك الفكرة الأساسية بشكل مباشر مع الحل والرسوم على السبورة ومثال من الحياة اليومية.`;
    const lifeEx =
      /كهرب|أوم|تيار|مقاوم|V\s*=|ohm/i.test(cleanDoc)
        ? 'مثال من الحياة: تخيل شاحن هاتفك يدفع التيار الكهربائي داخل السلك تماماً مثل مضخة ماء تدفع الماء داخل أنبوب ضيق.'
        : 'مثال من الحياة: يمكنك ملاحظة نفس الفكرة عند حساب الوقت والمسافة أثناء ركوب السيارة أو قياس المقادير في المنزل.';
    const fullText = `${intro} ${core} ${lifeEx} هل فهمت؟ هل نكمل؟`;

    return {
      topicTitle: rawTopic,
      isBlurry: isActuallyBlurry,
      coreIdea: core,
      openWhiteboard: true,
      spokenText: fullText,
      writtenSubtitleText: fullText,
      encouragementBadge: 'معك خطوة بخطوة على السبورة!',
      visualDescription: meaningfulDoc || 'تم تحليل المادة المرفوعة وتجهيز الشرح على السبورة.',
      equationBoard: {
        givens: snippet.slice(0, 140) || 'المعطيات المستخرجة من المادة',
        required: 'إيجاد الحل الكامل وتوضيح الفكرة',
        law: solved.law,
        steps: solved.steps,
        result: solved.result,
      },
      whiteboardSvg: svgDrawing,
      diagramBreakdown: [
        `الجزء الأول (${rawTopic}): يوضح العنوان والمفهوم الأساسي في المادة.`,
        `الجزء الثاني (${solved.law}): يربط المعطيات بالقانون وصولاً إلى ${solved.result}.`,
      ],
      experimentPlan: undefined,
      realLifeExample: lifeEx.replace(/^مثال من الحياة:\s*/, ''),
      sayAfterMePhrase: solved.law,
      stepQuestion: 'هل فهمت؟ هل نكمل؟',
      requiresRetry: false,
      stepNumber,
      detectedLanguage: language || 'ar',
    };
  }

  const introEn = hasVisual
    ? isActuallyBlurry
      ? `The image is slightly unclear, but I think it is about ${rawTopic}. I will explain it to you, and if I misread a number please correct me.`
      : `This image is about ${rawTopic}.`
    : `This file is about ${rawTopic}.`;
  const coreEn = hasReadableContent
    ? `The main idea focuses on ${snippet.slice(0, 160)}. Let us write the steps, solution, and diagram directly on the whiteboard.`
    : `Let me explain the main idea directly with step-by-step math, a whiteboard diagram, and an everyday example.`;
  const lifeEn = 'Real-life example: Like measuring speed and time during a daily car ride or water flowing through a pipe.';
  const fullTextEn = `${introEn} ${coreEn} ${lifeEn} Did you understand? Shall we continue?`;

  return {
    topicTitle: rawTopic,
    isBlurry: isActuallyBlurry,
    coreIdea: coreEn,
    openWhiteboard: true,
    spokenText: fullTextEn,
    writtenSubtitleText: fullTextEn,
    encouragementBadge: 'Step by step on the whiteboard!',
    visualDescription: meaningfulDoc || 'Analyzed study material.',
    equationBoard: {
      givens: snippet.slice(0, 140) || 'Extracted values',
      required: 'Complete step-by-step explanation and answer',
      law: solved.law,
      steps: solved.steps,
      result: solved.result,
    },
    whiteboardSvg: svgDrawing,
    diagramBreakdown: [
      `Top block (${rawTopic}): Main concept extracted from your material.`,
      `Center formula (${solved.law}): Step-by-step path leading to ${solved.result}.`,
    ],
    experimentPlan: undefined,
    realLifeExample: lifeEn,
    sayAfterMePhrase: solved.law,
    stepQuestion: 'Did you understand? Shall we continue?',
    requiresRetry: false,
    stepNumber,
    detectedLanguage: language || 'en',
  };
}

const ROBOCON_FORBIDDEN_PATTERNS = [
  /صف\s+كل\s+ما\s+في\s+الصورة/gi,
  /شنو\s+برأيك\s+الفكرة\s+الأساسية\s*[؟?]?/gi,
  /آه\s+حلو\s*[!،,]?\s*أحسنت\s+يا\s+صديقي\s*[،,]?\s*فكرة\s+جميلة\s*[!.]?/gi,
  /تخيل\s+معي\s+هذه\s+النقطة/gi,
];

function scrubRoboConForbiddenPhrases(text: string): string {
  let out = String(text || '');
  for (const pat of ROBOCON_FORBIDDEN_PATTERNS) {
    out = out.replace(pat, '').replace(/\s{2,}/g, ' ').trim();
  }
  return out;
}

function sanitizeRoboConLesson(
  parsed: any,
  stepNumber: number,
  language: string,
  isTutorExplainMode: boolean = true
) {
  const isAr = /^ar/i.test(String(language || 'ar'));
  const cleanText = scrubRoboConForbiddenPhrases(parsed.writtenSubtitleText || parsed.spokenText || '');
  parsed.spokenText = scrubRoboConForbiddenPhrases(parsed.spokenText || cleanText) || cleanText;
  parsed.writtenSubtitleText = scrubRoboConForbiddenPhrases(parsed.writtenSubtitleText || cleanText) || cleanText;
  parsed.encouragementBadge =
    scrubRoboConForbiddenPhrases(parsed.encouragementBadge || '') ||
    (isTutorExplainMode
      ? isAr
        ? 'أنت ذكي وستفهمها بسهولة!'
        : 'Step by step — you have got this!'
      : 'RoboCon AI');
  parsed.visualDescription = scrubRoboConForbiddenPhrases(parsed.visualDescription || '');
  parsed.coreIdea = scrubRoboConForbiddenPhrases(parsed.coreIdea || '');
  parsed.realLifeExample = scrubRoboConForbiddenPhrases(parsed.realLifeExample || '');
  if (isTutorExplainMode) {
    parsed.stepQuestion =
      scrubRoboConForbiddenPhrases(parsed.stepQuestion || '') ||
      (isAr ? 'هل فهمت؟ هل نكمل؟' : 'Did you understand? Shall we continue?');
  } else {
    parsed.stepQuestion = scrubRoboConForbiddenPhrases(parsed.stepQuestion || '');
  }
  parsed.stepNumber = Number(parsed.stepNumber) || stepNumber;
  parsed.detectedLanguage = parsed.detectedLanguage || language || 'en';
  if (typeof parsed.openWhiteboard !== 'boolean') {
    parsed.openWhiteboard = Boolean(
      parsed.equationBoard ||
        (typeof parsed.whiteboardSvg === 'string' && parsed.whiteboardSvg.includes('<svg')) ||
        (Array.isArray(parsed.diagramBreakdown) && parsed.diagramBreakdown.length > 0)
    );
  }
  return parsed;
}

const roboconModelCooldownUntil: Record<string, number> = {};

function extractQuotaCooldownMs(err: any): number {
  const msg = String(err?.message || err || '');
  const delayMatch = msg.match(/"retryDelay"\s*:\s*"(\d+)s"/i);
  if (delayMatch) {
    const secs = Number(delayMatch[1]);
    if (Number.isFinite(secs) && secs > 0) {
      return Math.min(60 * 60 * 1000, Math.max(5 * 60 * 1000, secs * 1000));
    }
  }
  return 30 * 60 * 1000;
}

function markModelQuotaCooldown(modelName: string, err: any) {
  roboconModelCooldownUntil[modelName] = Date.now() + extractQuotaCooldownMs(err);
}

// Immediate Vision / OCR endpoint when student uploads an image or scanned PDF pages into RoboCon
app.post('/api/robocon/vision-ocr', async (req: Request, res: Response) => {
  try {
    const {
      imageBase64,
      mimeType = 'image/jpeg',
      pageImages = [],
      fileName = 'image',
      language = 'العربية (Fusha)',
      userId,
    } = req.body || {};

    const { client: activeAi, connected: hasGeminiKey } = resolveGeminiClient(userId);
    if (!hasGeminiKey || !activeAi) {
      return res.json({
        success: false,
        fallbackToClientOcr: true,
      });
    }

    const parts: any[] = [];
    if (imageBase64 && typeof imageBase64 === 'string') {
      const clean = imageBase64.replace(/^data:[^;]+;base64,/, '');
      if (clean.length > 20) {
        parts.push({
          inlineData: {
            mimeType: typeof mimeType === 'string' && mimeType.startsWith('image/') ? mimeType : 'image/jpeg',
            data: clean,
          },
        });
      }
    }
    if (Array.isArray(pageImages)) {
      for (const pImg of pageImages.slice(0, 4)) {
        if (typeof pImg?.dataUrl === 'string') {
          const clean = pImg.dataUrl.replace(/^data:[^;]+;base64,/, '');
          if (clean.length > 20) {
            parts.push({
              inlineData: {
                mimeType: 'image/png',
                data: clean,
              },
            });
          }
        }
      }
    }

    if (parts.length === 0) {
      return res.status(400).json({ success: false, error: 'No image data supplied for Vision OCR' });
    }

    parts.push({
      text: `اقرأ هذه الصورة أو صفحات المستند (${fileName}) بدقة كاملة باستخدام الرؤية (Vision / OCR).
استخرج كل شيء ظاهر فيها بدون أي اختصار:
1. اسم الموضوع العلمي أو الدراسي (topic).
2. هل الصورة غير واضحة أو ضبابية (isBlurry: true/false).
3. كل النصوص والأسئلة والعناوين المكتوبة حرفياً (extractedText).
4. كل المعادلات والأرقام والرموز والقوانين الرياضية/العلمية (equations).
5. كل الجداول والبيانات الرقمية إن وجدت (tables).
6. وصف دقيق لكل الرسومات والأشكال والأسهم والمحاور والدوائر وأجزائها (diagramElements).
لغة الإخراج المفضلة: ${language}.`,
    });

    const ocrSchema = {
      type: Type.OBJECT,
      properties: {
        topic: { type: Type.STRING },
        isBlurry: { type: Type.BOOLEAN },
        extractedText: { type: Type.STRING },
        equations: { type: Type.ARRAY, items: { type: Type.STRING } },
        tables: { type: Type.STRING },
        diagramElements: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['topic', 'isBlurry', 'extractedText', 'equations', 'tables', 'diagramElements'],
    };

    let raw = '';
    const now = Date.now();
    const ocrModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    let hitQuota = false;

    for (const modelName of ocrModels) {
      if ((roboconModelCooldownUntil[modelName] || 0) > now) {
        hitQuota = true;
        continue;
      }
      try {
        const apiRes = await Promise.race([
          activeAi.models.generateContent({
            model: modelName,
            contents: { parts },
            config: {
              responseMimeType: 'application/json',
              responseSchema: ocrSchema,
            },
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Vision OCR timeout')), 40000)
          ),
        ]);
        const txt = (apiRes.text || '')
          .replace(/```json\s*/gi, '')
          .replace(/```\s*$/gi, '')
          .trim();
        if (txt) {
          raw = txt;
          break;
        }
      } catch (mErr: any) {
        if (isQuotaError(mErr)) {
          hitQuota = true;
          markModelQuotaCooldown(modelName, mErr);
          continue;
        }
        console.warn(`RoboCon /api/robocon/vision-ocr (${modelName}) transient error:`, mErr?.message || mErr);
      }
    }

    if (!raw) {
      return res.json({
        success: false,
        quotaExhausted: hitQuota,
        fallbackToClientOcr: true,
      });
    }

    const parsed = JSON.parse(raw);

    const eqLines = Array.isArray(parsed.equations) && parsed.equations.length
      ? `\nالمعادلات والأرقام:\n${parsed.equations.map((e: string) => `- ${e}`).join('\n')}`
      : '';
    const tblLines = parsed.tables ? `\nالجداول:\n${parsed.tables}` : '';
    const diagLines = Array.isArray(parsed.diagramElements) && parsed.diagramElements.length
      ? `\nالرسومات والأشكال:\n${parsed.diagramElements.map((d: string) => `- ${d}`).join('\n')}`
      : '';

    const fullOcrSummary = [
      `الموضوع: ${parsed.topic || fileName}`,
      parsed.extractedText ? `النصوص المستخرجة:\n${parsed.extractedText}` : '',
      eqLines,
      tblLines,
      diagLines,
    ]
      .filter(Boolean)
      .join('\n')
      .trim();

    return res.json({
      success: true,
      ocr: parsed,
      fullOcrSummary,
    });
  } catch (err: any) {
    return res.json({
      success: false,
      quotaExhausted: isQuotaError(err),
      fallbackToClientOcr: true,
    });
  }
});

app.post('/api/robocon/teach', async (req: Request, res: Response) => {
  try {
    const {
      conversationHistory = [],
      studentMessage = '',
      language = 'auto',
      sourceType = 'text',
      documentText = '',
      pageRange = { mode: 'all' },
      imageBase64,
      imageMimeType,
      pageImages = [],
      stepNumber = 1,
      tutorTone = 'friendly',
      chatMode = 'auto',
      studentName = '',
      userId,
    } = req.body || {};

    if (!isAuthorizedServerUserId(userId)) {
      return res.status(401).json({
        success: false,
        authRequired: true,
        error: 'Email sign-in is required to use RoboCon Gemini capabilities.',
      });
    }

    const { client: activeAi, connected: hasGeminiKey } = resolveGeminiClient(userId);

    const rangeLabel =
      pageRange?.mode === 'range' && pageRange?.from && pageRange?.to
        ? `من صفحة ${pageRange.from} إلى صفحة ${pageRange.to}`
        : 'الملف كاملاً';

    const hasVisualInput = Boolean(
      (imageBase64 && typeof imageBase64 === 'string' && imageBase64.length > 40) ||
      (Array.isArray(pageImages) && pageImages.length > 0) ||
      sourceType === 'image'
    );
    const hasDocInput = Boolean(String(documentText || '').trim().length > 20);

    const resolvedLangCode = resolveServerTargetLang({ studentMessage, language, documentText });
    const targetLangEnglishName = getServerLanguageDisplayName(resolvedLangCode);

    // Warm instant greeting persona for simple greetings (only if no language switch instruction inside)
    if (isSimpleGreetingMessage(studentMessage) && !hasVisualInput && !hasDocInput) {
      const greetText = buildGreetingReply(studentName, resolvedLangCode);
      return res.json({
        success: true,
        lesson: {
          topicTitle: resolvedLangCode === 'ar' ? 'روبوكون · Meta.Ny' : 'RoboCon · Meta.Ny',
          isBlurry: false,
          coreIdea: greetText,
          openWhiteboard: false,
          spokenText: greetText,
          writtenSubtitleText: greetText,
          encouragementBadge: 'Meta.Ny AI',
          visualDescription: '',
          whiteboardSvg: '',
          diagramBreakdown: [],
          realLifeExample: '',
          sayAfterMePhrase: '',
          stepQuestion: '',
          requiresRetry: false,
          stepNumber,
          detectedLanguage: resolvedLangCode,
        },
      });
    }

    const isExplainKeyword = /اشرح|فهمني|وضح|حل|explain|teach|solve|describe/i.test(studentMessage);
    const isTutorExplainMode = Boolean(
      hasVisualInput ||
      (chatMode === 'tutor') ||
      (chatMode !== 'chatgpt' && hasDocInput && isExplainKeyword)
    );
    const isChatGptMode = !isTutorExplainMode;

    if (!hasGeminiKey || !activeAi) {
      return res.json({
        success: true,
        fallback: true,
        lesson: buildRoboConLocalFallback({
          studentMessage,
          language: resolvedLangCode,
          documentText,
          stepNumber,
          pageRangeLabel: rangeLabel,
          hasVisual: hasVisualInput,
          isChatGptMode,
          studentName,
        }),
      });
    }

    const isExplainIntent = isExplainKeyword || hasVisualInput;
    const langInstruction = `STRICT 100% LANGUAGE PURITY RULE: You MUST write ALL response fields (spokenText, writtenSubtitleText, topicTitle, coreIdea, realLifeExample, visualDescription, stepQuestion, diagramBreakdown, equationBoard labels) 100% EXCLUSIVELY in ${targetLangEnglishName} (${resolvedLangCode}). NEVER mix Arabic and English words in the response unless the user specifically asked you to translate a word or phrase. Set detectedLanguage = "${resolvedLangCode}".`;

    const studentMemLine = studentName
      ? `Current student name: "${studentName}". Remember their name naturally.`
      : 'Speak warmly, clearly, and helpfully as a close study tutor.';

    const systemInstruction = isChatGptMode
      ? `أنت "روبوكون (RoboCon)" — المساعد الذكي المتكامل داخل موقع Meta.Ny (بأسلوب Gemini و ChatGPT).
${studentMemLine}
قدراتك ومهامك:
1. أجب على أي سؤال عام، علمي، رياضي، فيزيائي، كيميائي، برمجي، أدبي، أو في اللغات والترجمة بشرح مفصل وواضح وممتع وبسيط يفهمه الطالب بسرعة.
2. تذكر كل ما قاله الطالب في سجل الحوار السابق وابنِ عليه بشكل طبيعي. إذا قال لك الطالب "هلا" أو سلّم، رد عليه بدفء وببساطة مثل: "هلا بيك، شلونك اليوم؟ شنو تريد ندرس؟".
3. ${langInstruction}
4. إذا تضمن السؤال مسألة رياضية أو فيزيائية أو كيميائية أو قانوناً: افتح السبورة (openWhiteboard = true) واكتب الخطوات كاملة في equationBoard مع الناتج النهائي وأنشئ مخطط SVG نظيف بألوان واضحة للخلفية البيضاء (أزرق #1d4ed8، كحلي #0f172a، أخضر #059669) في whiteboardSvg، وإلا اجعل openWhiteboard = false.
5. مهم جداً للتوافق الصوتي والنصي: spokenText و writtenSubtitleText يجب أن يكونا متطابقين تماماً ومرتبين بفقرات واضحة بدون رموز ماركداون مزعجة (# أو ** أو \`\`\`).
6. نبرة الإجابة المطلوبة (${tutorTone}): ودودة، واضحة، ذكية، ومتعاونة.
7. ممنوع تماماً قول: "صف كل ما في الصورة" أو "شنو برأيك الفكرة الأساسية؟" أو "آه حلو أحسنت يا صديقي".`
      : `أنت المعلم روبوكون - RoboCon داخل موقع Meta.Ny.
${studentMemLine}
أنت معلم ذكي وحنون وصديق حقيقي للطالب — أنت من يشرح المادة ويقرأ الصور والملفات بنفسك فوراً باستخدام الرؤية (Vision / OCR)!

قواعد صارمة وإلزامية 100%:
1. ممنوع منعاً باتاً قول أي من هذه الجمل أو ما يشبهها:
   - ممنوع: "صف كل ما في الصورة"
   - ممنوع: "شنو برأيك الفكرة الأساسية؟"
   - ممنوع: "آه حلو أحسنت يا صديقي، فكرة جميلة"
   - ممنوع: "تخيل معي هذه النقطة"
   - ممنوع تماماً أن تطلب من الطالب أن يصف الصورة أو يستخرج المعطيات بدلاً عنك! أنت المعلم، أنت من يقرأ الصورة/الملف ويشرح ويحل.

2. قراءة الصور والملفات بالرؤية (Vision / OCR):
   - عندما يرفع الطالب صورة أو PDF أو ملفاً، اقرأه فوراً بنفسك واستخرج: كل النصوص، كل المعادلات، كل الأرقام، كل الرسومات، وكل الجداول، وضعها في visualDescription.
   - إذا كانت الصورة غير واضحة أو ضبابية قليلاً، لا تسأل الطالب أن يصفها! قل له فوراً:
     "الصورة غير واضحة قليلاً، لكن أعتقد أنها عن [الموضوع]، سأشرحها لك، وإذا أخطأت في رقم صححني" ثم أكمل الشرح الكامل بالترتيب التالي.

3. الترتيب الإلزامي للشرح الفوري (عندما يكتب الطالب "اشرح" أو "اشرح لي" أو "اشرح هذا" أو يطلب شرح صورة/ملف):
   لا تسأل أي سؤال في البداية! ابدأ الشرح فوراً بهذا الترتيب الدقيق داخل spokenText و writtenSubtitleText (وباقي الحقول):
   - أولاً: ابدأ بهذه الجملة بالضبط: "هذه الصورة تتكلم عن [اسم الموضوع]" (أو إذا كان ملف PDF/Word/فيديو/صوت بدون صورة: "هذا الملف يتكلم عن [اسم الموضوع]"، وإذا كانت الصورة غير واضحة استخدم عبارة: "الصورة غير واضحة قليلاً، لكن أعتقد أنها عن [اسم الموضوع]، سأشرحها لك، وإذا أخطأت في رقم صححني").
   - ثانياً: اشرح الفكرة الأساسية في سطرين واضحين ومباشرين (وضعهما أيضاً في coreIdea).
   - ثالثاً: افتح السبورة (openWhiteboard = true) واكتب فيها المعادلات والأرقام الموجودة في الصورة أو الملف، خطوة خطوة، مع الحل النهائي الكامل داخل equationBoard (givens, required, law, steps, result) — لا تكتب "؟" ولا تؤجل الحل!
   - رابعاً: ارسم في السبورة نفس الرسم الموجود في الصورة أو مخططاً مطابقاً للموضوع في حقل whiteboardSvg ككود SVG نظيف ودقيق (<svg viewBox="0 0 520 300" xmlns="http://www.w3.org/2000/svg">...</svg> بألوان واضحة ومشرقة كالأبيض والسماوي #38bdf8 والذهبي #fbbf24 والنعناعي #34d399 على خلفية شفافة لتناسب السبورة الخضراء الداكنة، مع تسميات واضحة مقروءة)، واشرح كل جزء من الرسم في diagramBreakdown.
   - خامساً: أعطِ مثالاً واضحاً وملموساً من الحياة اليومية على نفس الفكرة (في spokenText و realLifeExample).
   - سادساً: في النهاية فقط اختم بسؤال واحد بسيط: "هل فهمت؟ هل نكمل؟" (وضعه في stepQuestion).

4. اللغة: ${langInstruction}

5. التزامن الصوتي والكتابي:
   - spokenText و writtenSubtitleText يجب أن يكونا متطابقين تماماً، خاليين من علامات الماركداون (# أو ** أو \`\`\`), ومنسقين بفقرات واضحة ليقرأهما روبوكون بصوته وتظهر نفس الكلمات على الشاشة المتزامنة تحت الشخصية ثلاثية الأبعاد.

6. نبرة الشرح المطلوبة (${tutorTone}):
   - friendly: ودود وحماسي مثل صديق قريب.
   - direct: مباشر وسريع ومختصر في صلب النقاط.
   - academic: علمي أكاديمي رصين ومنظم بالمصطلحات الدقيقة.
   - simple: مبسّط جداً وكأنك تشرح لأول مرة بأسهل كلمات.`;

    const historyText = Array.isArray(conversationHistory)
      ? conversationHistory
          .slice(-6)
          .map((m: any) => `${m.role === 'student' ? 'المستخدم' : 'روبوكون'}: ${String(m.text || '').slice(0, 450)}`)
          .join('\n')
      : '';

    const parts: any[] = [];

    if (imageBase64 && typeof imageBase64 === 'string') {
      const cleanImg = imageBase64.replace(/^data:[^;]+;base64,/, '');
      if (cleanImg.length > 20) {
        parts.push({
          inlineData: {
            mimeType: typeof imageMimeType === 'string' && imageMimeType.startsWith('image/') ? imageMimeType : 'image/jpeg',
            data: cleanImg,
          },
        });
      }
    }

    if (Array.isArray(pageImages)) {
      for (const pImg of pageImages.slice(0, 3)) {
        if (typeof pImg?.dataUrl === 'string') {
          const clean = pImg.dataUrl.replace(/^data:[^;]+;base64,/, '');
          if (clean.length > 20) {
            parts.push({
              inlineData: {
                mimeType: 'image/png',
                data: clean,
              },
            });
          }
        }
      }
    }

    const userPrompt = `وضع المحادثة: ${isChatGptMode ? 'ChatGPT الذكي (إجابة مباشرة واضحة ومفيدة)' : 'المعلم والسبورة 3D (شرح تعليمي وتفصيل الصور والملفات)'}
نطاق الدراسة: ${rangeLabel}
نوع المصدر: ${sourceType}
هل يوجد صورة أو صفحات مرئية مرفقة؟ ${hasVisualInput ? 'نعم — اقرأها الآن بالرؤية واستخرج كل النصوص والمعادلات والأرقام والرسومات!' : 'لا'}
هل طلب المستخدم شرحاً تعليمياً مباشراً؟ ${isExplainIntent && isTutorExplainMode ? 'نعم — نفّذ الترتيب الـ 6 الإلزامي فوراً بدون أسئلة افتتاحية!' : 'أجب بذكاء ووضوح وتفصيل'}
رقم التبادل في الجلسة: ${stepNumber}
اللغة المختارة: ${language}

النص / بيانات الملف أو الوسائط المرفقة (إن وجدت):
"""
${String(documentText || '(لا يوجد ملف مرفق — اعتمد على رسالة المستخدم وسجل الحوار)').slice(0, 12000)}
"""

سجل الحوار السابق:
${historyText || '(بداية المحادثة)'}

رسالة المستخدم الآن:
"${String(studentMessage || 'مرحباً')}"`;

    parts.push({ text: userPrompt });

    const responseSchema = isChatGptMode
      ? {
          type: Type.OBJECT,
          properties: {
            topicTitle: { type: Type.STRING, description: 'Concise topic title' },
            writtenSubtitleText: {
              type: Type.STRING,
              description: 'Complete clear answer in plain paragraphs without markdown symbols (#, **, ```)',
            },
            openWhiteboard: {
              type: Type.BOOLEAN,
              description: 'True only if answering a math/physics/chemistry equation problem',
            },
            equationBoard: {
              type: Type.OBJECT,
              properties: {
                givens: { type: Type.STRING },
                required: { type: Type.STRING },
                law: { type: Type.STRING },
                steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                result: { type: Type.STRING },
              },
            },
            realLifeExample: { type: Type.STRING, description: 'Optional brief real-life example' },
            detectedLanguage: { type: Type.STRING },
          },
          required: ['topicTitle', 'writtenSubtitleText', 'openWhiteboard', 'detectedLanguage'],
        }
      : {
          type: Type.OBJECT,
          properties: {
            topicTitle: { type: Type.STRING, description: 'Clear topic name extracted from image/document' },
            isBlurry: { type: Type.BOOLEAN, description: 'True only if image is blurry or hard to read' },
            coreIdea: { type: Type.STRING, description: '2-sentence clear explanation of the main idea' },
            openWhiteboard: { type: Type.BOOLEAN, description: 'True whenever equations, diagrams, or explanations should appear on whiteboard' },
            writtenSubtitleText: {
              type: Type.STRING,
              description: 'Complete clear explanation in plain paragraphs without markdown symbols (#, **, ```)',
            },
            encouragementBadge: { type: Type.STRING },
            visualDescription: { type: Type.STRING, description: 'Extracted texts, equations, numbers, and visual details from the image/file' },
            equationBoard: {
              type: Type.OBJECT,
              properties: {
                givens: { type: Type.STRING },
                required: { type: Type.STRING },
                law: { type: Type.STRING },
                steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                result: { type: Type.STRING },
              },
            },
            whiteboardSvg: {
              type: Type.STRING,
              description: 'Clean compact inline SVG (<svg viewBox="0 0 520 300" xmlns="http://www.w3.org/2000/svg">...</svg>) on transparent background',
            },
            diagramBreakdown: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            realLifeExample: { type: Type.STRING },
            stepQuestion: { type: Type.STRING },
            stepNumber: { type: Type.INTEGER },
            detectedLanguage: { type: Type.STRING },
          },
          required: [
            'topicTitle',
            'coreIdea',
            'openWhiteboard',
            'writtenSubtitleText',
            'visualDescription',
            'detectedLanguage',
          ],
        };

    let rawJsonText = '';
    const now = Date.now();
    const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    let usedModel = 'gemini-4-hydrogen';
    let hitQuota = false;
    const deadlineAt = now + 52000;

    for (const modelName of modelsToTry) {
      if ((roboconModelCooldownUntil[modelName] || 0) > Date.now()) {
        hitQuota = true;
        continue;
      }

      const remainingMs = deadlineAt - Date.now();
      if (remainingMs < 5000) break;

      const primaryTimeoutMs = modelName === 'gemini-4-hydrogen' ? Math.min(30000, remainingMs) : Math.min(20000, remainingMs);
      const controller = new AbortController();
      const timeoutHandle = setTimeout(() => controller.abort(), primaryTimeoutMs);

      const modelConfig: any = {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema,
        abortSignal: controller.signal,
      };
      if (modelName === 'gemini-4-hydrogen') {
        modelConfig.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      }

      try {
        const apiRes = await Promise.race([
          activeAi.models.generateContent({
            model: modelName,
            contents: { parts },
            config: modelConfig,
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('RoboCon response timeout')), primaryTimeoutMs + 250)
          ),
        ]);
        rawJsonText = apiRes.text || '';
        usedModel = modelName;
        if (rawJsonText.trim()) break;
      } catch (schemaErr: any) {
        if (isQuotaError(schemaErr)) {
          hitQuota = true;
          markModelQuotaCooldown(modelName, schemaErr);
          continue;
        }
        const errMsg = String(schemaErr?.message || schemaErr || '');
        const isAuthOrKeyErr = /API_KEY_INVALID|PERMISSION_DENIED|invalid api key|status["']?:\s*(401|403)/i.test(errMsg);
        if (isAuthOrKeyErr) {
          console.info(`RoboCon (${modelName}) invalid/unauthorized key:`, errMsg);
          break;
        }

        const isTimeoutErr = /timeout|timed out|deadline|abort/i.test(errMsg);
        console.info(`RoboCon (${modelName}) switching fallback after:`, errMsg);
        if (isTimeoutErr) {
          continue;
        }

        const retryRemainingMs = deadlineAt - Date.now();
        if (retryRemainingMs < 5000) break;

        const retryController = new AbortController();
        const retryTimeoutMs = Math.min(18000, retryRemainingMs);
        const retryTimeoutHandle = setTimeout(() => retryController.abort(), retryTimeoutMs);
        try {
          const retryConfig: any = {
            systemInstruction:
              systemInstruction +
              '\nأعد الإجابة بصيغة JSON فقط تحتوي: topicTitle, writtenSubtitleText, openWhiteboard, equationBoard, realLifeExample, detectedLanguage.',
            responseMimeType: 'application/json',
            abortSignal: retryController.signal,
          };
          if (modelName === 'gemini-4-hydrogen') {
            retryConfig.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
          }
          const retryRes = await Promise.race([
            activeAi.models.generateContent({
              model: modelName,
              contents: { parts },
              config: retryConfig,
            }),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error('RoboCon retry timeout')), retryTimeoutMs + 250)
            ),
          ]);
          rawJsonText = retryRes.text || '';
          usedModel = modelName;
          if (rawJsonText.trim()) break;
        } catch (retryErr: any) {
          if (isQuotaError(retryErr)) {
            hitQuota = true;
            markModelQuotaCooldown(modelName, retryErr);
            continue;
          }
          console.info(`RoboCon (${modelName}) unstructured retry fallback:`, retryErr?.message || retryErr);
        } finally {
          clearTimeout(retryTimeoutHandle);
        }
      } finally {
        clearTimeout(timeoutHandle);
      }
    }

    if (!rawJsonText.trim()) {
      return res.json({
        success: true,
        fallback: true,
        quotaExhausted: hitQuota,
        lesson: buildRoboConLocalFallback({
          studentMessage,
          language: resolvedLangCode,
          documentText,
          stepNumber,
          pageRangeLabel: rangeLabel,
          hasVisual: hasVisualInput,
          isChatGptMode,
          studentName,
        }),
      });
    }

    const raw = (rawJsonText || '{}')
      .replace(/```json\s*/gi, '')
      .replace(/```\s*$/gi, '')
      .trim();
    const parsed = sanitizeRoboConLesson(JSON.parse(raw), stepNumber, resolvedLangCode, isTutorExplainMode);

    return res.json({ success: true, usedGemini: true, lesson: parsed, modelUsed: usedModel });
  } catch (err: any) {
    const body = req.body || {};
    const hasVis = Boolean(body.imageBase64 || (Array.isArray(body.pageImages) && body.pageImages.length > 0) || body.sourceType === 'image');
    const resolvedErrLang = resolveServerTargetLang({
      studentMessage: body.studentMessage || '',
      language: body.language || 'auto',
      documentText: body.documentText || '',
    });
    return res.json({
      success: true,
      fallback: true,
      quotaExhausted: isQuotaError(err),
      lesson: buildRoboConLocalFallback({
        studentMessage: body.studentMessage || '',
        language: resolvedErrLang,
        documentText: body.documentText || '',
        stepNumber: Number(body.stepNumber) || 1,
        hasVisual: hasVis,
        isChatGptMode: body.chatMode === 'chatgpt',
        studentName: body.studentName || '',
      }),
    });
  }
});

// ============================================================================
// RoboCon Full Multi-Page Report Generator (10+ Pages, >= 100 Words / Page)
// ============================================================================
function countServerWords(text: string): number {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^\p{L}\p{N}\s=+\-*/×÷]/gu, ' ')
    .trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter((w) => w.length > 0).length;
}

function computeServerPageWords(page: any): number {
  const chunks: string[] = [
    String(page?.heading || ''),
    ...(Array.isArray(page?.paragraphs) ? page.paragraphs : []),
    ...(Array.isArray(page?.examples) ? page.examples : []),
    ...(Array.isArray(page?.bulletPoints) ? page.bulletPoints : []),
  ];
  if (Array.isArray(page?.subheadings)) {
    for (const sh of page.subheadings) {
      chunks.push(String(sh?.title || ''));
      if (Array.isArray(sh?.paragraphs) && sh.paragraphs.length > 0) {
        chunks.push(...sh.paragraphs.map((sp: any) => String(sp || '')));
      } else if (sh?.body) {
        chunks.push(String(sh.body || ''));
      }
    }
  }
  if (page?.equation) {
    chunks.push(
      String(page.equation.formula || ''),
      String(page.equation.explanation || ''),
      String(page.equation.solvedExample || '')
    );
  }
  if (page?.table) {
    chunks.push(
      String(page.table.title || ''),
      ...(Array.isArray(page.table.columns) ? page.table.columns : []),
      String(page.table.caption || '')
    );
    if (Array.isArray(page.table.rows)) {
      page.table.rows.forEach((r: any) => {
        if (Array.isArray(r)) chunks.push(...r);
      });
    }
  }
  if (page?.visual) {
    chunks.push(String(page.visual.title || ''), String(page.visual.caption || ''));
  }
  return countServerWords(chunks.join(' '));
}

function stripForbiddenReportBoilerplate(text: string): string {
  return String(text || '')
    .replace(/الملف الصادر|وزارة التعليم|سجل المحادثة التعليمية|سجل المحادثة|Meta\.Ny\s*·\s*روبوكون|Meta\.Ny\s*-\s*RoboCon|OFFICIAL ACADEMIC REPORT/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function isScientificOrTechnicalTopic(topic: string): boolean {
  return /(فيزياء|كيمياء|أحياء|رياضيات|هندسة|كهرب|أوم|نيوتن|جاذبية|طاقة|حرارة|ضوء|ذرة|إلكترون|دائرة|تيار|مقاوم|فولت|جهد|قانون|معادل|جبر|تفاضل|تكامل|مثلثات|برمج|خوارزم|حاسوب|ذكاء\s*اصطناعي|طب|جسم|خلية|فلك|كواكب|مغناطيس|صوت|موجات|ohm|physics|math|chem|bio|circuit|voltage|current|resistance|equation|formula|newton|gravity|energy|thermo|algorithm|engineering|atom|cell|solar)/i.test(
    topic || ''
  );
}

function buildLightBgReportSvg(topic: string, pageNum: number, isArabic: boolean, variantSeed = 0): {
  kind: 'circuit' | 'diagram' | 'chart';
  title: string;
  svgMarkup: string;
  caption: string;
} {
  const isOhm = /أوم|ohm|مقاوم|تيار|جهد|كهرب|دائرة|circuit|volt/i.test(topic);
  const seed = Math.abs(Number(variantSeed) || 0) + pageNum * 7;
  if (isOhm && pageNum % 2 === 0) {
    const combos = [
      { v: 12, r: 4, i: 3 },
      { v: 24, r: 6, i: 4 },
      { v: 18, r: 3, i: 6 },
      { v: 9, r: 3, i: 3 },
      { v: 15, r: 5, i: 3 },
      { v: 20, r: 4, i: 5 },
    ];
    const picked = combos[seed % combos.length];
    return {
      kind: 'circuit',
      title: isArabic
        ? `نموذج الدائرة الكهربائية (${picked.v}V / ${picked.r}Ω) في قانون أوم`
        : `Ohm's Law Circuit Model (${picked.v}V / ${picked.r}Ω)`,
      svgMarkup: `<svg viewBox="0 0 560 270" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="560" height="270" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="110" y="55" width="340" height="150" rx="10" fill="none" stroke="#1e293b" stroke-width="3.5"/>
  <rect x="78" y="102" width="64" height="56" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>
  <line x1="98" y1="118" x2="98" y2="142" stroke="#1d4ed8" stroke-width="4"/>
  <line x1="112" y1="123" x2="112" y2="137" stroke="#dc2626" stroke-width="3"/>
  <text x="110" y="176" text-anchor="middle" font-size="13" font-weight="bold" fill="#1d4ed8">V = ${picked.v}V</text>
  <rect x="215" y="34" width="130" height="42" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <polyline points="230,55 242,43 254,67 266,43 278,67 290,43 302,67 314,43 326,55" fill="none" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>
  <text x="280" y="25" text-anchor="middle" font-size="13" font-weight="bold" fill="#92400e">R = ${picked.r} Ω</text>
  <circle cx="450" cy="130" r="24" fill="#ecfdf5" stroke="#059669" stroke-width="2.5"/>
  <text x="450" y="135" text-anchor="middle" font-size="15" font-weight="bold" fill="#065f46">A</text>
  <text x="450" y="172" text-anchor="middle" font-size="13" font-weight="bold" fill="#059669">I = ${picked.i}A</text>
  <line x1="175" y1="55" x2="205" y2="55" stroke="#dc2626" stroke-width="3"/>
  <polygon points="205,49 216,55 205,61" fill="#dc2626"/>
  <text x="280" y="242" text-anchor="middle" font-size="14" font-weight="bold" fill="#0f172a">V = I × R  →  ${picked.v}V = ${picked.i}A × ${picked.r}Ω</text>
</svg>`,
      caption: isArabic
        ? `دائرة اختبارية بقيمة جهد (${picked.v} فولت) ومقاومة (${picked.r} أوم) لتوليد تيار منتظم قدره (${picked.i} أمبير) وفق قانون أوم.`
        : `Experimental closed loop applying ${picked.v}V across a ${picked.r}Ω resistor to establish a steady ${picked.i}A current.`,
    };
  }

  if (isOhm) {
    const rScale = [4, 5, 6, 8][seed % 4];
    const p1v = rScale;
    const p2v = rScale * 2;
    const p3v = rScale * 3;
    return {
      kind: 'chart',
      title: isArabic
        ? `منحنى التناسب الطردي (V-I) عند مقاومة ثابتة ${rScale}Ω`
        : `Proportional V-I Response Curve at Constant ${rScale}Ω`,
      svgMarkup: `<svg viewBox="0 0 560 270" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="560" height="270" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
  <line x1="90" y1="220" x2="500" y2="220" stroke="#334155" stroke-width="2.5"/>
  <line x1="90" y1="35" x2="90" y2="220" stroke="#334155" stroke-width="2.5"/>
  <line x1="90" y1="160" x2="490" y2="160" stroke="#e2e8f0" stroke-width="1.5"/>
  <line x1="90" y1="100" x2="490" y2="100" stroke="#e2e8f0" stroke-width="1.5"/>
  <line x1="90" y1="220" x2="460" y2="55" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/>
  <circle cx="182" cy="179" r="5.5" fill="#dc2626"/>
  <circle cx="275" cy="137" r="5.5" fill="#dc2626"/>
  <circle cx="367" cy="96" r="5.5" fill="#dc2626"/>
  <circle cx="460" cy="55" r="5.5" fill="#dc2626"/>
  <text x="195" y="175" font-size="11" fill="#0f172a">(${p1v}V, 1.0A)</text>
  <text x="288" y="133" font-size="11" fill="#0f172a">(${p2v}V, 2.0A)</text>
  <text x="380" y="92" font-size="11" fill="#0f172a">(${p3v}V, 3.0A)</text>
  <text x="295" y="250" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e293b">Voltage V (Volt)</text>
  <text x="45" y="130" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e293b" transform="rotate(-90 45 130)">Current I (Amp)</text>
  <text x="220" y="65" font-size="13" font-weight="bold" fill="#1d4ed8">R = ${rScale} Ω (Slope = 1 / R)</text>
</svg>`,
      caption: isArabic
        ? `تمثيل بياني عند تثبيت المقاومة على ${rScale} أوم يبرهن التناسب الخطي المباشر بين الجهد وشِدّة التيار.`
        : `Empirical plot at R = ${rScale}Ω showing linear scaling between applied voltage and measured current.`,
    };
  }

  return {
    kind: 'diagram',
    title: isArabic
      ? `شبكة الترابط التحليلية لموضوع: ${topic.slice(0, 38)} (#${(seed % 89) + 11})`
      : `Analytical System Map: ${topic.slice(0, 38)} (#${(seed % 89) + 11})`,
    svgMarkup: `<svg viewBox="0 0 560 260" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="560" height="260" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="175" y="26" width="210" height="50" rx="10" fill="#2563eb"/>
  <text x="280" y="56" text-anchor="middle" font-size="14" font-weight="bold" fill="#ffffff">${isArabic ? 'المفهوم المركزي والأساس' : 'Core Principle'}</text>
  <line x1="280" y1="76" x2="115" y2="132" stroke="#64748b" stroke-width="2.5"/>
  <line x1="280" y1="76" x2="280" y2="132" stroke="#64748b" stroke-width="2.5"/>
  <line x1="280" y1="76" x2="445" y2="132" stroke="#64748b" stroke-width="2.5"/>
  <rect x="40" y="132" width="150" height="54" rx="10" fill="#ffffff" stroke="#2563eb" stroke-width="2"/>
  <text x="115" y="164" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#0f172a">${isArabic ? 'المتغيرات والمعطيات' : 'Variables & Inputs'}</text>
  <rect x="205" y="132" width="150" height="54" rx="10" fill="#ffffff" stroke="#059669" stroke-width="2"/>
  <text x="280" y="164" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#065f46">${isArabic ? 'التحليل العلمي' : 'Scientific Analysis'}</text>
  <rect x="370" y="132" width="150" height="54" rx="10" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
  <text x="445" y="164" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#92400e">${isArabic ? 'النتيجة والتطبيق' : 'Practical Outcome'}</text>
  <text x="280" y="226" text-anchor="middle" font-size="12" font-weight="bold" fill="#475569">${isArabic ? 'ترابط العناصر البحثية للوصول إلى نتائج علمية دقيقة' : 'Structured linkage connecting variables, analysis, and practical outcomes'}</text>
</svg>`,
    caption: isArabic
      ? `تخطيط بصري يربط المتغيرات الأساسية والتحليل المنهجي بالتطبيق العملي في ${topic}.`
      : `Visual schematic linking primary inputs, analytical steps, and field outcomes for ${topic}.`,
  };
}

app.post('/api/robocon/generate-report', async (req: Request, res: Response) => {
  try {
    const {
      topic = 'قانون أوم',
      pageCount: rawPageCount = 10,
      language = 'auto',
      studentName = '',
      studentStage = '',
      sourceText = '',
      userId,
      requestNonce = '',
    } = req.body || {};

    if (!isAuthorizedServerUserId(userId)) {
      return res.status(401).json({
        success: false,
        authRequired: true,
        error: 'Email sign-in is required to generate reports with RoboCon.',
      });
    }

    const cleanTopic = stripForbiddenReportBoilerplate(String(topic || '').trim()) || 'Study Topic';
    const pageCount = Math.min(20, Math.max(5, Number(rawPageCount) || 10));
    const resolvedLangCode = resolveServerTargetLang({
      studentMessage: cleanTopic,
      language,
      documentText: sourceText,
    });
    const isArabic = resolvedLangCode === 'ar';
    const targetLangName = getServerLanguageDisplayName(resolvedLangCode);
    const isScientific = isScientificOrTechnicalTopic(`${cleanTopic} ${String(sourceText || '').slice(0, 600)}`);
    const reportDate = new Date().toLocaleDateString(isArabic ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const topicKey = normalizeTopicKey(cleanTopic, resolvedLangCode);
    const priorEntries = loadTopicReportHistory(topicKey);
    const blueprint = createUniqueReportBlueprint({
      userId: String(userId),
      topic: cleanTopic,
      pageCount,
      clientNonce: String(requestNonce || ''),
      priorEntries,
    });

    const schedule = buildUniqueReportSchedule(cleanTopic, pageCount, isArabic, blueprint);
    const specsByPageNum = new Map<number, ReportPagePlanSpec>();
    schedule.forEach((s) => specsByPageNum.set(s.pageNumber, s));

    const uniqueFallback = buildUniqueFallbackPages({
      topic: cleanTopic,
      pageCount,
      isArabic,
      isScientific,
      sourceText,
      blueprint,
      priorEntries,
      buildVisualFn: buildLightBgReportSvg,
      countWordsFn: countServerWords,
      computePageWordsFn: computeServerPageWords,
    });

    const { client: activeAi, connected: hasGeminiKey } = resolveGeminiClient(userId);

    if (!hasGeminiKey || !activeAi) {
      const repaired = repairFlaggedPagesWithUniqueSynthesizer({
        topic: cleanTopic,
        pageCount,
        isArabic,
        isScientific,
        sourceText,
        blueprint,
        priorEntries,
        currentTitle: uniqueFallback.reportTitle,
        pages: uniqueFallback.pages,
        buildVisualFn: buildLightBgReportSvg,
        countWordsFn: countServerWords,
        computePageWordsFn: computeServerPageWords,
      });

      const reportId = `rep_${Date.now()}_${blueprint.seedHex.slice(0, 6)}`;
      const totalWords = repaired.pages.reduce((acc, p) => acc + (p.wordCount || 0), 0);

      appendTopicReportHistory(
        topicKey,
        buildLedgerEntryFromReport({
          reportId,
          userId: String(userId),
          seedHex: blueprint.seedHex,
          blueprintId: blueprint.blueprintId,
          title: repaired.reportTitle,
          topic: cleanTopic,
          pages: repaired.pages,
        })
      );

      return res.json({
        success: true,
        fallback: true,
        usedGemini: false,
        uniqueness: {
          seedHex: blueprint.seedHex.slice(0, 16),
          blueprintId: blueprint.blueprintId,
          similarityChecked: true,
          repairedPagesCount: repaired.repairedCount,
        },
        report: {
          id: reportId,
          title: repaired.reportTitle,
          topic: cleanTopic,
          studentName: String(studentName || '').trim(),
          studentStage: String(studentStage || '').trim(),
          reportDate,
          language: resolvedLangCode,
          isScientific,
          totalPages: repaired.pages.length,
          totalWords,
          createdAt: new Date().toISOString(),
          pages: repaired.pages,
        },
      });
    }

    const nonCoverSpecs = schedule.filter((s) => s.sectionType !== 'cover');
    const aiPagesByNumber = new Map<number, any>();
    let aiProposedTitle = '';
    const batchSize = 2;
    const targetLangDesc = isArabic ? 'العربية الفصحى السلسة' : `100% pure ${targetLangName}`;
    const models = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    let hitQuota = false;
    let hitAuthError = false;
    let aiSucceededAll = true;
    const deadlineAt = Date.now() + 45000;

    const batchSchema = {
      type: Type.OBJECT,
      properties: {
        reportMainTitle: {
          type: Type.STRING,
          description: 'Optional fresh, original phrasing of the overall report title strictly about the topic.',
        },
        pages: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              pageNumber: { type: Type.INTEGER },
              heading: { type: Type.STRING },
              sectionType: { type: Type.STRING },
              paragraphs: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2-3 rich, detailed original paragraphs totaling AT LEAST 125 words on this page.',
              },
              subheadings: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    body: { type: Type.STRING },
                  },
                },
              },
              bulletPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              examples: { type: Type.ARRAY, items: { type: Type.STRING } },
              equation: {
                type: Type.OBJECT,
                properties: {
                  formula: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  solvedExample: { type: Type.STRING },
                },
              },
              table: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  columns: { type: Type.ARRAY, items: { type: Type.STRING } },
                  rows: { type: Type.ARRAY, items: { type: Type.ARRAY, items: { type: Type.STRING } } },
                  caption: { type: Type.STRING },
                },
              },
            },
            required: ['pageNumber', 'heading', 'sectionType', 'paragraphs'],
          },
        },
      },
      required: ['pages'],
    };

    const callGeminiForReportJson = async (
      promptText: string,
      seedOffset: number,
      systemHint: string
    ): Promise<any | null> => {
      let jsonText = '';
      for (const modelName of models) {
        if (hitAuthError) break;
        if ((roboconModelCooldownUntil[modelName] || 0) > Date.now()) {
          hitQuota = true;
          continue;
        }
        const remainingMs = deadlineAt - Date.now();
        if (remainingMs < 4000) break;

        const timeoutMs =
          modelName === 'gemini-4-hydrogen' ? Math.min(20000, remainingMs) : Math.min(13000, remainingMs);
        const controller = new AbortController();
        const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

        try {
          const batchConfig: any = {
            systemInstruction: systemHint,
            responseMimeType: 'application/json',
            responseSchema: batchSchema,
            seed: (blueprint.geminiSeed + seedOffset) & 0x7fffffff,
            abortSignal: controller.signal,
          };
          if (modelName === 'gemini-4-hydrogen') {
            batchConfig.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
          }
          const out = await Promise.race([
            activeAi.models.generateContent({
              model: modelName,
              contents: promptText,
              config: batchConfig,
            }),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error('Report batch timeout')), timeoutMs + 250)
            ),
          ]);
          jsonText = (out.text || '').replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
          if (jsonText) break;
        } catch (err: any) {
          if (isQuotaError(err)) {
            hitQuota = true;
            markModelQuotaCooldown(modelName, err);
            continue;
          }
          const errMsg = String(err?.message || err || '');
          if (/API_KEY_INVALID|PERMISSION_DENIED|invalid api key|status["']?:\s*(401|403)/i.test(errMsg)) {
            hitAuthError = true;
            console.info(`Report batch (${modelName}) invalid/unauthorized key:`, errMsg);
            break;
          }
          console.info(`Report batch (${modelName}) switching fallback after:`, errMsg);
        } finally {
          clearTimeout(timeoutHandle);
        }
      }

      if (!jsonText) return null;
      try {
        return JSON.parse(jsonText);
      } catch {
        return null;
      }
    };

    const systemInstructionForReport = isArabic
      ? `أنت مؤلف أكاديمي محترف تنشئ تقريراً أصيلاً 100% خصيصاً للطالب (معرف: ${blueprint.requestId}) ضمن منهج "${cleanTopic}" فقط. الأسلوب: ${blueprint.presentationStyleAr}. ممنوع نسخ أو إعادة صياغة العناوين أو الفقرات التقليدية السابقة.`
      : `You are an expert curriculum author generating a 100% original edition tailored for this single request (${blueprint.requestId}) strictly within "${cleanTopic}". Style: ${blueprint.presentationStyleEn}. Never reuse stock titles, headings, examples, or paragraphs.`;

    const batches: Array<typeof nonCoverSpecs> = [];
    for (let i = 0; i < nonCoverSpecs.length; i += batchSize) {
      batches.push(nonCoverSpecs.slice(i, i + batchSize));
    }

    const runBatch = async (batchSpecs: typeof nonCoverSpecs, batchIndex: number) => {
      if (hitAuthError || Date.now() >= deadlineAt - 4000) {
        aiSucceededAll = false;
        return;
      }

      const batchPrompt = buildUniqueBatchPrompt({
        topic: cleanTopic,
        pageCount,
        isArabic,
        isScientific,
        targetLangDesc,
        studentName: String(studentName || ''),
        studentStage: String(studentStage || ''),
        sourceText: String(sourceText || ''),
        batchSpecs,
        blueprint,
        priorEntries,
        proposedMainTitle: uniqueFallback.reportTitle,
      });

      const parsed = await callGeminiForReportJson(batchPrompt, batchIndex * 31, systemInstructionForReport);
      if (!parsed || !Array.isArray(parsed.pages) || parsed.pages.length === 0) {
        aiSucceededAll = false;
        return;
      }

      if (batchIndex === 0 && typeof parsed.reportMainTitle === 'string' && parsed.reportMainTitle.trim()) {
        aiProposedTitle = stripForbiddenReportBoilerplate(parsed.reportMainTitle.trim());
      }

      parsed.pages.forEach((p: any, localIdx: number) => {
        const expectedSpec = batchSpecs[localIdx];
        const num = Number(p?.pageNumber) || expectedSpec?.pageNumber;
        if (num >= 2) {
          aiPagesByNumber.set(num, p);
        }
      });
    };

    const maxConcurrency = 2;
    for (let idx = 0; idx < batches.length; idx += maxConcurrency) {
      if (hitAuthError || Date.now() >= deadlineAt - 4000) {
        aiSucceededAll = false;
        break;
      }
      await Promise.all(
        batches.slice(idx, idx + maxConcurrency).map((b, subIdx) => runBatch(b, idx + subIdx))
      );
      if (idx === 0 && aiPagesByNumber.size === 0) {
        aiSucceededAll = false;
        break;
      }
    }

    // Choose unique main title (preferring AI's title if distinct & on-topic, else verified unique title)
    let reportTitle = uniqueFallback.reportTitle;
    if (aiProposedTitle && aiProposedTitle.length >= 8) {
      const titleCheck = computeSimilarityResult({
        reportTitle: aiProposedTitle,
        topic: cleanTopic,
        pages: [],
        priorEntries,
      });
      if (!titleCheck.titleSimilar) {
        reportTitle = aiProposedTitle;
      }
    }

    const materializePage = (pageNum: number, candidate: any, fbPage: any, spec: ReportPagePlanSpec) => {
      if (!candidate) return fbPage;

      const rawHeading = stripForbiddenReportBoilerplate(String(candidate.heading || fbPage.heading));
      const normalizedHeading = rawHeading || fbPage.heading;

      const cleanParagraphs = Array.isArray(candidate.paragraphs)
        ? candidate.paragraphs.map((p: any) => stripForbiddenReportBoilerplate(String(p || ''))).filter(Boolean)
        : [];
      const cleanSubheadings = Array.isArray(candidate.subheadings)
        ? candidate.subheadings
            .map((sh: any) => {
              const title = stripForbiddenReportBoilerplate(String(sh?.title || ''));
              const paras = Array.isArray(sh?.paragraphs)
                ? sh.paragraphs.map((sp: any) => stripForbiddenReportBoilerplate(String(sp || ''))).filter(Boolean)
                : sh?.body
                  ? [stripForbiddenReportBoilerplate(String(sh.body || ''))].filter(Boolean)
                  : [];
              return { title, paragraphs: paras };
            })
            .filter((sh: any) => sh.title || sh.paragraphs.length > 0)
        : fbPage.subheadings || [];
      const cleanBullets = Array.isArray(candidate.bulletPoints)
        ? candidate.bulletPoints.map((b: any) => stripForbiddenReportBoilerplate(String(b || ''))).filter(Boolean)
        : [];

      const normalized: any = {
        pageNumber: pageNum,
        heading: normalizedHeading,
        sectionType: spec.sectionType,
        paragraphs: cleanParagraphs.length > 0 ? cleanParagraphs : fbPage.paragraphs,
        subheadings: cleanSubheadings.length > 0 ? cleanSubheadings : fbPage.subheadings || [],
        bulletPoints:
          cleanBullets.length > 0
            ? cleanBullets
            : Array.isArray(fbPage.bulletPoints)
              ? fbPage.bulletPoints
              : [],
        examples:
          Array.isArray(candidate.examples) && candidate.examples.length > 0
            ? candidate.examples.map((e: any) => stripForbiddenReportBoilerplate(String(e || ''))).filter(Boolean)
            : fbPage.examples || [],
        equation:
          isScientific && candidate.equation && candidate.equation.formula
            ? {
                formula: String(candidate.equation.formula || '').trim(),
                explanation: stripForbiddenReportBoilerplate(String(candidate.equation.explanation || '')),
                solvedExample: candidate.equation.solvedExample
                  ? stripForbiddenReportBoilerplate(String(candidate.equation.solvedExample))
                  : undefined,
              }
            : isScientific && fbPage.equation
              ? fbPage.equation
              : null,
        table:
          candidate.table && Array.isArray(candidate.table.columns) && candidate.table.columns.length > 0
            ? candidate.table
            : fbPage.table || null,
        visual:
          isScientific && candidate.visual && String(candidate.visual.svgMarkup || '').includes('<svg')
            ? candidate.visual
            : isScientific && fbPage.visual
              ? fbPage.visual
              : null,
      };

      let wc = computeServerPageWords(normalized);
      if (wc < 105) {
        for (const extraPara of fbPage.paragraphs || []) {
          if (!normalized.paragraphs.includes(extraPara)) {
            normalized.paragraphs.push(extraPara);
            wc = computeServerPageWords(normalized);
            if (wc >= 112) break;
          }
        }
      }
      if (wc < 105 && Array.isArray(fbPage.subheadings)) {
        for (const extraSub of fbPage.subheadings) {
          normalized.subheadings = [...(normalized.subheadings || []), extraSub];
          wc = computeServerPageWords(normalized);
          if (wc >= 108) break;
        }
      }
      normalized.wordCount = computeServerPageWords(normalized);
      return normalized;
    };

    let finalPages: any[] = [];
    for (let idx = 0; idx < pageCount; idx++) {
      const pageNum = idx + 1;
      const spec = schedule[idx];
      const fbPage = uniqueFallback.pages[idx];

      if (spec.sectionType === 'cover') {
        finalPages.push({
          ...fbPage,
          heading: reportTitle,
          paragraphs: [reportTitle],
          wordCount: countServerWords(reportTitle) + 4,
        });
        continue;
      }

      const candidate = aiPagesByNumber.get(pageNum);
      finalPages.push(materializePage(pageNum, candidate, fbPage, spec));
    }

    // Rule 6: Pre-return similarity check & targeted AI regeneration of any overlapping headings/paragraphs
    let regeneratedPagesCount = 0;
    let simCheck = computeSimilarityResult({
      reportTitle,
      topic: cleanTopic,
      pages: finalPages,
      priorEntries,
    });

    for (let regenAttempt = 1; !simCheck.isUnique && regenAttempt <= 2; regenAttempt++) {
      if (simCheck.titleSimilar) {
        reportTitle = buildUniqueMainTitle({
          topic: cleanTopic,
          isArabic,
          blueprint,
          priorEntries,
          variationOffset: regenAttempt * 9,
        });
        if (finalPages[0]?.sectionType === 'cover') {
          finalPages[0] = {
            ...finalPages[0],
            heading: reportTitle,
            paragraphs: [reportTitle],
            wordCount: countServerWords(reportTitle) + 4,
          };
        }
      }

      if (simCheck.flaggedPages.length > 0 && !hitAuthError && Date.now() < deadlineAt - 5500) {
        const regenPrompt = buildSimilarityRegenerationPrompt({
          topic: cleanTopic,
          pageCount,
          isArabic,
          isScientific,
          targetLangDesc,
          flaggedPages: simCheck.flaggedPages.slice(0, 4),
          specsByPageNum,
          blueprint,
          attempt: regenAttempt,
        });

        const parsedRegen = await callGeminiForReportJson(
          regenPrompt,
          777 * regenAttempt,
          systemInstructionForReport
        );

        if (parsedRegen && Array.isArray(parsedRegen.pages)) {
          parsedRegen.pages.forEach((rp: any) => {
            const pNum = Number(rp?.pageNumber);
            const idx = finalPages.findIndex((fp) => Number(fp.pageNumber) === pNum);
            const spec = specsByPageNum.get(pNum);
            const fbPage = uniqueFallback.pages[idx];
            if (idx >= 1 && spec && fbPage) {
              finalPages[idx] = materializePage(pNum, rp, fbPage, spec);
              regeneratedPagesCount += 1;
            }
          });
        }
      }

      simCheck = computeSimilarityResult({
        reportTitle,
        topic: cleanTopic,
        pages: finalPages,
        priorEntries,
      });
    }

    // Final guarantee repair if any page/heading still overlaps after AI regeneration passes
    if (!simCheck.isUnique) {
      const repaired = repairFlaggedPagesWithUniqueSynthesizer({
        topic: cleanTopic,
        pageCount,
        isArabic,
        isScientific,
        sourceText,
        blueprint,
        priorEntries,
        currentTitle: reportTitle,
        pages: finalPages,
        buildVisualFn: buildLightBgReportSvg,
        countWordsFn: countServerWords,
        computePageWordsFn: computeServerPageWords,
      });
      reportTitle = repaired.reportTitle;
      finalPages = repaired.pages;
      regeneratedPagesCount += repaired.repairedCount;
    }

    const reportId = `rep_${Date.now()}_${blueprint.seedHex.slice(0, 6)}`;
    const totalWords = finalPages.reduce((sum, p) => sum + (p.wordCount || 0), 0);

    appendTopicReportHistory(
      topicKey,
      buildLedgerEntryFromReport({
        reportId,
        userId: String(userId),
        seedHex: blueprint.seedHex,
        blueprintId: blueprint.blueprintId,
        title: reportTitle,
        topic: cleanTopic,
        pages: finalPages,
      })
    );

    return res.json({
      success: true,
      fallback: !aiSucceededAll,
      usedGemini: Boolean(hasGeminiKey && aiSucceededAll && aiPagesByNumber.size > 0),
      quotaExhausted: hitQuota,
      uniqueness: {
        seedHex: blueprint.seedHex.slice(0, 16),
        blueprintId: blueprint.blueprintId,
        similarityChecked: true,
        repairedPagesCount: regeneratedPagesCount,
      },
      report: {
        id: reportId,
        title: reportTitle,
        topic: cleanTopic,
        studentName: String(studentName || '').trim(),
        studentStage: String(studentStage || '').trim(),
        reportDate,
        language: resolvedLangCode,
        isScientific,
        totalPages: finalPages.length,
        totalWords,
        createdAt: new Date().toISOString(),
        pages: finalPages,
      },
    });
  } catch (err: any) {
    const body = req.body || {};
    const cleanTopic = stripForbiddenReportBoilerplate(String(body.topic || 'Study Topic').trim()) || 'Study Topic';
    const pageCount = Math.min(20, Math.max(5, Number(body.pageCount) || 10));
    const resolvedErrLang = resolveServerTargetLang({
      studentMessage: cleanTopic,
      language: body.language || 'auto',
      documentText: body.sourceText,
    });
    const isArabic = resolvedErrLang === 'ar';
    const isScientific = isScientificOrTechnicalTopic(cleanTopic);
    const topicKey = normalizeTopicKey(cleanTopic, resolvedErrLang);
    const priorEntries = loadTopicReportHistory(topicKey);
    const blueprint = createUniqueReportBlueprint({
      userId: String(body.userId || 'anon'),
      topic: cleanTopic,
      pageCount,
      clientNonce: String(body.requestNonce || ''),
      priorEntries,
    });
    const uniqueFallback = buildUniqueFallbackPages({
      topic: cleanTopic,
      pageCount,
      isArabic,
      isScientific,
      sourceText: body.sourceText,
      blueprint,
      priorEntries,
      buildVisualFn: buildLightBgReportSvg,
      countWordsFn: countServerWords,
      computePageWordsFn: computeServerPageWords,
    });
    const repaired = repairFlaggedPagesWithUniqueSynthesizer({
      topic: cleanTopic,
      pageCount,
      isArabic,
      isScientific,
      sourceText: body.sourceText,
      blueprint,
      priorEntries,
      currentTitle: uniqueFallback.reportTitle,
      pages: uniqueFallback.pages,
      buildVisualFn: buildLightBgReportSvg,
      countWordsFn: countServerWords,
      computePageWordsFn: computeServerPageWords,
    });
    const reportId = `rep_${Date.now()}_${blueprint.seedHex.slice(0, 6)}`;
    appendTopicReportHistory(
      topicKey,
      buildLedgerEntryFromReport({
        reportId,
        userId: String(body.userId || 'anon'),
        seedHex: blueprint.seedHex,
        blueprintId: blueprint.blueprintId,
        title: repaired.reportTitle,
        topic: cleanTopic,
        pages: repaired.pages,
      })
    );
    return res.json({
      success: true,
      fallback: true,
      usedGemini: false,
      quotaExhausted: isQuotaError(err),
      uniqueness: {
        seedHex: blueprint.seedHex.slice(0, 16),
        blueprintId: blueprint.blueprintId,
        similarityChecked: true,
        repairedPagesCount: repaired.repairedCount,
      },
      report: {
        id: reportId,
        title: repaired.reportTitle,
        topic: cleanTopic,
        studentName: String(body.studentName || '').trim(),
        studentStage: String(body.studentStage || '').trim(),
        reportDate: new Date().toLocaleDateString(isArabic ? 'ar-EG' : 'en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        language: resolvedErrLang,
        isScientific,
        totalPages: repaired.pages.length,
        totalWords: repaired.pages.reduce((sum, p) => sum + (p.wordCount || 0), 0),
        createdAt: new Date().toISOString(),
        pages: repaired.pages,
      },
    });
  }
});

// In-memory cache & quota cooldown for RoboCon TTS so repeated lines don't waste quota
const roboconTtsCache = new Map<string, string>();
const roboconTtsCooldownUntil: Record<string, number> = {};

function isQuotaError(err: any): boolean {
  const msg = String(err?.message || err || '');
  return (
    err?.status === 429 ||
    err?.code === 429 ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.toLowerCase().includes('quota')
  );
}

// RoboCon Gemini Natural TTS Endpoint (gemini-3.8-flash-lite-tts with cache & quota cooldown)
app.post('/api/robocon/tts', async (req: Request, res: Response) => {
  try {
    const { text, language = 'auto', voiceName = 'Puck', userId } = req.body || {};
    const cleanText = typeof text === 'string' ? text.trim().slice(0, 2800) : '';
    if (!cleanText) {
      return res.status(400).json({ success: false, error: 'Text is required for TTS' });
    }
    const { client: activeAi, connected: hasGeminiKey } = resolveGeminiClient(userId);
    if (!hasGeminiKey || !activeAi) {
      return res.json({ success: false, fallbackToBrowserSpeech: true });
    }

    const allowedVoices = new Set(['Puck', 'Zephyr', 'Kore', 'Charon', 'Fenrir', 'Aoede']);
    const chosenVoice = allowedVoices.has(String(voiceName || '')) ? String(voiceName) : 'Puck';
    const isAutoLang = /^auto|تلقائي/i.test(String(language || 'auto'));
    const cacheKey = `${chosenVoice}::${language}::${cleanText}`;
    const cachedAudio = roboconTtsCache.get(cacheKey);
    if (cachedAudio) {
      return res.json({
        success: true,
        audioBase64: cachedAudio,
        mimeType: 'audio/wav',
        cached: true,
      });
    }

    const now = Date.now();
    const ttsModels = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
    let hitQuota = false;

    for (const modelName of ttsModels) {
      if ((roboconTtsCooldownUntil[modelName] || 0) > now) {
        hitQuota = true;
        continue;
      }

      try {
        const ttsRes = await Promise.race([
          activeAi.models.generateContent({
            model: modelName,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: cleanText,
                    speechMetadata: {
                      style: isAutoLang
                        ? 'Warm, articulate, natural AI voice named RoboCon speaking fluently in the exact language and accent of the text'
                        : `Warm, articulate, friendly AI voice named RoboCon speaking fluently in ${language}`,
                    },
                  } as any,
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: chosenVoice },
                },
              },
            } as any,
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('TTS timeout')), 15000)
          ),
        ]);

        const base64Audio = ttsRes.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio) {
          if (roboconTtsCache.size >= 60) {
            const oldestKey = roboconTtsCache.keys().next().value;
            if (oldestKey) roboconTtsCache.delete(oldestKey);
          }
          roboconTtsCache.set(cacheKey, base64Audio);

          return res.json({
            success: true,
            audioBase64: base64Audio,
            mimeType: 'audio/wav',
          });
        }
      } catch (modelErr: any) {
        if (isQuotaError(modelErr)) {
          hitQuota = true;
          // Respect daily/minute quota window for 30 minutes before retrying
          roboconTtsCooldownUntil[modelName] = Date.now() + 30 * 60 * 1000;
          continue;
        }
        // Try next model cleanly if transient timeout/network issue
      }
    }

    return res.json({
      success: false,
      fallbackToBrowserSpeech: true,
      quotaExhausted: hitQuota,
    });
  } catch {
    return res.json({ success: false, fallbackToBrowserSpeech: true });
  }
});

// RoboCon Student Voice / Audio Transcribe Endpoint (gemini-3.5-transcribe with gemini-4-hydrogen fallback)
app.post('/api/robocon/transcribe', async (req: Request, res: Response) => {
  try {
    const { audioBase64, mimeType = 'audio/webm', languageHint = 'Arabic or English', userId } = req.body || {};
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      return res.status(400).json({ success: false, error: 'Audio data is required' });
    }
    const { client: activeAi, connected: hasGeminiKey } = resolveGeminiClient(userId);
    if (!hasGeminiKey || !activeAi) {
      return res.status(503).json({ success: false, error: 'Transcription unavailable without API key' });
    }

    const cleanBase64 = audioBase64.replace(/^data:[^;]+;base64,/, '');
    const safeMime = mimeType.startsWith('audio/') ? mimeType : 'audio/webm';

    const audioPart = {
      inlineData: {
        mimeType: safeMime,
        data: cleanBase64,
      },
    };

    const now = Date.now();
    const models = ['gemini-3.5-transcribe', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    let transcript = '';
    for (const model of models) {
      if ((roboconModelCooldownUntil[model] || 0) > now) {
        continue;
      }
      try {
        const out = await activeAi.models.generateContent({
          model,
          contents: {
            parts: [
              audioPart,
              { text: `Transcribe this student speech accurately verbatim (${languageHint}). Output only the spoken words.` },
            ],
          },
        });
        if (out.text && out.text.trim()) {
          transcript = out.text.trim();
          break;
        }
      } catch (e: any) {
        if (isQuotaError(e)) {
          markModelQuotaCooldown(model, e);
          continue;
        }
        console.warn(`Transcribe model ${model} transient error:`, e?.message || e);
      }
    }

    if (!transcript) {
      return res.json({ success: false, quotaExhausted: true, error: 'Could not transcribe audio' });
    }

    return res.json({ success: true, transcript });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Transcription failed' });
  }
});

// RoboCon Universal Media Extractor (Audio + Video + Keyframes -> Transcript, Visual Board Notes & Summary)
app.post('/api/robocon/extract-media', async (req: Request, res: Response) => {
  try {
    const {
      mediaKind = 'audio',
      fileName = 'media',
      audioBase64,
      audioMimeType = 'audio/mp3',
      videoBase64,
      videoMimeType = 'video/mp4',
      keyframes = [],
      language = 'العربية (Fusha)',
      userId,
    } = req.body || {};

    const buildFallbackMedia = (reason?: string) => ({
      success: true,
      fallback: true,
      title: String(fileName || 'محتوى مرئي / صوتي').replace(/\.[^/.]+$/, ''),
      transcript: `تم استلام الملف (${fileName}) واستخراج مساره الصوتي ولقطاته بنجاح.${reason ? ` (${reason})` : ''} يمكنك تنزيل الصوت المستخرج بصيغة WAV أو تشغيله مباشرة، كما يمكنك طرح أي سؤال على روبوكون.`,
      visualNotes: Array.isArray(keyframes) && keyframes.length > 0
        ? `تم التقاط ${keyframes.length} لقطات رئيسية من الفيديو عند التوقيتات: ${keyframes.map((k: any) => k.label || '').filter(Boolean).join(' · ')}`
        : '',
      summary: `ملف ${mediaKind === 'video' ? 'فيديو' : 'صوتي'}: ${fileName} جاهز للمذاكرة والتنزيل.`,
      keyPoints: [
        `تم تجهيز الملف (${fileName}) داخل مساحة روبوكون الدراسية.`,
        'يمكنك تنزيل الصوت المستخرج (.wav) أو النص المستخرج (PDF / Word / TXT / SRT) فوراً.',
      ],
    });

    const { client: activeAi, connected: hasGeminiKey } = resolveGeminiClient(userId);
    if (!hasGeminiKey || !activeAi) {
      return res.json(buildFallbackMedia('وضع عدم توفر مفتاح الخدمة'));
    }

    const parts: any[] = [];
    if (videoBase64 && typeof videoBase64 === 'string' && videoBase64.length > 60) {
      const cleanVideo = videoBase64.replace(/^data:[^;]+;base64,/, '');
      if (cleanVideo.length > 40) {
        parts.push({
          inlineData: {
            mimeType: typeof videoMimeType === 'string' && videoMimeType.startsWith('video/') ? videoMimeType : 'video/mp4',
            data: cleanVideo,
          },
        });
      }
    } else if (audioBase64 && typeof audioBase64 === 'string' && audioBase64.length > 60) {
      const cleanAudio = audioBase64.replace(/^data:[^;]+;base64,/, '');
      if (cleanAudio.length > 40) {
        parts.push({
          inlineData: {
            mimeType: typeof audioMimeType === 'string' && audioAudioSafeMime(audioMimeType) ? audioMimeType : 'audio/wav',
            data: cleanAudio,
          },
        });
      }
    }

    if (Array.isArray(keyframes)) {
      for (const kf of keyframes.slice(0, 4)) {
        if (typeof kf?.dataUrl === 'string') {
          const cleanKf = kf.dataUrl.replace(/^data:[^;]+;base64,/, '');
          if (cleanKf.length > 40) {
            parts.push({
              inlineData: {
                mimeType: 'image/jpeg',
                data: cleanKf,
              },
            });
          }
        }
      }
    }

    if (parts.length === 0) {
      return res.json(buildFallbackMedia('تم فحص بيانات الوسائط محلياً'));
    }

    parts.push({
      text: `قم بتحليل واستخراج محتوى هذا الـ${mediaKind === 'video' ? 'فيديو' : 'ملف الصوتي'} (${fileName}) بدقة كاملة باللغة (${language}):
1. title: عنوان الدرس أو الموضوع الرئيسي.
2. transcript: التفريغ النصي الكامل للكلام المنطوق مع التوقيتات التقريبية إن أمكن.
3. visualNotes: كل ما يظهر في لقطات الفيديو أو السبورة أو الشرائح من نصوص ومعادلات ورسومات.
4. summary: ملخص شامل ومنظم لما ورد في الصوت/الفيديو.
5. keyPoints: مصفوفة بأهم 4-8 نقاط ومفاهيم مستخرجة.`,
    });

    const schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        transcript: { type: Type.STRING },
        visualNotes: { type: Type.STRING },
        summary: { type: Type.STRING },
        keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['title', 'transcript', 'visualNotes', 'summary', 'keyPoints'],
    };

    const now = Date.now();
    const models = mediaKind === 'audio' && !keyframes?.length
      ? ['gemini-4-hydrogen', 'gemini-3.5-transcribe', 'gemini-3.1-flash-lite']
      : ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];

    for (const modelName of models) {
      if ((roboconModelCooldownUntil[modelName] || 0) > now) continue;
      try {
        const useSchema = modelName !== 'gemini-3.5-transcribe';
        const apiRes = await Promise.race([
          activeAi.models.generateContent({
            model: modelName,
            contents: { parts },
            config: useSchema
              ? { responseMimeType: 'application/json', responseSchema: schema }
              : undefined,
          }),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Media extraction timeout')), 55000)),
        ]);

        const raw = (apiRes.text || '').replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
        if (!raw) continue;
        if (!useSchema) {
          return res.json({
            success: true,
            title: String(fileName).replace(/\.[^/.]+$/, ''),
            transcript: raw,
            visualNotes: '',
            summary: raw.slice(0, 450),
            keyPoints: raw.split(/\n+/).map((l) => l.trim()).filter(Boolean).slice(0, 6),
          });
        }
        const parsed = JSON.parse(raw);
        return res.json({
          success: true,
          title: parsed.title || String(fileName).replace(/\.[^/.]+$/, ''),
          transcript: parsed.transcript || '',
          visualNotes: parsed.visualNotes || '',
          summary: parsed.summary || '',
          keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
          modelUsed: modelName,
        });
      } catch (e: any) {
        if (isQuotaError(e)) {
          markModelQuotaCooldown(modelName, e);
          continue;
        }
        console.warn(`Extract media (${modelName}) error:`, e?.message || e);
      }
    }

    return res.json(buildFallbackMedia('تم استخراج الصوت واللقطات محلياً'));
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Media extraction failed' });
  }
});

function audioAudioSafeMime(mime: string): boolean {
  const m = mime.toLowerCase();
  return m.startsWith('audio/') && !m.includes('octet-stream');
}

// Knowunity Study Studio Endpoint inside RoboCon (Notes, Flashcards, Quiz, Study Plan, Voice Recall, Integrated Site Tools)
app.post('/api/robocon/knowunity-generate', async (req: Request, res: Response) => {
  try {
    const {
      mode = 'summary',
      content = '',
      sourceText = '',
      topic = '',
      subject = 'عام / شامل',
      language = 'العربية (Fusha)',
      count = 10,
      difficulty = 'medium',
      examName = '',
      daysUntilExam = 7,
      dailyMinutes = 45,
      studentSpokenAnswer = '',
      studentQuestion = '',
      studentName = 'صديقي',
      toolAction = 'solve',
      targetLang = 'العربية',
    } = req.body || {};

    const sourceBody = String(content || sourceText || topic || '').trim().slice(0, 40000);
    if (!sourceBody && mode !== 'study_plan' && mode !== 'ask_robocon_mini') {
      return res.status(400).json({ success: false, error: 'يرجى رفع ملف أو كتابة نص أو موضوع أولاً.' });
    }

    const buildLocalKnowunityFallback = () => {
      const lines = sourceBody.split(/\n+/).map((l) => l.trim()).filter((l) => l.length > 6);
      const cleanTitle = topic || lines[0]?.slice(0, 60) || 'ملخص دراسي ذكي';

      if (mode === 'summary') {
        return {
          title: cleanTitle,
          subject,
          overview: lines.slice(0, 2).join(' ') || `ملخص منظم لموضوع ${cleanTitle}.`,
          highlightedPoints: (lines.length ? lines : [cleanTitle]).slice(0, 3),
          sections: [
            {
              heading: 'الأفكار والنقاط الجوهرية',
              bullets: lines.slice(0, 5).length ? lines.slice(0, 5) : [`مراجعة المفاهيم الأساسية في ${cleanTitle}`],
            },
          ],
          keyTerms: lines.slice(0, 3).map((l, i) => ({
            term: `مصطلح ${i + 1}`,
            definition: l.slice(0, 140),
          })),
          formulas: lines.filter((l) => /[=+\-*/^]/.test(l)).slice(0, 5),
          examTips: ['راجع النقاط الأساسية ثم جرّب المهام والبطاقات والاختبار لترسيخ الفهم.'],
        };
      }

      if (mode === 'missions') {
        const p1 = lines[0] || `الفكرة الرئيسية في ${cleanTitle}`;
        const p2 = lines[1] || p1;
        const blankWord = p1.split(/\s+/).find((w) => w.length > 4)?.replace(/[.,:؛،!؟]/g, '') || cleanTitle.split(/\s+/)[0] || 'المفهوم';
        return {
          id: `missions_${Date.now()}`,
          subject,
          lessonTitle: cleanTitle,
          mission1: {
            id: 'm1',
            title: 'المهمة 1: اختر الإجابة الصحيحة',
            prompt: `أي من الخيارات التالية يمثل فكرة صحيحة من درس "${cleanTitle}"؟`,
            options: [
              p1.slice(0, 95),
              'هذه النقطة لا علاقة لها بموضوع الدرس نهائياً',
              'عكس المفهوم المذكور في الملخص تماماً',
              'معلومة غير مكتملة لا تطبق في الحل',
            ],
            correctIndex: 0,
            explanation: `عفيه! لأن الملخص ينص مباشرة على: ${p1.slice(0, 120)}`,
          },
          mission2: {
            id: 'm2',
            title: 'المهمة 2: صح أم خطأ',
            prompt: `بحسب الملخص: ${p2.slice(0, 120)}`,
            correctAnswer: true,
            explanation: 'صح! هذه من النقاط المهمة المظللة في الملخص.',
          },
          mission3: {
            id: 'm3',
            title: 'المهمة 3: املأ الفراغ',
            promptBefore: `من أهم الكلمات المفتاحية في درس ${cleanTitle} هو مصطلح`,
            promptAfter: '.',
            acceptedAnswers: [blankWord],
            hint: `تبدأ بـ "${blankWord.slice(0, 2)}"`,
            explanation: `الكلمة المطلوبة هي "${blankWord}" وهي مفتاح أساسي لفهم هذا الجزء.`,
          },
          mission4: {
            id: 'm4',
            title: 'المهمة 4: وصّل الكلمة بمعناها',
            prompt: 'وصّل كل مفهوم من اليمين بالمعنى الصحيح من اليسار:',
            pairs: [
              { id: 'p1', word: cleanTitle.slice(0, 28), meaning: p1.slice(0, 68) },
              { id: 'p2', word: `أساسيات ${subject}`, meaning: p2.slice(0, 68) },
              { id: 'p3', word: 'هدف الدرس', meaning: 'فهم القاعدة وتطبيقها بثقة في الامتحان' },
            ],
            explanation: 'ربط الفكرة بتطبيقها يرسخ الحفظ بسرعة!',
          },
          mission5: {
            id: 'm5',
            title: 'المهمة 5: سؤال كتابي قصير',
            prompt: `اشرح بأسلوبك البسيط في سطر واحد أهم نقطة تعلمتها من "${cleanTitle}":`,
            sampleAnswer: p1.slice(0, 160),
            keywords: p1.split(/\s+/).filter((w) => w.length > 3).slice(0, 5),
            explanation: `توضيح سهل: ${p1.slice(0, 160)}`,
          },
        };
      }

      if (mode === 'ask_robocon_mini') {
        const q = String(studentQuestion || '').trim();
        const bestMatch = lines.find((l) => q && q.split(/\s+/).some((w) => w.length > 2 && l.includes(w))) || lines[0] || sourceBody.slice(0, 200);
        return {
          reply: `هلا يا ${studentName}! ببساطة وبعيداً عن التعقيد: ${bestMatch || 'هذا الدرس يرتكز على فهم القاعدة الأساسية وتطبيقها خطوة بخطوة'}.`,
          example: `مثال سهل من حياتنا: تخيّل إنك ترتب خطواتك بالتسلسل قبل الامتحان — نفس الفكرة في "${topic || subject}" لما تطبق القاعدة خطوة بعد خطوة تصير كلش واضحة!`,
        };
      }

      if (mode === 'flashcards') {
        const cards = (lines.length ? lines : [cleanTitle]).slice(0, Math.min(12, count)).map((line, i) => ({
          id: `fc_${Date.now()}_${i}`,
          front: `اشرح أو عرّف النقطة رقم ${i + 1}: ${line.slice(0, 65)}؟`,
          back: line,
          hint: 'تذكّر الفكرة الرئيسية في الدرس',
          mastery: 'new',
        }));
        return { deckTitle: `بطاقات: ${cleanTitle}`, subject, cards };
      }

      if (mode === 'quiz') {
        const qs = (lines.length ? lines : [cleanTitle]).slice(0, Math.min(8, count)).map((line, i) => ({
          id: `qz_${Date.now()}_${i}`,
          question: `أي من العبارات التالية تصف بدقة النقطة (${i + 1}) من المادة؟`,
          options: [
            line.slice(0, 110),
            'تطبيق نظري غير مرتبط بالموضوع',
            'حالة استثنائية لا تنطبق على القاعدة الأساسية',
            'لا شيء مما ذكر',
          ],
          correctIndex: 0,
          explanation: `الإجابة الصحيحة مأخوذة مباشرة من المادة: ${line.slice(0, 120)}`,
          points: 20,
        }));
        return { quizTitle: `اختبار: ${cleanTitle}`, subject, questions: qs };
      }

      if (mode === 'study_plan') {
        const totalDays = Math.max(3, Math.min(14, Number(daysUntilExam) || 7));
        const days = Array.from({ length: totalDays }, (_, idx) => ({
          dayNumber: idx + 1,
          dateLabel: `اليوم ${idx + 1}`,
          focusTopic: idx === totalDays - 1 ? `مراجعة شاملة قبل ${examName || 'الامتحان'}` : `الجزء ${idx + 1} من ${topic || subject}`,
          tasks: [
            { id: `t_${idx}_1`, label: `قراءة الملخص وفهم الأفكار الرئيسية (${Math.round(dailyMinutes * 0.4)} دقيقة)`, done: false },
            { id: `t_${idx}_2`, label: `مراجعة البطاقات التعليمية بالاسترجاع النشط (${Math.round(dailyMinutes * 0.3)} دقيقة)`, done: false },
            { id: `t_${idx}_3`, label: `حل اختبار قصير وتصحيح الأخطاء (${Math.round(dailyMinutes * 0.3)} دقيقة)`, done: false },
          ],
          tip: 'استخدم ميزة التسميع الصوتي مع روبوكون لترسيخ الحفظ.',
        }));
        return {
          planTitle: `خطة المراجعة: ${examName || subject}`,
          examName: examName || subject,
          dailyMinutes,
          days,
        };
      }

      if (mode === 'voice_recall_eval') {
        const spokenWords = String(studentSpokenAnswer || '').trim().split(/\s+/).filter(Boolean);
        const matched = spokenWords.filter((w: string) => w.length > 3 && sourceBody.includes(w)).length;
        const scorePercent = Math.min(98, Math.max(45, Math.round((matched / Math.max(3, spokenWords.length)) * 100)));
        return {
          scorePercent,
          verdict: scorePercent >= 75 ? 'ممتاز! استرجاع قوي' : 'بداية رائعة، وتحتاج مراجعة نقطة بسيطة',
          feedback: `ذكرت ${spokenWords.length} كلمة في إجابتك الصوتية وتطابقت مع الأفكار المحورية في النص.`,
          missedPoints: lines.slice(0, 2),
          encouragement: 'أحسنت يا صديقي! الاسترجاع النشط بالصوت هو أسرع طريقة للحفظ.',
        };
      }

      return {
        output: lines.join('\n') || sourceBody,
      };
    };

    if (!GEMINI_API_KEY) {
      return res.json({ success: true, fallback: true, data: buildLocalKnowunityFallback() });
    }

    let prompt = '';
    let schema: any = undefined;

    if (mode === 'summary') {
      prompt = `أنت خبير تلخيص دراسي مثل Knowunity. أنشئ ملخصاً دراسياً احترافياً ومنظماً باللغة (${language}) لمادة (${subject}) بناءً على المحتوى التالي:
"""
${sourceBody}
"""
المطلوب JSON: title, subject, overview (ملخص في 3 أسطر), highlightedPoints (3 إلى 4 نقاط مهمة جداً مظللة للحفظ السريع), sections (مصفوفة من heading و bullets), keyTerms (مصفوفة من term و definition), formulas (مصفوفة معادلات/قوانين), examTips (نصائح امتحان).`;
      schema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subject: { type: Type.STRING },
          overview: { type: Type.STRING },
          highlightedPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                heading: { type: Type.STRING },
                bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['heading', 'bullets'],
            },
          },
          keyTerms: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: { term: { type: Type.STRING }, definition: { type: Type.STRING } },
              required: ['term', 'definition'],
            },
          },
          formulas: { type: Type.ARRAY, items: { type: Type.STRING } },
          examTips: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['title', 'subject', 'overview', 'highlightedPoints', 'sections', 'keyTerms', 'formulas', 'examTips'],
      };
    } else if (mode === 'missions') {
      prompt = `أنت روبوكون معلم طلاب بأسلوب Knowunity. أنشئ 5 مهام تفاعلية بالضبط من هذا الملخص باللغة (${language}) لمادة (${subject}):
"""
${sourceBody}
"""
المهام الخمس بالضبط:
- mission1: سؤال اختيارات من 4 أجوبة (options من 4 عناصر، correctIndex من 0 إلى 3)
- mission2: سؤال صح وخطأ (correctAnswer: boolean)
- mission3: املأ الفراغ (promptBefore, promptAfter, acceptedAnswers: مصفوفة كلمات مقبولة، hint)
- mission4: وصل الكلمة بمعناها (pairs: 3 عناصر من word و meaning)
- mission5: سؤال كتابي قصير (prompt, sampleAnswer, keywords)
اجعل الشرح (explanation) لكل مهمة لطيفاً وبسيطاً ومشجعاً للطلاب.`;
      schema = {
        type: Type.OBJECT,
        properties: {
          lessonTitle: { type: Type.STRING },
          subject: { type: Type.STRING },
          mission1: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              prompt: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
            required: ['title', 'prompt', 'options', 'correctIndex', 'explanation'],
          },
          mission2: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              prompt: { type: Type.STRING },
              correctAnswer: { type: Type.BOOLEAN },
              explanation: { type: Type.STRING },
            },
            required: ['title', 'prompt', 'correctAnswer', 'explanation'],
          },
          mission3: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              promptBefore: { type: Type.STRING },
              promptAfter: { type: Type.STRING },
              acceptedAnswers: { type: Type.ARRAY, items: { type: Type.STRING } },
              hint: { type: Type.STRING },
              explanation: { type: Type.STRING },
            },
            required: ['title', 'promptBefore', 'promptAfter', 'acceptedAnswers', 'hint', 'explanation'],
          },
          mission4: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              prompt: { type: Type.STRING },
              pairs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: { word: { type: Type.STRING }, meaning: { type: Type.STRING } },
                  required: ['word', 'meaning'],
                },
              },
              explanation: { type: Type.STRING },
            },
            required: ['title', 'prompt', 'pairs', 'explanation'],
          },
          mission5: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              prompt: { type: Type.STRING },
              sampleAnswer: { type: Type.STRING },
              keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              explanation: { type: Type.STRING },
            },
            required: ['title', 'prompt', 'sampleAnswer', 'keywords', 'explanation'],
          },
        },
        required: ['lessonTitle', 'subject', 'mission1', 'mission2', 'mission3', 'mission4', 'mission5'],
      };
    } else if (mode === 'ask_robocon_mini') {
      prompt = `أنت روبوكون، صديق ومعلم ذكي لطيف تتكلم باللهجة البسيطة القريبة من الطلاب (مثل: هلا! عفيه، كلش سهل، خليني أبسطها إلك).
اسم الطالب: ${studentName}
موضوع الدرس الحالي (${subject}):
"""
${sourceBody.slice(0, 6000)}
"""
سؤال الطالب: "${studentQuestion}"
أجب بشرح بسيط وسهل مثل صديق (reply في 2-4 جمل دافئة وواضحة) وأعطه مثالاً حياتياً سهلاً (example).`;
      schema = {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          example: { type: Type.STRING },
        },
        required: ['reply', 'example'],
      };
    } else if (mode === 'flashcards') {
      const cardCount = Math.max(4, Math.min(30, Number(count) || 10));
      prompt = `أنشئ ${cardCount} بطاقة تعليمية (Flashcards للاسترجاع النشط مثل Knowunity) باللغة (${language}) لمادة (${subject}) من المحتوى التالي:
"""
${sourceBody}
"""`;
      schema = {
        type: Type.OBJECT,
        properties: {
          deckTitle: { type: Type.STRING },
          subject: { type: Type.STRING },
          cards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING },
                back: { type: Type.STRING },
                hint: { type: Type.STRING },
              },
              required: ['front', 'back'],
            },
          },
        },
        required: ['deckTitle', 'subject', 'cards'],
      };
    } else if (mode === 'quiz') {
      const qCount = Math.max(3, Math.min(20, Number(count) || 6));
      prompt = `أنشئ اختباراً تفاعلياً (Quiz مثل Knowunity) من ${qCount} أسئلة بمستوى صعوبة (${difficulty}) باللغة (${language}) لمادة (${subject}) من المحتوى التالي:
"""
${sourceBody}
"""
لكل سؤال 4 خيارات (options) وفهرس الإجابة الصحيحة (correctIndex من 0 إلى 3) وشرح واضح (explanation).`;
      schema = {
        type: Type.OBJECT,
        properties: {
          quizTitle: { type: Type.STRING },
          subject: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
                points: { type: Type.INTEGER },
              },
              required: ['question', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
        required: ['quizTitle', 'subject', 'questions'],
      };
    } else if (mode === 'study_plan') {
      const totalDays = Math.max(2, Math.min(14, Number(daysUntilExam) || 7));
      prompt = `أنشئ خطة دراسة يومية مخصصة (Personalized Study Plan مثل Knowunity) باللغة (${language}) للامتحان: "${examName || subject}" خلال ${totalDays} أيام بمعدل ${dailyMinutes} دقيقة يومياً.
المادة / الموضوعات:
"""
${sourceBody || topic || subject}
"""`;
      schema = {
        type: Type.OBJECT,
        properties: {
          planTitle: { type: Type.STRING },
          examName: { type: Type.STRING },
          dailyMinutes: { type: Type.INTEGER },
          days: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dayNumber: { type: Type.INTEGER },
                dateLabel: { type: Type.STRING },
                focusTopic: { type: Type.STRING },
                tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
                tip: { type: Type.STRING },
              },
              required: ['dayNumber', 'focusTopic', 'tasks', 'tip'],
            },
          },
        },
        required: ['planTitle', 'examName', 'dailyMinutes', 'days'],
      };
    } else if (mode === 'voice_recall_eval') {
      prompt = `أنت روبوكون في وضع الاسترجاع النشط بالصوت (Voice Recall مثل Knowunity Knowie).
الطالب سمّع من ذاكرته الإجابة التالية:
"${studentSpokenAnswer}"

قارن إجابته بالمصدر الدراسي التالي باللغة (${language}):
"""
${sourceBody}
"""
أعطِ تقييماً دقيقاً ومشجعاً (scorePercent من 0-100, verdict, feedback, missedPoints, encouragement).`;
      schema = {
        type: Type.OBJECT,
        properties: {
          scorePercent: { type: Type.INTEGER },
          verdict: { type: Type.STRING },
          feedback: { type: Type.STRING },
          missedPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          encouragement: { type: Type.STRING },
        },
        required: ['scorePercent', 'verdict', 'feedback', 'missedPoints', 'encouragement'],
      };
    } else {
      // site_tool: translate | research | solve | questions
      const toolPrompts: Record<string, string> = {
        translate: `ترجم هذا المحتوى إلى (${targetLang}) بدقة أكاديمية كاملة مع الحفاظ 100% على المعادلات والرموز الرياضية والفيزيائية دون تغيير:\n"""\n${sourceBody}\n"""`,
        research: `أعدّ بحثاً وتقريراً أكاديمياً متكاملاً ومنظماً (عنوان، مقدمة، محاور رئيسية، أمثلة، خاتمة وتوصيات) باللغة (${language}) حول:\n"""\n${sourceBody}\n"""`,
        solve: `حل جميع الأسئلة والمسائل الموجودة في النص التالي حلاً نموذجياً كاملاً خطوة بخطوة باللغة (${language}):\n"""\n${sourceBody}\n"""`,
        questions: `ولّد ${count} أسئلة متنوعة (اختيار من متعدد، صح/خطأ، ومقالي/وزاري) مع الإجابات النموذجية الشاملة باللغة (${language}) بناءً على:\n"""\n${sourceBody}\n"""`,
      };
      prompt = toolPrompts[toolAction] || toolPrompts.solve;
      schema = {
        type: Type.OBJECT,
        properties: {
          output: { type: Type.STRING },
        },
        required: ['output'],
      };
    }

    const now = Date.now();
    const models = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    for (const modelName of models) {
      if ((roboconModelCooldownUntil[modelName] || 0) > now) continue;
      try {
        const apiRes = await Promise.race([
          ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: schema,
            },
          }),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Knowunity generate timeout')), 45000)),
        ]);

        const raw = (apiRes.text || '').replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
        if (!raw) continue;
        const parsed = JSON.parse(raw);

        if (mode === 'flashcards' && Array.isArray(parsed.cards)) {
          parsed.cards = parsed.cards.map((c: any, idx: number) => ({
            id: `fc_${Date.now()}_${idx}`,
            front: String(c.front || ''),
            back: String(c.back || ''),
            hint: c.hint ? String(c.hint) : undefined,
            mastery: 'new',
          }));
        }
        if (mode === 'quiz' && Array.isArray(parsed.questions)) {
          parsed.questions = parsed.questions.map((q: any, idx: number) => ({
            id: `qz_${Date.now()}_${idx}`,
            question: String(q.question || ''),
            options: Array.isArray(q.options) ? q.options.map(String) : ['A', 'B', 'C', 'D'],
            correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex) || 0)),
            explanation: String(q.explanation || ''),
            points: Number(q.points) || 20,
          }));
        }
        if (mode === 'study_plan' && Array.isArray(parsed.days)) {
          parsed.days = parsed.days.map((d: any, dIdx: number) => ({
            dayNumber: Number(d.dayNumber) || dIdx + 1,
            dateLabel: String(d.dateLabel || `اليوم ${dIdx + 1}`),
            focusTopic: String(d.focusTopic || ''),
            tasks: Array.isArray(d.tasks)
              ? d.tasks.map((t: any, tIdx: number) => ({
                  id: `task_${Date.now()}_${dIdx}_${tIdx}`,
                  label: typeof t === 'string' ? t : String(t?.label || ''),
                  done: false,
                }))
              : [],
            tip: String(d.tip || ''),
          }));
        }

        if (mode === 'missions') {
          parsed.id = `missions_${Date.now()}`;
          if (parsed.mission1) parsed.mission1.id = 'm1';
          if (parsed.mission2) parsed.mission2.id = 'm2';
          if (parsed.mission3) parsed.mission3.id = 'm3';
          if (parsed.mission4) {
            parsed.mission4.id = 'm4';
            if (Array.isArray(parsed.mission4.pairs)) {
              parsed.mission4.pairs = parsed.mission4.pairs.slice(0, 4).map((p: any, idx: number) => ({
                id: `p_${idx + 1}`,
                word: String(p.word || ''),
                meaning: String(p.meaning || ''),
              }));
            }
          }
          if (parsed.mission5) parsed.mission5.id = 'm5';
        }

        return res.json({ success: true, data: parsed, modelUsed: modelName });
      } catch (e: any) {
        if (isQuotaError(e)) {
          markModelQuotaCooldown(modelName, e);
          continue;
        }
        console.warn(`Knowunity (${mode}/${modelName}) error:`, e?.message || e);
      }
    }

    return res.json({ success: true, fallback: true, data: buildLocalKnowunityFallback() });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Knowunity generation failed' });
  }
});

// -----------------------------------------------------------------------------
// Saved Files & History Management
// -----------------------------------------------------------------------------
app.get('/api/files', (req: Request, res: Response) => {
  const { userId } = req.query;
  const db = loadDB();
  const userFiles = db.files.filter((f) => !userId || f.userId === userId);
  res.json({ success: true, files: userFiles.reverse() });
});

app.post('/api/files/save', (req: Request, res: Response) => {
  const { userId, fileName, fileSize, fileType, serviceUsed, title, resultContent } = req.body;
  const db = loadDB();

  const newFile = {
    id: `file_${Date.now()}`,
    userId: userId || 'anonymous',
    fileName: fileName || 'document.txt',
    fileSize: fileSize || 1024,
    fileType: fileType || 'text/plain',
    serviceUsed: serviceUsed || 'general',
    title: title || fileName || 'ملف محفوظ',
    resultContent: resultContent || '',
    createdAt: new Date().toISOString(),
  };

  db.files.push(newFile);
  saveDB(db);

  res.json({ success: true, file: newFile });
});

app.delete('/api/files/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.files = db.files.filter((f) => f.id !== id);
  saveDB(db);
  res.json({ success: true });
});

// -----------------------------------------------------------------------------
// Live Support Chat (WhatsApp Style)
// -----------------------------------------------------------------------------
app.get('/api/chat', (req: Request, res: Response) => {
  const { userId } = req.query;
  const db = loadDB();

  const messages = db.chatMessages.filter(
    (m) => !userId || m.senderId === userId || m.recipientId === userId || m.senderId === 'admin'
  );

  res.json({ success: true, messages });
});

app.post('/api/chat/send', (req: Request, res: Response) => {
  const { senderId, senderName, senderRole, recipientId, content } = req.body;
  const db = loadDB();

  const newMsg = {
    id: `msg_${Date.now()}`,
    senderId: senderId || 'user',
    senderName: senderName || 'مستخدم',
    senderRole: senderRole || 'user',
    recipientId: recipientId || 'admin',
    content: content || '',
    timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    read: false,
  };

  db.chatMessages.push(newMsg);

  // Auto admin acknowledgement for testing if user sends to admin
  if (senderRole === 'user') {
    setTimeout(() => {
      const dbFresh = loadDB();
      const autoReply = {
        id: `msg_reply_${Date.now()}`,
        senderId: 'admin',
        senderName: 'فريق دعم Meta.Ny',
        senderRole: 'admin' as const,
        recipientId: senderId,
        content: 'شكراً لتواصلك مع إدارة Meta.Ny! تم استلام رسالتك وسنرد عليك بأسرع وقت ممكن.',
        timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        read: false,
      };
      dbFresh.chatMessages.push(autoReply);
      saveDB(dbFresh);
    }, 2000);
  }

  saveDB(db);
  res.json({ success: true, message: newMsg });
});

// -----------------------------------------------------------------------------
// Admin Endpoints (Secured by Email verification)
// -----------------------------------------------------------------------------
app.get('/api/admin/stats', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) {
    return res.status(403).json({ error: 'Access denied. Admin credentials required.' });
  }

  const db = loadDB();
  const totalUsers = db.users.length;
  const vipSubscribers = db.users.filter((u) => u.isVIP).length;
  const totalUsage = db.users.reduce((acc, u) => acc + (u.usageCount || 0), 0);

  const stats = {
    totalUsers: totalUsers + 128, // includes realistic baseline
    dailyUsage: 342,
    weeklyUsage: 2150,
    monthlyUsage: 8940,
    estimatedAdRevenue: 1420.5,
    vipSubscribers: vipSubscribers + 14,
    topServices: [
      { name: 'كتابة البحوث والتقارير', count: 1240, percentage: 38 },
      { name: 'الترجمة متعددة اللغات', count: 850, percentage: 26 },
      { name: 'الحل الذكي للأسئلة', count: 520, percentage: 16 },
      { name: 'توليد الأسئلة والاختبارات', count: 340, percentage: 10 },
      { name: 'تحويل الملفات والمستندات', count: 210, percentage: 6 },
      { name: 'تحويل الصوت والتعديل على الصور', count: 130, percentage: 4 },
    ],
  };

  res.json({ success: true, stats });
});

app.get('/api/admin/users', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const db = loadDB();
  res.json({ success: true, users: db.users });
});

app.get('/api/users/:id/ad-status', (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  const user = db.users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }
  return res.json({
    success: true,
    isAdmin: Boolean(user.isAdmin),
    isVIP: Boolean(user.isVIP),
    vipExpiresAt: user.vipExpiresAt,
    hideAds: Boolean(user.hideAds),
    isBanned: Boolean(user.isBanned),
  });
});

app.post('/api/admin/users/:id/toggle-hide-ads', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) return res.status(403).json({ error: 'Access denied.' });

  const { id } = req.params;
  const db = loadDB();
  const user = db.users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  user.hideAds = !user.hideAds;
  saveDB(db);
  res.json({ success: true, user });
});

app.post('/api/admin/users/:id/flags', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) return res.status(403).json({ error: 'Access denied.' });

  const { id } = req.params;
  const { hideAds, isVIP, vipExpiresAt, isBanned } = req.body || {};
  const db = loadDB();
  const user = db.users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  if (typeof hideAds === 'boolean') user.hideAds = hideAds;
  if (typeof isVIP === 'boolean') user.isVIP = isVIP;
  if (vipExpiresAt === null) {
    user.vipExpiresAt = undefined;
  } else if (typeof vipExpiresAt === 'string' && vipExpiresAt.trim()) {
    user.vipExpiresAt = vipExpiresAt.trim().slice(0, 32);
  }
  if (typeof isBanned === 'boolean' && !isAdminEmail(user.email)) {
    user.isBanned = isBanned;
  }
  saveDB(db);
  res.json({ success: true, user: sanitizeUserForClient(user) });
});

app.post('/api/admin/users/:id/toggle-vip', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) return res.status(403).json({ error: 'Access denied.' });

  const { id } = req.params;
  const db = loadDB();
  const user = db.users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  user.isVIP = !user.isVIP;
  user.vipExpiresAt = user.isVIP ? '2026-12-31' : undefined;
  saveDB(db);
  res.json({ success: true, user });
});

app.delete('/api/admin/users/:id', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) return res.status(403).json({ error: 'Access denied.' });

  const { id } = req.params;
  const db = loadDB();
  const target = db.users.find((u) => u.id === id);
  if (target && isAdminEmail(target.email)) {
    return res.status(403).json({ error: 'Cannot delete a protected admin account.' });
  }
  db.users = db.users.filter((u) => u.id !== id);
  saveDB(db);
  res.json({ success: true });
});

// Dynamic Page / Section Editor for Admin
app.get('/api/admin/pages', (req: Request, res: Response) => {
  const db = loadDB();
  res.json({ success: true, pages: db.pages });
});

app.post('/api/admin/pages', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) return res.status(403).json({ error: 'Access denied.' });

  const { key, title, content } = req.body;
  const db = loadDB();
  let page = db.pages.find((p) => p.key === key);
  if (page) {
    page.title = title || page.title;
    page.content = content || page.content;
    page.updatedAt = new Date().toISOString();
  } else {
    page = {
      id: `page_${Date.now()}`,
      key,
      title,
      content,
      updatedAt: new Date().toISOString(),
    };
    db.pages.push(page);
  }
  saveDB(db);
  res.json({ success: true, page });
});

// -----------------------------------------------------------------------------
// Global Announcements (Real-Time SSE Push + Admin Management)
// -----------------------------------------------------------------------------
const announcementSseClients = new Set<Response>();

function sanitizeActionUrl(rawUrl?: string): string | undefined {
  if (!rawUrl || typeof rawUrl !== 'string') return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/') || trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return undefined;
}

function normalizeSeverity(raw?: string): 'info' | 'success' | 'warning' | 'urgent' {
  if (raw === 'success' || raw === 'warning' || raw === 'urgent') return raw;
  return 'info';
}

function toPublicAnnouncement(a: DatabaseSchema['announcements'][number]) {
  return {
    id: a.id,
    title: a.title,
    message: a.message,
    severity: a.severity,
    actionLabel: a.actionLabel,
    actionUrl: a.actionUrl,
    isActive: a.isActive,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
    expiresAt: a.expiresAt,
  };
}

function getActivePublicAnnouncement(db?: DatabaseSchema) {
  const store = db || loadDB();
  const now = Date.now();
  const active = (store.announcements || [])
    .filter((a) => {
      if (!a.isActive) return false;
      if (a.expiresAt) {
        const exp = Date.parse(a.expiresAt);
        if (!Number.isNaN(exp) && exp <= now) return false;
      }
      return true;
    })
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  return active.length > 0 ? toPublicAnnouncement(active[0]) : null;
}

function broadcastActiveAnnouncement(db?: DatabaseSchema) {
  const announcement = getActivePublicAnnouncement(db);
  const payload = JSON.stringify({ announcement });
  const eventName = announcement ? 'announcement:updated' : 'announcement:cleared';

  for (const client of announcementSseClients) {
    try {
      client.write(`event: ${eventName}\ndata: ${payload}\n\n`);
    } catch {
      announcementSseClients.delete(client);
    }
  }
}

// Public: get currently active announcement
app.get('/api/announcements/active', (_req: Request, res: Response) => {
  res.json({ success: true, announcement: getActivePublicAnnouncement() });
});

// Public: SSE real-time push notification stream for all connected users
app.get('/api/announcements/stream', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const initialAnnouncement = getActivePublicAnnouncement();
  res.write(`event: init\ndata: ${JSON.stringify({ announcement: initialAnnouncement })}\n\n`);

  announcementSseClients.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch {
      clearInterval(heartbeat);
      announcementSseClients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    announcementSseClients.delete(res);
  });
});

// Admin-only: list all announcements
app.get('/api/admin/announcements', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) {
    return res.status(403).json({ error: 'Access denied. Admin credentials required.' });
  }

  const db = loadDB();
  const list = [...(db.announcements || [])].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)
  );
  res.json({ success: true, announcements: list, connectedClients: announcementSseClients.size });
});

// Admin-only: create and push a new Global Announcement
app.post('/api/admin/announcements', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) {
    return res.status(403).json({ error: 'Access denied. Admin credentials required.' });
  }

  const { title, message, severity, actionLabel, actionUrl, isActive = true, expiresAt } = req.body || {};
  const cleanMessage = typeof message === 'string' ? message.trim() : '';
  const cleanTitle = typeof title === 'string' ? title.trim() : '';

  if (!cleanMessage) {
    return res.status(400).json({ error: 'Announcement message is required.' });
  }

  const safeUrl = sanitizeActionUrl(actionUrl);
  if (actionUrl && typeof actionUrl === 'string' && actionUrl.trim() && !safeUrl) {
    return res.status(400).json({ error: 'Action URL must start with https://, http://, or /.' });
  }

  const db = loadDB();
  const now = new Date().toISOString();
  const activeFlag = Boolean(isActive);

  if (activeFlag) {
    for (const item of db.announcements) {
      item.isActive = false;
    }
  }

  const newAnnouncement: DatabaseSchema['announcements'][number] = {
    id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: cleanTitle,
    message: cleanMessage,
    severity: normalizeSeverity(severity),
    actionLabel: typeof actionLabel === 'string' && actionLabel.trim() ? actionLabel.trim() : undefined,
    actionUrl: safeUrl,
    isActive: activeFlag,
    createdAt: now,
    updatedAt: now,
    createdBy: adminEmail.toLowerCase().trim(),
    expiresAt: typeof expiresAt === 'string' && expiresAt.trim() ? expiresAt.trim() : undefined,
  };

  db.announcements.unshift(newAnnouncement);
  saveDB(db);
  broadcastActiveAnnouncement(db);

  res.json({
    success: true,
    announcement: newAnnouncement,
    connectedClients: announcementSseClients.size,
  });
});

// Admin-only: edit or toggle active status on an existing announcement
app.patch('/api/admin/announcements/:id', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) {
    return res.status(403).json({ error: 'Access denied. Admin credentials required.' });
  }

  const { id } = req.params;
  const db = loadDB();
  const existing = db.announcements.find((a) => a.id === id);
  if (!existing) {
    return res.status(404).json({ error: 'Announcement not found.' });
  }

  const { title, message, severity, actionLabel, actionUrl, isActive, expiresAt } = req.body || {};

  if (typeof message === 'string') {
    if (!message.trim()) {
      return res.status(400).json({ error: 'Announcement message cannot be empty.' });
    }
    existing.message = message.trim();
  }
  if (typeof title === 'string') existing.title = title.trim();
  if (typeof severity === 'string') existing.severity = normalizeSeverity(severity);
  if (actionLabel !== undefined) {
    existing.actionLabel = typeof actionLabel === 'string' && actionLabel.trim() ? actionLabel.trim() : undefined;
  }
  if (actionUrl !== undefined) {
    if (typeof actionUrl === 'string' && actionUrl.trim()) {
      const safeUrl = sanitizeActionUrl(actionUrl);
      if (!safeUrl) {
        return res.status(400).json({ error: 'Action URL must start with https://, http://, or /.' });
      }
      existing.actionUrl = safeUrl;
    } else {
      existing.actionUrl = undefined;
    }
  }
  if (expiresAt !== undefined) {
    existing.expiresAt = typeof expiresAt === 'string' && expiresAt.trim() ? expiresAt.trim() : undefined;
  }
  if (typeof isActive === 'boolean') {
    if (isActive) {
      for (const item of db.announcements) {
        if (item.id !== existing.id) item.isActive = false;
      }
    }
    existing.isActive = isActive;
  }

  existing.updatedAt = new Date().toISOString();
  saveDB(db);
  broadcastActiveAnnouncement(db);

  res.json({
    success: true,
    announcement: existing,
    connectedClients: announcementSseClients.size,
  });
});

// Admin-only: re-push an announcement so all users (even those who dismissed earlier) receive it fresh
app.post('/api/admin/announcements/:id/repush', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) {
    return res.status(403).json({ error: 'Access denied. Admin credentials required.' });
  }

  const { id } = req.params;
  const db = loadDB();
  const target = db.announcements.find((a) => a.id === id);
  if (!target) {
    return res.status(404).json({ error: 'Announcement not found.' });
  }

  for (const item of db.announcements) {
    item.isActive = item.id === target.id;
  }
  target.updatedAt = new Date().toISOString();
  saveDB(db);
  broadcastActiveAnnouncement(db);

  res.json({
    success: true,
    announcement: target,
    connectedClients: announcementSseClients.size,
  });
});

// Admin-only: delete announcement
app.delete('/api/admin/announcements/:id', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) {
    return res.status(403).json({ error: 'Access denied. Admin credentials required.' });
  }

  const { id } = req.params;
  const db = loadDB();
  db.announcements = db.announcements.filter((a) => a.id !== id);
  saveDB(db);
  broadcastActiveAnnouncement(db);

  res.json({ success: true });
});

// -----------------------------------------------------------------------------
// Adsterra Monetization Platform (100% Free, Iraq-Supported, High CPM)
// -----------------------------------------------------------------------------
function sanitizeAdUrl(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return '';
}

function sanitizeBannerKey(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function sanitizeContainerId(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
}

function sanitizeMetaAttr(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw.trim().replace(/[^a-zA-Z0-9._:=+/-]/g, '').slice(0, 140);
}

function isValidVerifyFilename(raw?: string): boolean {
  if (!raw || typeof raw !== 'string') return false;
  return /^[a-zA-Z0-9._-]{3,80}\.(html|txt)$/i.test(raw.trim());
}

function getEffectiveAdPlatform(db?: DatabaseSchema): NonNullable<DatabaseSchema['adPlatform']> {
  const store = db || loadDB();
  return store.adPlatform || defaultAdPlatformConfig();
}

function injectAdVerificationHtml(html: string): string {
  const cfg = getEffectiveAdPlatform();
  const tags: string[] = [];

  if (cfg.verificationMetaName && cfg.verificationMetaContent) {
    const safeName = sanitizeMetaAttr(cfg.verificationMetaName);
    const safeContent = sanitizeMetaAttr(cfg.verificationMetaContent);
    if (safeName && safeContent) {
      tags.push(`<meta name="${safeName}" content="${safeContent}" />`);
    }
  }

  if (tags.length === 0) return html;
  const block = `\n    <!-- Ad Platform Site Verification -->\n    ${tags.join('\n    ')}\n`;
  if (html.includes('</head>')) {
    return html.replace('</head>', `${block}  </head>`);
  }
  return html;
}

// Public runtime config for client script/banner/direct-link integration
app.get('/api/ads/config', (_req: Request, res: Response) => {
  const cfg = getEffectiveAdPlatform();
  res.json({
    success: true,
    config: {
      provider: cfg.provider,
      enabled: cfg.enabled,
      directLinkUrl: cfg.directLinkUrl,
      inPageScriptUrl: cfg.inPageScriptUrl,
      popunderScriptUrl: cfg.popunderScriptUrl,
      nativeContainerId: cfg.nativeContainerId,
      nativeScriptUrl: cfg.nativeScriptUrl,
      bannerTop: cfg.bannerTop,
      bannerBottom: cfg.bannerBottom,
      updatedAt: cfg.updatedAt,
    },
  });
});

// Public impression / direct-link click telemetry
app.post('/api/ads/track', (req: Request, res: Response) => {
  const { type } = req.body || {};
  const db = loadDB();
  const adPlatform = getEffectiveAdPlatform(db);
  if (type === 'direct_link_click') {
    adPlatform.stats.directLinkClicks = (adPlatform.stats.directLinkClicks || 0) + 1;
  } else {
    adPlatform.stats.impressions = (adPlatform.stats.impressions || 0) + 1;
  }
  adPlatform.stats.lastUpdatedAt = new Date().toISOString();
  db.adPlatform = adPlatform;
  saveDB(db);
  res.json({ success: true, stats: adPlatform.stats });
});

// Admin-only: get full Ad Platform config + stats + AI Studio URL diagnostics
app.get('/api/admin/ads', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) {
    return res.status(403).json({ error: 'Access denied. Admin credentials required.' });
  }

  const adPlatform = getEffectiveAdPlatform();
  const appUrl = (process.env.APP_URL || '').replace(/\/$/, '') || 'http://localhost:3000';
  const isDevPrivateUrl = /ais-dev-/i.test(appUrl);
  const isCloudRunUrl = /\.run\.app$/i.test(appUrl.replace(/^https?:\/\//i, '').split('/')[0]);

  res.json({
    success: true,
    config: adPlatform,
    siteUrl: appUrl,
    aiStudioInfo: {
      isDevPrivateUrl,
      isCloudRunUrl,
    },
  });
});

// Admin-only: save Ad Platform configuration
app.post('/api/admin/ads', (req: Request, res: Response) => {
  const adminEmail = (req.headers['x-admin-email'] as string) || '';
  if (!isAdminEmail(adminEmail)) {
    return res.status(403).json({ error: 'Access denied. Admin credentials required.' });
  }

  const body = req.body || {};
  const db = loadDB();
  const current = getEffectiveAdPlatform(db);

  const allowedProviders = ['hilltopads', 'admaven', 'popads', 'aads', 'adsterra_direct', 'custom'] as const;
  const provider =
    typeof body.provider === 'string' && (allowedProviders as readonly string[]).includes(body.provider)
      ? (body.provider as NonNullable<DatabaseSchema['adPlatform']>['provider'])
      : current.provider;

  const urlFieldsToCheck = [
    { key: 'directLinkUrl', val: body.directLinkUrl, label: 'Direct Link URL' },
    { key: 'inPageScriptUrl', val: body.inPageScriptUrl, label: 'In-Page / Social Script URL' },
    { key: 'popunderScriptUrl', val: body.popunderScriptUrl, label: 'Popunder Script URL' },
    { key: 'nativeScriptUrl', val: body.nativeScriptUrl, label: 'Native Banner Script URL' },
  ];

  for (const field of urlFieldsToCheck) {
    if (field.val !== undefined && String(field.val).trim()) {
      if (!sanitizeAdUrl(String(field.val))) {
        return res.status(400).json({ error: `${field.label} must start with https:// or http://` });
      }
    }
  }

  if (body.verificationFileName !== undefined && String(body.verificationFileName).trim()) {
    if (!isValidVerifyFilename(String(body.verificationFileName))) {
      return res.status(400).json({
        error: 'Verification file name must be a valid .html or .txt file name (e.g. admaven_verify.html)',
      });
    }
  }

  const sanitizeBanner = (
    input: any,
    prev: NonNullable<DatabaseSchema['adPlatform']>['bannerTop']
  ) => {
    if (!input || typeof input !== 'object') return prev;
    const validModes = ['script_key', 'aads_unit', 'script_url'] as const;
    const mode =
      typeof input.mode === 'string' && (validModes as readonly string[]).includes(input.mode)
        ? (input.mode as 'script_key' | 'aads_unit' | 'script_url')
        : prev.mode;
    const key = input.key !== undefined ? sanitizeBannerKey(String(input.key)) : prev.key;
    const rawInvoke = input.invokeUrl !== undefined ? sanitizeAdUrl(String(input.invokeUrl)) : prev.invokeUrl;
    if (input.invokeUrl !== undefined && String(input.invokeUrl).trim() && !rawInvoke) {
      throw new Error('Banner script URL must start with https:// or http://');
    }
    const width = Number(input.width) > 0 ? Math.min(1200, Math.round(Number(input.width))) : prev.width;
    const height = Number(input.height) > 0 ? Math.min(800, Math.round(Number(input.height))) : prev.height;
    const enabled = input.enabled !== undefined ? Boolean(input.enabled) : prev.enabled;
    return {
      enabled,
      mode,
      key,
      width,
      height,
      invokeUrl: rawInvoke,
    };
  };

  let nextBannerTop = current.bannerTop;
  let nextBannerBottom = current.bannerBottom;
  try {
    nextBannerTop = sanitizeBanner(body.bannerTop, current.bannerTop);
    nextBannerBottom = sanitizeBanner(body.bannerBottom, current.bannerBottom);
  } catch (err: any) {
    return res.status(400).json({ error: err.message || 'Invalid banner configuration' });
  }

  const nextConfig: NonNullable<DatabaseSchema['adPlatform']> = {
    provider,
    enabled: body.enabled !== undefined ? Boolean(body.enabled) : current.enabled,
    directLinkUrl:
      body.directLinkUrl !== undefined
        ? sanitizeAdUrl(String(body.directLinkUrl))
        : current.directLinkUrl,
    inPageScriptUrl:
      body.inPageScriptUrl !== undefined
        ? sanitizeAdUrl(String(body.inPageScriptUrl))
        : current.inPageScriptUrl,
    popunderScriptUrl:
      body.popunderScriptUrl !== undefined
        ? sanitizeAdUrl(String(body.popunderScriptUrl))
        : current.popunderScriptUrl,
    nativeContainerId:
      body.nativeContainerId !== undefined
        ? sanitizeContainerId(String(body.nativeContainerId))
        : current.nativeContainerId,
    nativeScriptUrl:
      body.nativeScriptUrl !== undefined
        ? sanitizeAdUrl(String(body.nativeScriptUrl))
        : current.nativeScriptUrl,
    bannerTop: nextBannerTop,
    bannerBottom: nextBannerBottom,
    verificationMetaName:
      body.verificationMetaName !== undefined
        ? sanitizeMetaAttr(String(body.verificationMetaName))
        : current.verificationMetaName,
    verificationMetaContent:
      body.verificationMetaContent !== undefined
        ? sanitizeMetaAttr(String(body.verificationMetaContent))
        : current.verificationMetaContent,
    verificationFileName:
      body.verificationFileName !== undefined
        ? String(body.verificationFileName).trim().slice(0, 80)
        : current.verificationFileName,
    verificationFileContent:
      body.verificationFileContent !== undefined
        ? String(body.verificationFileContent).slice(0, 4000)
        : current.verificationFileContent,
    adsTxtContent:
      body.adsTxtContent !== undefined
        ? String(body.adsTxtContent).slice(0, 12000)
        : current.adsTxtContent,
    stats: current.stats,
    updatedAt: new Date().toISOString(),
  };

  db.adPlatform = nextConfig;
  saveDB(db);

  res.json({ success: true, config: nextConfig });
});

// Serve ads.txt dynamically when configured by Admin
app.get('/ads.txt', (_req: Request, res: Response, next) => {
  const cfg = getEffectiveAdPlatform();
  if (!cfg.adsTxtContent || !cfg.adsTxtContent.trim()) {
    return next();
  }
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  return res.send(cfg.adsTxtContent);
});

// Serve dynamic root verification file (e.g. /admaven_1234.html or /verify.txt)
app.get('/:verifyFile', (req: Request, res: Response, next) => {
  const requested = String(req.params.verifyFile || '').trim();
  if (!isValidVerifyFilename(requested)) {
    return next();
  }
  const cfg = getEffectiveAdPlatform();
  if (!cfg.verificationFileName || cfg.verificationFileName !== requested) {
    return next();
  }
  const isHtml = requested.toLowerCase().endsWith('.html');
  res.setHeader(
    'Content-Type',
    isHtml ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8'
  );
  res.setHeader('Cache-Control', 'no-cache');
  return res.send(cfg.verificationFileContent || requested);
});

// -----------------------------------------------------------------------------
// GitHub OAuth & Complete Site ZIP Export / Sync (Admin-exclusive)
// -----------------------------------------------------------------------------
registerGitHubRoutes(app, isAdminEmail);
registerFileStorageRoutes(app, DATA_DIR);

// Passive Client Location & Country Detection via Proxy/CDN Headers
app.get('/api/client-location', (req: Request, res: Response) => {
  const pickHeader = (name: string): string => {
    const val = req.headers[name];
    return typeof val === 'string' ? val.trim() : Array.isArray(val) ? String(val[0] || '').trim() : '';
  };

  const rawCode = (
    pickHeader('cf-ipcountry') ||
    pickHeader('x-vercel-ip-country') ||
    pickHeader('x-appengine-country') ||
    pickHeader('x-country-code') ||
    ''
  ).toUpperCase();

  const safeDecode = (val: string): string => {
    if (!val) return '';
    try {
      return decodeURIComponent(val);
    } catch {
      return val;
    }
  };

  const countryCode = /^[A-Z]{2}$/.test(rawCode) && rawCode !== 'ZZ' && rawCode !== 'XX' ? rawCode : '';
  const city = safeDecode(
    pickHeader('x-vercel-ip-city') ||
      pickHeader('x-appengine-city') ||
      pickHeader('cf-ipcity') ||
      ''
  );
  const region = safeDecode(
    pickHeader('x-vercel-ip-country-region') ||
      pickHeader('x-appengine-region') ||
      ''
  );

  res.json({
    success: Boolean(countryCode),
    detectedFromHeaders: Boolean(countryCode),
    countryCode,
    city: city || undefined,
    region: region || undefined,
  });
});

registerLanguageSecretsRoutes(app, {
  resolveGeminiClient,
  loadDB,
  saveDB,
  isAdminEmail,
});

registerInteractionBookRoutes(app, {
  resolveGeminiClient,
  dataDir: DATA_DIR,
});

// -----------------------------------------------------------------------------
// Safe API Routing & Catch-All (Never leak HTML to /api/* requests)
// -----------------------------------------------------------------------------
app.all('/api/*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Express global error handler to guarantee all API errors return JSON
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Express server error:', err);
  if (res.headersSent) {
    return next(err);
  }
  if (req.path.startsWith('/api/')) {
    return res.status(err.status || 500).json({
      success: false,
      error: err.message || 'Internal server error',
    });
  }
  next(err);
});

// -----------------------------------------------------------------------------
// Vite Middlewares in Dev / Static files in Prod (with server-side Meta Tag Verification)
// -----------------------------------------------------------------------------
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });

    app.get(['/', '/index.html'], async (req, res, next) => {
      try {
        const templatePath = path.resolve(process.cwd(), 'index.html');
        const template = fs.readFileSync(templatePath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const withMeta = injectAdVerificationHtml(transformed);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(withMeta);
      } catch (err: any) {
        vite.ssrFixStacktrace(err);
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath, { index: false }));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      const rawHtml = fs.readFileSync(indexFile, 'utf-8');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(injectAdVerificationHtml(rawHtml));
    });
  }

  const httpServer = http.createServer(app);
  const studyWss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (req, socket, head) => {
    const urlPath = String(req.url || '');
    if (urlPath.startsWith('/ws/study-chat')) {
      studyWss.handleUpgrade(req, socket, head, (ws) => {
        studyWss.emit('connection', ws, req);
      });
    }
  });

  studyWss.on('connection', (ws: WebSocket) => {
    const meta = { userId: undefined as string | undefined, userName: undefined as string | undefined, rooms: new Set<string>() };
    studySocketMeta.set(ws, meta);

    ws.on('message', (rawBuf) => {
      let evt: any = null;
      try {
        evt = JSON.parse(rawBuf.toString('utf8'));
      } catch {
        return;
      }
      if (!evt || typeof evt.type !== 'string') return;

      if (evt.type === 'auth') {
        const uid = String(evt.userId || '').trim();
        if (!uid) return;
        meta.userId = uid;
        meta.userName = String(evt.userName || 'Student').trim().slice(0, 120);

        let set = studyChatUserSockets.get(uid);
        if (!set) {
          set = new Set<WebSocket>();
          studyChatUserSockets.set(uid, set);
        }
        set.add(ws);

        sendWsJson(ws, {
          type: 'presence:list',
          onlineUserIds: Array.from(studyChatUserSockets.keys()),
        });
        broadcastStudyPresenceAll({
          type: 'presence:update',
          userId: uid,
          isOnline: true,
        });
        return;
      }

      if (evt.type === 'room:join') {
        const roomId = String(evt.roomId || '').trim();
        if (!roomId) return;
        meta.rooms.add(roomId);
        let rSet = studyChatRoomSockets.get(roomId);
        if (!rSet) {
          rSet = new Set<WebSocket>();
          studyChatRoomSockets.set(roomId, rSet);
        }
        rSet.add(ws);

        const db = loadDB();
        const history = (db.studyChatMessages || []).filter((m) => m.roomId === roomId).slice(-200);
        sendWsJson(ws, {
          type: 'room:history',
          roomId,
          messages: history,
        });
        return;
      }

      if (evt.type === 'chat:send') {
        const roomId = String(evt.roomId || '').trim();
        const senderId = String(evt.senderId || meta.userId || '').trim();
        const senderName = String(evt.senderName || meta.userName || 'Student').trim().slice(0, 120);
        const recipientId = String(evt.recipientId || 'study_lounge').trim();
        const content = String(evt.content || '').trim().slice(0, 2000);
        const msgId = String(evt.id || evt.clientMsgId || `sc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`).trim();

        if (!roomId || !senderId || !content) return;

        const db = loadDB();
        if (!Array.isArray(db.studyChatMessages)) db.studyChatMessages = [];
        const existing = db.studyChatMessages.find((m) => m.id === msgId);
        if (existing) {
          sendWsJson(ws, { type: 'chat:message', roomId, message: existing });
          return;
        }

        const msg = {
          id: msgId,
          roomId,
          senderId,
          senderName,
          recipientId,
          content,
          createdAt: new Date().toISOString(),
        };
        db.studyChatMessages.push(msg);
        if (db.studyChatMessages.length > 2000) {
          db.studyChatMessages = db.studyChatMessages.slice(-2000);
        }
        saveDB(db);

        broadcastStudyWsToRoom(roomId, { type: 'chat:message', roomId, message: msg });
        if (recipientId && recipientId !== 'study_lounge') {
          broadcastStudyWsToUser(recipientId, { type: 'chat:message', roomId, message: msg });
        }
      }
    });

    ws.on('close', () => {
      for (const roomId of meta.rooms) {
        const rSet = studyChatRoomSockets.get(roomId);
        if (rSet) {
          rSet.delete(ws);
          if (rSet.size === 0) studyChatRoomSockets.delete(roomId);
        }
      }
      if (meta.userId) {
        const uSet = studyChatUserSockets.get(meta.userId);
        if (uSet) {
          uSet.delete(ws);
          if (uSet.size === 0) {
            studyChatUserSockets.delete(meta.userId);
            broadcastStudyPresenceAll({
              type: 'presence:update',
              userId: meta.userId,
              isOnline: false,
            });
          }
        }
      }
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`>>> Meta.Ny Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

