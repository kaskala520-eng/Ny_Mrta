export type RoboConReplyMode = 'text' | 'voice' | 'text_and_voice';

export interface RoboConReportTable {
  title: string;
  columns: string[];
  rows: string[][];
  caption: string;
}

export interface RoboConReportEquation {
  formula: string;
  explanation: string;
  solvedExample: string;
}

export interface RoboConReportVisual {
  kind: 'diagram' | 'chart' | 'circuit' | 'illustration';
  title: string;
  svgMarkup: string;
  caption: string;
}

export interface RoboConReportSubSection {
  title: string;
  paragraphs?: string[];
  body?: string;
}

export interface RoboConReportPage {
  pageNumber: number;
  heading: string;
  sectionType:
    | 'cover'
    | 'introduction'
    | 'headings'
    | 'chapter'
    | 'body'
    | 'results'
    | 'conclusion'
    | 'references';
  paragraphs: string[];
  subheadings?: RoboConReportSubSection[];
  bulletPoints?: string[];
  examples?: string[];
  equation?: RoboConReportEquation | null;
  table?: RoboConReportTable | null;
  visual?: RoboConReportVisual | null;
  wordCount: number;
}

export interface RoboConReportData {
  id: string;
  title: string;
  topic: string;
  language: string;
  isScientific: boolean;
  studentName?: string;
  studentStage?: string;
  reportDate?: string;
  totalPages: number;
  totalWords: number;
  createdAt: string;
  pages: RoboConReportPage[];
}

export interface RoboConAttachmentInfo {
  id: string;
  kind: 'image' | 'document' | 'audio' | 'video';
  name: string;
  mimeType: string;
  previewUrl?: string;
  dataUrl?: string;
  extractedText?: string;
}

export interface RoboConUiMessage {
  id: string;
  role: 'student' | 'robocon';
  text: string;
  timestamp: string;
  attachment?: RoboConAttachmentInfo | null;
  report?: RoboConReportData | null;
  equationBoard?: {
    givens: string;
    required: string;
    law: string;
    steps: string[];
    result: string;
  } | null;
  whiteboardSvg?: string;
  diagramBreakdown?: string[];
  realLifeExample?: string;
  detectedLanguage?: string;
  replyMode?: RoboConReplyMode;
  audioPlayed?: boolean;
}

export interface RoboConChatSession {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
  language: string;
  forcedReplyLang?: string | null;
  replyMode: RoboConReplyMode;
  messages: RoboConUiMessage[];
}

/**
 * Accurate word counter across Arabic, Latin, and CJK scripts
 */
export function countWords(text: string): number {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^\p{L}\p{N}\s=+\-*/×÷]/gu, ' ')
    .trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter((w) => w.length > 0).length;
}

export function computeReportPageWordCount(page: Omit<RoboConReportPage, 'wordCount'>): number {
  const chunks: string[] = [
    page.heading || '',
    ...(page.paragraphs || []),
    ...(page.bulletPoints || []),
    ...(page.examples || []),
  ];
  if (Array.isArray(page.subheadings)) {
    page.subheadings.forEach((sub) => {
      chunks.push(sub.title || '');
      if (Array.isArray(sub.paragraphs) && sub.paragraphs.length > 0) {
        chunks.push(...sub.paragraphs);
      } else if (sub.body) {
        chunks.push(sub.body);
      }
    });
  }
  if (page.equation) {
    chunks.push(page.equation.formula, page.equation.explanation, page.equation.solvedExample);
  }
  if (page.table) {
    chunks.push(page.table.title, ...(page.table.columns || []), page.table.caption);
    (page.table.rows || []).forEach((r) => chunks.push(...r));
  }
  if (page.visual) {
    chunks.push(page.visual.title, page.visual.caption);
  }
  return countWords(chunks.join(' '));
}

const SECTION_TYPE_ORDER: Record<string, number> = {
  cover: 0,
  introduction: 1,
  headings: 1,
  chapter: 1,
  body: 1,
  results: 1,
  conclusion: 1,
  references: 9,
};

/**
 * Strips any forbidden boilerplate strings and keeps Cover at page 1 and References at the final page
 * while preserving the unique structural order assigned per report, with dynamic pageNumber & wordCount.
 */
export function normalizeStrictReportPages(report: RoboConReportData): RoboConReportPage[] {
  const stripBoilerplate = (val: string) =>
    String(val || '')
      .replace(/(?:الملف\s+الصادر|وزارة\s+التعليم|سجل\s+المحادثة|Meta\.Ny\s*·\s*روبوكون|OFFICIAL\s+ACADEMIC\s+REPORT)/gi, '')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();

  const rawPages = Array.isArray(report?.pages) ? report.pages.filter(Boolean) : [];
  if (rawPages.length === 0) return [];

  const sorted = [...rawPages].sort((a, b) => {
    const rankA = SECTION_TYPE_ORDER[a.sectionType || 'chapter'] ?? 1;
    const rankB = SECTION_TYPE_ORDER[b.sectionType || 'chapter'] ?? 1;
    if (rankA !== rankB) return rankA - rankB;
    return (a.pageNumber || 0) - (b.pageNumber || 0);
  });

  return sorted.map((p, idx) => {
    const cleanSubheadings = Array.isArray(p.subheadings)
      ? p.subheadings
          .map((sub) => {
            const subParas =
              Array.isArray(sub.paragraphs) && sub.paragraphs.length > 0
                ? sub.paragraphs.map(stripBoilerplate).filter(Boolean)
                : sub.body
                  ? [stripBoilerplate(sub.body)].filter(Boolean)
                  : [];
            return {
              title: stripBoilerplate(sub.title || ''),
              paragraphs: subParas,
            };
          })
          .filter((sub) => sub.title || (sub.paragraphs && sub.paragraphs.length > 0))
      : undefined;

    const cleaned: Omit<RoboConReportPage, 'wordCount'> = {
      ...p,
      pageNumber: idx + 1,
      heading: stripBoilerplate(p.heading || ''),
      paragraphs: (p.paragraphs || []).map(stripBoilerplate).filter(Boolean),
      subheadings: cleanSubheadings,
      bulletPoints: Array.isArray(p.bulletPoints)
        ? p.bulletPoints.map(stripBoilerplate).filter(Boolean)
        : undefined,
      examples: Array.isArray(p.examples)
        ? p.examples.map(stripBoilerplate).filter(Boolean)
        : undefined,
      equation: p.equation
        ? {
            formula: String(p.equation.formula || '').trim(),
            explanation: stripBoilerplate(p.equation.explanation || ''),
            solvedExample: stripBoilerplate(p.equation.solvedExample || ''),
          }
        : null,
      table:
        p.table && Array.isArray(p.table.columns) && p.table.columns.length > 0
          ? {
              title: stripBoilerplate(p.table.title || ''),
              columns: p.table.columns.map(stripBoilerplate),
              rows: (p.table.rows || []).map((row) => row.map(stripBoilerplate)),
              caption: stripBoilerplate(p.table.caption || ''),
            }
          : null,
      visual: p.visual
        ? {
            ...p.visual,
            title: stripBoilerplate(p.visual.title || ''),
            caption: stripBoilerplate(p.visual.caption || ''),
          }
        : null,
    };

    return {
      ...cleaned,
      wordCount: computeReportPageWordCount(cleaned),
    };
  });
}

export function detectReportIntent(message: string): {
  isReport: boolean;
  pageCount: number;
  topic: string;
} {
  const clean = String(message || '').trim();
  const isReport =
    /(تقرير|بحث|مقال\s+طويل|ورقة\s+علمية|اكتب\s+لي\s+عن.*\d+\s*صفح|write\s+(?:a\s+)?(?:detailed\s+)?report|research\s+paper|\d+\s*(?:pages?|صفح[ةه]|صفحات))/i.test(
      clean
    );

  if (!isReport) {
    return { isReport: false, pageCount: 0, topic: '' };
  }

  let pageCount = 10;
  const pageMatch =
    clean.match(/(\d+)\s*(?:صفحة|صفحه|صفحات|pages?|pp)/i) ||
    clean.match(/(?:من|بـ|في|of)\s*(\d+)\s*(?:صفحة|صفحات|pages?)/i);

  if (pageMatch && pageMatch[1]) {
    const parsed = parseInt(pageMatch[1], 10);
    if (Number.isFinite(parsed) && parsed >= 2) {
      pageCount = Math.min(20, Math.max(3, parsed));
    }
  } else if (/عشر\s*صفحات|عشرة\s*صفحات|ten\s*pages/i.test(clean)) {
    pageCount = 10;
  } else if (/خمس\s*صفحات|خمسة\s*صفحات|five\s*pages/i.test(clean)) {
    pageCount = 5;
  }

  const topic = clean
    .replace(/^(?:اكتب\s+لي|سوي\s+لي|اعمل\s+لي|جهز\s+لي|حضر\s+لي|write\s+me|create|generate)\s+/i, '')
    .replace(/(?:تقرير|بحث|مقال|report|research\s+paper)\s*(?:متكامل|شامل|طويل|مفصل|عن|حول|on|about)?\s*/i, '')
    .replace(/(?:من|بـ|في|of)?\s*\d+\s*(?:صفحة|صفحه|صفحات|pages?)/gi, '')
    .replace(/(?:عشر|عشرة|خمس|خمسة)\s*صفحات/gi, '')
    .trim() || clean;

  return { isReport: true, pageCount, topic };
}

export function formatReportAsPlainText(report: RoboConReportData): string {
  const isAr =
    /^ar/i.test(report.language || '') ||
    /[\u0600-\u06FF]/.test(report.title || report.topic || '');

  const lines: string[] = [
    `${report.title}`,
    report.studentName ? (isAr ? `إعداد الطالب: ${report.studentName}` : `Prepared by: ${report.studentName}`) : '',
    report.studentStage ? (isAr ? `المرحلة الدراسية: ${report.studentStage}` : `Study Stage: ${report.studentStage}`) : '',
    report.reportDate ? (isAr ? `التاريخ: ${report.reportDate}` : `Date: ${report.reportDate}`) : '',
    '====================================================',
    '',
  ].filter((v) => v !== '');

  report.pages.forEach((p) => {
    if (p.sectionType === 'cover') {
      return;
    }
    lines.push(p.heading);
    lines.push('----------------------------------------------------');
    (p.paragraphs || []).forEach((para) => {
      lines.push(para);
      lines.push('');
    });
    if (Array.isArray(p.subheadings) && p.subheadings.length > 0) {
      p.subheadings.forEach((sub) => {
        lines.push(sub.title);
        (sub.paragraphs || []).forEach((sp) => {
          lines.push(sp);
          lines.push('');
        });
      });
    }
    if (Array.isArray(p.bulletPoints) && p.bulletPoints.length > 0) {
      p.bulletPoints.forEach((bp) => lines.push(`• ${bp}`));
      lines.push('');
    }
    if (p.equation) {
      lines.push(p.equation.formula);
      lines.push(p.equation.explanation);
      if (p.equation.solvedExample) lines.push(p.equation.solvedExample);
      lines.push('');
    }
    if (p.examples && p.examples.length > 0) {
      p.examples.forEach((ex) => lines.push(`• ${ex}`));
      lines.push('');
    }
    if (p.table) {
      lines.push(p.table.title || '');
      lines.push(p.table.columns.join(' | '));
      p.table.rows.forEach((row) => lines.push(row.join(' | ')));
      if (p.table.caption) lines.push(p.table.caption);
      lines.push('');
    }
    if (p.visual) {
      lines.push(p.visual.title || '');
      if (p.visual.caption) lines.push(p.visual.caption);
      lines.push('');
    }
  });

  return lines.join('\n').trim();
}

const SESSIONS_STORAGE_PREFIX = 'metany_robocon_chats_v2_';

export function getRoboConSessionsStorageKey(userId?: string | null): string {
  return `${SESSIONS_STORAGE_PREFIX}${userId || 'guest'}`;
}

export function loadRoboConSessions(userId?: string | null): RoboConChatSession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(getRoboConSessionsStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((s) => s && typeof s.id === 'string' && Array.isArray(s.messages));
  } catch {
    return [];
  }
}

export function saveRoboConSessions(sessions: RoboConChatSession[], userId?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    // Strip huge base64 binary previews beyond the most recent 4 sessions to stay well inside localStorage 5MB limit
    const compact = sessions.slice(0, 30).map((sess, idx) => ({
      ...sess,
      messages: sess.messages.slice(-60).map((m) => ({
        ...m,
        attachment: m.attachment
          ? {
              ...m.attachment,
              dataUrl: idx < 4 ? m.attachment.dataUrl : undefined,
              previewUrl: undefined,
            }
          : null,
      })),
    }));
    window.localStorage.setItem(getRoboConSessionsStorageKey(userId), JSON.stringify(compact));
  } catch {
    try {
      // Fallback compact save without attachment dataUrls
      const slim = sessions.slice(0, 15).map((sess) => ({
        ...sess,
        messages: sess.messages.slice(-30).map((m) => ({
          ...m,
          attachment: m.attachment
            ? {
                id: m.attachment.id,
                kind: m.attachment.kind,
                name: m.attachment.name,
                mimeType: m.attachment.mimeType,
                extractedText: m.attachment.extractedText?.slice(0, 1500),
              }
            : null,
        })),
      }));
      window.localStorage.setItem(getRoboConSessionsStorageKey(userId), JSON.stringify(slim));
    } catch {
      // Ignore quota exceeded gracefully
    }
  }
}

export function createEmptyRoboConSession(
  language: string = 'auto',
  replyMode: RoboConReplyMode = 'text',
  defaultTitle?: string
): RoboConChatSession {
  const nowIso = new Date().toISOString();
  const fallbackTitle = /^ar/i.test(language) ? 'محادثة جديدة' : 'New Chat';
  return {
    id: `rc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: defaultTitle || fallbackTitle,
    createdAt: nowIso,
    updatedAt: nowIso,
    language,
    forcedReplyLang: null,
    replyMode,
    messages: [],
  };
}

export interface ImageEditOptions {
  brightness: number; // 50..180, default 100
  contrast: number; // 50..180, default 100
  grayscale: boolean;
  invert: boolean;
  rotateDeg: number; // 0 | 90 | 180 | 270
  format: 'png' | 'jpeg' | 'webp';
}

/**
 * Client-side Image Editor & Format Converter (PNG / JPG / WebP + Filters + Rotation)
 */
export async function editAndConvertImageDataUrl(
  sourceDataUrl: string,
  options: ImageEditOptions
): Promise<{ dataUrl: string; blob: Blob; mimeType: string; ext: string }> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('تعذر تحميل الصورة للتعديل'));
    el.src = sourceDataUrl;
  });

  const rad = ((options.rotateDeg % 360) * Math.PI) / 180;
  const swapSides = options.rotateDeg % 180 !== 0;
  const origW = img.naturalWidth || img.width || 800;
  const origH = img.naturalHeight || img.height || 600;
  const maxDim = 1800;
  const scale = Math.min(1, maxDim / Math.max(origW, origH));
  const w = Math.max(1, Math.round(origW * scale));
  const h = Math.max(1, Math.round(origH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = swapSides ? h : w;
  canvas.height = swapSides ? w : h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  if (options.format === 'jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.filter = [
    `brightness(${options.brightness}%)`,
    `contrast(${options.contrast}%)`,
    options.grayscale ? 'grayscale(100%)' : '',
    options.invert ? 'invert(100%)' : '',
  ]
    .filter(Boolean)
    .join(' ');

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rad);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);

  const mimeType =
    options.format === 'jpeg'
      ? 'image/jpeg'
      : options.format === 'webp'
        ? 'image/webp'
        : 'image/png';
  const quality = options.format === 'png' ? undefined : 0.92;
  const dataUrl = canvas.toDataURL(mimeType, quality);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Image export failed'))),
      mimeType,
      quality
    );
  });

  return {
    dataUrl,
    blob,
    mimeType,
    ext: options.format === 'jpeg' ? 'jpg' : options.format,
  };
}
