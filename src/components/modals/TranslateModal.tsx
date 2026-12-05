import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Languages,
  Sparkles,
  Copy,
  Check,
  Volume2,
  AlertCircle,
  FileDown,
  Loader2,
  FileText,
  Table as TableIcon,
  Image as ImageIcon,
  Layers,
  UploadCloud,
  RotateCcw,
  FileCheck,
  ChevronRight,
  ChevronLeft,
  ArrowLeftRight,
  ShieldCheck,
} from 'lucide-react';
import { DiagnosticLogger, DiagnosticEvent } from '../DiagnosticLogger';
import { exportAsPDF, generatePDFFileName } from '../../utils/pdfExport';
import {
  parseWordDocument,
  parsePdfDocument,
  reconstructDocumentHtml,
  ParsedDocumentStructure,
} from '../../utils/documentParser';
import {
  translateExactDocument,
  triggerFileDownload,
  getTranslatedFileName,
} from '../../utils/exactDocumentTranslator';
import {
  VisualTranslatedPage,
  buildPdfFromTranslatedImage,
} from '../../utils/visualPageTranslator';
import {
  readFileClientSide,
  MAX_FILE_SIZE_MB,
} from '../../utils/clientFileReader';
import {
  translateTextClientSide,
  buildTxtBlob,
  buildWordDocBlob,
  isRtlLangCode,
  resolveLangCode,
  WORLD_LANGUAGES,
} from '../../utils/clientTranslator';
import { ToolProgressBar } from '../ToolProgressBar';
import { ShareResultButton } from '../ShareResultButton';
import { LanguageSelector, resolveSelectedOutputLanguage } from '../LanguageSelector';
import { CommandAuditMeta } from '../../types';
import { uploadFileToCloudOrServer } from '../../utils/cloudStorage';

interface TranslateModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentContent: string;
  fileName?: string;
  uploadedFile?: File | null;
  onSaveFile: (
    title: string,
    content: string,
    format: string,
    audit?: CommandAuditMeta,
    resultFile?: { blob: Blob; fileName: string; mimeType?: string; originalFile?: File | null },
    targetLang?: string
  ) => void;
  onTranslateComplete?: (result: string) => void;
  checkAdOrVIP: () => Promise<boolean>;
  initialOptions?: {
    text: string;
    targetLang: string;
    mode: 'single' | 'dual';
  };
}

export const TranslateModal: React.FC<TranslateModalProps> = ({
  isOpen,
  onClose,
  documentContent,
  fileName,
  uploadedFile,
  onSaveFile,
  onTranslateComplete,
  checkAdOrVIP,
  initialOptions,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeFile, setActiveFile] = useState<File | null>(uploadedFile || null);
  const [sourceText, setSourceText] = useState(initialOptions?.text || documentContent || '');
  const [sourceLang, setSourceLang] = useState<string>('auto');
  const [targetLang, setTargetLang] = useState(
    initialOptions?.targetLang ? resolveLangCode(initialOptions.targetLang) : 'ar'
  );
  const [customLangCode, setCustomLangCode] = useState('');
  const [mode, setMode] = useState<'single' | 'dual'>(initialOptions?.mode || 'dual');

  const [resultText, setResultText] = useState('');
  const [reconstructedHtml, setReconstructedHtml] = useState<string | null>(null);
  const [structureInfo, setStructureInfo] = useState<ParsedDocumentStructure | null>(null);

  // Visual layout & side-by-side comparison state
  const [sourceImageDataUrl, setSourceImageDataUrl] = useState<string | null>(null);
  const [visualPages, setVisualPages] = useState<VisualTranslatedPage[]>([]);
  const [activePreviewPageIndex, setActivePreviewPageIndex] = useState(0);
  const [docxOriginalHtml, setDocxOriginalHtml] = useState<string | null>(null);
  const [docxTranslatedHtml, setDocxTranslatedHtml] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);

  const [loading, setLoading] = useState(false);
  const [parsingDoc, setParsingDoc] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [pdfSuccessMessage, setPdfSuccessMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [translatedFileBlob, setTranslatedFileBlob] = useState<Blob | null>(null);
  const [translatedExactFileName, setTranslatedExactFileName] = useState<string | null>(null);
  const [translatedFileKind, setTranslatedFileKind] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [diagnosticLogs, setDiagnosticLogs] = useState<DiagnosticEvent[]>([]);

  const addLog = (text: string, type: 'info' | 'success' | 'error' | 'pending' = 'info', details?: string) => {
    const time = new Date().toLocaleTimeString('ar-EG', { hour12: false });
    setDiagnosticLogs((prev) => [...prev, { text, time, type, details }]);
  };

  const resetResultsState = () => {
    setResultText('');
    setReconstructedHtml(null);
    setVisualPages([]);
    setActivePreviewPageIndex(0);
    setDocxOriginalHtml(null);
    setDocxTranslatedHtml(null);
    setTranslatedFileBlob(null);
    setTranslatedExactFileName(null);
    setTranslatedFileKind(null);
    setImageDimensions(null);
    setPdfSuccessMessage(null);
    setErrorMessage(null);
  };

  const handleResetForAnotherFile = () => {
    setActiveFile(null);
    setSourceText('');
    setStructureInfo(null);
    setSourceImageDataUrl(null);
    setProgressPct(0);
    setProgressLabel('');
    setDiagnosticLogs([]);
    resetResultsState();
  };

  const processDocumentFile = async (file: File) => {
    resetResultsState();

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      setErrorMessage(
        `حجم الملف (${mb} MB) يتجاوز الحد الأقصى المسموح به (20 ميجابايت). يرجى اختيار ملف أصغر.`
      );
      return;
    }

    setActiveFile(file);
    setParsingDoc(true);
    setProgressPct(10);
    setProgressLabel(`جاري فحص وقراءة الملف (${file.name})...`);
    addLog(`تم استلام الملف: ${file.name}`, 'info', `الحجم: ${(file.size / 1024).toFixed(1)} KB`);

    try {
      const readRes = await readFileClientSide(
        file,
        (pct, msg) => {
          setProgressPct(pct);
          setProgressLabel(msg);
        },
        true
      );

      if (readRes.imageDataUrl) {
        setSourceImageDataUrl(readRes.imageDataUrl);
      } else {
        setSourceImageDataUrl(null);
      }

      if (readRes.extractedText && readRes.fileType !== 'image') {
        setSourceText(readRes.extractedText);
      } else if (readRes.fileType === 'image') {
        setSourceText('');
      }

      const uploadedMeta = await uploadFileToCloudOrServer(file, file.name, file.type, 'original');
      const selectedLang = resolveSelectedOutputLanguage(targetLang, customLangCode);
      const effectiveLang = selectedLang === 'original' ? 'ar' : selectedLang;

      onSaveFile(
        `ملف مرفق للترجمة: ${file.name}`,
        (readRes.extractedText || '').slice(0, 1200),
        'file_upload',
        {
          attachedFileName: file.name,
          attachedFileSize: file.size,
          attachedFileType: file.type,
          inputPreview: (readRes.extractedText || '').slice(0, 1200),
          targetLang: effectiveLang,
          originalFileUrl: uploadedMeta?.url,
          originalFileStoragePath: uploadedMeta?.storagePath,
        },
        {
          blob: buildTxtBlob(readRes.extractedText || file.name),
          fileName: `${file.name}_extracted.txt`,
          mimeType: 'text/plain;charset=utf-8',
          originalFile: file,
        },
        effectiveLang
      );

      const lowerName = file.name.toLowerCase();
      if (readRes.fileType === 'image' || file.type.startsWith('image/')) {
        setStructureInfo({
          fileType: 'image',
          pageCount: 1,
          hasTables: false,
          hasImages: true,
          tableCount: 0,
          imageCount: 1,
          extractedText: '',
        });
        addLog('تم تجهيز صورة المستند للترجمة النظيفة مع ترجمة النصوص داخل الرسومات.', 'success');
      } else if (lowerName.endsWith('.docx') || file.type.includes('wordprocessingml')) {
        const buffer = await file.arrayBuffer();
        const docStructure = await parseWordDocument(buffer);
        setStructureInfo({ ...docStructure, extractedText: readRes.extractedText });
        if (docStructure.extractedHtml) {
          setDocxOriginalHtml(docStructure.extractedHtml);
        }
        addLog(
          `Word: الصفحات ${docStructure.pageCount}، الجداول ${docStructure.tableCount}، الصور/الرسومات ${docStructure.imageCount}`,
          'success'
        );
      } else if (lowerName.endsWith('.pdf') || file.type.includes('pdf')) {
        const buffer = await file.arrayBuffer();
        const pdfStructure = await parsePdfDocument(buffer);
        setStructureInfo({ ...pdfStructure, extractedText: readRes.extractedText });
        addLog(`PDF: تم فحص ${pdfStructure.pageCount} صفحة مع الحفاظ على مقاس الصفحات الأصلي`, 'success');
      } else if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls') || lowerName.endsWith('.csv')) {
        setStructureInfo({
          fileType: 'xlsx',
          pageCount: readRes.pageCount,
          hasTables: true,
          hasImages: false,
          tableCount: readRes.tableCount,
          imageCount: 0,
          extractedText: readRes.extractedText,
        });
        addLog(`Excel: ${readRes.tableCount} ورقة عمل جاهزة للترجمة`, 'success');
      } else if (lowerName.endsWith('.pptx')) {
        setStructureInfo({
          fileType: 'pptx',
          pageCount: readRes.pageCount,
          hasTables: false,
          hasImages: false,
          tableCount: 0,
          imageCount: 0,
          extractedText: readRes.extractedText,
        });
        addLog(`PowerPoint: ${readRes.pageCount} شريحة جاهزة للترجمة`, 'success');
      } else {
        setStructureInfo({
          fileType: 'text',
          pageCount: readRes.pageCount,
          hasTables: false,
          hasImages: false,
          tableCount: 0,
          imageCount: 0,
          extractedText: readRes.extractedText,
        });
        addLog('تمت قراءة الملف النصي بنجاح.', 'success');
      }
    } catch (err: any) {
      console.error('Document parse error:', err);
      const errMsg = err?.message || 'فشل قراءة واستخراج محتوى الملف.';
      setErrorMessage(errMsg);
      addLog(errMsg, 'error');
    } finally {
      setParsingDoc(false);
    }
  };

  useEffect(() => {
    if (uploadedFile) {
      processDocumentFile(uploadedFile);
    }
  }, [uploadedFile]);

  useEffect(() => {
    if (initialOptions?.text) {
      setSourceText(initialOptions.text);
      if (initialOptions.targetLang) setTargetLang(resolveLangCode(initialOptions.targetLang));
      if (initialOptions.mode) setMode(initialOptions.mode);
    } else if (documentContent && !sourceText && !activeFile) {
      setSourceText(documentContent);
    }
  }, [initialOptions, documentContent]);

  if (!isOpen) return null;

  const effectiveTargetLang = (() => {
    const chosen = resolveSelectedOutputLanguage(targetLang, customLangCode);
    return chosen === 'original' ? 'ar' : chosen;
  })();

  const currentDisplayName = activeFile?.name || fileName || 'document';
  const isImageUpload = Boolean(
    activeFile &&
      (activeFile.type.startsWith('image/') ||
        /\.(png|jpg|jpeg|webp|bmp)$/i.test(activeFile.name.toLowerCase()))
  );
  const isPdfUpload = Boolean(
    activeFile &&
      (activeFile.type.includes('pdf') || activeFile.name.toLowerCase().endsWith('.pdf'))
  );
  const isDocxUpload = Boolean(
    activeFile &&
      (activeFile.type.includes('wordprocessingml') || activeFile.name.toLowerCase().endsWith('.docx'))
  );

  const handleSwapLanguages = () => {
    if (sourceLang === 'auto') {
      const prevTarget = resolveLangCode(effectiveTargetLang);
      setSourceLang(prevTarget);
      setTargetLang(prevTarget === 'ar' ? 'en' : 'ar');
    } else {
      const prevSource = resolveLangCode(sourceLang);
      const prevTarget = resolveLangCode(effectiveTargetLang);
      setSourceLang(prevTarget);
      setTargetLang(prevSource);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processDocumentFile(e.target.files[0]);
      e.target.value = '';
    }
  };

  const handleDownloadTranslatedFile = () => {
    if (translatedFileBlob && translatedExactFileName) {
      triggerFileDownload(translatedFileBlob, translatedExactFileName);
      setPdfSuccessMessage(`تم تحميل الملف المترجم (${translatedExactFileName}) بنجاح.`);
      setTimeout(() => setPdfSuccessMessage(null), 5000);
      return;
    }
    if (resultText) {
      void handleExportPDF();
    }
  };

  const handleDownloadImageAsPdf = async () => {
    const page = visualPages[0];
    if (!page?.translatedDataUrl) return;
    setIsExportingPDF(true);
    try {
      const w = imageDimensions?.width || 1240;
      const h = imageDimensions?.height || 1754;
      const pdfBlob = await buildPdfFromTranslatedImage(page.translatedDataUrl, w, h);
      const base = currentDisplayName.replace(/\.[^/.]+$/, '');
      const pdfName = getTranslatedFileName(`${base}.pdf`, effectiveTargetLang);
      triggerFileDownload(pdfBlob, pdfName);
      setPdfSuccessMessage(`تم تحميل الصورة المترجمة بصيغة PDF (${pdfName}) بنجاح.`);
      setTimeout(() => setPdfSuccessMessage(null), 5000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'تعذر تحويل الصورة المترجمة إلى PDF.');
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleExportPDF = async () => {
    if (isPdfUpload && translatedFileBlob && translatedExactFileName) {
      triggerFileDownload(translatedFileBlob, translatedExactFileName);
      setPdfSuccessMessage(`تم تحميل ${translatedExactFileName} بنجاح.`);
      setTimeout(() => setPdfSuccessMessage(null), 5000);
      return;
    }
    if (isImageUpload && visualPages[0]) {
      await handleDownloadImageAsPdf();
      return;
    }
    if (!resultText) return;
    setIsExportingPDF(true);
    setPdfSuccessMessage(null);
    const targetPdfName = generatePDFFileName(currentDisplayName, effectiveTargetLang);
    try {
      addLog('تصدير PDF', 'pending', `جاري تجهيز ملف PDF (${targetPdfName})...`);
      await exportAsPDF({
        title: currentDisplayName ? `ترجمة ملف: ${currentDisplayName}` : `مستند مترجم إلى ${effectiveTargetLang}`,
        content: resultText,
        originalFileName: currentDisplayName,
        targetLang: effectiveTargetLang,
        sourceText: mode === 'dual' ? sourceText : undefined,
        mode,
      });
      addLog('اكتمل التصدير', 'success', `تم تحميل ملف PDF بنجاح: ${targetPdfName}`);
      setPdfSuccessMessage(`تم تحميل ${targetPdfName} بنجاح.`);
      setTimeout(() => setPdfSuccessMessage(null), 6000);
    } catch (err: any) {
      console.error(err);
      addLog(`Error: [${err.message || 'فشل تصدير PDF'}]`, 'error');
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleExportWord = () => {
    if (isDocxUpload && translatedFileBlob && translatedExactFileName) {
      triggerFileDownload(translatedFileBlob, translatedExactFileName);
      setPdfSuccessMessage(`تم تحميل ملف Word (${translatedExactFileName}) بنجاح.`);
      setTimeout(() => setPdfSuccessMessage(null), 5000);
      return;
    }
    if (!resultText) return;
    const base = currentDisplayName.replace(/\.[^/.]+$/, '').replace(/[\\/:*?"<>|]/g, '_') || 'MetaNy_Translated';
    const docName = `${base}_translated.doc`;
    const blob = buildWordDocBlob({
      title: `ترجمة: ${currentDisplayName}`,
      content: resultText,
      targetLang: effectiveTargetLang,
      sourceText: mode === 'dual' ? sourceText : undefined,
      mode,
    });
    triggerFileDownload(blob, docName);
    setPdfSuccessMessage(`تم تحميل ملف Word (${docName}) بنجاح.`);
    setTimeout(() => setPdfSuccessMessage(null), 5000);
  };

  const handleExportTxt = () => {
    if (!resultText) return;
    const base = currentDisplayName.replace(/\.[^/.]+$/, '').replace(/[\\/:*?"<>|]/g, '_') || 'MetaNy_Translated';
    const txtName = `${base}_translated.txt`;
    const content =
      mode === 'dual' && sourceText
        ? `=== النص الأصلي ===\n${sourceText}\n\n=== الترجمة (${effectiveTargetLang}) ===\n${resultText}`
        : resultText;
    triggerFileDownload(buildTxtBlob(content), txtName);
    setPdfSuccessMessage(`تم تحميل ملف TXT (${txtName}) بنجاح.`);
    setTimeout(() => setPdfSuccessMessage(null), 5000);
  };

  const handleTranslate = async () => {
    resetResultsState();
    setDiagnosticLogs([]);

    if (!activeFile && !sourceText.trim()) {
      const msg = 'يرجى رفع ملف (PDF / Word / صورة) أو كتابة نص للترجمة.';
      addLog(msg, 'error');
      setErrorMessage(msg);
      return;
    }

    // Free user watches 1-minute ad with progress bar BEFORE execution; Paid user has 0 ads
    const allowed = await checkAdOrVIP();
    if (!allowed) return;

    setLoading(true);
    setProgressPct(6);
    setProgressLabel('جاري بدء الترجمة العلمية الدقيقة مع الحفاظ التام على التخطيط والرموز...');
    addLog('بدء المعالجة', 'info', `الاتجاه: ${sourceLang} ← ${effectiveTargetLang}`);

    try {
      const lowerName = activeFile?.name.toLowerCase() || '';
      const isExactVisualOrOffice =
        Boolean(activeFile) &&
        (isImageUpload ||
          isPdfUpload ||
          lowerName.endsWith('.docx') ||
          lowerName.endsWith('.xlsx') ||
          lowerName.endsWith('.pptx'));

      if (activeFile && isExactVisualOrOffice) {
        const docRes = await translateExactDocument(
          activeFile,
          effectiveTargetLang,
          sourceText,
          (statusMsg) => addLog(statusMsg, 'info'),
          sourceLang,
          (pct, status) => {
            setProgressPct(pct);
            setProgressLabel(status);
          }
        );

        setTranslatedFileBlob(docRes.blob);
        setTranslatedExactFileName(docRes.fileName);
        setTranslatedFileKind(docRes.fileType);

        if (docRes.pages && docRes.pages.length > 0) {
          setVisualPages(docRes.pages);
          setActivePreviewPageIndex(0);
        }
        if (docRes.imageWidth && docRes.imageHeight) {
          setImageDimensions({ width: docRes.imageWidth, height: docRes.imageHeight });
        }
        if (docRes.originalHtmlPreview) {
          setDocxOriginalHtml(docRes.originalHtmlPreview);
        }
        if (docRes.translatedHtmlPreview) {
          setDocxTranslatedHtml(docRes.translatedHtmlPreview);
        }

        let finalText = docRes.translatedText || '';
        if (!finalText && !isImageUpload && !isPdfUpload && sourceText.trim()) {
          const textFallback = await translateTextClientSide(
            sourceText,
            effectiveTargetLang,
            sourceLang,
            (info) => {
              setProgressPct(info.percent);
              setProgressLabel(info.status);
            }
          );
          finalText = textFallback.translatedText;
        }
        if (docRes.originalText && isImageUpload) {
          setSourceText(docRes.originalText);
        }

        setResultText(finalText || `تمت ترجمة الملف (${docRes.fileName}) بالكامل مع الحفاظ على الشكل والرسومات.`);
        setReconstructedHtml(
          docRes.translatedHtmlPreview ||
            reconstructDocumentHtml(finalText, effectiveTargetLang, mode === 'dual', docRes.originalText || sourceText)
        );
        addLog('اكتملت الترجمة البصرية والهيكلية', 'success', `الملف الجاهز للتحميل: ${docRes.fileName}`);

        onSaveFile(
          `ترجمة ${currentDisplayName} إلى ${effectiveTargetLang}`,
          finalText || docRes.fileName,
          'translate',
          {
            queryText: `ترجمة ملف (${docRes.fileType}) من ${sourceLang} إلى ${effectiveTargetLang}`,
            targetLang: effectiveTargetLang,
            inputPreview: (docRes.originalText || sourceText).slice(0, 1200),
            outputPreview: (finalText || docRes.fileName).slice(0, 2200),
            attachedFileName: activeFile.name,
            attachedFileSize: activeFile.size,
            attachedFileType: activeFile.type,
          },
          {
            blob: docRes.blob,
            fileName: docRes.fileName,
            mimeType: docRes.blob.type,
            originalFile: activeFile,
          },
          effectiveTargetLang
        );

        if (onTranslateComplete && finalText) {
          onTranslateComplete(finalText);
        }
      } else {
        // Text-only / legacy .doc / .txt path
        const translationRes = await translateTextClientSide(
          sourceText,
          effectiveTargetLang,
          sourceLang,
          (info) => {
            setProgressPct(info.percent);
            setProgressLabel(info.status);
          }
        );

        const translated = translationRes.translatedText;
        addLog('اكتملت الترجمة العلمية للنص بنجاح', 'success');
        setResultText(translated);
        setReconstructedHtml(
          reconstructDocumentHtml(translated, effectiveTargetLang, mode === 'dual', sourceText)
        );

        const base = currentDisplayName.replace(/\.[^/.]+$/, '').replace(/[\\/:*?"<>|]/g, '_') || 'MetaNy_Translated';
        const fallbackWordBlob = buildWordDocBlob({
          title: `ترجمة: ${currentDisplayName}`,
          content: translated,
          targetLang: effectiveTargetLang,
          sourceText: mode === 'dual' ? sourceText : undefined,
          mode,
        });
        setTranslatedFileBlob(fallbackWordBlob);
        setTranslatedExactFileName(`${base}_translated.doc`);
        setTranslatedFileKind('doc');

        onSaveFile(
          `ترجمة ${currentDisplayName} إلى ${effectiveTargetLang}`,
          translated,
          'translate',
          {
            queryText: `ترجمة إلى ${effectiveTargetLang} (${mode}): ${sourceText.slice(0, 220)}`,
            targetLang: effectiveTargetLang,
            inputPreview: sourceText.slice(0, 1200),
            outputPreview: translated.slice(0, 2200),
            attachedFileName: activeFile?.name || fileName,
            attachedFileSize: activeFile?.size,
            attachedFileType: activeFile?.type,
          },
          {
            blob: fallbackWordBlob,
            fileName: `${base}_translated.doc`,
            mimeType: 'application/msword',
            originalFile: activeFile,
          },
          effectiveTargetLang
        );
        if (onTranslateComplete) {
          onTranslateComplete(translated);
        }
      }
    } catch (err: any) {
      console.error(err);
      const fullError = err?.message || 'فشلت عملية الترجمة. تأكد من اتصالك بالإنترنت أو سلامة الملف.';
      addLog(`Error: [${fullError}]`, 'error');
      setErrorMessage(fullError);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const code = resolveLangCode(effectiveTargetLang);
      utterance.lang = code === 'ar' ? 'ar-SA' : code;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(resultText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isTargetRTL = isRtlLangCode(resolveLangCode(effectiveTargetLang));
  const isSourceRTL =
    sourceLang === 'auto'
      ? /[\u0600-\u06FF]/.test(sourceText.slice(0, 250))
      : isRtlLangCode(resolveLangCode(sourceLang));

  const currentVisualPage = visualPages[activePreviewPageIndex] || null;
  const hasOutputReady = Boolean(
    visualPages.length > 0 || docxTranslatedHtml || resultText || translatedFileBlob
  );

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-6xl max-h-[94vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden text-right">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-gradient-to-l from-teal-50/70 via-white to-white dark:from-teal-950/40 dark:via-slate-900 dark:to-slate-900">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-500/20 shrink-0">
              <Languages className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100">
                  الترجمة الشاملة للمستندات والصور مع حفظ الشكل 100%
                </h2>
                {activeFile && (
                  <span className="text-[11px] font-mono bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded-lg border border-blue-200 dark:border-blue-800/70 truncate max-w-[200px]">
                    {activeFile.name}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                يدعم PDF و Word وصور الكتب (JPG / PNG) — يترجم النصوص والرسومات مع بقاء الألوان، التخطيط، المعادلات، والرموز العلمية كما هي
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {/* File Upload & Layout Preservation Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-300">حالة الملف:</span>

              {structureInfo ? (
                <>
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 font-bold border border-teal-200 dark:border-teal-800/70 text-[11px]">
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>
                      {structureInfo.fileType === 'docx'
                        ? 'Word (.docx)'
                        : structureInfo.fileType === 'image'
                        ? 'صورة مستند / صفحة كتاب'
                        : structureInfo.fileType === 'xlsx'
                        ? 'Excel'
                        : structureInfo.fileType === 'pptx'
                        ? 'PowerPoint'
                        : structureInfo.fileType === 'pdf'
                        ? 'PDF (حفظ A4 والصفحات)'
                        : 'مستند نصي'}
                    </span>
                  </span>

                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-800/70 text-[11px]">
                    <Layers className="w-3.5 h-3.5" />
                    <span>{structureInfo.pageCount} صفحة</span>
                  </span>

                  {structureInfo.tableCount > 0 && (
                    <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800/70 text-[11px]">
                      <TableIcon className="w-3.5 h-3.5" />
                      <span>{structureInfo.tableCount} جداول</span>
                    </span>
                  )}

                  {structureInfo.imageCount > 0 && (
                    <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold border border-amber-200 dark:border-amber-800/70 text-[11px]">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>ترجمة الرسومات مفعّلة</span>
                    </span>
                  )}
                </>
              ) : (
                <span className="text-slate-500 dark:text-slate-400 text-xs">
                  ارفع PDF أو Word أو صورة صفحة كتاب JPG / PNG (حتى 20MB)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.webp,image/*,.xlsx,.xls,.csv,.pptx,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={parsingDoc || loading}
                className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
              >
                {parsingDoc ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="w-3.5 h-3.5" />
                )}
                <span>{parsingDoc ? 'جاري قراءة الملف...' : activeFile ? 'تغيير الملف المرفوع' : 'رفع ملف أو صورة'}</span>
              </button>
            </div>
          </div>

          {/* Preservation Rules Summary */}
          <div className="px-3.5 py-2.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/70 text-[11px] sm:text-xs text-blue-950 dark:text-blue-200 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>ضمان التطابق 100%:</span>
            </span>
            <span>• الحفاظ على A4 والهوامش وعدد الصفحات</span>
            <span>• بقاء ألوان العناوين وأماكن الصور والتذييل والأرقام</span>
            <span>• ترجمة النصوص داخل الرسومات بنظافة</span>
            <span>• إبقاء المعادلات والرموز الكهربائية كما هي (R1, x(t), (a))</span>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Source & Target Language Controls */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700">
            {/* Source Language */}
            <div className="md:col-span-5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                من لغة (لغة الملف الأصلي)
              </label>
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-teal-500 cursor-pointer"
              >
                <option value="auto">تحديد تلقائي (Auto-detect)</option>
                {WORLD_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.labelAr} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <div className="md:col-span-2 flex justify-center">
              <button
                type="button"
                onClick={handleSwapLanguages}
                title="عكس اتجاه الترجمة"
                className="w-full md:w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-teal-500 text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span className="md:hidden text-xs font-bold">تبديل اللغتين</span>
              </button>
            </div>

            {/* Target Language */}
            <div className="md:col-span-5">
              <LanguageSelector
                value={targetLang}
                onChange={setTargetLang}
                customValue={customLangCode}
                onCustomChange={setCustomLangCode}
                includeOriginalOption={false}
                label="إلى لغة (اللغة المطلوبة)"
                accent="teal"
                isRTL={true}
                testId="translate-output-language-select"
              />
            </div>
          </div>

          {/* Pre-Translation Source Preview / Manual Text Input */}
          {!hasOutputReady && (
            <div className="space-y-3">
              {sourceImageDataUrl ? (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col items-center gap-2">
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300 self-start">
                    معاينة الصورة المرفوعة ({currentDisplayName}):
                  </div>
                  <img
                    src={sourceImageDataUrl}
                    alt={currentDisplayName}
                    className="max-h-[300px] w-auto rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs bg-white"
                  />
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      محتوى النص / المستند الأصلي
                    </label>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {sourceText.length} حرف
                    </span>
                  </div>
                  <textarea
                    value={sourceText}
                    onChange={(e) => setSourceText(e.target.value)}
                    placeholder="اكتب أو الصق النص هنا، أو ارفع ملف PDF / Word / صورة صفحة كتاب بالأعلى..."
                    rows={5}
                    dir={isSourceRTL ? 'rtl' : 'ltr'}
                    className={`w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-sans focus:outline-hidden focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 resize-y ${
                      isSourceRTL ? 'text-right' : 'text-left'
                    }`}
                  />
                </div>
              )}
            </div>
          )}

          {/* Progress Bar */}
          {(loading || parsingDoc || progressPct > 0) && (
            <ToolProgressBar
              progress={progressPct}
              label={progressLabel}
              active={loading || parsingDoc}
              accent="teal"
            />
          )}

          {/* Primary Translate CTA */}
          {!hasOutputReady && (
            <button
              type="button"
              onClick={handleTranslate}
              disabled={loading || parsingDoc}
              className="w-full py-3.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white text-sm font-black shadow-md shadow-teal-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-70"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {loading
                  ? 'جارٍ الترجمة العلمية الدقيقة وحفظ الشكل والرسومات...'
                  : activeFile
                  ? 'ترجمة الملف مع الحفاظ على الشكل 100%'
                  : 'ترجمة النص الآن'}
              </span>
            </button>
          )}

          {/* Success Banner */}
          {pdfSuccessMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{pdfSuccessMessage}</span>
            </div>
          )}

          {/* Side-by-Side Comparison Preview Before Download (Original on Right, Translated on Left) */}
          {hasOutputReady && (
            <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              {/* Comparison Header + Multi-Page Navigator */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-slate-100">
                    معاينة قبل التحميل — مقارنة الصفحة الأصلية بالمترجمة
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    الصفحة الأصلية على اليمين والصفحة المترجمة بنفس التصميم والرسومات على اليسار
                  </p>
                </div>

                {visualPages.length > 1 && (
                  <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      disabled={activePreviewPageIndex === 0}
                      onClick={() => setActivePreviewPageIndex((p) => Math.max(0, p - 1))}
                      className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                      title="الصفحة السابقة"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <span className="px-2.5 text-xs font-bold font-mono tabular-nums text-slate-800 dark:text-slate-100">
                      صفحة {activePreviewPageIndex + 1} من {visualPages.length}
                    </span>
                    <button
                      type="button"
                      disabled={activePreviewPageIndex >= visualPages.length - 1}
                      onClick={() =>
                        setActivePreviewPageIndex((p) => Math.min(visualPages.length - 1, p + 1))
                      }
                      className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                      title="الصفحة التالية"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Page Jump Pills for Multi-page PDFs */}
              {visualPages.length > 1 && visualPages.length <= 20 && (
                <div className="flex flex-wrap gap-1.5">
                  {visualPages.map((pg, idx) => (
                    <button
                      key={pg.pageNumber}
                      type="button"
                      onClick={() => setActivePreviewPageIndex(idx)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono tabular-nums transition-colors cursor-pointer ${
                        idx === activePreviewPageIndex
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {pg.pageNumber}
                    </button>
                  ))}
                </div>
              )}

              {/* Side-by-Side Viewport: Column 1 (Right in RTL) = Original, Column 2 (Left in RTL) = Translated */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                {/* RIGHT COLUMN IN RTL: ORIGINAL PAGE */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 overflow-hidden flex flex-col">
                  <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100">
                      الصفحة الأصلية {currentVisualPage ? `(${currentVisualPage.pageNumber})` : ''}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      الأصل
                    </span>
                  </div>

                  <div className="p-3 sm:p-4 max-h-[520px] overflow-y-auto flex justify-center bg-white dark:bg-slate-950/60">
                    {currentVisualPage ? (
                      <img
                        src={currentVisualPage.originalDataUrl}
                        alt={`الصفحة الأصلية ${currentVisualPage.pageNumber}`}
                        className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 shadow-xs object-contain"
                      />
                    ) : docxOriginalHtml ? (
                      <div
                        dir={isSourceRTL ? 'rtl' : 'ltr'}
                        className={`w-full text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed ${
                          isSourceRTL ? 'text-right' : 'text-left'
                        }`}
                        dangerouslySetInnerHTML={{ __html: docxOriginalHtml }}
                      />
                    ) : (
                      <div
                        dir={isSourceRTL ? 'rtl' : 'ltr'}
                        className={`w-full text-xs sm:text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed ${
                          isSourceRTL ? 'text-right' : 'text-left'
                        }`}
                      >
                        {sourceText}
                      </div>
                    )}
                  </div>
                </div>

                {/* LEFT COLUMN IN RTL: TRANSLATED PAGE */}
                <div className="rounded-2xl border-2 border-teal-500/80 dark:border-teal-600 bg-teal-50/20 dark:bg-teal-950/20 overflow-hidden flex flex-col">
                  <div className="px-4 py-2.5 bg-teal-600 text-white flex items-center justify-between">
                    <span className="text-xs font-black">
                      الصفحة المترجمة {currentVisualPage ? `(${currentVisualPage.pageNumber})` : ''}
                    </span>
                    <span className="text-[11px] font-bold opacity-90">
                      {effectiveTargetLang}
                    </span>
                  </div>

                  <div className="p-3 sm:p-4 max-h-[520px] overflow-y-auto flex justify-center bg-white dark:bg-slate-950/60">
                    {currentVisualPage ? (
                      <img
                        src={currentVisualPage.translatedDataUrl}
                        alt={`الصفحة المترجمة ${currentVisualPage.pageNumber}`}
                        className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 shadow-xs object-contain"
                      />
                    ) : docxTranslatedHtml ? (
                      <div
                        dir={isTargetRTL ? 'rtl' : 'ltr'}
                        className={`w-full text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed ${
                          isTargetRTL ? 'text-right' : 'text-left'
                        }`}
                        dangerouslySetInnerHTML={{
                          __html:
                            reconstructedHtml ||
                            reconstructDocumentHtml(docxTranslatedHtml, effectiveTargetLang),
                        }}
                      />
                    ) : (
                      <div
                        dir={isTargetRTL ? 'rtl' : 'ltr'}
                        className={`w-full text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed ${
                          isTargetRTL ? 'text-right' : 'text-left'
                        }`}
                        dangerouslySetInnerHTML={{
                          __html:
                            reconstructedHtml ||
                            reconstructDocumentHtml(resultText, effectiveTargetLang, false),
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* TWO PRIMARY BUTTONS BELOW PREVIEW (plus "تحميل كـ PDF" for Image uploads) */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadTranslatedFile}
                  className="flex-1 py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black shadow-md shadow-emerald-600/25 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                  <span>
                    تحميل الملف المترجم
                    {translatedFileKind ? ` (${translatedFileKind.toUpperCase()})` : ''}
                  </span>
                </button>

                {isImageUpload && visualPages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleDownloadImageAsPdf}
                    disabled={isExportingPDF}
                    className="py-3.5 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isExportingPDF ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileDown className="w-4 h-4" />
                    )}
                    <span>تحميل كـ PDF</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleResetForAnotherFile}
                  className="py-3.5 px-5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>ترجمة ملف آخر</span>
                </button>
              </div>

              {/* Secondary Tools (Copy / Speech / Export Word / TXT / PDF / Share) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-[260px]">
                  {translatedExactFileName || generatePDFFileName(currentDisplayName, effectiveTargetLang)}
                </span>

                <div className="flex flex-wrap items-center gap-1.5">
                  {!isImageUpload && !isPdfUpload && (
                    <button
                      type="button"
                      onClick={handleExportPDF}
                      disabled={isExportingPDF}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  )}
                  {!isDocxUpload && (
                    <button
                      type="button"
                      onClick={handleExportWord}
                      className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>Word</span>
                    </button>
                  )}
                  {resultText && (
                    <button
                      type="button"
                      onClick={handleExportTxt}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>TXT</span>
                    </button>
                  )}
                  {resultText && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleSpeak(resultText)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                        title="استماع صوتي"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
                      </button>
                    </>
                  )}
                  <ShareResultButton
                    title={`ترجمة: ${currentDisplayName || 'مستند'} (${effectiveTargetLang})`}
                    service="translate"
                    content={resultText || `تمت ترجمة الملف بنجاح: ${translatedExactFileName}`}
                    targetLang={effectiveTargetLang}
                    contentIsRTL={isTargetRTL}
                  />
                </div>
              </div>
            </div>
          )}

          {/* DiagnosticLogger */}
          <DiagnosticLogger
            events={diagnosticLogs}
            onClear={() => setDiagnosticLogs([])}
            title="سجل معالجة وترجمة المستندات والرسومات"
            placeholderText="جاهز لقراءة وترجمة ملفات PDF و Word وصور الصفحات مع الحفاظ التام على التنسيق والألوان والرسومات."
          />
        </div>
      </div>
    </div>
  );
};
