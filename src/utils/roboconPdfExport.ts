import jsPDF from 'jspdf';
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { safeHtml2Canvas } from './safeHtml2Canvas';
import { isRtlLangCode, resolveLangCode } from './clientTranslator';
import { RoboConChatTurn, getRoboConGreeting, sanitizeRoboConSvg } from './roboconClient';
import {
  RoboConReportData,
  RoboConReportPage,
  computeReportPageWordCount,
  normalizeStrictReportPages,
} from './roboconReportUtils';

export type RoboConPdfScope = 'conversation' | 'full';

export interface RoboConPdfExportOptions {
  turns: RoboConChatTurn[];
  sourceTitle: string;
  language: string;
  languageLabel: string;
  pageRangeLabel: string;
  scope?: RoboConPdfScope;
  explainedSourceText?: string;
  imagePreviewUrl?: string;
  activeSubtitleText?: string;
}

interface PdfLabels {
  brandSub: string;
  docTitle: string;
  fileLabel: string;
  rangeLabel: string;
  langLabel: string;
  dateLabel: string;
  stepsLabel: string;
  studentLabel: string;
  roboConStep: (n: number) => string;
  sourceSectionTitle: string;
  visualDescTitle: string;
  equationTitle: string;
  givens: string;
  required: string;
  law: string;
  steps: string;
  result: string;
  experimentTitle: string;
  tools: string;
  expSteps: string;
  outcome: string;
  diagramTitle: string;
  sayAfterMe: string;
  comprehensionQ: string;
  footerBrand: string;
  pageOf: (p: number, total: number) => string;
}

function getLocalizedPdfLabels(langCode: string, isRTL: boolean): PdfLabels {
  const c = langCode.toLowerCase();
  if (c === 'ar' || isRTL) {
    return {
      brandSub: 'روبوكون - صديقك الذي يفهمك',
      docTitle: 'ملخص الجلسة الدراسية والملفات المشروحة',
      fileLabel: 'الملف / المادة',
      rangeLabel: 'نطاق الصفحات',
      langLabel: 'اللغة',
      dateLabel: 'التاريخ',
      stepsLabel: 'عدد الخطوات',
      studentLabel: 'الطالب',
      roboConStep: (n) => `المعلم روبوكون — الخطوة ${n}`,
      sourceSectionTitle: 'نص ومحتوى المادة المشروحة',
      visualDescTitle: 'وصف الصورة والمشهد بالتفصيل',
      equationTitle: 'سبورة المعادلة والحل المنظّم',
      givens: 'المعطيات',
      required: 'المطلوب',
      law: 'القانون',
      steps: 'الحل خطوة بخطوة',
      result: 'الناتج النهائي',
      experimentTitle: 'خطة التجربة العملية',
      tools: 'الأدوات',
      expSteps: 'الخطوات',
      outcome: 'النتيجة',
      diagramTitle: 'شرح الرسم التوضيحي والأسهم',
      sayAfterMe: 'قل ورائي (التدريب الصوتي)',
      comprehensionQ: 'سؤال الفهم',
      footerBrand: 'تم إنشاء هذا السجل التعليمي بواسطة RoboCon · Meta.Ny AI (يدعم جميع لغات العالم)',
      pageOf: (p, total) => `صفحة ${p} من ${total}`,
    };
  }
  if (c === 'fr') {
    return {
      brandSub: 'RoboCon - Votre ami qui vous comprend',
      docTitle: 'Journal de Cours Interactif & Documents Expliqués',
      fileLabel: 'Document',
      rangeLabel: 'Pages',
      langLabel: 'Langue',
      dateLabel: 'Date',
      stepsLabel: 'Étapes',
      studentLabel: 'Étudiant',
      roboConStep: (n) => `RoboCon — Étape ${n}`,
      sourceSectionTitle: 'Contenu du Document Expliqué',
      visualDescTitle: 'Description Visuelle Détaillée',
      equationTitle: 'Tableau d’Équation & Résolution',
      givens: 'Données',
      required: 'Recherché',
      law: 'Formule',
      steps: 'Résolution étape par étape',
      result: 'Résultat final',
      experimentTitle: 'Expérience Pratique',
      tools: 'Matériel',
      expSteps: 'Étapes',
      outcome: 'Résultat',
      diagramTitle: 'Analyse du Schéma',
      sayAfterMe: 'Répétez après moi',
      comprehensionQ: 'Question de compréhension',
      footerBrand: 'Généré par RoboCon · Meta.Ny AI — Support Multilingue Universel',
      pageOf: (p, total) => `Page ${p} / ${total}`,
    };
  }
  if (c === 'tr') {
    return {
      brandSub: 'RoboCon - Seni Anlayan Arkadaşın',
      docTitle: 'Eğitim Sohbet Kaydı ve Açıklanan Ders Notları',
      fileLabel: 'Kaynak Dosya',
      rangeLabel: 'Sayfa Aralığı',
      langLabel: 'Dil',
      dateLabel: 'Tarih',
      stepsLabel: 'Adımlar',
      studentLabel: 'Öğrenci',
      roboConStep: (n) => `Öğretmen RoboCon — Adım ${n}`,
      sourceSectionTitle: 'Açıklanan Ders İçeriği',
      visualDescTitle: 'Detaylı Görsel Açıklama',
      equationTitle: 'Denklem ve Çözüm Tahtası',
      givens: 'Verilenler',
      required: 'İstenen',
      law: 'Formül',
      steps: 'Adım Adım Çözüm',
      result: 'Sonuç',
      experimentTitle: 'Deney Planı',
      tools: 'Araçlar',
      expSteps: 'Adımlar',
      outcome: 'Sonuç',
      diagramTitle: 'Şema Açıklaması',
      sayAfterMe: 'Benden Sonra Tekrar Et',
      comprehensionQ: 'Anlama Sorusu',
      footerBrand: 'RoboCon · Meta.Ny AI tarafından oluşturuldu',
      pageOf: (p, total) => `Sayfa ${p} / ${total}`,
    };
  }
  return {
    brandSub: 'RoboCon - Your Ideal Study Friend',
    docTitle: 'Interactive Study Session & Lesson Summary',
    fileLabel: 'Study Material',
    rangeLabel: 'Page Range',
    langLabel: 'Language',
    dateLabel: 'Date',
    stepsLabel: 'Steps',
    studentLabel: 'Student',
    roboConStep: (n) => `RoboCon Tutor — Step ${n}`,
    sourceSectionTitle: 'Explained Source Material',
    visualDescTitle: 'Detailed Visual & Image Description',
    equationTitle: 'Structured Equation & Solution Board',
    givens: 'Givens',
    required: 'Required',
    law: 'Formula / Law',
    steps: 'Step-by-Step Solution',
    result: 'Final Result',
    experimentTitle: 'Practical Experiment Breakdown',
    tools: 'Tools',
    expSteps: 'Procedure',
    outcome: 'Outcome',
    diagramTitle: 'Diagram & Arrows Explanation',
    sayAfterMe: 'Repeat After Me (Speaking Practice)',
    comprehensionQ: 'Check Understanding',
    footerBrand: 'Generated by RoboCon · Meta.Ny AI — Full World Languages Support',
    pageOf: (p, total) => `Page ${p} of ${total}`,
  };
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderMultilinePlaintext(text: string): string {
  return escapeHtml(text).replace(/\n/g, '<br/>');
}

/**
 * Universal font stack covering Latin, Arabic, Persian, Kurdish, CJK, Devanagari, Cyrillic, Greek, Thai, Hebrew
 */
const UNIVERSAL_PDF_FONT_FAMILY =
  "'Cairo', 'Plus Jakarta Sans', 'Noto Sans', 'Noto Sans Arabic', 'Noto Sans SC', 'Noto Sans JP', 'Noto Sans KR', 'Noto Sans Devanagari', 'Segoe UI', 'Microsoft YaHei', 'Meiryo', 'Malgun Gothic', Tahoma, Arial, sans-serif";

function buildTurnHtmlBlock(turn: RoboConChatTurn, idx: number, labels: PdfLabels, isRTL: boolean): string {
  const align = isRTL ? 'right' : 'left';
  if (turn.role === 'student') {
    return `
      <div class="rc-pdf-block" style="margin-bottom: 14px; display: flex; justify-content: ${isRTL ? 'flex-end' : 'flex-end'};">
        <div style="max-width: 82%; background: #eff6ff; border: 1.5px solid #93c5fd; border-radius: 14px; padding: 11px 15px; text-align: ${align};">
          <div style="font-size: 10px; font-weight: 800; color: #1d4ed8; margin-bottom: 4px;">
            ${escapeHtml(labels.studentLabel)} · ${escapeHtml(turn.timestamp || '')}
          </div>
          <div style="font-size: 12.5px; font-weight: 600; color: #0f172a; line-height: 1.75; unicode-bidi: plaintext;">
            ${renderMultilinePlaintext(turn.text)}
          </div>
        </div>
      </div>
    `;
  }

  const l = turn.lesson;
  const stepNum = l?.stepNumber || idx + 1;
  const bodyText = l?.writtenSubtitleText || turn.text;

  const badgeHtml = l?.encouragementBadge
    ? `<span style="background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; padding: 2px 8px; border-radius: 999px; font-size: 9.5px; font-weight: 700;">${escapeHtml(l.encouragementBadge)}</span>`
    : '';

  const visualHtml = l?.visualDescription
    ? `
      <div style="margin-top: 10px; padding: 10px 12px; border-radius: 10px; background: #ecfdf5; border: 1px solid #a7f3d0;">
        <div style="font-size: 10.5px; font-weight: 800; color: #065f46; margin-bottom: 4px;">
          ${escapeHtml(labels.visualDescTitle)}
        </div>
        <div style="font-size: 11.5px; line-height: 1.7; color: #064e3b; unicode-bidi: plaintext;">
          ${renderMultilinePlaintext(l.visualDescription)}
        </div>
      </div>
    `
    : '';

  const eqHtml = l?.equationBoard
    ? `
      <div style="margin-top: 10px; padding: 11px 13px; border-radius: 10px; background: #eef2ff; border: 1.5px solid #a5b4fc;">
        <div style="font-size: 11px; font-weight: 800; color: #312e81; margin-bottom: 7px;">
          ${escapeHtml(labels.equationTitle)}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 7px;">
          <div style="background: #ffffff; border: 1px solid #c7d2fe; border-radius: 7px; padding: 6px 9px; font-size: 11px;">
            <strong style="color: #3730a3;">${escapeHtml(labels.givens)}:</strong>
            <span style="unicode-bidi: plaintext;"> ${renderMultilinePlaintext(l.equationBoard.givens)}</span>
          </div>
          <div style="background: #ffffff; border: 1px solid #c7d2fe; border-radius: 7px; padding: 6px 9px; font-size: 11px;">
            <strong style="color: #3730a3;">${escapeHtml(labels.required)}:</strong>
            <span style="unicode-bidi: plaintext;"> ${renderMultilinePlaintext(l.equationBoard.required)}</span>
          </div>
        </div>
        <div style="background: #ffffff; border: 1px solid #c7d2fe; border-radius: 7px; padding: 6px 9px; font-size: 11px; margin-bottom: 7px;">
          <strong style="color: #1d4ed8;">${escapeHtml(labels.law)}:</strong>
          <span dir="ltr" style="font-family: monospace; font-weight: 700; color: #0f172a; margin: 0 6px; unicode-bidi: isolate;">${escapeHtml(l.equationBoard.law)}</span>
        </div>
        ${
          l.equationBoard.steps?.length
            ? `<div style="background: #ffffff; border: 1px solid #c7d2fe; border-radius: 7px; padding: 7px 9px; font-size: 11px; margin-bottom: 7px;">
                <div style="font-weight: 800; color: #3730a3; margin-bottom: 3px;">${escapeHtml(labels.steps)}:</div>
                ${l.equationBoard.steps
                  .map(
                    (s) =>
                      `<div style="line-height: 1.65; color: #1e293b; unicode-bidi: plaintext;">• ${renderMultilinePlaintext(s)}</div>`
                  )
                  .join('')}
              </div>`
            : ''
        }
        <div style="background: #059669; color: #ffffff; border-radius: 7px; padding: 6px 10px; font-size: 11.5px; font-weight: 800;">
          ${escapeHtml(labels.result)}: <span style="unicode-bidi: plaintext;">${renderMultilinePlaintext(l.equationBoard.result)}</span>
        </div>
      </div>
    `
    : '';

  const expHtml = l?.experimentPlan
    ? `
      <div style="margin-top: 10px; padding: 10px 12px; border-radius: 10px; background: #fffbeb; border: 1px solid #fde68a; font-size: 11px;">
        <div style="font-weight: 800; color: #92400e; margin-bottom: 5px;">${escapeHtml(labels.experimentTitle)}</div>
        ${
          l.experimentPlan.tools?.length
            ? `<div style="margin-bottom: 4px;"><strong>${escapeHtml(labels.tools)}:</strong> ${escapeHtml(l.experimentPlan.tools.join(' · '))}</div>`
            : ''
        }
        ${
          l.experimentPlan.steps?.length
            ? `<div style="margin-bottom: 4px;"><strong>${escapeHtml(labels.expSteps)}:</strong><br/>${l.experimentPlan.steps
                .map((s) => `• ${renderMultilinePlaintext(s)}`)
                .join('<br/>')}</div>`
            : ''
        }
        ${
          l.experimentPlan.outcome
            ? `<div style="font-weight: 700; color: #047857;"><strong>${escapeHtml(labels.outcome)}:</strong> ${renderMultilinePlaintext(l.experimentPlan.outcome)}</div>`
            : ''
        }
      </div>
    `
    : '';

  const diagramHtml =
    l?.diagramBreakdown && l.diagramBreakdown.length > 0
      ? `
      <div style="margin-top: 10px; padding: 10px 12px; border-radius: 10px; background: #faf5ff; border: 1px solid #e9d5ff; font-size: 11px;">
        <div style="font-weight: 800; color: #6b21a8; margin-bottom: 4px;">${escapeHtml(labels.diagramTitle)}</div>
        ${l.diagramBreakdown
          .map((d) => `<div style="line-height: 1.65; unicode-bidi: plaintext;">• ${renderMultilinePlaintext(d)}</div>`)
          .join('')}
      </div>
    `
      : '';

  const practiceHtml = l?.sayAfterMePhrase
    ? `
      <div style="margin-top: 10px; padding: 10px 12px; border-radius: 10px; background: #ecfeff; border: 1.5px solid #67e8f9;">
        <div style="font-size: 10.5px; font-weight: 800; color: #0e7490; margin-bottom: 4px;">
          ${escapeHtml(labels.sayAfterMe)}
        </div>
        <div style="background: #ffffff; border: 1px solid #a5f3fc; border-radius: 7px; padding: 6px 10px; font-size: 12px; font-weight: 800; color: #0f172a; unicode-bidi: plaintext;">
          "${renderMultilinePlaintext(l.sayAfterMePhrase)}"
        </div>
        ${
          l.stepQuestion
            ? `<div style="margin-top: 6px; font-size: 11px; font-weight: 700; color: #334155; unicode-bidi: plaintext;">
                <strong style="color: #b45309;">${escapeHtml(labels.comprehensionQ)}:</strong> ${renderMultilinePlaintext(l.stepQuestion)}
              </div>`
            : ''
        }
      </div>
    `
    : '';

  return `
    <div class="rc-pdf-block" style="margin-bottom: 16px; background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 14px; padding: 14px 16px; text-align: ${align};">
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; border-bottom: 1px solid #e2e8f0; padding-bottom: 7px; margin-bottom: 9px;">
        <span style="font-size: 12px; font-weight: 800; color: #0e7490;">
          ${escapeHtml(labels.roboConStep(stepNum))}
        </span>
        <div style="display: flex; align-items: center; gap: 8px;">
          ${badgeHtml}
          <span style="font-size: 10px; color: #64748b;">${escapeHtml(turn.timestamp || '')}</span>
        </div>
      </div>
      <div style="font-size: 12.5px; line-height: 1.85; color: #0f172a; font-weight: 500; unicode-bidi: plaintext;">
        ${renderMultilinePlaintext(bodyText)}
      </div>
      ${visualHtml}
      ${eqHtml}
      ${expHtml}
      ${diagramHtml}
      ${practiceHtml}
    </div>
  `;
}

function createA4Shell(isRTL: boolean, headerHtml: string, bodyHtml: string, footerHtml: string): HTMLDivElement {
  const el = document.createElement('div');
  el.style.position = 'fixed';
  el.style.left = '-10000px';
  el.style.top = '0';
  el.style.width = '794px';
  el.style.minHeight = '1122px';
  el.style.padding = '36px 42px 32px';
  el.style.backgroundColor = '#ffffff';
  el.style.color = '#0f172a';
  el.style.fontFamily = UNIVERSAL_PDF_FONT_FAMILY;
  el.style.direction = isRTL ? 'rtl' : 'ltr';
  el.style.textAlign = isRTL ? 'right' : 'left';
  el.style.boxSizing = 'border-box';
  el.style.display = 'flex';
  el.style.flexDirection = 'column';
  el.style.justifyContent = 'space-between';

  el.innerHTML = `
    <div>
      ${headerHtml}
      <div>${bodyHtml}</div>
    </div>
    ${footerHtml}
  `;
  return el;
}

/**
 * Exports RoboCon's entire interactive conversation, boards, and explained files as a multi-page
 * cleanly paginated A4 PDF with zero mid-card text slicing and full Unicode support across all world languages.
 */
export async function exportRoboConStudyPDF(options: RoboConPdfExportOptions): Promise<void> {
  const {
    turns,
    sourceTitle,
    language,
    languageLabel,
    pageRangeLabel,
    scope = 'full',
    explainedSourceText = '',
    imagePreviewUrl = '',
    activeSubtitleText = '',
  } = options;

  const langCode = resolveLangCode(language || 'ar');
  const isMixed = /mixed|مزيج/i.test(language);
  const sampleText = `${activeSubtitleText}\n${turns.map((t) => t.text).join('\n')}`;
  const hasRtlChars = /[\u0600-\u06FF\u0590-\u05FF]/.test(sampleText);
  const isRTL = isMixed ? true : isRtlLangCode(langCode) || (langCode === 'auto' && hasRtlChars);
  const labels = getLocalizedPdfLabels(langCode, isRTL);

  if (typeof document !== 'undefined' && (document as any).fonts?.ready) {
    try {
      await (document as any).fonts.ready;
    } catch {
      // Proceed cleanly
    }
  }

  const nowDate = new Date().toLocaleDateString(isRTL ? 'ar-EG' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const roboStepsCount = turns.filter((t) => t.role === 'robocon').length;

  const headerHtml = `
    <div style="border-bottom: 2.5px solid #0891b2; padding-bottom: 12px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-start; gap: 14px;">
      <div style="flex: 1;">
        <div style="font-size: 18px; font-weight: 900; color: #0f172a; margin-bottom: 3px;">
          روبوكون - RoboCon · ${escapeHtml(labels.docTitle)}
        </div>
        <div style="font-size: 11px; font-weight: 700; color: #0e7490; margin-bottom: 8px;">
          ${escapeHtml(labels.brandSub)}
        </div>
        <div style="font-size: 10.5px; color: #475569; display: flex; flex-wrap: wrap; gap: 10px;">
          <span><strong>${escapeHtml(labels.fileLabel)}:</strong> ${escapeHtml(sourceTitle || 'RoboCon Lesson')}</span>
          <span>•</span>
          <span><strong>${escapeHtml(labels.rangeLabel)}:</strong> ${escapeHtml(pageRangeLabel)}</span>
          <span>•</span>
          <span><strong>${escapeHtml(labels.langLabel)}:</strong> ${escapeHtml(languageLabel)}</span>
          <span>•</span>
          <span><strong>${escapeHtml(labels.dateLabel)}:</strong> ${escapeHtml(nowDate)}</span>
          <span>•</span>
          <span><strong>${escapeHtml(labels.stepsLabel)}:</strong> ${roboStepsCount}</span>
        </div>
      </div>
      <div style="text-align: ${isRTL ? 'left' : 'right'}; shrink: 0;">
        <div style="font-size: 13px; font-weight: 900; color: #1d4ed8;">Meta.Ny AI</div>
        <div style="font-size: 9.5px; color: #64748b;">RoboCon Tutor</div>
      </div>
    </div>
  `;

  // Collect logical blocks (to pack neatly onto A4 pages without cutting lines or cards across pages)
  const blocks: string[] = [];

  if (scope === 'full' && (imagePreviewUrl || explainedSourceText.trim())) {
    const cleanedSource = explainedSourceText.trim().slice(0, 6000);
    const imgBlock = imagePreviewUrl
      ? `<div style="margin-bottom: 10px; text-align: center;"><img src="${imagePreviewUrl}" style="max-width: 100%; max-height: 280px; border-radius: 10px; border: 1px solid #cbd5e1; object-fit: contain;" /></div>`
      : '';

    // Split long source material into readable chunks so each chunk fits inside a single A4 page
    if (cleanedSource) {
      const sourceParagraphs = cleanedSource.split(/\n{2,}/).filter((p) => p.trim().length > 0);
      let buffer: string[] = [];
      let bufferLen = 0;
      const chunks: string[] = [];
      for (const p of sourceParagraphs) {
        if (bufferLen + p.length > 1400 && buffer.length > 0) {
          chunks.push(buffer.join('\n\n'));
          buffer = [p];
          bufferLen = p.length;
        } else {
          buffer.push(p);
          bufferLen += p.length;
        }
      }
      if (buffer.length > 0) chunks.push(buffer.join('\n\n'));

      chunks.forEach((chunk, cIdx) => {
        blocks.push(`
          <div style="margin-bottom: 16px; background: #fffbeb; border: 1.5px solid #fcd34d; border-radius: 14px; padding: 13px 16px;">
            ${
              cIdx === 0
                ? `<div style="font-size: 12px; font-weight: 800; color: #92400e; margin-bottom: 8px; border-bottom: 1px solid #fde68a; padding-bottom: 5px;">
                    📄 ${escapeHtml(labels.sourceSectionTitle)}${chunks.length > 1 ? ` (1/${chunks.length})` : ''}
                  </div>${imgBlock}`
                : `<div style="font-size: 11px; font-weight: 800; color: #92400e; margin-bottom: 6px;">
                    📄 ${escapeHtml(labels.sourceSectionTitle)} (${cIdx + 1}/${chunks.length})
                  </div>`
            }
            <div style="font-size: 11.5px; line-height: 1.75; color: #1e293b; unicode-bidi: plaintext;">
              ${renderMultilinePlaintext(chunk)}
            </div>
          </div>
        `);
      });
    } else if (imgBlock) {
      blocks.push(`
        <div style="margin-bottom: 16px; background: #fffbeb; border: 1.5px solid #fcd34d; border-radius: 14px; padding: 13px 16px;">
          <div style="font-size: 12px; font-weight: 800; color: #92400e; margin-bottom: 8px;">
            🖼️ ${escapeHtml(labels.sourceSectionTitle)}
          </div>
          ${imgBlock}
        </div>
      `);
    }
  }

  if (turns.length > 0) {
    turns.forEach((turn, idx) => {
      blocks.push(buildTurnHtmlBlock(turn, idx, labels, isRTL));
    });
  } else {
    const greetingFallback = activeSubtitleText.trim() || getRoboConGreeting(language);
    blocks.push(`
      <div style="margin-bottom: 16px; background: #ecfeff; border: 1.5px solid #67e8f9; border-radius: 14px; padding: 16px;">
        <div style="font-size: 12px; font-weight: 800; color: #0e7490; margin-bottom: 6px;">
          روبوكون - RoboCon
        </div>
        <div style="font-size: 13px; line-height: 1.8; color: #0f172a; font-weight: 600; unicode-bidi: plaintext;">
          ${renderMultilinePlaintext(greetingFallback)}
        </div>
      </div>
    `);
  }

  // Measure blocks off-screen to paginate accurately onto logical A4 pages (~990px usable height per page)
  const MAX_CONTENT_HEIGHT_PX = 955;
  const measureContainer = document.createElement('div');
  measureContainer.style.position = 'fixed';
  measureContainer.style.left = '-10000px';
  measureContainer.style.top = '0';
  measureContainer.style.width = '710px'; // 794 - 84 padding
  measureContainer.style.fontFamily = UNIVERSAL_PDF_FONT_FAMILY;
  measureContainer.style.direction = isRTL ? 'rtl' : 'ltr';
  document.body.appendChild(measureContainer);

  const headerMeasure = document.createElement('div');
  headerMeasure.innerHTML = headerHtml;
  measureContainer.appendChild(headerMeasure);
  const headerHeight = headerMeasure.getBoundingClientRect().height || 105;

  const pagesBlocks: string[][] = [[]];
  let currentPageHeight = headerHeight;

  try {
    for (const blockHtml of blocks) {
      const probe = document.createElement('div');
      probe.innerHTML = blockHtml;
      measureContainer.innerHTML = '';
      measureContainer.appendChild(probe);
      const blockHeight = Math.ceil(probe.getBoundingClientRect().height || 120);

      const pageLimit = MAX_CONTENT_HEIGHT_PX - (pagesBlocks.length === 1 ? 0 : 40);
      if (
        pagesBlocks[pagesBlocks.length - 1].length > 0 &&
        currentPageHeight + blockHeight > pageLimit
      ) {
        pagesBlocks.push([blockHtml]);
        currentPageHeight = 50 + blockHeight;
      } else {
        pagesBlocks[pagesBlocks.length - 1].push(blockHtml);
        currentPageHeight += blockHeight;
      }
    }
  } finally {
    if (document.body.contains(measureContainer)) {
      document.body.removeChild(measureContainer);
    }
  }

  // Render each logical A4 page and add into jsPDF
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const totalPages = pagesBlocks.length;
  for (let pIdx = 0; pIdx < totalPages; pIdx++) {
    const pageNum = pIdx + 1;
    const footerHtml = `
      <div style="border-top: 1px solid #cbd5e1; margin-top: 16px; padding-top: 8px; display: flex; justify-content: space-between; font-size: 9.5px; color: #64748b;">
        <span>${escapeHtml(labels.footerBrand)}</span>
        <span style="font-weight: 700; color: #334155;">${escapeHtml(labels.pageOf(pageNum, totalPages))}</span>
      </div>
    `;

    const pageHeader = pIdx === 0 ? headerHtml : `
      <div style="border-bottom: 1.5px solid #cbd5e1; padding-bottom: 6px; margin-bottom: 14px; display: flex; justify-content: space-between; font-size: 10px; color: #64748b;">
        <span style="font-weight: 800; color: #0e7490;">روبوكون - RoboCon · ${escapeHtml(sourceTitle || 'Study Notes')}</span>
        <span>${escapeHtml(languageLabel)}</span>
      </div>
    `;

    const shell = createA4Shell(isRTL, pageHeader, pagesBlocks[pIdx].join(''), footerHtml);
    document.body.appendChild(shell);

    try {
      const canvas = await safeHtml2Canvas(shell, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 794,
      });

      if (pIdx > 0) pdf.addPage();
      const pdfWidth = 210;
      const pdfHeight = 297;
      const renderedHeightMm = (canvas.height * pdfWidth) / canvas.width;

      if (renderedHeightMm <= pdfHeight + 2) {
        pdf.addImage(canvas, 'JPEG', 0, 0, pdfWidth, Math.min(pdfHeight, renderedHeightMm), undefined, 'FAST');
      } else {
        // Fallback safety slice if a single giant block exceeded one A4 page
        let remaining = renderedHeightMm;
        let offset = 0;
        pdf.addImage(canvas, 'JPEG', 0, offset, pdfWidth, renderedHeightMm, undefined, 'FAST');
        remaining -= pdfHeight;
        while (remaining > 5) {
          offset -= pdfHeight;
          pdf.addPage();
          pdf.addImage(canvas, 'JPEG', 0, offset, pdfWidth, renderedHeightMm, undefined, 'FAST');
          remaining -= pdfHeight;
        }
      }
    } finally {
      if (document.body.contains(shell)) {
        document.body.removeChild(shell);
      }
    }
  }

  const safeTitle = (sourceTitle || 'RoboCon_Study')
    .replace(/\.[^/.]+$/, '')
    .replace(/[\\/:*?"<>|]/g, '_')
    .trim() || 'RoboCon_Study';
  pdf.save(`${safeTitle}-RoboCon-${langCode}.pdf`);
}

export interface RenderReportHtmlOptions {
  forWord?: boolean;
  pngVisualsByPage?: Record<number, string>;
  explicitIsRTL?: boolean;
}

export function resolveReportIsRTL(report: RoboConReportData, explicitIsRTL?: boolean): boolean {
  if (typeof explicitIsRTL === 'boolean') return explicitIsRTL;
  const sample = `${report.title || ''} ${report.topic || ''} ${report.pages?.[1]?.heading || ''}`;
  if (/[\u0600-\u06FF\u0590-\u05FF]/.test(sample)) return true;
  return isRtlLangCode(resolveLangCode(report.language || 'ar'));
}

const WORD_FONT = 'Segoe UI';

/**
 * Single source of truth for WYSIWYG A4 HTML pages:
 * Strict semantic structure (<article>, <header>, <main>) for Cover, Introduction, Headings,
 * Sequential Chapters, Results, Conclusion, and References — using #hex colors ONLY (zero Tailwind / oklch)
 * with clean page bottoms (no footer).
 */
export function renderReportPageHtml(
  report: RoboConReportData,
  page: RoboConReportPage,
  options: RenderReportHtmlOptions = {}
): string {
  const isRTL = resolveReportIsRTL(report, options.explicitIsRTL);
  const dir = isRTL ? 'rtl' : 'ltr';
  const align = isRTL ? 'right' : 'left';
  const forWord = Boolean(options.forWord);

  // Page 1 Cover Page ("صفحة الغلاف": Research Title + Student Name + Stage + Date ONLY)
  if (page.sectionType === 'cover') {
    const cleanTitle = escapeHtml(report.title || report.topic || (isRTL ? 'بحث علمي' : 'Research Report'));
    const cleanStudent = escapeHtml(
      report.studentName?.trim() || (isRTL ? 'طالب منصة Meta.Ny' : 'Meta.Ny Student')
    );
    const cleanStage = escapeHtml(
      report.studentStage?.trim() || (isRTL ? 'المرحلة الدراسية' : 'Academic Stage')
    );
    const cleanDate = escapeHtml(
      report.reportDate?.trim() ||
        new Date(report.createdAt || Date.now()).toLocaleDateString(isRTL ? 'ar-EG' : 'en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
    );

    return `
      <article class="rc-report-a4-page" data-section="cover" data-page="${page.pageNumber}" dir="${dir}" style="width: 100%; max-width: 794px; min-height: ${forWord ? '940px' : '1060px'}; margin: 0 auto; background-color: #ffffff; color: #0f172a; font-family: ${UNIVERSAL_PDF_FONT_FAMILY}; padding: 64px 52px 38px 52px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; text-align: center; direction: ${dir};">
        <header style="padding-top: 40px; padding-bottom: 40px;">
          <h1 style="margin: 0 auto 24px auto; font-size: ${forWord ? '24pt' : '30px'}; line-height: 1.45; font-weight: 900; color: #0f172a; text-align: center; max-width: 640px;">
            ${cleanTitle}
          </h1>
          <div style="width: 120px; height: 4px; background-color: #2563eb; margin: 0 auto 52px auto; border-radius: 2px;"></div>

          <section style="max-width: 440px; margin: 0 auto; border: 1.5px solid #cbd5e1; border-radius: 12px; background-color: #f8fafc; padding: 26px 28px; text-align: center;">
            <div style="margin-bottom: 18px;">
              <div style="font-size: ${forWord ? '10.5pt' : '12px'}; font-weight: 700; color: #64748b; margin-bottom: 4px;">
                ${isRTL ? 'إعداد الطالب' : 'Student Name'}
              </div>
              <div style="font-size: ${forWord ? '14pt' : '17px'}; font-weight: 800; color: #0f172a;">
                ${cleanStudent}
              </div>
            </div>

            <div style="margin-bottom: 18px;">
              <div style="font-size: ${forWord ? '10.5pt' : '12px'}; font-weight: 700; color: #64748b; margin-bottom: 4px;">
                ${isRTL ? 'المرحلة الدراسية' : 'Study Stage'}
              </div>
              <div style="font-size: ${forWord ? '13pt' : '15.5px'}; font-weight: 700; color: #1e293b;">
                ${cleanStage}
              </div>
            </div>

            <div>
              <div style="font-size: ${forWord ? '10.5pt' : '12px'}; font-weight: 700; color: #64748b; margin-bottom: 4px;">
                ${isRTL ? 'التاريخ' : 'Date'}
              </div>
              <div style="font-size: ${forWord ? '12.5pt' : '15px'}; font-weight: 700; color: #334155;">
                ${cleanDate}
              </div>
            </div>
          </section>
        </header>
      </article>
    `;
  }

  const contentParts: string[] = [];

  // Strict Section Header
  contentParts.push(`
    <header style="margin: 0 0 20px 0; padding-bottom: 11px; border-bottom: 2px solid #2563eb;">
      <h2 style="margin: 0; text-align: center; font-size: ${forWord ? '18pt' : '21px'}; font-weight: 900; color: #0f172a; line-height: 1.45;">
        ${escapeHtml(page.heading)}
      </h2>
    </header>
  `);

  // Opening / Main Paragraphs
  (page.paragraphs || []).forEach((para) => {
    const cleanPara = String(para || '').trim();
    if (!cleanPara) return;
    contentParts.push(`
      <p style="margin: 0 0 12px 0; font-size: ${forWord ? '14pt' : '14px'}; line-height: 1.88; color: #1e293b; text-align: ${align}; unicode-bidi: plaintext;">
        ${renderMultilinePlaintext(cleanPara)}
      </p>
    `);
  });

  // Subheadings inside chapters (supports both paragraphs[] and body string)
  if (Array.isArray(page.subheadings) && page.subheadings.length > 0) {
    page.subheadings.forEach((sub) => {
      if (!sub?.title) return;
      const subParas =
        Array.isArray(sub.paragraphs) && sub.paragraphs.length > 0
          ? sub.paragraphs
          : sub.body
            ? [sub.body]
            : [];
      contentParts.push(`
        <section style="margin-top: 16px; margin-bottom: 10px;">
          <h3 style="margin: 0 0 7px 0; font-size: ${forWord ? '15pt' : '16px'}; font-weight: 800; color: #1e3a8a; text-align: ${align};">
            ${escapeHtml(sub.title)}
          </h3>
          ${subParas
            .map((sp) => {
              const cleanSp = String(sp || '').trim();
              if (!cleanSp) return '';
              return `<p style="margin: 0 0 10px 0; font-size: ${forWord ? '14pt' : '14px'}; line-height: 1.88; color: #1e293b; text-align: ${align}; unicode-bidi: plaintext;">${renderMultilinePlaintext(cleanSp)}</p>`;
            })
            .join('')}
        </section>
      `);
    });
  }

  // Structured Bullet / Numbered List (Headings, Results 5-7 items, References)
  if (Array.isArray(page.bulletPoints) && page.bulletPoints.length > 0) {
    const isNumberedSection =
      page.sectionType === 'headings' ||
      page.sectionType === 'results' ||
      page.sectionType === 'references';
    contentParts.push(`
      <div style="margin: 14px 0 16px 0; padding: 14px 18px; background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px;">
        ${page.bulletPoints
          .map((bp, bIdx) => {
            const prefix = isNumberedSection ? `${bIdx + 1}.` : '•';
            return `
              <div style="margin-bottom: 8px; font-size: ${forWord ? '14pt' : '13.5px'}; line-height: 1.8; color: #0f172a; text-align: ${align}; unicode-bidi: plaintext;">
                <span style="font-weight: 800; color: #1d4ed8; margin-${isRTL ? 'left' : 'right'}: 6px;">${prefix}</span>
                <span>${renderMultilinePlaintext(bp)}</span>
              </div>
            `;
          })
          .join('')}
      </div>
    `);
  }

  // Isolated Centered LTR Equation + Explanation Underneath
  if (page.equation && page.equation.formula) {
    contentParts.push(`
      <section style="margin: 16px 0; padding: 14px 16px; border: 1.5px solid #93c5fd; background-color: #eff6ff; border-radius: 10px;">
        <div style="direction: ltr; text-align: center; font-family: 'Courier New', monospace; font-size: ${forWord ? '14pt' : '16.5px'}; font-weight: 800; color: #0f172a; background-color: #ffffff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 10px 14px; margin: 0 0 10px 0;">
          ${escapeHtml(page.equation.formula)}
        </div>
        ${
          page.equation.explanation
            ? `<p style="margin: 0 0 8px 0; font-size: ${forWord ? '14pt' : '13.5px'}; line-height: 1.82; color: #1e293b; text-align: ${align}; unicode-bidi: plaintext;">${renderMultilinePlaintext(page.equation.explanation)}</p>`
            : ''
        }
        ${
          page.equation.solvedExample
            ? `<div style="margin-top: 8px; padding: 9px 12px; background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; font-size: ${forWord ? '13.5pt' : '13.5px'}; line-height: 1.8; color: #065f46; text-align: ${align}; unicode-bidi: plaintext;">${renderMultilinePlaintext(page.equation.solvedExample)}</div>`
            : ''
        }
      </section>
    `);
  }

  // Illustrative Examples
  if (Array.isArray(page.examples) && page.examples.length > 0) {
    contentParts.push(`
      <div style="margin: 14px 0; padding: 12px 15px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px;">
        ${page.examples
          .map(
            (ex) =>
              `<div style="font-size: ${forWord ? '14pt' : '13.5px'}; line-height: 1.8; color: #334155; margin-bottom: 6px; text-align: ${align}; unicode-bidi: plaintext;">• ${renderMultilinePlaintext(ex)}</div>`
          )
          .join('')}
      </div>
    `);
  }

  // Clean Structured Table
  if (page.table && Array.isArray(page.table.columns) && page.table.columns.length > 0) {
    contentParts.push(`
      <section style="margin: 16px 0;">
        ${page.table.title ? `<div style="font-size: ${forWord ? '14pt' : '14px'}; font-weight: 800; color: #0f172a; margin-bottom: 8px; text-align: ${align};">${escapeHtml(page.table.title)}</div>` : ''}
        <table style="width: 100%; border-collapse: collapse; font-size: ${forWord ? '11.5pt' : '12.5px'}; border: 1px solid #cbd5e1;">
          <thead>
            <tr>
              ${page.table.columns
                .map(
                  (col) =>
                    `<th style="background-color: #1d4ed8; color: #ffffff; padding: 8px 10px; border: 1px solid #1e40af; text-align: ${align}; font-weight: 700;">${escapeHtml(col)}</th>`
                )
                .join('')}
            </tr>
          </thead>
          <tbody>
            ${(page.table.rows || [])
              .map(
                (row, rIdx) => `
              <tr style="background-color: ${rIdx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
                ${row
                  .map(
                    (cell) =>
                      `<td style="padding: 7px 10px; border: 1px solid #cbd5e1; color: #1e293b; text-align: ${align};">${escapeHtml(cell)}</td>`
                  )
                  .join('')}
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
        ${page.table.caption ? `<div style="font-size: ${forWord ? '11pt' : '12px'}; color: #475569; margin-top: 6px; text-align: ${align};">${escapeHtml(page.table.caption)}</div>` : ''}
      </section>
    `);
  }

  // Illustrative Visual / SVG Figure with Title Above & Explanation Below
  const pngUrl = options.pngVisualsByPage?.[page.pageNumber];
  const cleanSvg = page.visual?.svgMarkup ? sanitizeRoboConSvg(page.visual.svgMarkup) : '';
  if (pngUrl || cleanSvg) {
    const mediaHtml = pngUrl
      ? `<img src="${pngUrl}" width="490" alt="${escapeHtml(page.visual?.title || '')}" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />`
      : `<div style="max-width: 500px; margin: 0 auto;">${cleanSvg}</div>`;

    contentParts.push(`
      <figure style="margin: 16px 0; padding: 13px 15px; border: 1px solid #cbd5e1; background-color: #f8fafc; border-radius: 10px; text-align: center;">
        ${page.visual?.title ? `<div style="font-size: ${forWord ? '14pt' : '14px'}; font-weight: 800; color: #0f172a; margin-bottom: 10px; text-align: center;">${escapeHtml(page.visual.title)}</div>` : ''}
        ${mediaHtml}
        ${page.visual?.caption ? `<figcaption style="margin: 9px 0 0 0; font-size: ${forWord ? '11.5pt' : '12.5px'}; line-height: 1.75; color: #475569; text-align: ${align};">${escapeHtml(page.visual.caption)}</figcaption>` : ''}
      </figure>
    `);
  }

  return `
    <article class="rc-report-a4-page" data-section="${escapeHtml(page.sectionType || 'chapter')}" data-page="${page.pageNumber}" dir="${dir}" style="width: 100%; max-width: 794px; min-height: ${forWord ? '940px' : '1060px'}; margin: 0 auto; background-color: #ffffff; color: #0f172a; font-family: ${UNIVERSAL_PDF_FONT_FAMILY}; padding: 46px 50px 38px 50px; box-sizing: border-box; text-align: ${align}; direction: ${dir};">
      <main>
        ${contentParts.join('\n')}
      </main>
    </article>
  `;
}

export function renderReportPagesHtmlArray(
  report: RoboConReportData,
  options: RenderReportHtmlOptions = {}
): string[] {
  const normalizedPages = normalizeStrictReportPages(report);
  const normalizedReport: RoboConReportData = {
    ...report,
    totalPages: normalizedPages.length,
    pages: normalizedPages,
  };
  return normalizedPages.map((page) => renderReportPageHtml(normalizedReport, page, options));
}

/**
 * Export structured multi-page RoboCon report directly to A4 PDF using the exact same WYSIWYG HTML pages shown on screen & preview.
 * Strictly guarantees 1 report page = 1 PDF page (exact same page count as on-screen display & Word).
 */
export async function exportRoboConReportPDF(
  report: RoboConReportData,
  explicitIsRTL?: boolean
): Promise<void> {
  const isRTL = resolveReportIsRTL(report, explicitIsRTL);

  if (typeof document !== 'undefined' && (document as any).fonts?.ready) {
    try {
      await (document as any).fonts.ready;
    } catch {
      // ignore
    }
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pagesHtml = renderReportPagesHtmlArray(report, { explicitIsRTL: isRTL });

  for (let i = 0; i < pagesHtml.length; i++) {
    const shell = document.createElement('div');
    shell.style.position = 'fixed';
    shell.style.left = '-10000px';
    shell.style.top = '0';
    shell.style.width = '794px';
    shell.style.backgroundColor = '#ffffff';
    shell.style.color = '#0f172a';
    shell.innerHTML = pagesHtml[i];
    document.body.appendChild(shell);

    try {
      const canvas = await safeHtml2Canvas(shell, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 794,
      });

      if (i > 0) pdf.addPage();
      const pdfWidth = 210;
      const pdfHeight = 297;
      const renderedHeightMm = (canvas.height * pdfWidth) / canvas.width;

      if (renderedHeightMm <= pdfHeight) {
        pdf.addImage(canvas, 'JPEG', 0, 0, pdfWidth, renderedHeightMm, undefined, 'FAST');
      } else {
        // Uniformly fit inside 1 A4 page so 10 displayed pages = exactly 10 PDF pages (zero extra overflow pages)
        const fitHeight = pdfHeight;
        const fitWidth = (canvas.width * fitHeight) / canvas.height;
        const offsetX = Math.max(0, (pdfWidth - fitWidth) / 2);
        pdf.addImage(canvas, 'JPEG', offsetX, 0, fitWidth, fitHeight, undefined, 'FAST');
      }
    } finally {
      if (document.body.contains(shell)) {
        document.body.removeChild(shell);
      }
    }
  }

  const safeName = (report.topic || report.title || 'RoboCon_Report')
    .replace(/[\\/:*?"<>|]/g, '_')
    .trim()
    .slice(0, 60);
  pdf.save(`${safeName || 'RoboCon_Report'}.pdf`);
}

async function svgMarkupToPngDataUrl(svgMarkup: string): Promise<string | null> {
  if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return null;
  }
  try {
    const clean = sanitizeRoboConSvg(svgMarkup);
    if (!clean) return null;
    const withNs = clean.includes('xmlns=')
      ? clean
      : clean.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    const svgBlob = new Blob([withNs], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('SVG load failed'));
        el.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 330;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 12, 12, canvas.width - 24, canvas.height - 24);
      return canvas.toDataURL('image/png');
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return null;
  }
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array | null {
  try {
    const b64 = dataUrl.split(',')[1];
    if (!b64) return null;
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function makeWordRtlParagraph(
  text: string,
  isRTL: boolean,
  options?: {
    sizeHalfPt?: number;
    bold?: boolean;
    color?: string;
    alignment?: (typeof AlignmentType)[keyof typeof AlignmentType];
    heading?: (typeof HeadingLevel)[keyof typeof HeadingLevel];
    pageBreakBefore?: boolean;
    keepNext?: boolean;
    spaceBefore?: number;
    spaceAfter?: number;
    line?: number;
    font?: string;
    forceLtr?: boolean;
  }
): Paragraph {
  const rtl = options?.forceLtr ? false : isRTL;
  const align =
    options?.alignment ||
    (options?.forceLtr ? AlignmentType.CENTER : isRTL ? AlignmentType.RIGHT : AlignmentType.LEFT);

  return new Paragraph({
    heading: options?.heading,
    pageBreakBefore: options?.pageBreakBefore,
    keepNext: options?.keepNext,
    bidirectional: rtl,
    alignment: align,
    spacing: {
      before: options?.spaceBefore ?? 0,
      after: options?.spaceAfter ?? 100,
      line: options?.line ?? 264,
    },
    children: [
      new TextRun({
        text: String(text || ''),
        font: options?.font || WORD_FONT,
        size: options?.sizeHalfPt ?? 28, // 14pt body default
        bold: options?.bold ?? false,
        color: options?.color || '1E293B',
        rightToLeft: rtl,
      }),
    ],
  });
}

function buildWordTable(
  columns: string[],
  rows: string[][],
  isRTL: boolean
): Table {
  const colCount = Math.max(1, columns.length);
  const totalTwips = 10180; // A4 usable width with 0.6in margins
  const colWidthTwips = Math.floor(totalTwips / colCount);
  const columnWidths = Array.from({ length: colCount }, () => colWidthTwips);

  const cellBorders = {
    top: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
    left: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
    right: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
  };

  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: columns.map(
      (col) =>
        new TableCell({
          width: { size: colWidthTwips, type: WidthType.DXA },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 6, color: '1E40AF' },
            bottom: { style: BorderStyle.SINGLE, size: 6, color: '1E40AF' },
            left: { style: BorderStyle.SINGLE, size: 6, color: '1E40AF' },
            right: { style: BorderStyle.SINGLE, size: 6, color: '1E40AF' },
          },
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: '1D4ED8' },
          margins: { top: 80, bottom: 80, left: 100, right: 100 },
          children: [
            new Paragraph({
              bidirectional: isRTL,
              alignment: isRTL ? AlignmentType.RIGHT : AlignmentType.LEFT,
              spacing: { before: 0, after: 0, line: 240 },
              children: [
                new TextRun({
                  text: String(col || ''),
                  font: WORD_FONT,
                  size: 24, // 12pt crisp table header
                  bold: true,
                  color: 'FFFFFF',
                  rightToLeft: isRTL,
                }),
              ],
            }),
          ],
        })
    ),
  });

  const bodyRows = (rows || []).map(
    (row, rIdx) =>
      new TableRow({
        cantSplit: true,
        children: columns.map((_, cIdx) => {
          const val = String((row && row[cIdx]) || '');
          return new TableCell({
            width: { size: colWidthTwips, type: WidthType.DXA },
            borders: cellBorders,
            shading: {
              type: ShadingType.CLEAR,
              color: 'auto',
              fill: rIdx % 2 === 0 ? 'FFFFFF' : 'F8FAFC',
            },
            margins: { top: 70, bottom: 70, left: 100, right: 100 },
            children: [
              new Paragraph({
                bidirectional: isRTL,
                alignment: isRTL ? AlignmentType.RIGHT : AlignmentType.LEFT,
                spacing: { before: 0, after: 0, line: 240 },
                children: [
                  new TextRun({
                    text: val,
                    font: WORD_FONT,
                    size: 24, // 12pt crisp table cell text
                    color: '1E293B',
                    rightToLeft: isRTL,
                  }),
                ],
              }),
            ],
          });
        }),
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    columnWidths,
    visuallyRightToLeft: isRTL,
    rows: [headerRow, ...bodyRows],
  });
}

function buildEquationWordTable(
  eq: NonNullable<RoboConReportPage['equation']>,
  isRTL: boolean
): Table {
  const paragraphs: Paragraph[] = [
    makeWordRtlParagraph(eq.formula, isRTL, {
      forceLtr: true,
      alignment: AlignmentType.CENTER,
      font: 'Courier New',
      sizeHalfPt: 26,
      bold: true,
      color: '0F172A',
      spaceAfter: 80,
    }),
  ];

  if (eq.explanation) {
    paragraphs.push(
      makeWordRtlParagraph(eq.explanation, isRTL, {
        sizeHalfPt: 28,
        color: '1E293B',
        spaceAfter: eq.solvedExample ? 80 : 0,
      })
    );
  }
  if (eq.solvedExample) {
    paragraphs.push(
      makeWordRtlParagraph(eq.solvedExample, isRTL, {
        sizeHalfPt: 26,
        bold: true,
        color: '065F46',
        spaceAfter: 0,
      })
    );
  }

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    columnWidths: [10180],
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: 10180, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'EFF6FF' },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 8, color: '93C5FD' },
              bottom: { style: BorderStyle.SINGLE, size: 8, color: '93C5FD' },
              left: { style: BorderStyle.SINGLE, size: 8, color: '93C5FD' },
              right: { style: BorderStyle.SINGLE, size: 8, color: '93C5FD' },
            },
            margins: { top: 100, bottom: 100, left: 140, right: 140 },
            children: paragraphs,
          }),
        ],
      }),
    ],
  });
}

/**
 * Generates a genuine OOXML Word document (.docx) using the official `docx` library:
 * - Zero HTML-to-.doc hacks
 * - Zero page breaks after headings/paragraphs (ONLY `pageBreakBefore: true` on the start of pages 2..N)
 * - Zero empty pages: 10 report pages = 10 physical Word pages
 * - Exact 1:1 fidelity with display & PDF (RTL, Segoe UI 14pt body / 18pt headings, full Tables, Equations, PNG Diagrams)
 */
export async function buildRoboConReportWordBlob(
  report: RoboConReportData,
  explicitIsRTL?: boolean
): Promise<Blob> {
  const isRTL = resolveReportIsRTL(report, explicitIsRTL);
  const pages = normalizeStrictReportPages(report);
  const totalPages = Math.max(1, pages.length);
  const totalWords = pages.reduce((sum, p) => sum + computeReportPageWordCount(p), 0);

  // Pre-render SVG diagrams to crisp PNG buffers for Word embedding
  const pngBytesByPage: Record<number, Uint8Array> = {};
  for (const p of pages) {
    if (p.visual?.svgMarkup) {
      const dataUrl = await svgMarkupToPngDataUrl(p.visual.svgMarkup);
      if (dataUrl) {
        const bytes = dataUrlToUint8Array(dataUrl);
        if (bytes) pngBytesByPage[p.pageNumber] = bytes;
      }
    }
  }

  const children: Array<Paragraph | Table> = [];

  pages.forEach((page, pageIdx) => {
    const startsNewSection = pageIdx > 0;

    if (page.sectionType === 'cover') {
      const cleanTitle = report.title || report.topic || (isRTL ? 'بحث علمي' : 'Research Report');
      const cleanStudent =
        report.studentName?.trim() || (isRTL ? 'طالب منصة Meta.Ny' : 'Meta.Ny Student');
      const cleanStage =
        report.studentStage?.trim() || (isRTL ? 'المرحلة الدراسية' : 'Academic Stage');
      const cleanDate =
        report.reportDate?.trim() ||
        new Date(report.createdAt || Date.now()).toLocaleDateString(isRTL ? 'ar-EG' : 'en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });

      children.push(
        makeWordRtlParagraph(cleanTitle, isRTL, {
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER,
          sizeHalfPt: 48, // 24pt prominent cover title
          bold: true,
          color: '0F172A',
          spaceBefore: 1600,
          spaceAfter: 480,
          line: 300,
        })
      );

      children.push(
        buildWordTable(
          [
            isRTL ? 'البيان الأكاديمي' : 'Academic Field',
            isRTL ? 'التفاصيل' : 'Details',
          ],
          [
            [isRTL ? 'إعداد الطالب' : 'Student Name', cleanStudent],
            [isRTL ? 'المرحلة الدراسية' : 'Study Stage', cleanStage],
            [isRTL ? 'التاريخ' : 'Date', cleanDate],
            [isRTL ? 'عدد الصفحات' : 'Total Pages', `${totalPages}`],
            [isRTL ? 'إجمالي الكلمات' : 'Total Words', `${totalWords}`],
          ],
          isRTL
        )
      );
      return;
    }

    // Opening Heading of this major section ONLY gets pageBreakBefore: true (when pageIdx > 0)
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        pageBreakBefore: startsNewSection,
        keepNext: true,
        bidirectional: isRTL,
        alignment: AlignmentType.CENTER,
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 12, color: '2563EB', space: 4 },
        },
        spacing: { before: 0, after: 160, line: 276 },
        children: [
          new TextRun({
            text: page.heading,
            font: WORD_FONT,
            size: 36, // 18pt Heading
            bold: true,
            color: '0F172A',
            rightToLeft: isRTL,
          }),
        ],
      })
    );

    // Main paragraphs (14pt body, continuous flow on the same page)
    (page.paragraphs || []).forEach((para) => {
      const clean = String(para || '').trim();
      if (!clean) return;
      children.push(
        makeWordRtlParagraph(clean, isRTL, {
          sizeHalfPt: 28, // 14pt body
          color: '1E293B',
          spaceAfter: 100,
          line: 264,
        })
      );
    });

    // Subheadings (keepNext with their paragraph so headings never orphan)
    if (Array.isArray(page.subheadings) && page.subheadings.length > 0) {
      page.subheadings.forEach((sub) => {
        if (!sub?.title) return;
        children.push(
          makeWordRtlParagraph(sub.title, isRTL, {
            heading: HeadingLevel.HEADING_2,
            keepNext: true,
            sizeHalfPt: 30, // 15pt subheading
            bold: true,
            color: '1E3A8A',
            spaceBefore: 100,
            spaceAfter: 60,
          })
        );
        const subParas =
          Array.isArray(sub.paragraphs) && sub.paragraphs.length > 0
            ? sub.paragraphs
            : sub.body
              ? [sub.body]
              : [];
        subParas.forEach((sp) => {
          const cleanSp = String(sp || '').trim();
          if (!cleanSp) return;
          children.push(
            makeWordRtlParagraph(cleanSp, isRTL, {
              sizeHalfPt: 28, // 14pt body
              color: '1E293B',
              spaceAfter: 90,
              line: 264,
            })
          );
        });
      });
    }

    // Bullet / Numbered list items (14pt, flows on the same page)
    if (Array.isArray(page.bulletPoints) && page.bulletPoints.length > 0) {
      const isNumberedSection =
        page.sectionType === 'headings' ||
        page.sectionType === 'results' ||
        page.sectionType === 'references';
      page.bulletPoints.forEach((bp, bIdx) => {
        const cleanBp = String(bp || '').trim();
        if (!cleanBp) return;
        const prefix = isNumberedSection ? `${bIdx + 1}. ` : '• ';
        children.push(
          new Paragraph({
            bidirectional: isRTL,
            alignment: isRTL ? AlignmentType.RIGHT : AlignmentType.LEFT,
            spacing: { before: 0, after: 70, line: 256 },
            children: [
              new TextRun({
                text: prefix,
                font: WORD_FONT,
                size: 28, // 14pt
                bold: true,
                color: '1D4ED8',
                rightToLeft: isRTL,
              }),
              new TextRun({
                text: cleanBp,
                font: WORD_FONT,
                size: 28, // 14pt
                color: '0F172A',
                rightToLeft: isRTL,
              }),
            ],
          })
        );
      });
    }

    // Equation block (isolated LTR formula + RTL explanation & solved example)
    if (page.equation && page.equation.formula) {
      children.push(buildEquationWordTable(page.equation, isRTL));
      children.push(
        new Paragraph({
          spacing: { before: 0, after: 80 },
          children: [],
        })
      );
    }

    // Illustrative Examples
    if (Array.isArray(page.examples) && page.examples.length > 0) {
      page.examples.forEach((ex) => {
        const cleanEx = String(ex || '').trim();
        if (!cleanEx) return;
        children.push(
          makeWordRtlParagraph(`• ${cleanEx}`, isRTL, {
            sizeHalfPt: 28, // 14pt
            color: '334155',
            spaceAfter: 70,
          })
        );
      });
    }

    // Structured Table (preserves exact columns & borders on the same page)
    if (page.table && Array.isArray(page.table.columns) && page.table.columns.length > 0) {
      if (page.table.title) {
        children.push(
          makeWordRtlParagraph(page.table.title, isRTL, {
            keepNext: true,
            sizeHalfPt: 28,
            bold: true,
            color: '0F172A',
            spaceBefore: 80,
            spaceAfter: 60,
          })
        );
      }
      children.push(buildWordTable(page.table.columns, page.table.rows || [], isRTL));
      if (page.table.caption) {
        children.push(
          makeWordRtlParagraph(page.table.caption, isRTL, {
            sizeHalfPt: 22,
            color: '475569',
            spaceBefore: 50,
            spaceAfter: 90,
          })
        );
      }
    }

    // Visual Diagram PNG (compact width/height so it fits seamlessly inside the same page)
    const pngBytes = pngBytesByPage[page.pageNumber];
    if (pngBytes) {
      if (page.visual?.title) {
        children.push(
          makeWordRtlParagraph(page.visual.title, isRTL, {
            alignment: AlignmentType.CENTER,
            keepNext: true,
            sizeHalfPt: 26,
            bold: true,
            color: '0F172A',
            spaceBefore: 80,
            spaceAfter: 50,
          })
        );
      }
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          keepNext: Boolean(page.visual?.caption),
          spacing: { before: 20, after: 40 },
          children: [
            new ImageRun({
              type: 'png',
              data: pngBytes,
              transformation: {
                width: 390,
                height: 195,
              },
            }),
          ],
        })
      );
      if (page.visual?.caption) {
        children.push(
          makeWordRtlParagraph(page.visual.caption, isRTL, {
            alignment: AlignmentType.CENTER,
            sizeHalfPt: 22,
            color: '475569',
            spaceAfter: 80,
          })
        );
      }
    }
  });

  const doc = new Document({
    creator: 'Meta.Ny',
    title: report.title || report.topic || 'Report',
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width (210mm) in twips
              height: 16838, // A4 height (297mm) in twips
            },
            margin: {
              top: 720, // 0.5 in
              bottom: 720, // 0.5 in
              left: 864, // 0.6 in
              right: 864, // 0.6 in
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}

/**
 * Generates a clean real `.docx` file via `docx` library for regular chat responses as well.
 */
export async function buildRoboConAnswerWordBlob(options: {
  title: string;
  content: string;
  targetLang?: string;
  equationBoard?: {
    givens: string;
    required: string;
    law: string;
    steps: string[];
    result: string;
  } | null;
}): Promise<Blob> {
  const { title, content, targetLang = 'ar', equationBoard } = options;
  const isRTL =
    isRtlLangCode(resolveLangCode(targetLang)) || /[\u0600-\u06FF\u0590-\u05FF]/.test(content.slice(0, 300));

  const children: Array<Paragraph | Table> = [
    makeWordRtlParagraph(title || (isRTL ? 'ملخص الإجابة' : 'Study Response'), isRTL, {
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      sizeHalfPt: 36, // 18pt
      bold: true,
      color: '0F172A',
      spaceAfter: 180,
    }),
  ];

  const blocks = String(content || '')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  blocks.forEach((b) => {
    children.push(
      makeWordRtlParagraph(b, isRTL, {
        sizeHalfPt: 28, // 14pt
        color: '1E293B',
        spaceAfter: 110,
      })
    );
  });

  if (equationBoard) {
    children.push(
      buildWordTable(
        [isRTL ? 'البند' : 'Item', isRTL ? 'القيمة / الشرح' : 'Value / Details'],
        [
          [isRTL ? 'المعطيات' : 'Givens', equationBoard.givens || '-'],
          [isRTL ? 'المطلوب' : 'Required', equationBoard.required || '-'],
          [isRTL ? 'القانون' : 'Law', equationBoard.law || '-'],
          [isRTL ? 'النتيجة' : 'Result', equationBoard.result || '-'],
        ],
        isRTL
      )
    );
  }

  const doc = new Document({
    creator: 'Meta.Ny',
    title: title || 'RoboCon',
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 864, bottom: 864, left: 864, right: 864 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}


