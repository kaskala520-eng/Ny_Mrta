import JSZip from 'jszip';
import mammoth from 'mammoth';
import {
  isRtlLangCode,
  resolveLangCode,
  translateBatchClientSide,
} from './clientTranslator';
import { isProtectedScientificSymbol } from './scientificGuards';
import {
  translateImageVisualExact,
  translatePdfVisualExact,
  VisualTranslatedPage,
} from './visualPageTranslator';

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function unescapeXml(safe: string): string {
  return safe
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

export function getTranslatedFileName(originalName: string, targetLang: string): string {
  const dotIndex = originalName.lastIndexOf('.');
  const ext = dotIndex !== -1 ? originalName.slice(dotIndex) : '';
  const baseName = dotIndex !== -1 ? originalName.slice(0, dotIndex) : originalName;

  let langLabel = 'Arabic';
  const cleanLang = targetLang.toLowerCase().trim();
  if (cleanLang === 'ar' || cleanLang.includes('عربي') || cleanLang.includes('arabic')) langLabel = 'Arabic';
  else if (cleanLang === 'en' || cleanLang.includes('english') || cleanLang.includes('إنجليز')) langLabel = 'English';
  else if (cleanLang === 'ku' || cleanLang.includes('kurd') || cleanLang.includes('كرد')) langLabel = 'Kurdish';
  else if (cleanLang === 'tr' || cleanLang.includes('türk') || cleanLang.includes('ترك')) langLabel = 'Turkish';
  else if (cleanLang === 'fr' || cleanLang.includes('franç') || cleanLang.includes('فرنس')) langLabel = 'French';
  else if (cleanLang === 'de' || cleanLang.includes('deutsch') || cleanLang.includes('ألمان')) langLabel = 'German';
  else if (cleanLang === 'es' || cleanLang.includes('españ') || cleanLang.includes('إسبان')) langLabel = 'Spanish';
  else if (cleanLang === 'fa' || cleanLang.includes('فارس') || cleanLang.includes('persian')) langLabel = 'Persian';
  else langLabel = targetLang.replace(/[^a-zA-Z0-9\u0600-\u06FF_-]/g, '_') || 'Translated';

  return `${baseName}-${langLabel}${ext}`;
}

export function isPureFormulaOrSymbol(raw: string): boolean {
  return isProtectedScientificSymbol(raw);
}

/**
 * Batch translate an array of strings with scientific preservation
 */
export async function translateBatchSentences(
  items: string[],
  targetLang: string = 'العربية',
  _unusedKey?: string,
  onProgress?: (processed: number, total: number) => void,
  sourceLang: string = 'auto'
): Promise<string[]> {
  return translateBatchClientSide(items, targetLang, onProgress, sourceLang);
}

/**
 * Translates all <w:t> runs inside a Word XML part (document, header, footer, footnotes),
 * coalescing adjacent same-styled runs so sentences translate smoothly while keeping red/bold
 * formatting, tables, A4 sectPr margins, and page numbers 100% intact.
 */
async function translateWordXmlPart(
  xmlText: string,
  sourceLang: string,
  targetLang: string,
  setRtlBidi: boolean,
  onStatus?: (msg: string) => void
): Promise<{ xml: string; count: number }> {
  const paragraphRegex = /<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g;
  const paragraphs: Array<{ start: number; end: number; raw: string }> = [];
  let pm: RegExpExecArray | null;
  while ((pm = paragraphRegex.exec(xmlText)) !== null) {
    paragraphs.push({ start: pm.index, end: pm.index + pm[0].length, raw: pm[0] });
  }

  interface SpanTask {
    paraIndex: number;
    nodeIndices: number[]; // indices of <w:t> in that paragraph
    combinedText: string;
  }

  const parsedParagraphs = paragraphs.map((p) => {
    const wtRegex = /(<w:t(?:\s+[^>]*)?>)([\s\S]*?)(<\/w:t>)/g;
    const nodes: Array<{
      start: number;
      end: number;
      openTag: string;
      text: string;
      closeTag: string;
    }> = [];
    let wm: RegExpExecArray | null;
    while ((wm = wtRegex.exec(p.raw)) !== null) {
      nodes.push({
        start: wm.index,
        end: wm.index + wm[0].length,
        openTag: wm[1],
        text: unescapeXml(wm[2]),
        closeTag: wm[3],
      });
    }
    return { ...p, nodes };
  });

  // Group contiguous <w:t> nodes within each paragraph that are separated only by simple run tags
  // without <w:drawing>, <w:pict>, <w:br>, or <w:instrText>
  const spanTasks: SpanTask[] = [];
  parsedParagraphs.forEach((p, pIdx) => {
    if (!p.nodes.length) return;
    let group: number[] = [0];

    for (let i = 1; i < p.nodes.length; i++) {
      const between = p.raw.slice(p.nodes[i - 1].end, p.nodes[i].start);
      const hasHardBreakOrMedia =
        /<w:(?:drawing|pict|br|cr|tab|instrText|fldChar|footnoteReference|endnoteReference)/i.test(
          between
        );
      // Also keep separate spans when run formatting (<w:rPr>) changes (e.g. red bold vs normal)
      const prevRunStart = p.raw.lastIndexOf('<w:r', p.nodes[i - 1].start);
      const currRunStart = p.raw.lastIndexOf('<w:r', p.nodes[i].start);
      const prevRpr = prevRunStart >= 0 ? p.raw.slice(prevRunStart, p.nodes[i - 1].start).match(/<w:rPr>[\s\S]*?<\/w:rPr>/)?.[0] || '' : '';
      const currRpr = currRunStart >= 0 ? p.raw.slice(currRunStart, p.nodes[i].start).match(/<w:rPr>[\s\S]*?<\/w:rPr>/)?.[0] || '' : '';

      if (!hasHardBreakOrMedia && prevRpr === currRpr) {
        group.push(i);
      } else {
        const text = group.map((idx) => p.nodes[idx].text).join('');
        if (text.trim() && !isProtectedScientificSymbol(text.trim())) {
          spanTasks.push({ paraIndex: pIdx, nodeIndices: group, combinedText: text });
        }
        group = [i];
      }
    }

    const lastText = group.map((idx) => p.nodes[idx].text).join('');
    if (lastText.trim() && !isProtectedScientificSymbol(lastText.trim())) {
      spanTasks.push({ paraIndex: pIdx, nodeIndices: group, combinedText: lastText });
    }
  });

  if (spanTasks.length > 0) {
    const translated = await translateBatchClientSide(
      spanTasks.map((t) => t.combinedText),
      targetLang,
      (proc, tot) => onStatus?.(`ترجمة مستند Word: ${proc} من ${tot} فقرة/عنصر...`),
      sourceLang
    );

    spanTasks.forEach((task, idx) => {
      const nodes = parsedParagraphs[task.paraIndex].nodes;
      const newText = translated[idx] || task.combinedText;
      nodes[task.nodeIndices[0]].text = newText;
      for (let k = 1; k < task.nodeIndices.length; k++) {
        nodes[task.nodeIndices[k]].text = '';
      }
    });
  }

  // Rebuild XML preserving every margin, table, drawing, color, and page number
  let rebuiltXml = '';
  let lastCursor = 0;

  for (const p of parsedParagraphs) {
    rebuiltXml += xmlText.slice(lastCursor, p.start);

    let pOut = '';
    let pCursor = 0;
    for (const node of p.nodes) {
      pOut += p.raw.slice(pCursor, node.start);
      const openWithSpace = node.openTag.includes('xml:space')
        ? node.openTag
        : node.openTag.replace('<w:t', '<w:t xml:space="preserve"');
      pOut += `${openWithSpace}${escapeXml(node.text)}${node.closeTag}`;
      pCursor = node.end;
    }
    pOut += p.raw.slice(pCursor);

    // Inject <w:bidi/> inside <w:pPr> for RTL languages if not present
    if (setRtlBidi && p.nodes.some((n) => n.text.trim().length > 0)) {
      if (/<w:pPr\s*>/i.test(pOut) && !/<w:bidi\b/i.test(pOut)) {
        pOut = pOut.replace(/<w:pPr\s*>/i, '<w:pPr><w:bidi/>');
      } else if (!/<w:pPr\b/i.test(pOut)) {
        pOut = pOut.replace(/(<w:p(?:\s[^>]*)?>)/i, '$1<w:pPr><w:bidi/></w:pPr>');
      }
    }

    rebuiltXml += pOut;
    lastCursor = p.end;
  }
  rebuiltXml += xmlText.slice(lastCursor);

  return { xml: rebuiltXml, count: spanTasks.length };
}

/**
 * Translate DOCX in-place via JSZip while preserving A4 page layout, margins, headers, footers,
 * page numbers, tables, colors/bold headings, AND translating text inside embedded diagram images!
 */
export async function translateDocxExact(
  fileBuffer: ArrayBuffer,
  originalFileName: string,
  targetLang: string,
  onStatus?: (status: string) => void,
  sourceLang: string = 'auto'
): Promise<{
  blob: Blob;
  fileName: string;
  translatedCount: number;
  originalHtmlPreview?: string;
  translatedHtmlPreview?: string;
}> {
  onStatus?.('فك ضغط مستند Word الأصلي وفحص الصفحات والهوامش والرسومات...');
  const zip = await JSZip.loadAsync(fileBuffer.slice(0));
  const docXmlFile = zip.file('word/document.xml');

  if (!docXmlFile) {
    throw new Error('الملف ليس مستند DOCX صالحاً (word/document.xml غير موجود).');
  }

  let origHtml = '';
  try {
    const mOrig = await mammoth.convertToHtml(
      { arrayBuffer: fileBuffer.slice(0) },
      {
        convertImage: mammoth.images.imgElement((image) =>
          image.read('base64').then((b64) => ({ src: `data:${image.contentType};base64,${b64}` }))
        ),
      }
    );
    origHtml = mOrig.value || '';
  } catch {
    // ignore preview warning
  }

  const isRTL = isRtlLangCode(resolveLangCode(targetLang));
  let totalTranslated = 0;

  // Translate main body + headers + footers + footnotes/endnotes
  const xmlTargets = [
    'word/document.xml',
    ...zip
      .file(/^word\/(?:header|footer)\d*\.xml$/)
      .map((f) => f.name),
    'word/footnotes.xml',
    'word/endnotes.xml',
  ];

  for (const xmlPath of xmlTargets) {
    const f = zip.file(xmlPath);
    if (!f) continue;
    const rawXml = await f.async('text');
    const res = await translateWordXmlPart(rawXml, sourceLang, targetLang, isRTL, onStatus);
    zip.file(xmlPath, res.xml);
    totalTranslated += res.count;
  }

  // Translate embedded diagrams/figures inside word/media/*.png|jpg|jpeg
  const mediaImages = zip.file(/^word\/media\/.+\.(png|jpg|jpeg)$/i);
  for (let i = 0; i < mediaImages.length; i++) {
    const imgEntry = mediaImages[i];
    const lowerImg = imgEntry.name.toLowerCase();
    const mime = lowerImg.endsWith('.png') ? 'image/png' : 'image/jpeg';
    try {
      onStatus?.(`ترجمة النصوص داخل الرسمة المرفقة (${i + 1} من ${mediaImages.length})...`);
      const b64 = await imgEntry.async('base64');
      const dataUrl = `data:${mime};base64,${b64}`;
      const imgRes = await translateImageVisualExact(dataUrl, mime, sourceLang, targetLang);
      if (imgRes.regionsCount > 0) {
        const translatedArrBuf = await imgRes.translatedBlob.arrayBuffer();
        zip.file(imgEntry.name, translatedArrBuf);
      }
    } catch {
      // Preserve original image if diagram translation encounters any issue
    }
  }

  const outputBlob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });

  let transHtml = '';
  try {
    const outBuf = await outputBlob.arrayBuffer();
    const mTrans = await mammoth.convertToHtml(
      { arrayBuffer: outBuf },
      {
        convertImage: mammoth.images.imgElement((image) =>
          image.read('base64').then((b64) => ({ src: `data:${image.contentType};base64,${b64}` }))
        ),
      }
    );
    transHtml = mTrans.value || '';
  } catch {
    // ignore preview warning
  }

  return {
    blob: outputBlob,
    fileName: getTranslatedFileName(originalFileName, targetLang),
    translatedCount: totalTranslated,
    originalHtmlPreview: origHtml || undefined,
    translatedHtmlPreview: transHtml || undefined,
  };
}

/**
 * Translate XLSX in-place via JSZip while preserving sheets, formulas, styles & column widths
 */
export async function translateXlsxExact(
  fileBuffer: ArrayBuffer,
  originalFileName: string,
  targetLang: string,
  onStatus?: (status: string) => void,
  sourceLang: string = 'auto'
): Promise<{ blob: Blob; fileName: string; translatedCount: number }> {
  onStatus?.('فحص مصنف Excel وحفظ التنسيقات والأعمدة...');
  const zip = await JSZip.loadAsync(fileBuffer.slice(0));
  let totalTranslated = 0;

  const sharedStringsFile = zip.file('xl/sharedStrings.xml');
  if (sharedStringsFile) {
    const sstXml = await sharedStringsFile.async('text');
    const tRegex = /(<t(?:\s+[^>]*)?>)([\s\S]*?)(<\/t>)/g;
    const matches: Array<{ full: string; openTag: string; text: string; closeTag: string; index: number }> = [];

    let m: RegExpExecArray | null;
    while ((m = tRegex.exec(sstXml)) !== null) {
      matches.push({
        full: m[0],
        openTag: m[1],
        text: m[2],
        closeTag: m[3],
        index: m.index,
      });
    }

    const textsToTranslate: string[] = [];
    const indexMap: number[] = [];

    for (let i = 0; i < matches.length; i++) {
      const rawText = unescapeXml(matches[i].text);
      if (rawText.trim().length > 0 && !isPureFormulaOrSymbol(rawText)) {
        textsToTranslate.push(rawText);
        indexMap.push(i);
      }
    }

    if (textsToTranslate.length > 0) {
      onStatus?.(`ترجمة ${textsToTranslate.length} خلية نصية في Excel...`);
      const translated = await translateBatchClientSide(
        textsToTranslate,
        targetLang,
        (p, t) => onStatus?.(`ترجمة Excel: ${p} من ${t} خلية...`),
        sourceLang
      );

      for (let k = 0; k < indexMap.length; k++) {
        const matchIdx = indexMap[k];
        matches[matchIdx].text = escapeXml(translated[k] || textsToTranslate[k]);
      }

      let modifiedSstXml = '';
      let lastIdx = 0;
      for (const item of matches) {
        modifiedSstXml += sstXml.slice(lastIdx, item.index);
        modifiedSstXml += `${item.openTag}${item.text}${item.closeTag}`;
        lastIdx = item.index + item.full.length;
      }
      modifiedSstXml += sstXml.slice(lastIdx);

      zip.file('xl/sharedStrings.xml', modifiedSstXml);
      totalTranslated += textsToTranslate.length;
    }
  }

  const outputBlob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  return {
    blob: outputBlob,
    fileName: getTranslatedFileName(originalFileName, targetLang),
    translatedCount: totalTranslated,
  };
}

/**
 * Translate PPTX in-place via JSZip while preserving slides, shapes, images & design
 */
export async function translatePptxExact(
  fileBuffer: ArrayBuffer,
  originalFileName: string,
  targetLang: string,
  onStatus?: (status: string) => void,
  sourceLang: string = 'auto'
): Promise<{ blob: Blob; fileName: string; translatedCount: number }> {
  onStatus?.('فحص شرائح PowerPoint...');
  const zip = await JSZip.loadAsync(fileBuffer.slice(0));
  const slideFiles = zip.file(/^ppt\/slides\/slide\d+\.xml$/);

  if (slideFiles.length === 0) {
    throw new Error('الملف ليس عرض PowerPoint صالحاً أو لا يحتوي على شرائح.');
  }

  let totalTranslated = 0;

  for (let s = 0; s < slideFiles.length; s++) {
    const slideFile = slideFiles[s];
    const slideXml = await slideFile.async('text');
    const atRegex = /(<a:t(?:\s+[^>]*)?>)([\s\S]*?)(<\/a:t>)/g;
    const matches: Array<{ full: string; openTag: string; text: string; closeTag: string; index: number }> = [];

    let m: RegExpExecArray | null;
    while ((m = atRegex.exec(slideXml)) !== null) {
      matches.push({
        full: m[0],
        openTag: m[1],
        text: m[2],
        closeTag: m[3],
        index: m.index,
      });
    }

    const textsToTranslate: string[] = [];
    const indexMap: number[] = [];

    for (let i = 0; i < matches.length; i++) {
      const rawText = unescapeXml(matches[i].text);
      if (rawText.trim().length > 0 && !isPureFormulaOrSymbol(rawText)) {
        textsToTranslate.push(rawText);
        indexMap.push(i);
      }
    }

    if (textsToTranslate.length > 0) {
      onStatus?.(`ترجمة شريحة ${s + 1} من ${slideFiles.length}...`);
      const translated = await translateBatchClientSide(
        textsToTranslate,
        targetLang,
        undefined,
        sourceLang
      );

      for (let k = 0; k < indexMap.length; k++) {
        const matchIdx = indexMap[k];
        matches[matchIdx].text = escapeXml(translated[k] || textsToTranslate[k]);
      }

      let modifiedSlideXml = '';
      let lastIdx = 0;
      for (const item of matches) {
        modifiedSlideXml += slideXml.slice(lastIdx, item.index);
        modifiedSlideXml += `${item.openTag}${item.text}${item.closeTag}`;
        lastIdx = item.index + item.full.length;
      }
      modifiedSlideXml += slideXml.slice(lastIdx);

      zip.file(slideFile.name, modifiedSlideXml);
      totalTranslated += textsToTranslate.length;
    }
  }

  const outputBlob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  });

  return {
    blob: outputBlob,
    fileName: getTranslatedFileName(originalFileName, targetLang),
    translatedCount: totalTranslated,
  };
}

/**
 * Translate PDF page-by-page preserving 100% of A4 size, margins, headers/footers,
 * page numbers, red/bold colors, equations, circuit labels & translated diagrams.
 */
export async function translatePdfExact(
  fileBuffer: ArrayBuffer,
  originalFileName: string,
  targetLang: string,
  onStatus?: (status: string) => void,
  sourceLang: string = 'auto',
  onProgress?: (percent: number, status: string) => void
): Promise<{
  blob: Blob;
  fileName: string;
  translatedText: string;
  originalText: string;
  pages: VisualTranslatedPage[];
  pageCount: number;
}> {
  const res = await translatePdfVisualExact(
    fileBuffer,
    originalFileName,
    sourceLang,
    targetLang,
    onProgress,
    onStatus
  );

  return {
    blob: res.blob,
    fileName: getTranslatedFileName(originalFileName, targetLang),
    translatedText: res.translatedText,
    originalText: res.originalText,
    pages: res.pages,
    pageCount: res.pageCount,
  };
}

export async function translateExactDocument(
  file: File,
  targetLang: string,
  _sourceText?: string,
  onStatus?: (status: string) => void,
  sourceLang: string = 'auto',
  onProgress?: (percent: number, status: string) => void
): Promise<{
  blob: Blob;
  fileName: string;
  translatedCount?: number;
  pageCount?: number;
  fileType: string;
  pages?: VisualTranslatedPage[];
  originalText?: string;
  translatedText?: string;
  originalHtmlPreview?: string;
  translatedHtmlPreview?: string;
  imageWidth?: number;
  imageHeight?: number;
}> {
  const lowerName = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  // Image Document (.jpg, .jpeg, .png, .webp)
  if (
    mime.startsWith('image/') ||
    /\.(png|jpg|jpeg|webp|bmp)$/i.test(lowerName)
  ) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
      reader.readAsDataURL(file);
    });
    const outMime =
      mime === 'image/jpeg' || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')
        ? 'image/jpeg'
        : 'image/png';
    onProgress?.(15, 'جاري قراءة النصوص والرسومات داخل الصورة...');
    const imgRes = await translateImageVisualExact(dataUrl, outMime, sourceLang, targetLang, {
      onStatus: (msg) => onStatus?.(msg),
    });
    onProgress?.(100, 'تمت ترجمة الصورة مع الحفاظ على التصميم والرسومات بنظافة.');

    const singlePage: VisualTranslatedPage = {
      pageNumber: 1,
      originalDataUrl: imgRes.originalDataUrl,
      translatedDataUrl: imgRes.translatedDataUrl,
      widthMm: 210,
      heightMm: 297,
      originalText: imgRes.originalText,
      translatedText: imgRes.translatedText,
      regionsCount: imgRes.regionsCount,
    };

    return {
      blob: imgRes.translatedBlob,
      fileName: getTranslatedFileName(file.name, targetLang),
      translatedCount: imgRes.regionsCount,
      pageCount: 1,
      fileType: 'image',
      pages: [singlePage],
      originalText: imgRes.originalText,
      translatedText: imgRes.translatedText,
      imageWidth: imgRes.width,
      imageHeight: imgRes.height,
    };
  }

  const arrayBuffer = await file.arrayBuffer();

  if (lowerName.endsWith('.docx') || mime.includes('wordprocessingml')) {
    const res = await translateDocxExact(arrayBuffer, file.name, targetLang, onStatus, sourceLang);
    return { ...res, fileType: 'docx' };
  } else if (lowerName.endsWith('.xlsx') || mime.includes('spreadsheetml')) {
    const res = await translateXlsxExact(arrayBuffer, file.name, targetLang, onStatus, sourceLang);
    return { ...res, fileType: 'xlsx' };
  } else if (lowerName.endsWith('.pptx') || mime.includes('presentationml')) {
    const res = await translatePptxExact(arrayBuffer, file.name, targetLang, onStatus, sourceLang);
    return { ...res, fileType: 'pptx' };
  } else if (lowerName.endsWith('.pdf') || mime.includes('pdf')) {
    const res = await translatePdfExact(
      arrayBuffer,
      file.name,
      targetLang,
      onStatus,
      sourceLang,
      onProgress
    );
    return {
      blob: res.blob,
      fileName: res.fileName,
      pageCount: res.pageCount,
      pages: res.pages,
      originalText: res.originalText,
      translatedText: res.translatedText,
      fileType: 'pdf',
    };
  } else {
    throw new Error(`صيغة الملف (${file.name}) غير مدعومة للترجمة الهيكلية المباشرة.`);
  }
}

export function triggerFileDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
