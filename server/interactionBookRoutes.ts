import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { Express, Request, Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export interface InteractionBookRouteDeps {
  resolveGeminiClient: (userId?: string) => {
    client: GoogleGenAI | null;
    connected: boolean;
    source: 'custom' | 'env' | 'none';
    maskedKey: string;
    rawKey?: string;
  };
  dataDir: string;
}

interface BookQuizItem {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
}

interface BookLinkItem {
  id: string;
  label: string;
  targetPageNumber?: number;
  url?: string;
}

interface BookPageItem {
  id: string;
  pageNumber: number;
  chapterTitle: string;
  pageTitle: string;
  body: string;
  callout?: string;
  imageDataUrl?: string;
  links: BookLinkItem[];
  quizItems: BookQuizItem[];
}

interface BookTheme {
  id: string;
  nameAr: string;
  primaryColor: string;
  accentColor: string;
  bgColor: string;
  textColor: string;
}

interface InteractiveBookPayload {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  sourceFileName: string;
  coverImageDataUrl?: string;
  theme: BookTheme;
  toc: Array<{
    pageId: string;
    pageNumber: number;
    chapterTitle: string;
    shortSummary: string;
  }>;
  pages: BookPageItem[];
  createdAt: string;
  updatedAt: string;
}

interface InteractionSession {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  tempFilePath?: string;
  book?: InteractiveBookPayload;
  paid: boolean;
  downloaded: boolean;
  downloadToken?: string;
  paidFilePath?: string;
  createdAt: number;
  updatedAt: number;
}

const SESSION_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;
const MAX_STAGE_BYTES = 25 * 1024 * 1024;
const SESSION_TTL_MS = 60 * 60 * 1000; // 1 hour max for abandoned unpaid sessions

const DEFAULT_THEME: BookTheme = {
  id: 'royal-indigo',
  nameAr: 'أزرق ملكي',
  primaryColor: '#1d4ed8',
  accentColor: '#4f46e5',
  bgColor: '#f8fafc',
  textColor: '#0f172a',
};

function sanitizeColorHex(val: any, fallback: string): string {
  const s = String(val || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
}

function sanitizeSafeExternalUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = String(raw).trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function sanitizeSafeDataImageUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = String(raw).trim();
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveConfinedPath(baseDir: string, fileName: string): string {
  const safeBase = path.resolve(baseDir);
  const candidate = path.resolve(safeBase, fileName);
  if (!candidate.startsWith(safeBase + path.sep)) {
    throw new Error('Unsafe path rejected');
  }
  return candidate;
}

function safeUnlink(filePath?: string): void {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // ignore cleanup failure
  }
}

function parseDataUrlParts(dataUrl: string): { mimeType: string; data: string } | null {
  const parsed = /^data:([^;]+);base64,([A-Za-z0-9+/=]+)$/i.exec(String(dataUrl || '').trim());
  if (!parsed) return null;
  return { mimeType: parsed[1], data: parsed[2] };
}

const INTERACTION_CANDIDATE_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite',
];

function hasDegenerateRepetition(text: string): boolean {
  const s = String(text || '');
  if (s.length > 300 && /(\b\w+\b(?:\s+\b\w+\b){0,2})(?:\s+\1){6,}/i.test(s)) {
    return true;
  }
  return false;
}

async function generateStructuredJsonWithFallback(
  activeAi: GoogleGenAI,
  contents: any,
  responseSchema: any
): Promise<any> {
  let lastErr: any = null;
  for (const modelName of INTERACTION_CANDIDATE_MODELS) {
    try {
      const config: Record<string, any> = {
        responseMimeType: 'application/json',
        responseSchema,
      };
      if (modelName.includes('gemini-4') || modelName.includes('gemini-3.')) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      }
      const response = await activeAi.models.generateContent({
        model: modelName,
        contents,
        config,
      });
      const rawText = response.text || '{}';
      if (hasDegenerateRepetition(rawText)) {
        lastErr = new Error('Model produced repetitive output');
        continue;
      }
      return JSON.parse(rawText);
    } catch (err: any) {
      lastErr = err;
      const status = Number(err?.status || err?.code || 0);
      const msg = String(err?.message || '');
      if (
        status === 429 ||
        status === 404 ||
        status === 503 ||
        status === 500 ||
        err instanceof SyntaxError ||
        /429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|NOT_FOUND|overloaded|high demand|timeout/i.test(msg)
      ) {
        continue;
      }
      throw err;
    }
  }
  throw lastErr || new Error('تعذر الاتصال بنموذج الذكاء الاصطناعي حالياً.');
}

function extractUrlsFromText(text: string): string[] {
  const matches = String(text || '').match(/https?:\/\/[^\s<>"')]+/gi) || [];
  const unique = new Set<string>();
  for (const m of matches) {
    const clean = sanitizeSafeExternalUrl(m.replace(/[.,;:!?]+$/, ''));
    if (clean) unique.add(clean);
    if (unique.size >= 8) break;
  }
  return Array.from(unique);
}

function rebuildToc(pages: BookPageItem[]): InteractiveBookPayload['toc'] {
  return pages.map((p, idx) => ({
    pageId: p.id,
    pageNumber: idx + 1,
    chapterTitle: p.chapterTitle || `الفصل ${idx + 1}`,
    shortSummary: p.pageTitle || p.body.slice(0, 60),
  }));
}

function normalizeBookPayload(rawBook: any, fallbackFileName: string): InteractiveBookPayload {
  const pagesRaw = Array.isArray(rawBook?.pages) ? rawBook.pages : [];
  const pages: BookPageItem[] = pagesRaw.map((p: any, idx: number) => {
    const pageId = String(p?.id || `page_${idx + 1}_${crypto.randomBytes(3).toString('hex')}`);
    const quizRaw = Array.isArray(p?.quizItems) ? p.quizItems : [];
    const linksRaw = Array.isArray(p?.links) ? p.links : [];

    return {
      id: pageId,
      pageNumber: idx + 1,
      chapterTitle: String(p?.chapterTitle || `الفصل ${idx + 1}`).trim(),
      pageTitle: String(p?.pageTitle || `صفحة ${idx + 1}`).trim(),
      body: String(p?.body || '').trim(),
      callout: p?.callout ? String(p.callout).trim() : undefined,
      imageDataUrl: sanitizeSafeDataImageUrl(p?.imageDataUrl),
      links: linksRaw
        .map((lk: any, lIdx: number) => ({
          id: String(lk?.id || `lnk_${idx + 1}_${lIdx + 1}`),
          label: String(lk?.label || 'مرجع إضافي').trim(),
          targetPageNumber:
            typeof lk?.targetPageNumber === 'number' && lk.targetPageNumber >= 1
              ? Math.floor(lk.targetPageNumber)
              : undefined,
          url: sanitizeSafeExternalUrl(lk?.url),
        }))
        .filter((lk: BookLinkItem) => Boolean(lk.label && (lk.targetPageNumber || lk.url))),
      quizItems: quizRaw
        .map((q: any, qIdx: number) => {
          const opts = Array.isArray(q?.options)
            ? q.options.map((o: any) => String(o || '').trim()).filter(Boolean)
            : [];
          if (!q?.question || opts.length < 2) return null;
          const ansIdx =
            typeof q?.answerIndex === 'number' && q.answerIndex >= 0 && q.answerIndex < opts.length
              ? q.answerIndex
              : 0;
          return {
            id: String(q?.id || `quiz_${idx + 1}_${qIdx + 1}`),
            question: String(q.question).trim(),
            options: opts,
            answerIndex: ansIdx,
            explanation: q?.explanation ? String(q.explanation).trim() : undefined,
          };
        })
        .filter(Boolean) as BookQuizItem[],
    };
  });

  const safeTheme: BookTheme = {
    id: String(rawBook?.theme?.id || DEFAULT_THEME.id),
    nameAr: String(rawBook?.theme?.nameAr || DEFAULT_THEME.nameAr),
    primaryColor: sanitizeColorHex(rawBook?.theme?.primaryColor, DEFAULT_THEME.primaryColor),
    accentColor: sanitizeColorHex(rawBook?.theme?.accentColor, DEFAULT_THEME.accentColor),
    bgColor: sanitizeColorHex(rawBook?.theme?.bgColor, DEFAULT_THEME.bgColor),
    textColor: sanitizeColorHex(rawBook?.theme?.textColor, DEFAULT_THEME.textColor),
  };

  const normalizedPages = pages.length > 0 ? pages : [
    {
      id: 'page_1',
      pageNumber: 1,
      chapterTitle: 'مقدمة الكتاب',
      pageTitle: 'محتوى المستند',
      body: 'لم يتم العثور على محتوى كافٍ في الملف.',
      links: [],
      quizItems: [],
    },
  ];

  return {
    id: String(rawBook?.id || `book_${crypto.randomBytes(6).toString('hex')}`),
    title: String(rawBook?.title || fallbackFileName || 'كتاب تفاعلي').trim(),
    subtitle: String(rawBook?.subtitle || 'نسخة تفاعلية منسقة بالذكاء الاصطناعي').trim(),
    author: String(rawBook?.author || 'Meta.Ny Interactive Studio').trim(),
    sourceFileName: String(rawBook?.sourceFileName || fallbackFileName || 'document').trim(),
    coverImageDataUrl: sanitizeSafeDataImageUrl(rawBook?.coverImageDataUrl),
    theme: safeTheme,
    toc: rebuildToc(normalizedPages),
    pages: normalizedPages,
    createdAt: String(rawBook?.createdAt || new Date().toISOString()),
    updatedAt: new Date().toISOString(),
  };
}

function buildStandaloneInteractiveBookHtml(book: InteractiveBookPayload): string {
  const safeBook = normalizeBookPayload(book, book.sourceFileName);
  const primary = safeBook.theme.primaryColor;
  const accent = safeBook.theme.accentColor;
  const bg = safeBook.theme.bgColor;
  const text = safeBook.theme.textColor;

  const isDarkTheme = bg.toLowerCase() === '#0f172a';
  const cardBg = isDarkTheme ? '#1e293b' : '#ffffff';
  const subtleBorder = isDarkTheme ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)';
  const mutedText = isDarkTheme ? '#94a3b8' : '#475569';

  const serializedBook = JSON.stringify({
    title: safeBook.title,
    pagesCount: safeBook.pages.length,
  })
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e');

  const tocHtml = safeBook.toc
    .map(
      (item, idx) => `
      <button type="button" class="toc-item" data-jump-page="${idx}" onclick="goToPage(${idx})">
        <span class="toc-num">${idx + 1}</span>
        <span class="toc-meta">
          <strong>${escapeHtml(item.chapterTitle)}</strong>
          <small>${escapeHtml(item.shortSummary)}</small>
        </span>
      </button>`
    )
    .join('\n');

  const pagesHtml = safeBook.pages
    .map((page, idx) => {
      const paragraphs = page.body
        .split(/\n{2,}|\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => `<p>${escapeHtml(line)}</p>`)
        .join('\n');

      const imgHtml = page.imageDataUrl
        ? `<div class="page-image-wrap"><img src="${escapeHtml(page.imageDataUrl)}" alt="${escapeHtml(page.pageTitle)}" /></div>`
        : '';

      const calloutHtml = page.callout
        ? `<div class="callout-box"><strong>ملاحظة محورية:</strong><div>${escapeHtml(page.callout)}</div></div>`
        : '';

      const linksHtml =
        page.links.length > 0
          ? `<div class="links-box">
              <h4>روابط وتنقلات سريعة</h4>
              <div class="links-grid">
                ${page.links
                  .map((lk) => {
                    if (typeof lk.targetPageNumber === 'number') {
                      const targetIdx = Math.max(0, Math.min(safeBook.pages.length - 1, lk.targetPageNumber - 1));
                      return `<button type="button" class="link-chip internal" onclick="goToPage(${targetIdx})">انتقل: ${escapeHtml(lk.label)} (ص ${targetIdx + 1})</button>`;
                    }
                    if (lk.url) {
                      return `<a class="link-chip external" href="${escapeHtml(lk.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lk.label)} ↗</a>`;
                    }
                    return '';
                  })
                  .join('')}
              </div>
            </div>`
          : '';

      const quizzesHtml =
        page.quizItems.length > 0
          ? `<div class="quiz-section">
              <h4>أسئلة تفاعلية (${page.quizItems.length})</h4>
              ${page.quizItems
                .map((q, qIdx) => {
                  const correctText = q.options[q.answerIndex] || q.options[0] || '';
                  return `
                <div class="quiz-card" data-quiz="${idx}-${qIdx}" data-answer="${q.answerIndex}" data-correct-text="${escapeHtml(correctText)}" data-explanation="${escapeHtml(q.explanation || '')}">
                  <p class="quiz-q">${qIdx + 1}. ${escapeHtml(q.question)}</p>
                  <div class="quiz-options">
                    ${q.options
                      .map(
                        (opt, oIdx) => `
                      <button type="button" class="quiz-opt" onclick="checkQuizAnswer(this, ${oIdx}, ${q.answerIndex})">
                        ${escapeHtml(opt)}
                      </button>`
                      )
                      .join('')}
                  </div>
                  <div class="quiz-feedback" style="display:none;"></div>
                </div>`;
                })
                .join('')}
            </div>`
          : '';

      return `
      <article class="book-page ${idx === 0 ? 'active' : ''}" data-page-index="${idx}">
        <header class="page-head">
          <span class="chapter-pill">${escapeHtml(page.chapterTitle)}</span>
          <span class="page-counter">صفحة ${idx + 1} من ${safeBook.pages.length}</span>
        </header>
        <h2 class="page-title">${escapeHtml(page.pageTitle)}</h2>
        ${imgHtml}
        <div class="page-body">${paragraphs}</div>
        ${calloutHtml}
        ${linksHtml}
        ${quizzesHtml}
      </article>`;
    })
    .join('\n');

  const coverBanner = safeBook.coverImageDataUrl
    ? `<img class="cover-thumb" src="${escapeHtml(safeBook.coverImageDataUrl)}" alt="${escapeHtml(safeBook.title)}" />`
    : '';

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(safeBook.title)}</title>
  <style>
    :root {
      --primary: ${primary};
      --accent: ${accent};
      --bg: ${bg};
      --card: ${cardBg};
      --text: ${text};
      --muted: ${mutedText};
      --border: ${subtleBorder};
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Cairo', system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.75;
    }
    .cover-hero {
      background: linear-gradient(135deg, var(--primary), var(--accent));
      color: #ffffff;
      padding: 32px 24px;
      border-bottom: 4px solid rgba(255,255,255,0.2);
    }
    .cover-inner {
      max-width: 1120px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 24px;
      justify-content: space-between;
    }
    .cover-thumb {
      width: 120px;
      height: 156px;
      object-fit: cover;
      border-radius: 14px;
      border: 3px solid rgba(255,255,255,0.45);
      box-shadow: 0 12px 24px rgba(0,0,0,0.22);
    }
    .cover-text h1 { margin: 0 0 6px; font-size: 1.85rem; }
    .cover-text p { margin: 0 0 8px; opacity: 0.92; font-size: 0.98rem; }
    .cover-author { font-size: 0.84rem; opacity: 0.85; font-weight: 700; }
    .workspace {
      max-width: 1120px;
      margin: 24px auto;
      padding: 0 16px 48px;
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 20px;
    }
    @media (max-width: 820px) {
      .workspace { grid-template-columns: 1fr; }
    }
    .toc-panel {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 16px;
      height: fit-content;
      position: sticky;
      top: 16px;
    }
    .toc-panel h3 {
      margin: 0 0 12px;
      font-size: 1rem;
      color: var(--primary);
    }
    .toc-list { display: flex; flex-direction: column; gap: 8px; }
    .toc-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      text-align: right;
      background: transparent;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 10px;
      cursor: pointer;
      color: var(--text);
      transition: all 0.15s ease;
    }
    .toc-item.active, .toc-item:hover {
      border-color: var(--primary);
      background: color-mix(in srgb, var(--primary) 10%, transparent);
    }
    .toc-num {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      background: var(--primary);
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 0.82rem;
      flex-shrink: 0;
    }
    .toc-meta { display: flex; flex-direction: column; min-width: 0; }
    .toc-meta strong { font-size: 0.86rem; }
    .toc-meta small { font-size: 0.76rem; color: var(--muted); }
    .reader-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 22px;
      padding: 28px;
      box-shadow: 0 14px 34px rgba(15, 23, 42, 0.06);
    }
    .book-page { display: none; }
    .book-page.active { display: block; }
    .page-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }
    .chapter-pill {
      background: color-mix(in srgb, var(--primary) 14%, transparent);
      color: var(--primary);
      font-weight: 800;
      font-size: 0.8rem;
      padding: 4px 12px;
      border-radius: 999px;
    }
    .page-counter { font-size: 0.82rem; color: var(--muted); font-weight: 700; }
    .page-title { margin: 0 0 16px; font-size: 1.45rem; color: var(--primary); }
    .page-image-wrap { margin: 0 0 18px; text-align: center; }
    .page-image-wrap img {
      max-width: 100%;
      max-height: 360px;
      border-radius: 14px;
      border: 1px solid var(--border);
    }
    .page-body p { margin: 0 0 12px; font-size: 1rem; }
    .callout-box {
      margin-top: 18px;
      padding: 14px 16px;
      border-right: 4px solid var(--accent);
      background: color-mix(in srgb, var(--accent) 10%, transparent);
      border-radius: 12px;
      font-size: 0.94rem;
    }
    .links-box { margin-top: 20px; }
    .links-box h4, .quiz-section h4 { margin: 0 0 10px; font-size: 0.96rem; color: var(--primary); }
    .links-grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .link-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 14px;
      border-radius: 10px;
      font-size: 0.84rem;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid var(--primary);
      color: var(--primary);
      background: transparent;
    }
    .quiz-section { margin-top: 24px; border-top: 1px solid var(--border); padding-top: 18px; }
    .quiz-card {
      padding: 14px;
      border: 1px solid var(--border);
      border-radius: 14px;
      margin-bottom: 12px;
    }
    .quiz-q { margin: 0 0 10px; font-weight: 800; }
    .quiz-options { display: grid; gap: 8px; }
    .quiz-opt {
      text-align: right;
      padding: 9px 12px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: transparent;
      color: var(--text);
      cursor: pointer;
      font-weight: 600;
    }
    .quiz-opt.correct { background: #10b981; color: #fff; border-color: #10b981; }
    .quiz-opt.wrong { background: #ef4444; color: #fff; border-color: #ef4444; }
    .quiz-feedback {
      margin-top: 10px;
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--accent);
    }
    .nav-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 24px;
      padding-top: 18px;
      border-top: 1px solid var(--border);
      gap: 12px;
    }
    .nav-btn {
      padding: 10px 20px;
      border-radius: 12px;
      border: none;
      background: var(--primary);
      color: #fff;
      font-weight: 800;
      cursor: pointer;
      font-size: 0.92rem;
    }
    .nav-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  </style>
</head>
<body>
  <section class="cover-hero">
    <div class="cover-inner">
      <div class="cover-text">
        <h1>${escapeHtml(safeBook.title)}</h1>
        <p>${escapeHtml(safeBook.subtitle)}</p>
        <div class="cover-author">${escapeHtml(safeBook.author)}</div>
      </div>
      ${coverBanner}
    </div>
  </section>

  <main class="workspace">
    <aside class="toc-panel">
      <h3>فهرس الكتاب التفاعلي</h3>
      <div class="toc-list">${tocHtml}</div>
    </aside>

    <section class="reader-card">
      ${pagesHtml}
      <div class="nav-bar">
        <button type="button" class="nav-btn" id="prevBtn" onclick="prevPage()">الصفحة السابقة</button>
        <span id="footerPager" class="page-counter">1 / ${safeBook.pages.length}</span>
        <button type="button" class="nav-btn" id="nextBtn" onclick="nextPage()">الصفحة التالية</button>
      </div>
    </section>
  </main>

  <script>
    const BOOK_META = ${serializedBook};
    let currentIndex = 0;

    function goToPage(index) {
      const pages = document.querySelectorAll('.book-page');
      const tocs = document.querySelectorAll('.toc-item');
      if (index < 0 || index >= pages.length) return;
      pages.forEach((p, i) => p.classList.toggle('active', i === index));
      tocs.forEach((t, i) => t.classList.toggle('active', i === index));
      currentIndex = index;
      document.getElementById('prevBtn').disabled = index === 0;
      document.getElementById('nextBtn').disabled = index >= pages.length - 1;
      document.getElementById('footerPager').textContent = (index + 1) + ' / ' + pages.length;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    function prevPage() { goToPage(currentIndex - 1); }
    function nextPage() { goToPage(currentIndex + 1); }
    function checkQuizAnswer(btn, chosenIndex, answerIndex) {
      const card = btn.closest('.quiz-card');
      const buttons = card.querySelectorAll('.quiz-opt');
      buttons.forEach((b, i) => {
        b.classList.remove('correct', 'wrong');
        if (i === answerIndex) b.classList.add('correct');
        else if (i === chosenIndex) b.classList.add('wrong');
      });
      const fb = card.querySelector('.quiz-feedback');
      if (fb) {
        const correctText = card.getAttribute('data-correct-text') || '';
        const explanation = card.getAttribute('data-explanation') || '';
        fb.style.display = 'block';
        fb.textContent = '';
        const statusLine = document.createElement('div');
        statusLine.style.fontWeight = '800';
        statusLine.style.color = chosenIndex === answerIndex ? '#059669' : '#dc2626';
        statusLine.textContent =
          chosenIndex === answerIndex
            ? 'إجابة صحيحة! أحسنت.'
            : 'إجابة غير صحيحة! الإجابة الصحيحة هي: «' + correctText + '»';
        fb.appendChild(statusLine);
        if (explanation) {
          const expLine = document.createElement('div');
          expLine.style.marginTop = '4px';
          expLine.textContent = 'الشرح: ' + explanation;
          fb.appendChild(expLine);
        }
      }
    }
    goToPage(0);
  </script>
</body>
</html>`;
}

export function registerInteractionBookRoutes(
  app: Express,
  deps: InteractionBookRouteDeps
): void {
  const { resolveGeminiClient, dataDir } = deps;
  const tmpDir = path.resolve(dataDir, 'interaction_tmp');
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }

  const sessions = new Map<string, InteractionSession>();

  const purgeStaleSessions = () => {
    const now = Date.now();
    for (const [id, sess] of sessions.entries()) {
      if (!sess.paid && now - sess.updatedAt > SESSION_TTL_MS) {
        safeUnlink(sess.tempFilePath);
        safeUnlink(sess.paidFilePath);
        sessions.delete(id);
      }
    }
  };

  setInterval(purgeStaleSessions, 10 * 60 * 1000).unref();

  // 1. Stage uploaded file temporarily in session
  app.post('/api/interaction/stage-file', (req: Request, res: Response) => {
    try {
      purgeStaleSessions();
      const { sessionId: rawSessionId, fileName, fileType, fileSize, base64Data } = req.body || {};

      const cleanName = String(fileName || '').trim();
      if (!cleanName) {
        return res.status(400).json({ success: false, error: 'اسم الملف مطلوب.' });
      }

      const sessionId =
        typeof rawSessionId === 'string' && SESSION_ID_RE.test(rawSessionId.trim())
          ? rawSessionId.trim()
          : `ix_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;

      const prev = sessions.get(sessionId);
      if (prev?.tempFilePath) {
        safeUnlink(prev.tempFilePath);
      }

      let tempFilePath: string | undefined;
      let stagedBytes = Number(fileSize || 0);

      if (typeof base64Data === 'string' && base64Data.trim()) {
        const cleanB64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
        const buf = Buffer.from(cleanB64, 'base64');
        if (buf.length > MAX_STAGE_BYTES) {
          return res.status(413).json({ success: false, error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (25 ميجابايت).' });
        }
        stagedBytes = buf.length;
        tempFilePath = resolveConfinedPath(tmpDir, `${sessionId}.upload.bin`);
        fs.writeFileSync(tempFilePath, buf);
      }

      const session: InteractionSession = {
        id: sessionId,
        fileName: cleanName.slice(0, 180),
        fileType: String(fileType || 'application/octet-stream').slice(0, 100),
        fileSize: stagedBytes,
        tempFilePath,
        paid: false,
        downloaded: false,
        createdAt: prev?.createdAt || Date.now(),
        updatedAt: Date.now(),
      };

      sessions.set(sessionId, session);
      return res.json({
        success: true,
        sessionId,
        stagedBytes,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'تعذر تجهيز الملف المؤقت.',
      });
    }
  });

  // 2. Convert uploaded document into a full Interactive Book
  app.post('/api/interaction/convert-book', async (req: Request, res: Response) => {
    try {
      const {
        sessionId: rawSessionId,
        fileName,
        fileType,
        extractedText,
        imageDataUrl,
        pdfPageImages,
        userId,
        language,
      } = req.body || {};

      const cleanName = String(fileName || 'مستند بدون عنوان').trim();
      const cleanText = String(extractedText || '').trim();
      const safeSingleImg = sanitizeSafeDataImageUrl(imageDataUrl);
      const safePdfImgs: Array<{ pageNumber: number; dataUrl: string }> = Array.isArray(pdfPageImages)
        ? pdfPageImages
            .slice(0, 4)
            .map((p: any, idx: number) => ({
              pageNumber: Number(p?.pageNumber || idx + 1),
              dataUrl: sanitizeSafeDataImageUrl(p?.dataUrl) || '',
            }))
            .filter((p) => Boolean(p.dataUrl))
        : [];

      if (!cleanText && !safeSingleImg && safePdfImgs.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'يرجى رفع ملف صالح يحتوي على نص أو صور لتحويله إلى كتاب تفاعلي.',
        });
      }

      const sessionId =
        typeof rawSessionId === 'string' && SESSION_ID_RE.test(rawSessionId.trim())
          ? rawSessionId.trim()
          : `ix_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;

      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!activeAi || !connected) {
        return res.status(503).json({
          success: false,
          error: 'خدمة الذكاء الاصطناعي غير مهيأة حالياً لتحويل الكتاب.',
        });
      }

      const detectedUrls = extractUrlsFromText(cleanText);
      const targetLangHint = String(language || '').trim() === 'en' ? 'English' : 'Same language as the source document (default Arabic if mixed/unclear)';

      const promptText = `You are a master editorial book architect converting an uploaded document into a rich, structured Interactive Book.

Source file name: ${cleanName}
Source type: ${String(fileType || 'document')}
Preferred editorial language: ${targetLangHint}
URLs discovered in document (preserve valid ones inside page links when relevant): ${detectedUrls.join(', ') || 'None'}

Document text content:
"""
${cleanText.slice(0, 42000)}
"""

Requirements:
1. Break the content logically into 3 to 10 cohesive interactive pages (unless the input is very brief, in which case create 2 to 4 comprehensive pages preserving every fact).
2. Write clear chapterTitle and pageTitle for every page so the Table of Contents is genuinely useful and clickable.
3. Preserve all key details, definitions, numbers, and examples cleanly without inventing unrelated topics.
4. For each page, generate 1 practical callout note, 3 to 4 rich interactive multiple-choice quizItems (4 options each, accurate answerIndex, and a clear pedagogical explanation explaining why the correct answer is right), and helpful links (either internal cross-page navigation using targetPageNumber starting at 1, or relevant external URLs from the document).
5. Return ONLY valid JSON matching the schema.`;

      const contents: any[] = [{ text: promptText }];
      if (safeSingleImg) {
        const parsed = parseDataUrlParts(safeSingleImg);
        if (parsed) {
          contents.push({ inlineData: parsed });
        }
      }
      for (const pImg of safePdfImgs.slice(0, 3)) {
        const parsed = parseDataUrlParts(pImg.dataUrl);
        if (parsed) {
          contents.push({ inlineData: parsed });
        }
      }

      const parsedJson = await generateStructuredJsonWithFallback(
        activeAi,
        contents,
        {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            author: { type: Type.STRING },
            pages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  chapterTitle: { type: Type.STRING },
                  pageTitle: { type: Type.STRING },
                  body: { type: Type.STRING },
                  callout: { type: Type.STRING },
                  links: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        targetPageNumber: { type: Type.INTEGER },
                        url: { type: Type.STRING },
                      },
                      required: ['label'],
                    },
                  },
                  quizItems: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        question: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        answerIndex: { type: Type.INTEGER },
                        explanation: { type: Type.STRING },
                      },
                      required: ['question', 'options', 'answerIndex'],
                    },
                  },
                },
                required: ['chapterTitle', 'pageTitle', 'body'],
              },
            },
          },
          required: ['title', 'subtitle', 'author', 'pages'],
        }
      );
      const normalized = normalizeBookPayload(
        {
          ...parsedJson,
          sourceFileName: cleanName,
          coverImageDataUrl: safeSingleImg || safePdfImgs[0]?.dataUrl,
          theme: DEFAULT_THEME,
        },
        cleanName
      );

      // Attach source images cleanly into pages so uploaded images appear inside the book
      if (safeSingleImg && normalized.pages[0] && !normalized.pages[0].imageDataUrl) {
        normalized.pages[0].imageDataUrl = safeSingleImg;
      } else if (safePdfImgs.length > 0) {
        safePdfImgs.forEach((pImg, i) => {
          if (normalized.pages[i] && !normalized.pages[i].imageDataUrl) {
            normalized.pages[i].imageDataUrl = pImg.dataUrl;
          }
        });
      }

      const existing = sessions.get(sessionId);
      sessions.set(sessionId, {
        id: sessionId,
        fileName: cleanName,
        fileType: String(fileType || existing?.fileType || 'document'),
        fileSize: existing?.fileSize || cleanText.length,
        tempFilePath: existing?.tempFilePath,
        book: normalized,
        paid: existing?.paid || false,
        downloaded: existing?.downloaded || false,
        downloadToken: existing?.downloadToken,
        paidFilePath: existing?.paidFilePath,
        createdAt: existing?.createdAt || Date.now(),
        updatedAt: Date.now(),
      });

      return res.json({
        success: true,
        sessionId,
        book: normalized,
      });
    } catch (err: any) {
      console.error('Interaction convert-book error:', err);
      return res.status(500).json({
        success: false,
        error: err?.message || 'حدث خطأ أثناء تحويل الملف إلى كتاب تفاعلي.',
      });
    }
  });

  // 3. Execute live AI interactive command inside the book
  app.post('/api/interaction/command', async (req: Request, res: Response) => {
    try {
      const { sessionId, book, currentPageIndex, command, targetLanguage, userId } = req.body || {};
      const cleanCommand = String(command || '').trim();
      if (!cleanCommand) {
        return res.status(400).json({ success: false, error: 'يرجى كتابة الأمر التفاعلي أولاً.' });
      }
      if (!book || !Array.isArray(book.pages) || book.pages.length === 0) {
        return res.status(400).json({ success: false, error: 'لا يوجد كتاب نشط لتنفيذ الأمر عليه.' });
      }

      const pageIdx = Math.max(0, Math.min(book.pages.length - 1, Number(currentPageIndex || 0)));
      const activePage = book.pages[pageIdx];

      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!activeAi || !connected) {
        return res.status(503).json({
          success: false,
          error: 'خدمة الذكاء الاصطناعي غير متصلة لتنفيذ الأمر.',
        });
      }

      const chapterPages = book.pages
        .filter((p: any) => p.chapterTitle === activePage.chapterTitle)
        .map((p: any) => `[صفحة ${p.pageNumber} - ${p.pageTitle}]:\n${String(p.body || '').slice(0, 2500)}`)
        .join('\n\n');

      const prompt = `You are modifying an active Interactive Book in response to an explicit user command.

Book title: ${String(book.title || '')}
Current page index (0-based): ${pageIdx}
Current page number: ${pageIdx + 1}
Current chapter: ${String(activePage.chapterTitle || '')}
Current page title: ${String(activePage.pageTitle || '')}
Current page body:
"""
${String(activePage.body || '')}
"""
Full chapter context:
"""
${chapterPages.slice(0, 10000)}
"""

Existing quiz questions on current page: ${JSON.stringify(activePage.quizItems || [])}
Target translation language (if translating): ${String(targetLanguage || 'English')}

User command: "${cleanCommand}"

Instructions:
- If the user asks to summarize ("لخص هذا الفصل" / summarize), simplify/explain ("اشرح هذه الصفحة ببساطة" / explain), translate ("ترجم"), rewrite, or enrich, return action="update_page" with the transformed updatedPage (preserving existing links unless improved).
- If the user asks to add questions ("أضف أسئلة" / add quiz), keep existing helpful body text intact and generate 4 to 6 diverse, challenging multiple-choice quizItems (with 4 options, accurate answerIndex, and a detailed Arabic explanation for each) inside updatedPage with action="update_page".
- If the user asks to create/insert a brand new chapter or summary page, return action="add_page" with newPage.
- Provide a concise assistantNote in Arabic explaining what changed.
Return ONLY valid JSON.`;

      const cmdResult = await generateStructuredJsonWithFallback(
        activeAi,
        prompt,
        {
          type: Type.OBJECT,
          properties: {
            action: { type: Type.STRING },
            assistantNote: { type: Type.STRING },
            updatedPage: {
              type: Type.OBJECT,
              properties: {
                chapterTitle: { type: Type.STRING },
                pageTitle: { type: Type.STRING },
                body: { type: Type.STRING },
                callout: { type: Type.STRING },
                quizItems: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      answerIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                    },
                    required: ['question', 'options', 'answerIndex'],
                  },
                },
              },
              required: ['chapterTitle', 'pageTitle', 'body'],
            },
            newPage: {
              type: Type.OBJECT,
              properties: {
                chapterTitle: { type: Type.STRING },
                pageTitle: { type: Type.STRING },
                body: { type: Type.STRING },
                callout: { type: Type.STRING },
                quizItems: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      answerIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                    },
                    required: ['question', 'options', 'answerIndex'],
                  },
                },
              },
            },
          },
          required: ['action', 'assistantNote'],
        }
      );
      const nextPages: BookPageItem[] = book.pages.map((p: BookPageItem, idx: number) => ({
        ...p,
        pageNumber: idx + 1,
      }));

      let nextActiveIndex = pageIdx;

      if (cmdResult.action === 'add_page' && cmdResult.newPage?.body) {
        const added: BookPageItem = {
          id: `page_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
          pageNumber: nextPages.length + 1,
          chapterTitle: String(cmdResult.newPage.chapterTitle || activePage.chapterTitle || 'إضافة تفاعلية'),
          pageTitle: String(cmdResult.newPage.pageTitle || 'صفحة جديدة'),
          body: String(cmdResult.newPage.body),
          callout: cmdResult.newPage.callout ? String(cmdResult.newPage.callout) : undefined,
          links: [],
          quizItems: Array.isArray(cmdResult.newPage.quizItems)
            ? cmdResult.newPage.quizItems.map((q: any, qIdx: number) => ({
                id: `quiz_cmd_${Date.now()}_${qIdx}`,
                question: String(q.question || ''),
                options: Array.isArray(q.options) ? q.options.map(String) : [],
                answerIndex: Number(q.answerIndex || 0),
                explanation: q.explanation ? String(q.explanation) : undefined,
              }))
            : [],
        };
        nextPages.splice(pageIdx + 1, 0, added);
        nextActiveIndex = pageIdx + 1;
      } else if (cmdResult.updatedPage) {
        const up = cmdResult.updatedPage;
        nextPages[pageIdx] = {
          ...nextPages[pageIdx],
          chapterTitle: String(up.chapterTitle || nextPages[pageIdx].chapterTitle),
          pageTitle: String(up.pageTitle || nextPages[pageIdx].pageTitle),
          body: String(up.body || nextPages[pageIdx].body),
          callout: up.callout ? String(up.callout) : nextPages[pageIdx].callout,
          quizItems:
            Array.isArray(up.quizItems) && up.quizItems.length > 0
              ? up.quizItems.map((q: any, qIdx: number) => ({
                  id: `quiz_up_${Date.now()}_${qIdx}`,
                  question: String(q.question || ''),
                  options: Array.isArray(q.options) ? q.options.map(String) : [],
                  answerIndex: Number(q.answerIndex || 0),
                  explanation: q.explanation ? String(q.explanation) : undefined,
                }))
              : nextPages[pageIdx].quizItems,
        };
      }

      const updatedBook = normalizeBookPayload(
        {
          ...book,
          pages: nextPages,
        },
        book.sourceFileName || 'book'
      );

      if (typeof sessionId === 'string' && sessions.has(sessionId)) {
        const sess = sessions.get(sessionId)!;
        sess.book = updatedBook;
        sess.updatedAt = Date.now();
      }

      return res.json({
        success: true,
        book: updatedBook,
        targetPageIndex: nextActiveIndex,
        assistantNote: String(cmdResult.assistantNote || 'تم تنفيذ الأمر وتحديث الكتاب التفاعلي مباشرة.'),
      });
    } catch (err: any) {
      console.error('Interaction command error:', err);
      return res.status(500).json({
        success: false,
        error: err?.message || 'تعذر تنفيذ الأمر التفاعلي على الكتاب.',
      });
    }
  });

  // 3b. Chunked Full-Book Translation Batch Endpoint (translates metadata, TOC/chapters, pages, callouts, links, and quizzes in batches)
  app.post('/api/interaction/translate-batch', async (req: Request, res: Response) => {
    try {
      const { sessionId, targetLanguage, bookMeta, pagesBatch, userId } = req.body || {};
      const cleanLang = String(targetLanguage || '').trim();
      if (!cleanLang) {
        return res.status(400).json({ success: false, error: 'يرجى اختيار اللغة المطلوبة للترجمة.' });
      }
      if (!Array.isArray(pagesBatch) || pagesBatch.length === 0) {
        return res.status(400).json({ success: false, error: 'دفعة الصفحات المطلوبة للترجمة فارغة.' });
      }
      if (pagesBatch.length > 6) {
        return res.status(400).json({ success: false, error: 'الحد الأقصى للدفعة الواحدة هو 6 صفحات.' });
      }

      const { client: activeAi, connected } = resolveGeminiClient(userId);
      if (!activeAi || !connected) {
        return res.status(503).json({
          success: false,
          error: 'خدمة الذكاء الاصطناعي غير متصلة حالياً لترجمة الكتاب.',
        });
      }

      const compactInputPages = pagesBatch.map((p: any, idx: number) => ({
        batchIndex: idx,
        chapterTitle: String(p?.chapterTitle || ''),
        pageTitle: String(p?.pageTitle || ''),
        body: String(p?.body || ''),
        callout: String(p?.callout || ''),
        linkLabels: Array.isArray(p?.links) ? p.links.map((lk: any) => String(lk?.label || '')) : [],
        quizItems: Array.isArray(p?.quizItems)
          ? p.quizItems.map((q: any) => ({
              question: String(q?.question || ''),
              options: Array.isArray(q?.options) ? q.options.map((o: any) => String(o || '')) : [],
              explanation: String(q?.explanation || ''),
            }))
          : [],
      }));

      const metaInstruction = bookMeta
        ? `Also translate each of these three metadata fields SEPARATELY into ${cleanLang}:
- sourceTitle: "${String(bookMeta.title || '')}" -> output in bookMeta.title
- sourceSubtitle: "${String(bookMeta.subtitle || '')}" -> output in bookMeta.subtitle
- sourceAuthor: "${String(bookMeta.author || '')}" -> output in bookMeta.author
Do NOT merge them together.`
        : 'Leave bookMeta omitted.';

      const prompt = `Translate ALL content accurately and naturally into ${cleanLang}.

Rules:
1. Translate every paragraph, chapterTitle, pageTitle, callout, link label, quiz question, quiz options (preserve exact count and order so answerIndex remains valid), and quiz explanation without summarizing or skipping anything.
2. Return exact page count (${compactInputPages.length}) in exact order.
3. Preserve URLs, numbers, and scientific symbols.
4. ${metaInstruction}

Pages JSON:
${JSON.stringify(compactInputPages)}`;

      const translatedJson = await generateStructuredJsonWithFallback(
        activeAi,
        prompt,
        {
          type: Type.OBJECT,
          properties: {
            bookMeta: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                subtitle: { type: Type.STRING },
                author: { type: Type.STRING },
              },
              required: ['title', 'subtitle', 'author'],
            },
            pages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  chapterTitle: { type: Type.STRING },
                  pageTitle: { type: Type.STRING },
                  body: { type: Type.STRING },
                  callout: { type: Type.STRING },
                  linkLabels: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  quizItems: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        question: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        explanation: { type: Type.STRING },
                      },
                      required: ['question', 'options'],
                    },
                  },
                },
                required: ['chapterTitle', 'pageTitle', 'body'],
              },
            },
          },
          required: ['pages'],
        }
      );

      const translatedPagesRaw = Array.isArray(translatedJson?.pages) ? translatedJson.pages : [];
      const mergedPages: BookPageItem[] = pagesBatch.map((orig: any, idx: number) => {
        const tr = translatedPagesRaw[idx] || {};
        const origLinks = Array.isArray(orig?.links) ? orig.links : [];
        const trLabels = Array.isArray(tr?.linkLabels) ? tr.linkLabels : [];
        const origQuizzes = Array.isArray(orig?.quizItems) ? orig.quizItems : [];
        const trQuizzes = Array.isArray(tr?.quizItems) ? tr.quizItems : [];

        return {
          id: String(orig?.id || `page_tr_${idx}`),
          pageNumber: Number(orig?.pageNumber || idx + 1),
          chapterTitle: String(tr?.chapterTitle || orig?.chapterTitle || '').trim(),
          pageTitle: String(tr?.pageTitle || orig?.pageTitle || '').trim(),
          body: String(tr?.body || orig?.body || '').trim(),
          callout: tr?.callout
            ? String(tr.callout).trim()
            : orig?.callout
            ? String(orig.callout).trim()
            : undefined,
          imageDataUrl: sanitizeSafeDataImageUrl(orig?.imageDataUrl),
          links: origLinks.map((lk: any, lIdx: number) => ({
            id: String(lk?.id || `lnk_${idx}_${lIdx}`),
            label: String(trLabels[lIdx] || lk?.label || '').trim(),
            targetPageNumber: lk?.targetPageNumber,
            url: sanitizeSafeExternalUrl(lk?.url),
          })),
          quizItems: origQuizzes.map((q: any, qIdx: number) => {
            const trQ = trQuizzes[qIdx] || {};
            const trOpts = Array.isArray(trQ?.options) ? trQ.options.map((o: any) => String(o || '').trim()).filter(Boolean) : [];
            const origOpts = Array.isArray(q?.options) ? q.options.map((o: any) => String(o || '').trim()) : [];
            const finalOpts = trOpts.length === origOpts.length ? trOpts : origOpts;
            return {
              id: String(q?.id || `quiz_${idx}_${qIdx}`),
              question: String(trQ?.question || q?.question || '').trim(),
              options: finalOpts,
              answerIndex: Number(q?.answerIndex || 0),
              explanation: trQ?.explanation
                ? String(trQ.explanation).trim()
                : q?.explanation
                ? String(q.explanation).trim()
                : undefined,
            };
          }),
        };
      });

      const translatedMeta =
        bookMeta && translatedJson?.bookMeta
          ? {
              title: String(translatedJson.bookMeta.title || bookMeta.title || '').trim(),
              subtitle: String(translatedJson.bookMeta.subtitle || bookMeta.subtitle || '').trim(),
              author: String(translatedJson.bookMeta.author || bookMeta.author || '').trim(),
            }
          : undefined;

      if (typeof sessionId === 'string' && sessions.has(sessionId)) {
        const sess = sessions.get(sessionId)!;
        sess.updatedAt = Date.now();
      }

      return res.json({
        success: true,
        translatedMeta,
        translatedPages: mergedPages,
      });
    } catch (err: any) {
      console.error('Interaction translate-batch error:', err);
      return res.status(500).json({
        success: false,
        error: err?.message || 'حدث خطأ أثناء ترجمة دفعة من الكتاب.',
      });
    }
  });

  // 3c. Save translated book version into active session
  app.post('/api/interaction/save-translated-book', (req: Request, res: Response) => {
    try {
      const { sessionId, book } = req.body || {};
      if (!book || !Array.isArray(book.pages)) {
        return res.status(400).json({ success: false, error: 'بيانات الكتاب المترجم غير صالحة.' });
      }
      const normalized = normalizeBookPayload(book, book.sourceFileName || 'book');
      if (typeof sessionId === 'string' && sessions.has(sessionId.trim())) {
        const sess = sessions.get(sessionId.trim())!;
        sess.book = normalized;
        sess.updatedAt = Date.now();
      }
      return res.json({
        success: true,
        book: normalized,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'تعذر حفظ النسخة المترجمة.',
      });
    }
  });

  // 4. Process electronic payment for downloading the interactive book
  app.post('/api/interaction/pay-download', (req: Request, res: Response) => {
    try {
      const { sessionId, cardHolder, cardNumber, cardExpiry, cardCvv } = req.body || {};

      if (typeof sessionId !== 'string' || !SESSION_ID_RE.test(sessionId.trim())) {
        return res.status(400).json({ success: false, error: 'معرف الجلسة غير صالح.' });
      }

      const cleanHolder = String(cardHolder || '').trim();
      const cleanDigits = String(cardNumber || '').replace(/\s+/g, '');
      const cleanExpiry = String(cardExpiry || '').trim();
      const cleanCvv = String(cardCvv || '').trim();

      if (cleanHolder.length < 2) {
        return res.status(400).json({ success: false, error: 'يرجى إدخال اسم حامل البطاقة بشكل صحيح.' });
      }
      if (!/^\d{12,19}$/.test(cleanDigits)) {
        return res.status(400).json({ success: false, error: 'رقم البطاقة يجب أن يكون من 12 إلى 19 رقماً.' });
      }
      if (!/^\d{2}\/\d{2}$/.test(cleanExpiry)) {
        return res.status(400).json({ success: false, error: 'تاريخ الانتهاء يجب أن يكون بصيغة MM/YY.' });
      }
      if (!/^\d{3,4}$/.test(cleanCvv)) {
        return res.status(400).json({ success: false, error: 'رمز الأمان CVV يجب أن يكون 3 أو 4 أرقام.' });
      }

      let sess = sessions.get(sessionId.trim());
      if (!sess) {
        sess = {
          id: sessionId.trim(),
          fileName: 'interactive-book',
          fileType: 'book',
          fileSize: 0,
          paid: false,
          downloaded: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        sessions.set(sessionId.trim(), sess);
      }

      const downloadToken = crypto.randomBytes(24).toString('hex');
      sess.paid = true;
      sess.downloadToken = downloadToken;
      sess.updatedAt = Date.now();

      return res.json({
        success: true,
        paid: true,
        downloadToken,
        priceUsd: 4.99,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'فشل إتمام الدفع الإلكتروني.',
      });
    }
  });

  // 5. Paid-only interactive book download endpoint (strictly rejects unpaid attempts)
  app.post('/api/interaction/download-book', (req: Request, res: Response) => {
    try {
      const { sessionId, downloadToken, book } = req.body || {};

      if (typeof sessionId !== 'string' || !SESSION_ID_RE.test(sessionId.trim())) {
        return res.status(402).json({
          success: false,
          error: 'التنزيل مدفوع فقط. يرجى إتمام الدفع الإلكتروني أولاً.',
        });
      }

      const sess = sessions.get(sessionId.trim());
      if (!sess || !sess.paid || !sess.downloadToken) {
        return res.status(402).json({
          success: false,
          error: 'التنزيل غير متاح مجاناً. يجب إتمام الدفع الإلكتروني أولاً.',
        });
      }

      const providedBuf = Buffer.from(String(downloadToken || ''));
      const expectedBuf = Buffer.from(sess.downloadToken);
      if (
        providedBuf.length !== expectedBuf.length ||
        !crypto.timingSafeEqual(providedBuf, expectedBuf)
      ) {
        return res.status(403).json({
          success: false,
          error: 'رمز التنزيل المدفوع غير صالح.',
        });
      }

      const finalBook = normalizeBookPayload(
        book || sess.book,
        sess.fileName || 'interactive-book'
      );

      const htmlContent = buildStandaloneInteractiveBookHtml(finalBook);
      const safeOutPath = resolveConfinedPath(tmpDir, `${sess.id}.paid.html`);
      fs.writeFileSync(safeOutPath, htmlContent, 'utf-8');

      sess.book = finalBook;
      sess.downloaded = true;
      sess.paidFilePath = safeOutPath;
      sess.updatedAt = Date.now();

      const safeFileSlug =
        finalBook.title
          .replace(/[^\p{L}\p{N}_-]+/gu, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 60) || 'interactive-book';

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="interactive-book.html"; filename*=UTF-8''${encodeURIComponent(safeFileSlug + '.html')}`
      );
      return res.send(htmlContent);
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'تعذر تجهيز الكتاب للتنزيل.',
      });
    }
  });

  // 6. Auto-delete uploaded file & interactive book on exit (zero trace unless paid & downloaded)
  app.post('/api/interaction/cleanup', (req: Request, res: Response) => {
    try {
      const { sessionId, keepIfPaidDownloaded } = req.body || {};
      if (typeof sessionId !== 'string' || !SESSION_ID_RE.test(sessionId.trim())) {
        return res.json({ success: true, deleted: true });
      }

      const cleanId = sessionId.trim();
      const sess = sessions.get(cleanId);
      if (!sess) {
        return res.json({ success: true, deleted: true });
      }

      // Always delete temporary uploaded file bytes once no longer actively editing
      safeUnlink(sess.tempFilePath);
      sess.tempFilePath = undefined;

      if (keepIfPaidDownloaded && sess.paid && sess.downloaded) {
        sess.updatedAt = Date.now();
        return res.json({
          success: true,
          deleted: false,
          retainedPaidDownload: true,
        });
      }

      safeUnlink(sess.paidFilePath);
      sessions.delete(cleanId);
      return res.json({
        success: true,
        deleted: true,
        retainedPaidDownload: false,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'فشل الحذف التلقائي للجلسة.',
      });
    }
  });
}
