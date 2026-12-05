import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import jsPDF from 'jspdf';
import { createWorker } from 'tesseract.js';
import {
  isRtlLangCode,
  resolveLangCode,
  translateBatchClientSide,
} from './clientTranslator';
import {
  isProtectedScientificSymbol,
  lookupScientificArabicOverride,
} from './scientificGuards';

if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

export interface TextLayoutRegion {
  originalText: string;
  translatedText: string;
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax] normalized 0..1000
  role?:
    | 'heading'
    | 'paragraph'
    | 'caption'
    | 'diagram_label'
    | 'axis_label'
    | 'header_footer'
    | 'page_number'
    | 'table_cell';
  textColor?: string;
  bgColor?: string;
  isBold?: boolean;
  align?: 'left' | 'center' | 'right';
  estimatedLines?: number;
  shouldTranslate?: boolean;
}

export interface VisualTranslatedPage {
  pageNumber: number;
  originalDataUrl: string;
  translatedDataUrl: string;
  widthMm: number;
  heightMm: number;
  originalText: string;
  translatedText: string;
  regionsCount: number;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('تعذر تحميل الصورة للمعالجة البصرية.'));
    img.src = src;
  });
}

function parseHexColor(hex?: string): [number, number, number] | null {
  if (!hex || typeof hex !== 'string') return null;
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function colorDist(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

/**
 * Samples local paper/box background color from a 3px perimeter ring around box (excluding dark ink/borders)
 * and detects chromatic ink color (preserving red/blue headings cleanly).
 */
function sampleBoxColors(
  imgData: ImageData,
  x: number,
  y: number,
  w: number,
  h: number
): {
  bg: [number, number, number];
  ink: [number, number, number];
  isChromaticInk: boolean;
} {
  const { width, height, data } = imgData;
  const bgSamples: Array<{ r: number; g: number; b: number; lum: number }> = [];

  const samplePx = (px: number, py: number) => {
    if (px < 0 || py < 0 || px >= width || py >= height) return;
    const idx = (py * width + px) * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    bgSamples.push({ r, g, b, lum });
  };

  // Perimeter ring 2px outside box
  const x0 = Math.max(0, x - 3);
  const y0 = Math.max(0, y - 3);
  const x1 = Math.min(width - 1, x + w + 3);
  const y1 = Math.min(height - 1, y + h + 3);
  const stepX = Math.max(1, Math.floor((x1 - x0) / 18));
  const stepY = Math.max(1, Math.floor((y1 - y0) / 12));

  for (let px = x0; px <= x1; px += stepX) {
    samplePx(px, y0);
    samplePx(px, y1);
  }
  for (let py = y0; py <= y1; py += stepY) {
    samplePx(x0, py);
    samplePx(x1, py);
  }

  let bg: [number, number, number] = [255, 255, 255];
  if (bgSamples.length > 0) {
    bgSamples.sort((a, b) => a.lum - b.lum);
    // Use 75th percentile pixel to ignore stray thin dark lines intersecting the ring
    const pick = bgSamples[Math.min(bgSamples.length - 1, Math.floor(bgSamples.length * 0.75))];
    bg = [pick.r, pick.g, pick.b];
  }

  // Sample interior pixels farthest from bg to extract actual ink color
  let bestDist = 0;
  let chromaticSum = [0, 0, 0];
  let chromaticCount = 0;
  let darkSum = [0, 0, 0];
  let darkCount = 0;

  const ix0 = Math.max(0, x);
  const iy0 = Math.max(0, y);
  const ix1 = Math.min(width - 1, x + w);
  const iy1 = Math.min(height - 1, y + h);
  const ixStep = Math.max(1, Math.floor((ix1 - ix0) / 28));
  const iyStep = Math.max(1, Math.floor((iy1 - iy0) / 18));

  for (let py = iy0; py <= iy1; py += iyStep) {
    for (let px = ix0; px <= ix1; px += ixStep) {
      const idx = (py * width + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const dist = colorDist(r, g, b, bg[0], bg[1], bg[2]);
      if (dist > 45) {
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        if (maxC - minC > 38) {
          chromaticSum[0] += r;
          chromaticSum[1] += g;
          chromaticSum[2] += b;
          chromaticCount++;
        } else if (dist > bestDist * 0.6) {
          darkSum[0] += r;
          darkSum[1] += g;
          darkSum[2] += b;
          darkCount++;
        }
        if (dist > bestDist) bestDist = dist;
      }
    }
  }

  if (chromaticCount >= 2) {
    return {
      bg,
      ink: [
        Math.round(chromaticSum[0] / chromaticCount),
        Math.round(chromaticSum[1] / chromaticCount),
        Math.round(chromaticSum[2] / chromaticCount),
      ],
      isChromaticInk: true,
    };
  }
  if (darkCount >= 1) {
    return {
      bg,
      ink: [
        Math.round(darkSum[0] / darkCount),
        Math.round(darkSum[1] / darkCount),
        Math.round(darkSum[2] / darkCount),
      ],
      isChromaticInk: false,
    };
  }
  return { bg, ink: [15, 23, 42], isChromaticInk: false };
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\n+/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines.length ? lines : [text];
}

/**
 * Cleanly erases original text pixels inside each translatable bounding box (preserving
 * surrounding diagram borders/arrows/circuit symbols) and renders translated text with
 * matching color, weight, alignment, and automatic shrink-to-fit inside constrained boxes.
 */
async function renderTranslatedRegionsOnCanvas(
  img: HTMLImageElement,
  regions: TextLayoutRegion[],
  targetLang: string,
  outputMimeType: string = 'image/png'
): Promise<{ dataUrl: string; blob: Blob }> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font wait errors
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, img.naturalWidth || img.width);
  canvas.height = Math.max(1, img.naturalHeight || img.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('تعذر تهيئة Canvas لإعادة بناء الصفحة المترجمة.');
  }

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const srcImgData = ctx.getImageData(0, 0, canvas.width, canvas.height);

  const targetCode = resolveLangCode(targetLang);
  const isTargetRTL = isRtlLangCode(targetCode);

  const activeRegions = regions.filter((r) => {
    if (!r || !Array.isArray(r.box_2d) || r.box_2d.length !== 4) return false;
    if (r.shouldTranslate === false) return false;
    if (isProtectedScientificSymbol(r.originalText)) return false;
    if (r.role === 'page_number') return false;
    const tr = (r.translatedText || '').trim();
    if (!tr || tr.toLowerCase() === (r.originalText || '').trim().toLowerCase()) return false;
    return true;
  });

  // Sort top-to-bottom
  activeRegions.sort((a, b) => a.box_2d[0] - b.box_2d[0]);

  for (const reg of activeRegions) {
    const [ymin, xmin, ymax, xmax] = reg.box_2d;
    const x = Math.max(0, Math.floor((xmin / 1000) * canvas.width));
    const y = Math.max(0, Math.floor((ymin / 1000) * canvas.height));
    const x2 = Math.min(canvas.width, Math.ceil((xmax / 1000) * canvas.width));
    const y2 = Math.min(canvas.height, Math.ceil((ymax / 1000) * canvas.height));
    const w = x2 - x;
    const h = y2 - y;
    if (w < 6 || h < 6) continue;

    // Apply exact scientific dictionary override for Arabic if matched
    let finalText = reg.translatedText.trim();
    if (targetCode === 'ar') {
      const override = lookupScientificArabicOverride(reg.originalText);
      if (override) finalText = override;
    }

    const sampled = sampleBoxColors(srcImgData, x, y, w, h);
    const parsedHintBg = parseHexColor(reg.bgColor);
    // Prefer local sampled border bg unless it looks noisy/dark while AI says white
    const bgRgb: [number, number, number] =
      parsedHintBg &&
      0.299 * parsedHintBg[0] + 0.587 * parsedHintBg[1] + 0.114 * parsedHintBg[2] > 235 &&
      0.299 * sampled.bg[0] + 0.587 * sampled.bg[1] + 0.114 * sampled.bg[2] < 200
        ? parsedHintBg
        : sampled.bg;

    const parsedHintInk = parseHexColor(reg.textColor);
    const inkRgb: [number, number, number] = sampled.isChromaticInk
      ? sampled.ink
      : parsedHintInk || sampled.ink;

    const bgStyle = `rgb(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]})`;
    const inkStyle = `rgb(${inkRgb[0]}, ${inkRgb[1]}, ${inkRgb[2]})`;

    const isDiagramBox =
      reg.role === 'diagram_label' || reg.role === 'axis_label' || reg.role === 'table_cell';

    if (isDiagramBox) {
      // Selective pixel-aware erasure inside tight diagram boxes so box borders & arrows stay sharp
      const padX = 1;
      const padY = 1;
      const ex0 = Math.max(0, x + padX);
      const ey0 = Math.max(0, y + padY);
      const ex1 = Math.min(canvas.width, x2 - padX);
      const ey1 = Math.min(canvas.height, y2 - padY);
      const ew = Math.max(1, ex1 - ex0);
      const eh = Math.max(1, ey1 - ey0);

      const patch = ctx.getImageData(ex0, ey0, ew, eh);
      const pData = patch.data;

      // Detect continuous horizontal/vertical border rows or columns (>85% dark ink) to protect borders
      const rowDarkRatio = new Float32Array(eh);
      const colDarkRatio = new Float32Array(ew);
      for (let py = 0; py < eh; py++) {
        let darks = 0;
        for (let px = 0; px < ew; px++) {
          const i = (py * ew + px) * 4;
          if (colorDist(pData[i], pData[i + 1], pData[i + 2], bgRgb[0], bgRgb[1], bgRgb[2]) > 35) {
            darks++;
            colDarkRatio[px]++;
          }
        }
        rowDarkRatio[py] = darks / ew;
      }
      for (let px = 0; px < ew; px++) {
        colDarkRatio[px] = colDarkRatio[px] / eh;
      }

      for (let py = 0; py < eh; py++) {
        if (rowDarkRatio[py] > 0.85) continue; // Keep horizontal box/waveform line
        for (let px = 0; px < ew; px++) {
          if (colDarkRatio[px] > 0.85) continue; // Keep vertical box border line
          const i = (py * ew + px) * 4;
          const dist = colorDist(pData[i], pData[i + 1], pData[i + 2], bgRgb[0], bgRgb[1], bgRgb[2]);
          if (dist > 18) {
            pData[i] = bgRgb[0];
            pData[i + 1] = bgRgb[1];
            pData[i + 2] = bgRgb[2];
          }
        }
      }
      ctx.putImageData(patch, ex0, ey0);
    } else {
      // Clean solid background wipe for paragraphs, headings, captions, headers/footers
      ctx.fillStyle = bgStyle;
      ctx.fillRect(Math.max(0, x - 2), Math.max(0, y - 1), Math.min(canvas.width - x + 2, w + 4), Math.min(canvas.height - y + 1, h + 2));
    }

    // Typography & Auto-Shrink-to-Fit inside box
    const isBold = Boolean(reg.isBold || reg.role === 'heading');
    const fontWeight = isBold ? '700' : isDiagramBox ? '600' : '500';
    const estLines = Math.max(
      1,
      reg.estimatedLines || (reg.role === 'paragraph' ? Math.max(1, Math.round(h / 24)) : 1)
    );
    const maxFont = isDiagramBox ? Math.min(34, Math.max(10, Math.round(h * 0.72))) : Math.min(44, Math.max(11, Math.round((h / estLines) * 0.78)));
    const minFont = Math.max(8, Math.round(canvas.width * 0.0065));

    const maxDrawW = Math.max(8, w - (isDiagramBox ? 4 : 2));
    let chosenSize = maxFont;
    let wrappedLines: string[] = [finalText];

    for (let sz = maxFont; sz >= minFont; sz -= 1) {
      ctx.font = `${fontWeight} ${sz}px 'Cairo', 'Tajawal', Arial, sans-serif`;
      const candidateLines = wrapLines(ctx, finalText, maxDrawW);
      const widest = Math.max(...candidateLines.map((ln) => ctx.measureText(ln).width), 0);
      const totalH = candidateLines.length * (sz * 1.24);
      if (widest <= maxDrawW + 2 && totalH <= h * 1.08) {
        chosenSize = sz;
        wrappedLines = candidateLines;
        break;
      }
      if (sz === minFont) {
        chosenSize = minFont;
        wrappedLines = candidateLines;
      }
    }

    ctx.save();
    // Clip strictly inside box for diagram labels so text never leaks over nearby wires/shapes
    if (isDiagramBox) {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
    }

    ctx.font = `${fontWeight} ${chosenSize}px 'Cairo', 'Tajawal', Arial, sans-serif`;
    ctx.fillStyle = inkStyle;
    ctx.direction = isTargetRTL ? 'rtl' : 'ltr';
    ctx.textBaseline = 'middle';

    let align: 'left' | 'center' | 'right' = reg.align || (isDiagramBox ? 'center' : isTargetRTL ? 'right' : 'left');
    // Flip left-aligned body text to right-aligned when translating into RTL Arabic
    if (!isDiagramBox && isTargetRTL && align === 'left') {
      align = 'right';
    } else if (!isDiagramBox && !isTargetRTL && align === 'right') {
      align = 'left';
    }
    ctx.textAlign = align;

    const lineHeight = chosenSize * 1.24;
    const blockH = wrappedLines.length * lineHeight;
    const startY = y + Math.max(0, (h - blockH) / 2) + lineHeight / 2;

    const anchorX =
      align === 'center' ? x + w / 2 : align === 'right' ? x + w - 2 : x + 2;

    wrappedLines.forEach((ln, idx) => {
      ctx.fillText(ln, anchorX, startY + idx * lineHeight);
    });
    ctx.restore();
  }

  const targetMime =
    outputMimeType === 'image/jpeg' || outputMimeType === 'image/jpg'
      ? 'image/jpeg'
      : 'image/png';
  const dataUrl = canvas.toDataURL(targetMime, 0.95);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('تعذر توليد ملف الصورة المترجمة.'))),
      targetMime,
      0.95
    );
  });

  return { dataUrl, blob };
}

/**
 * Fallback OCR bounding-box detector using Tesseract.js when /api/translate/image-layout is unavailable.
 */
async function fallbackOcrRegions(
  imageDataUrl: string,
  sourceLang: string,
  targetLang: string
): Promise<TextLayoutRegion[]> {
  const worker = await createWorker('eng+ara');
  try {
    const res = await worker.recognize(imageDataUrl);
    const img = await loadImageElement(imageDataUrl);
    const W = Math.max(1, img.naturalWidth || img.width);
    const H = Math.max(1, img.naturalHeight || img.height);

    const rawLines = (res.data as any)?.lines || [];
    const usableLines = rawLines.filter(
      (ln: any) =>
        ln?.text?.trim() &&
        !isProtectedScientificSymbol(ln.text.trim()) &&
        ln.bbox &&
        ln.bbox.x1 > ln.bbox.x0
    );

    if (!usableLines.length) return [];

    const texts = usableLines.map((ln: any) => ln.text.trim());
    const translated = await translateBatchClientSide(texts, targetLang, undefined, sourceLang);

    return usableLines.map((ln: any, i: number) => ({
      originalText: texts[i],
      translatedText: translated[i] || texts[i],
      box_2d: [
        Math.round((ln.bbox.y0 / H) * 1000),
        Math.round((ln.bbox.x0 / W) * 1000),
        Math.round((ln.bbox.y1 / H) * 1000),
        Math.round((ln.bbox.x1 / W) * 1000),
      ],
      role: 'paragraph',
      shouldTranslate: true,
    }));
  } finally {
    await worker.terminate();
  }
}

/**
 * Translates a standalone image OR rendered page visually, preserving layout, figures,
 * red/bold titles, equations, circuit labels, and translating diagram labels inside figures.
 */
export async function translateImageVisualExact(
  imageDataUrl: string,
  mimeType: string,
  sourceLang: string,
  targetLang: string,
  options?: {
    nativeTextHints?: string;
    fallbackRegions?: TextLayoutRegion[];
    onStatus?: (msg: string) => void;
  }
): Promise<{
  originalDataUrl: string;
  translatedDataUrl: string;
  translatedBlob: Blob;
  originalText: string;
  translatedText: string;
  regionsCount: number;
  width: number;
  height: number;
}> {
  const img = await loadImageElement(imageDataUrl);
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;

  let regions: TextLayoutRegion[] = [];
  let fullOriginalText = '';
  let fullTranslatedText = '';

  options?.onStatus?.('تحليل أماكن النصوص والرسومات والألوان...');
  try {
    const controller = new AbortController();
    const tid = window.setTimeout(() => controller.abort(), 48000);
    try {
      const res = await fetch('/api/translate/image-layout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageDataUrl,
          mimeType,
          sourceLang,
          targetLang,
          nativeTextHints: options?.nativeTextHints || '',
        }),
        signal: controller.signal,
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.success && Array.isArray(data.regions) && data.regions.length > 0) {
          regions = data.regions;
          fullOriginalText = data.fullOriginalText || '';
          fullTranslatedText = data.fullTranslatedText || '';
        }
      }
    } finally {
      window.clearTimeout(tid);
    }
  } catch {
    // Fall back gracefully below
  }

  // Fallback 1: Native PDF bounding regions (exact coordinates from pdf.js!)
  if (regions.length === 0 && options?.fallbackRegions && options.fallbackRegions.length > 0) {
    options?.onStatus?.('ترجمة النصوص المستخرجة مع الحفاظ التام على مواقعها الأصلية...');
    const translatableTexts = options.fallbackRegions.map((r) => r.originalText);
    const translatedArr = await translateBatchClientSide(
      translatableTexts,
      targetLang,
      undefined,
      sourceLang
    );
    regions = options.fallbackRegions.map((r, i) => ({
      ...r,
      translatedText: translatedArr[i] || r.originalText,
    }));
    fullOriginalText = translatableTexts.join('\n');
    fullTranslatedText = translatedArr.join('\n');
  }

  // Fallback 2: Browser Tesseract OCR + batch scientific translation
  if (regions.length === 0) {
    options?.onStatus?.('استخراج مواضع النصوص والرسومات محلياً (OCR)...');
    regions = await fallbackOcrRegions(imageDataUrl, sourceLang, targetLang);
    fullOriginalText = regions.map((r) => r.originalText).join('\n');
    fullTranslatedText = regions.map((r) => r.translatedText).join('\n');
  }

  options?.onStatus?.(`إعادة رسم الصفحة والرسومات بالترجمة النظيفة (${regions.length} عنصر)...`);
  const rendered = await renderTranslatedRegionsOnCanvas(img, regions, targetLang, mimeType);

  return {
    originalDataUrl: imageDataUrl,
    translatedDataUrl: rendered.dataUrl,
    translatedBlob: rendered.blob,
    originalText: fullOriginalText || regions.map((r) => r.originalText).join('\n'),
    translatedText: fullTranslatedText || regions.map((r) => r.translatedText).join('\n'),
    regionsCount: regions.length,
    width,
    height,
  };
}

/**
 * Extracts exact text-line bounding boxes from a PDF.js page as fallback geometry
 * & native hints for zero-typo scientific translation.
 */
async function extractPdfPageLineRegions(
  page: any,
  viewport: any
): Promise<{ hints: string; fallbackRegions: TextLayoutRegion[] }> {
  const textContent = await page.getTextContent();
  const styles = (textContent as any).styles || {};
  const rawItems = (textContent.items as Array<any>).filter(
    (it) => typeof it.str === 'string' && it.str.trim().length > 0
  );

  interface LineBucket {
    items: Array<{
      str: string;
      vx: number;
      vy: number;
      vw: number;
      vh: number;
      bold: boolean;
    }>;
    baselineY: number;
  }

  const lines: LineBucket[] = [];
  for (const it of rawItems) {
    const tx = pdfjsLib.Util.transform(viewport.transform, it.transform);
    const fontHeight = Math.max(8, Math.hypot(tx[2], tx[3]) || Math.hypot(tx[0], tx[1]) || 12);
    const vx = tx[4];
    const vy = tx[5]; // baseline in viewport canvas coords (top-down)
    const vw = Math.max(6, (it.width || 0) * viewport.scale);
    const fontInfo = styles[it.fontName]?.fontFamily || it.fontName || '';
    const bold = /bold|heavy|black|demi/i.test(String(fontInfo));

    let bucket = lines.find((ln) => Math.abs(ln.baselineY - vy) <= Math.max(4, fontHeight * 0.45));
    if (!bucket) {
      bucket = { items: [], baselineY: vy };
      lines.push(bucket);
    }
    bucket.items.push({ str: it.str, vx, vy, vw, vh: fontHeight, bold });
  }

  lines.sort((a, b) => a.baselineY - b.baselineY);
  const regions: TextLayoutRegion[] = [];
  const hintLines: string[] = [];

  for (const ln of lines) {
    ln.items.sort((a, b) => a.vx - b.vx);
    // Split into separated horizontal segments if there is a wide column/diagram gap
    const segments: typeof ln.items[] = [];
    let currSeg: typeof ln.items = [];
    for (const item of ln.items) {
      if (currSeg.length > 0) {
        const prev = currSeg[currSeg.length - 1];
        const gap = item.vx - (prev.vx + prev.vw);
        if (gap > Math.max(22, item.vh * 2.1)) {
          segments.push(currSeg);
          currSeg = [item];
          continue;
        }
      }
      currSeg.push(item);
    }
    if (currSeg.length) segments.push(currSeg);

    for (const seg of segments) {
      const text = seg.map((s) => s.str).join(' ').replace(/\s+/g, ' ').trim();
      if (!text) continue;
      hintLines.push(text);

      const minX = Math.min(...seg.map((s) => s.vx));
      const maxX = Math.max(...seg.map((s) => s.vx + s.vw));
      const maxH = Math.max(...seg.map((s) => s.vh));
      const topY = seg[0].vy - maxH * 0.88;
      const botY = seg[0].vy + maxH * 0.25;

      const ymin = Math.max(0, Math.min(999, Math.round((topY / viewport.height) * 1000)));
      const ymax = Math.max(ymin + 4, Math.min(1000, Math.round((botY / viewport.height) * 1000)));
      const xmin = Math.max(0, Math.min(999, Math.round((minX / viewport.width) * 1000)));
      const xmax = Math.max(xmin + 4, Math.min(1000, Math.round((maxX / viewport.width) * 1000)));

      regions.push({
        originalText: text,
        translatedText: text,
        box_2d: [ymin, xmin, ymax, xmax],
        role: maxH > 18 ? 'heading' : 'paragraph',
        isBold: seg.some((s) => s.bold),
        shouldTranslate: !isProtectedScientificSymbol(text),
      });
    }
  }

  return {
    hints: hintLines.join('\n'),
    fallbackRegions: regions,
  };
}

/**
 * Translates an entire PDF document page-by-page in strict order, keeping:
 * - Exact same number of pages (no added or deleted pages)
 * - Exact original A4 / page dimensions, margins, headers, footers & page numbers
 * - Exact text positions, font colors (red bold stays red bold), and sizes
 * - Diagrams & charts kept untouched in place with text inside diagrams cleanly translated
 * - Protected scientific formulas, numbers & circuit symbols untouched
 */
export async function translatePdfVisualExact(
  fileBuffer: ArrayBuffer,
  originalFileName: string,
  sourceLang: string,
  targetLang: string,
  onProgress?: (percent: number, status: string) => void,
  onLog?: (msg: string) => void
): Promise<{
  blob: Blob;
  fileName: string;
  pages: VisualTranslatedPage[];
  pageCount: number;
  originalText: string;
  translatedText: string;
}> {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(fileBuffer.slice(0)),
  });
  const pdf = await loadingTask.promise;
  const totalPages = pdf.numPages || 1;
  const pages: VisualTranslatedPage[] = [];

  const SCALE = 2.0; // High-DPI crisp rendering (~1190x1684px for A4)
  let outputPdf: jsPDF | null = null;

  onProgress?.(5, `بدء ترجمة ملف PDF صفحة بصفحة (${totalPages} صفحة) مع الحفاظ التام على التصميم...`);

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    onLog?.(`معالجة الصفحة ${pageNum} من ${totalPages}...`);
    const page = await pdf.getPage(pageNum);
    const baseViewport = page.getViewport({ scale: 1.0 });
    const widthMm = (baseViewport.width * 25.4) / 72;
    const heightMm = (baseViewport.height * 25.4) / 72;

    const viewport = page.getViewport({ scale: SCALE });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('تعذر تهيئة Canvas لعرض صفحة PDF.');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;

    const originalDataUrl = canvas.toDataURL('image/png', 0.95);
    const { hints, fallbackRegions } = await extractPdfPageLineRegions(page, viewport);

    const pageRes = await translateImageVisualExact(
      originalDataUrl,
      'image/png',
      sourceLang,
      targetLang,
      {
        nativeTextHints: hints,
        fallbackRegions,
        onStatus: (m) => onLog?.(`صفحة ${pageNum}/${totalPages}: ${m}`),
      }
    );

    pages.push({
      pageNumber: pageNum,
      originalDataUrl: pageRes.originalDataUrl,
      translatedDataUrl: pageRes.translatedDataUrl,
      widthMm,
      heightMm,
      originalText: pageRes.originalText,
      translatedText: pageRes.translatedText,
      regionsCount: pageRes.regionsCount,
    });

    const orientation = widthMm > heightMm ? 'landscape' : 'portrait';
    if (!outputPdf) {
      outputPdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: [widthMm, heightMm],
        compress: true,
      });
    } else {
      outputPdf.addPage([widthMm, heightMm], orientation);
    }
    outputPdf.addImage(pageRes.translatedDataUrl, 'PNG', 0, 0, widthMm, heightMm, undefined, 'FAST');

    const pct = Math.min(96, Math.round((pageNum / totalPages) * 90) + 6);
    onProgress?.(pct, `تمت ترجمة الصفحة ${pageNum} من ${totalPages} بنفس الشكل والأبعاد`);
  }

  if (!outputPdf) {
    throw new Error('لم يتم العثور على صفحات في ملف PDF.');
  }

  const blob = outputPdf.output('blob');
  onProgress?.(100, `اكتملت ترجمة جميع الصفحات (${totalPages}) مع الحفاظ التام على التخطيط والرسومات.`);

  return {
    blob,
    fileName: originalFileName, // caller applies getTranslatedFileName
    pages,
    pageCount: totalPages,
    originalText: pages
      .map((p) => (totalPages > 1 ? `--- صفحة ${p.pageNumber} ---\n${p.originalText}` : p.originalText))
      .join('\n\n'),
    translatedText: pages
      .map((p) => (totalPages > 1 ? `--- صفحة ${p.pageNumber} ---\n${p.translatedText}` : p.translatedText))
      .join('\n\n'),
  };
}

/**
 * Converts a high-resolution translated image into a matching clean PDF document
 * (used when the user uploads an image and also wants "تحميل كـ PDF").
 */
export async function buildPdfFromTranslatedImage(
  imageDataUrl: string,
  widthPx: number,
  heightPx: number
): Promise<Blob> {
  const isLandscape = widthPx > heightPx;
  const pdf = new jsPDF({
    orientation: isLandscape ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const ratio = Math.min(pageW / Math.max(1, widthPx), pageH / Math.max(1, heightPx));
  const drawW = widthPx * ratio;
  const drawH = heightPx * ratio;
  const offsetX = (pageW - drawW) / 2;
  const offsetY = (pageH - drawH) / 2;

  const imgFormat = imageDataUrl.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
  pdf.addImage(imageDataUrl, imgFormat, offsetX, offsetY, drawW, drawH, undefined, 'FAST');
  return pdf.output('blob');
}
