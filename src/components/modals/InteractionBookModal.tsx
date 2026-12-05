import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Crown,
  Download,
  Edit3,
  ExternalLink,
  FilePlus2,
  FileUp,
  Image as ImageIcon,
  Languages,
  Link2,
  ListTree,
  Lock,
  Palette,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowLeftRight,
  BookmarkCheck,
  Search,
} from 'lucide-react';
import {
  INTERACTIVE_BOOK_THEMES,
  InteractiveBook,
  InteractiveBookLink,
  InteractiveBookPage,
  InteractiveBookTheme,
} from '../../types/interactionBook';
import { User } from '../../types';
import {
  readFileClientSide,
  renderPdfPagesToImages,
  validateFileSize,
} from '../../utils/clientFileReader';

interface InteractionBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  isSubscriber: boolean;
  onRequestAd: () => Promise<boolean>;
  onOpenSubscriptions: () => void;
}

const ACCEPTED_EXTENSIONS =
  '.pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp,.txt,.md,.csv';

interface TranslationLanguageOption {
  id: string;
  label: string;
  nativeName: string;
  popular?: boolean;
}

const SUGGESTED_POPULAR_LANGUAGES: TranslationLanguageOption[] = [
  { id: 'العربية (Arabic)', label: 'العربية', nativeName: 'العربية', popular: true },
  { id: 'الإنجليزية (English)', label: 'الإنجليزية', nativeName: 'English', popular: true },
  { id: 'الفرنسية (French)', label: 'الفرنسية', nativeName: 'Français', popular: true },
  { id: 'التركية (Turkish)', label: 'التركية', nativeName: 'Türkçe', popular: true },
  { id: 'الفارسية (Persian)', label: 'الفارسية', nativeName: 'فارسی', popular: true },
  { id: 'الكردية (Kurdish)', label: 'الكردية', nativeName: 'کوردی / Kurdî', popular: true },
  { id: 'الألمانية (German)', label: 'الألمانية', nativeName: 'Deutsch', popular: true },
  { id: 'الإسبانية (Spanish)', label: 'الإسبانية', nativeName: 'Español', popular: true },
];

const OTHER_WORLD_LANGUAGES: TranslationLanguageOption[] = [
  { id: 'الإيطالية (Italian)', label: 'الإيطالية', nativeName: 'Italiano' },
  { id: 'البرتغالية (Portuguese)', label: 'البرتغالية', nativeName: 'Português' },
  { id: 'الروسية (Russian)', label: 'الروسية', nativeName: 'Русский' },
  { id: 'الصينية المبسطة (Chinese)', label: 'الصينية', nativeName: '中文' },
  { id: 'اليابانية (Japanese)', label: 'اليابانية', nativeName: '日本語' },
  { id: 'الكورية (Korean)', label: 'الكورية', nativeName: '한국어' },
  { id: 'الهندية (Hindi)', label: 'الهندية', nativeName: 'हिन्दी' },
  { id: 'الأردية (Urdu)', label: 'الأردية', nativeName: 'اردو' },
  { id: 'الإندونيسية (Indonesian)', label: 'الإندونيسية', nativeName: 'Bahasa Indonesia' },
  { id: 'الماليزية (Malay)', label: 'الماليزية', nativeName: 'Bahasa Melayu' },
  { id: 'الهولندية (Dutch)', label: 'الهولندية', nativeName: 'Nederlands' },
  { id: 'السويدية (Swedish)', label: 'السويدية', nativeName: 'Svenska' },
  { id: 'النرويجية (Norwegian)', label: 'النرويجية', nativeName: 'Norsk' },
  { id: 'الدنماركية (Danish)', label: 'الدنماركية', nativeName: 'Dansk' },
  { id: 'الفنلندية (Finnish)', label: 'الفنلندية', nativeName: 'Suomi' },
  { id: 'البولندية (Polish)', label: 'البولندية', nativeName: 'Polski' },
  { id: 'الأوكرانية (Ukrainian)', label: 'الأوكرانية', nativeName: 'Українська' },
  { id: 'اليونانية (Greek)', label: 'اليونانية', nativeName: 'Ελληνικά' },
  { id: 'التشيكية (Czech)', label: 'التشيكية', nativeName: 'Čeština' },
  { id: 'الرومانية (Romanian)', label: 'الرومانية', nativeName: 'Română' },
  { id: 'المجرية (Hungarian)', label: 'المجرية', nativeName: 'Magyar' },
  { id: 'البلغارية (Bulgarian)', label: 'البلغارية', nativeName: 'Български' },
  { id: 'البنغالية (Bengali)', label: 'البنغالية', nativeName: 'বাংলা' },
  { id: 'التايلاندية (Thai)', label: 'التايلاندية', nativeName: 'ไทย' },
  { id: 'الفيتنامية (Vietnamese)', label: 'الفيتنامية', nativeName: 'Tiếng Việt' },
  { id: 'الفلبينية (Filipino)', label: 'الفلبينية', nativeName: 'Filipino' },
  { id: 'السواحيلية (Swahili)', label: 'السواحيلية', nativeName: 'Kiswahili' },
  { id: 'الأمهرية (Amharic)', label: 'الأمهرية', nativeName: 'አማርኛ' },
  { id: 'البشتوية (Pashto)', label: 'البشتوية', nativeName: 'پښتو' },
  { id: 'الأذربيجانية (Azerbaijani)', label: 'الأذربيجانية', nativeName: 'Azərbaycan' },
  { id: 'الأوزبكية (Uzbek)', label: 'الأوزبكية', nativeName: 'Oʻzbekcha' },
  { id: 'الكازاخية (Kazakh)', label: 'الكازاخية', nativeName: 'Қазақша' },
  { id: 'العبرية (Hebrew)', label: 'العبرية', nativeName: 'עברית' },
];

const ALL_WORLD_LANGUAGES: TranslationLanguageOption[] = [
  ...SUGGESTED_POPULAR_LANGUAGES,
  ...OTHER_WORLD_LANGUAGES,
];

function fileToBase64DataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('تعذر قراءة الملف المحدد.'));
    reader.readAsDataURL(file);
  });
}

function rebuildBookToc(pages: InteractiveBookPage[]) {
  return pages.map((p, idx) => ({
    pageId: p.id,
    pageNumber: idx + 1,
    chapterTitle: p.chapterTitle || `الفصل ${idx + 1}`,
    shortSummary: p.pageTitle || p.body.slice(0, 55),
  }));
}

export const InteractionBookModal: React.FC<InteractionBookModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  isSubscriber,
  onRequestAd,
  onOpenSubscriptions,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const pageImageInputRef = useRef<HTMLInputElement | null>(null);

  const [sessionId, setSessionId] = useState<string>('');
  const [stagedFile, setStagedFile] = useState<{
    name: string;
    type: string;
    size: number;
    extractedText: string;
    imageDataUrl?: string;
    pdfPageImages?: Array<{ pageNumber: number; dataUrl: string }>;
  } | null>(null);

  const [book, setBook] = useState<InteractiveBook | null>(null);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);

  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [busyMessage, setBusyMessage] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [statusBanner, setStatusBanner] = useState<string>('');

  // Panel mode inside workspace: 'none' | 'edit-page' | 'design-cover'
  const [editorMode, setEditorMode] = useState<'none' | 'edit-page' | 'design-cover'>('none');

  // Page edit draft
  const [draftChapter, setDraftChapter] = useState('');
  const [draftPageTitle, setDraftPageTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftCallout, setDraftCallout] = useState('');
  const [draftPageImage, setDraftPageImage] = useState<string | undefined>(undefined);
  const [draftLinks, setDraftLinks] = useState<InteractiveBookLink[]>([]);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkType, setNewLinkType] = useState<'page' | 'url'>('page');
  const [newLinkTargetPage, setNewLinkTargetPage] = useState<number>(1);
  const [newLinkUrl, setNewLinkUrl] = useState('');

  // Design & cover draft
  const [draftBookTitle, setDraftBookTitle] = useState('');
  const [draftBookSubtitle, setDraftBookSubtitle] = useState('');
  const [draftBookAuthor, setDraftBookAuthor] = useState('');
  const [draftTheme, setDraftTheme] = useState<InteractiveBookTheme>(INTERACTIVE_BOOK_THEMES[0]);
  const [draftCoverImage, setDraftCoverImage] = useState<string | undefined>(undefined);

  // Interactive command bar
  const [commandInput, setCommandInput] = useState('');
  const [translateTargetLang, setTranslateTargetLang] = useState(SUGGESTED_POPULAR_LANGUAGES[1].id);
  const [translatePickerOpen, setTranslatePickerOpen] = useState(false);
  const [languageSearchQuery, setLanguageSearchQuery] = useState('');

  // Full-book translation progress & bilingual toggle/save state
  const [translationProgress, setTranslationProgress] = useState<{
    active: boolean;
    targetLabel: string;
    percent: number;
    completedPages: number;
    totalPages: number;
  }>({
    active: false,
    targetLabel: '',
    percent: 0,
    completedPages: 0,
    totalPages: 0,
  });
  const [originalBookSnapshot, setOriginalBookSnapshot] = useState<InteractiveBook | null>(null);
  const [translatedBookSnapshot, setTranslatedBookSnapshot] = useState<InteractiveBook | null>(null);
  const [translatedLanguageLabel, setTranslatedLanguageLabel] = useState<string>('');
  const [viewingTranslated, setViewingTranslated] = useState<boolean>(false);
  const [isTranslationSaved, setIsTranslationSaved] = useState<boolean>(false);

  // Interactive quiz selection state (pageId-quizId -> selected index)
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<string, number>>({});

  // Paid Download Checkout Modal state
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  // Track if user paid & downloaded before exit
  const paidAndDownloadedRef = useRef<boolean>(false);
  const sessionIdRef = useRef<string>('');
  sessionIdRef.current = sessionId;

  const sendServerCleanup = useCallback((sid: string, keepPaid: boolean, useBeacon: boolean) => {
    if (!sid) return;
    const payload = JSON.stringify({
      sessionId: sid,
      keepIfPaidDownloaded: keepPaid,
    });
    if (useBeacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/interaction/cleanup', blob);
      return;
    }
    void fetch('/api/interaction/cleanup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }, []);

  // Wipe local state completely & purge server temp unless paid+downloaded
  const resetAndPurgeAll = useCallback(
    (notifyParentClose: boolean) => {
      const sid = sessionIdRef.current;
      const keepPaid = paidAndDownloadedRef.current;
      if (sid) {
        sendServerCleanup(sid, keepPaid, false);
      }
      setSessionId('');
      setStagedFile(null);
      setBook(null);
      setActivePageIndex(0);
      setEditorMode('none');
      setErrorMsg('');
      setStatusBanner('');
      setPaymentOpen(false);
      setCardHolder('');
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setSelectedQuizAnswers({});
      setTranslatePickerOpen(false);
      setLanguageSearchQuery('');
      setTranslationProgress({
        active: false,
        targetLabel: '',
        percent: 0,
        completedPages: 0,
        totalPages: 0,
      });
      setOriginalBookSnapshot(null);
      setTranslatedBookSnapshot(null);
      setTranslatedLanguageLabel('');
      setViewingTranslated(false);
      setIsTranslationSaved(false);
      paidAndDownloadedRef.current = false;
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (notifyParentClose) onClose();
    },
    [onClose, sendServerCleanup]
  );

  // Guarantee cleanup if tab closes or unmounts while unpaid
  useEffect(() => {
    if (!isOpen) return;
    const handleUnload = () => {
      if (sessionIdRef.current) {
        sendServerCleanup(sessionIdRef.current, paidAndDownloadedRef.current, true);
      }
    };
    window.addEventListener('pagehide', handleUnload);
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('pagehide', handleUnload);
      window.removeEventListener('beforeunload', handleUnload);
      if (sessionIdRef.current) {
        sendServerCleanup(sessionIdRef.current, paidAndDownloadedRef.current, false);
      }
    };
  }, [isOpen, sendServerCleanup]);

  // Sync edit drafts when opening page editor
  useEffect(() => {
    if (!book) return;
    const page = book.pages[activePageIndex];
    if (editorMode === 'edit-page' && page) {
      setDraftChapter(page.chapterTitle);
      setDraftPageTitle(page.pageTitle);
      setDraftBody(page.body);
      setDraftCallout(page.callout || '');
      setDraftPageImage(page.imageDataUrl);
      setDraftLinks(page.links || []);
    } else if (editorMode === 'design-cover') {
      setDraftBookTitle(book.title);
      setDraftBookSubtitle(book.subtitle);
      setDraftBookAuthor(book.author);
      setDraftTheme(book.theme);
      setDraftCoverImage(book.coverImageDataUrl);
    }
  }, [editorMode, activePageIndex, book]);

  if (!isOpen) return null;

  const currentPage = book?.pages[activePageIndex] || null;

  const handleSelectUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setStatusBanner('');

    try {
      validateFileSize(file, true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'حجم الملف غير مسموح به.');
      e.target.value = '';
      return;
    }

    // Gate 1: Per-request ad check before processing uploaded file
    const allowed = await onRequestAd();
    if (!allowed) {
      e.target.value = '';
      return;
    }

    setIsBusy(true);
    setBusyMessage('جاري قراءة وتجهيز الملف...');

    try {
      // Purge any previous unpaid session first
      if (sessionIdRef.current && !paidAndDownloadedRef.current) {
        sendServerCleanup(sessionIdRef.current, false, false);
      }
      paidAndDownloadedRef.current = false;

      const parsed = await readFileClientSide(
        file,
        (_pct, msg) => setBusyMessage(msg),
        true
      );

      let pdfImgs: Array<{ pageNumber: number; dataUrl: string }> | undefined;
      if (parsed.fileType === 'pdf') {
        try {
          setBusyMessage('جاري تجهيز معاينة صفحات الـ PDF للكتاب التفاعلي...');
          const buf = await file.arrayBuffer();
          const rendered = await renderPdfPagesToImages(buf, 'image/jpeg', 4, undefined, true);
          pdfImgs = rendered.map((r) => ({ pageNumber: r.pageNumber, dataUrl: r.dataUrl }));
        } catch {
          // non-fatal if PDF has no visual canvas
        }
      }

      let base64Payload: string | undefined;
      if (file.size <= 12 * 1024 * 1024) {
        base64Payload = await fileToBase64DataUrl(file);
      }

      const stageRes = await fetch('/api/interaction/stage-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          fileType: file.type || parsed.fileType,
          fileSize: file.size,
          base64Data: base64Payload,
        }),
      });
      const stageData = await stageRes.json();
      if (!stageRes.ok || !stageData.success) {
        throw new Error(stageData.error || 'تعذر تجهيز الملف على الخادم.');
      }

      const nextSessionId = stageData.sessionId as string;
      setSessionId(nextSessionId);

      // Immediately auto-convert into Interactive Book!
      setBusyMessage('جاري تحويل الملف تلقائياً إلى كتاب تفاعلي متكامل...');
      const convertRes = await fetch('/api/interaction/convert-book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: nextSessionId,
          fileName: file.name,
          fileType: file.type || parsed.fileType,
          extractedText: parsed.extractedText,
          imageDataUrl: parsed.imageDataUrl,
          pdfPageImages: pdfImgs,
          userId: currentUser?.id,
          language: 'ar',
        }),
      });
      const convertData = await convertRes.json();
      if (!convertRes.ok || !convertData.success || !convertData.book) {
        throw new Error(convertData.error || 'تعذر تحويل الملف إلى كتاب تفاعلي.');
      }

      setStagedFile({
        name: file.name,
        type: file.type || parsed.fileType,
        size: file.size,
        extractedText: parsed.extractedText,
        imageDataUrl: parsed.imageDataUrl,
        pdfPageImages: pdfImgs,
      });
      setBook(convertData.book);
      setOriginalBookSnapshot(null);
      setTranslatedBookSnapshot(null);
      setTranslatedLanguageLabel('');
      setViewingTranslated(false);
      setIsTranslationSaved(false);
      setActivePageIndex(0);
      setEditorMode('none');
      setStatusBanner('تم تحويل ملفك تلقائياً إلى كتاب تفاعلي! يمكنك التصفح والتعديل وتجربة الأوامر الآن.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'حدث خطأ أثناء رفع الملف أو تحويله.');
    } finally {
      setIsBusy(false);
      setBusyMessage('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSavePageEdits = async () => {
    if (!book || !currentPage) return;
    const allowed = await onRequestAd();
    if (!allowed) return;

    const nextPages = book.pages.map((p, idx) =>
      idx === activePageIndex
        ? {
            ...p,
            chapterTitle: draftChapter.trim() || p.chapterTitle,
            pageTitle: draftPageTitle.trim() || p.pageTitle,
            body: draftBody,
            callout: draftCallout.trim() || undefined,
            imageDataUrl: draftPageImage,
            links: draftLinks,
          }
        : p
    );

    setBook({
      ...book,
      pages: nextPages,
      toc: rebuildBookToc(nextPages),
      updatedAt: new Date().toISOString(),
    });
    setEditorMode('none');
    setStatusBanner('تم حفظ تعديلات الصفحة وتحديث الفهرس التفاعلي.');
  };

  const handleSaveDesignCover = async () => {
    if (!book) return;
    const allowed = await onRequestAd();
    if (!allowed) return;

    setBook({
      ...book,
      title: draftBookTitle.trim() || book.title,
      subtitle: draftBookSubtitle.trim() || book.subtitle,
      author: draftBookAuthor.trim() || book.author,
      theme: draftTheme,
      coverImageDataUrl: draftCoverImage,
      updatedAt: new Date().toISOString(),
    });
    setEditorMode('none');
    setStatusBanner('تم تحديث عنوان الكتاب والغلاف والألوان التفاعلية.');
  };

  const handleAddPage = async () => {
    if (!book) return;
    const allowed = await onRequestAd();
    if (!allowed) return;

    const insertAt = activePageIndex + 1;
    const newPage: InteractiveBookPage = {
      id: `page_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      pageNumber: insertAt + 1,
      chapterTitle: currentPage?.chapterTitle || `فصل ${insertAt + 1}`,
      pageTitle: `صفحة جديدة ${insertAt + 1}`,
      body: 'اكتب محتوى هذه الصفحة هنا أو استخدم الأوامر التفاعلية لتوليد الشرح والأسئلة.',
      links: [],
      quizItems: [],
    };

    const nextPages = [...book.pages];
    nextPages.splice(insertAt, 0, newPage);
    const renumbered = nextPages.map((p, i) => ({ ...p, pageNumber: i + 1 }));

    setBook({
      ...book,
      pages: renumbered,
      toc: rebuildBookToc(renumbered),
      updatedAt: new Date().toISOString(),
    });
    setActivePageIndex(insertAt);
    setEditorMode('edit-page');
    setStatusBanner('تمت إضافة صفحة جديدة وتحديث الفهرس.');
  };

  const handleDeleteCurrentPage = async () => {
    if (!book) return;
    if (book.pages.length <= 1) {
      setErrorMsg('لا يمكن حذف الصفحة الوحيدة المتبقية في الكتاب.');
      return;
    }

    const allowed = await onRequestAd();
    if (!allowed) return;

    const nextPages = book.pages
      .filter((_, idx) => idx !== activePageIndex)
      .map((p, i) => ({ ...p, pageNumber: i + 1 }));

    const nextIdx = Math.max(0, Math.min(activePageIndex, nextPages.length - 1));
    setBook({
      ...book,
      pages: nextPages,
      toc: rebuildBookToc(nextPages),
      updatedAt: new Date().toISOString(),
    });
    setActivePageIndex(nextIdx);
    setEditorMode('none');
    setStatusBanner('تم حذف الصفحة وإعادة ترقيم الفهرس.');
  };

  const handleRunCommand = async (explicitCommand?: string) => {
    if (!book) return;
    const cmd = (explicitCommand ?? commandInput).trim();
    if (!cmd) {
      setErrorMsg('يرجى كتابة أمر تفاعلي أو اختيار أحد الأوامر السريعة.');
      return;
    }

    if (/^ترجم(?:ة)?$/i.test(cmd)) {
      setErrorMsg('');
      setTranslatePickerOpen(true);
      return;
    }

    setErrorMsg('');
    const allowed = await onRequestAd();
    if (!allowed) return;

    setIsBusy(true);
    setBusyMessage(`جاري تنفيذ الأمر: "${cmd}"...`);

    try {
      const res = await fetch('/api/interaction/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          book,
          currentPageIndex: activePageIndex,
          command: cmd,
          targetLanguage: translateTargetLang,
          userId: currentUser?.id,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.book) {
        throw new Error(data.error || 'تعذر تنفيذ الأمر التفاعلي.');
      }

      setBook(data.book);
      if (typeof data.targetPageIndex === 'number') {
        setActivePageIndex(data.targetPageIndex);
      }
      if (!explicitCommand) {
        setCommandInput('');
      }
      setStatusBanner(data.assistantNote || 'تم تنفيذ الأمر وتحديث الكتاب مباشرة!');
    } catch (err: any) {
      setErrorMsg(err?.message || 'حدث خطأ أثناء تنفيذ الأمر التفاعلي.');
    } finally {
      setIsBusy(false);
      setBusyMessage('');
    }
  };

  const handleStartFullBookTranslation = async (chosenLangOption: TranslationLanguageOption) => {
    if (!book || isBusy) return;

    setTranslateTargetLang(chosenLangOption.id);
    setTranslatePickerOpen(false);
    setErrorMsg('');
    setStatusBanner('');

    // Per-request Ad Gate before translating entire book
    const allowed = await onRequestAd();
    if (!allowed) return;

    const sourceBook = originalBookSnapshot && viewingTranslated ? originalBookSnapshot : book;
    if (!originalBookSnapshot) {
      setOriginalBookSnapshot(sourceBook);
    }

    const totalPages = sourceBook.pages.length;
    const BATCH_SIZE = 3;
    const translatedPagesAcc: InteractiveBookPage[] = [];
    let translatedMeta: { title: string; subtitle: string; author: string } = {
      title: sourceBook.title,
      subtitle: sourceBook.subtitle,
      author: sourceBook.author,
    };

    setIsBusy(true);
    setTranslationProgress({
      active: true,
      targetLabel: chosenLangOption.label,
      percent: 5,
      completedPages: 0,
      totalPages,
    });
    setBusyMessage(`جاري ترجمة الكتاب كاملاً إلى ${chosenLangOption.label}...`);

    try {
      for (let start = 0; start < totalPages; start += BATCH_SIZE) {
        const batch = sourceBook.pages.slice(start, start + BATCH_SIZE);
        const isFirstBatch = start === 0;

        let batchJson: any = null;
        let lastBatchErr: any = null;
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const resp = await fetch('/api/interaction/translate-batch', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                sessionId,
                targetLanguage: chosenLangOption.id,
                bookMeta: isFirstBatch
                  ? {
                      title: sourceBook.title,
                      subtitle: sourceBook.subtitle,
                      author: sourceBook.author,
                    }
                  : undefined,
                pagesBatch: batch,
                userId: currentUser?.id,
              }),
            });
            const data = await resp.json();
            if (!resp.ok || !data.success || !Array.isArray(data.translatedPages)) {
              throw new Error(data.error || 'تعذر ترجمة هذه الدفعة من الكتاب.');
            }
            batchJson = data;
            break;
          } catch (err) {
            lastBatchErr = err;
          }
        }

        if (!batchJson) {
          throw lastBatchErr || new Error('توقفت الترجمة بسبب خطأ في الاتصال بالخادم.');
        }

        if (isFirstBatch && batchJson.translatedMeta) {
          translatedMeta = {
            title: batchJson.translatedMeta.title || translatedMeta.title,
            subtitle: batchJson.translatedMeta.subtitle || translatedMeta.subtitle,
            author: batchJson.translatedMeta.author || translatedMeta.author,
          };
        }

        translatedPagesAcc.push(...batchJson.translatedPages);

        const doneCount = Math.min(totalPages, translatedPagesAcc.length);
        const pct = Math.min(99, Math.max(8, Math.round((doneCount / totalPages) * 100)));
        setTranslationProgress({
          active: true,
          targetLabel: chosenLangOption.label,
          percent: pct,
          completedPages: doneCount,
          totalPages,
        });
      }

      const renumberedPages = translatedPagesAcc.map((p, idx) => ({
        ...p,
        pageNumber: idx + 1,
      }));

      const fullTranslatedBook: InteractiveBook = {
        ...sourceBook,
        title: translatedMeta.title,
        subtitle: translatedMeta.subtitle,
        author: translatedMeta.author,
        pages: renumberedPages,
        toc: rebuildBookToc(renumberedPages),
        updatedAt: new Date().toISOString(),
      };

      setTranslatedBookSnapshot(fullTranslatedBook);
      setTranslatedLanguageLabel(chosenLangOption.label);
      setBook(fullTranslatedBook);
      setViewingTranslated(true);
      setIsTranslationSaved(false);
      setTranslationProgress({
        active: false,
        targetLabel: chosenLangOption.label,
        percent: 100,
        completedPages: totalPages,
        totalPages,
      });
      setStatusBanner(
        `تمت ترجمة الكتاب كاملاً إلى ${chosenLangOption.label} (${totalPages} صفحات) مع الحفاظ على الترتيب والصور والتنسيق.`
      );
    } catch (err: any) {
      setTranslationProgress((prev) => ({ ...prev, active: false }));
      setErrorMsg(err?.message || 'حدث خطأ أثناء ترجمة الكتاب كاملاً.');
    } finally {
      setIsBusy(false);
      setBusyMessage('');
    }
  };

  const handleToggleBilingualBook = () => {
    if (!originalBookSnapshot || !translatedBookSnapshot) return;
    if (viewingTranslated) {
      setBook(originalBookSnapshot);
      setViewingTranslated(false);
      setStatusBanner('تم التبديل إلى النسخة الأصلية للكتاب.');
    } else {
      setBook(translatedBookSnapshot);
      setViewingTranslated(true);
      setStatusBanner(`تم التبديل إلى النسخة المترجمة (${translatedLanguageLabel}).`);
    }
  };

  const handleSaveTranslatedBook = async () => {
    const targetToSave = translatedBookSnapshot || book;
    if (!targetToSave) return;

    const allowed = await onRequestAd();
    if (!allowed) return;

    try {
      const resp = await fetch('/api/interaction/save-translated-book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          book: targetToSave,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.success || !data.book) {
        throw new Error(data.error || 'تعذر حفظ النسخة المترجمة.');
      }
      setBook(data.book);
      setTranslatedBookSnapshot(data.book);
      setViewingTranslated(true);
      setIsTranslationSaved(true);
      setStatusBanner(`تم حفظ النسخة المترجمة (${translatedLanguageLabel}) داخل الكتاب بنجاح!`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'حدث خطأ أثناء حفظ الترجمة.');
    }
  };

  const handleAddDraftLink = () => {
    const label = newLinkLabel.trim();
    if (!label) return;
    if (newLinkType === 'page') {
      const clampedPage = Math.max(1, Math.min(book?.pages.length || 1, Number(newLinkTargetPage) || 1));
      setDraftLinks((prev) => [
        ...prev,
        { id: `lnk_${Date.now()}`, label, targetPageNumber: clampedPage },
      ]);
    } else {
      const trimmedUrl = newLinkUrl.trim();
      if (!/^https?:\/\//i.test(trimmedUrl)) {
        setErrorMsg('يرجى إدخال رابط يبدأ بـ https:// أو http://');
        return;
      }
      setDraftLinks((prev) => [
        ...prev,
        { id: `lnk_${Date.now()}`, label, url: trimmedUrl },
      ]);
    }
    setNewLinkLabel('');
    setNewLinkUrl('');
  };

  const handleUploadPageImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      validateFileSize(file, true);
      const dataUrl = await fileToBase64DataUrl(file);
      setDraftPageImage(dataUrl);
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر تحميل الصورة.');
    }
    e.target.value = '';
  };

  const handleUploadCoverImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      validateFileSize(file, true);
      const dataUrl = await fileToBase64DataUrl(file);
      setDraftCoverImage(dataUrl);
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر تحميل صورة الغلاف.');
    }
    e.target.value = '';
  };

  const handleSubmitPaidDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book || !sessionId) return;
    setPaymentError('');

    const cleanDigits = cardNumber.replace(/\s+/g, '');
    if (cardHolder.trim().length < 2) {
      setPaymentError('يرجى إدخال اسم حامل البطاقة للمتابعة.');
      return;
    }
    if (!/^\d{12,19}$/.test(cleanDigits)) {
      setPaymentError('يرجى إدخال رقم بطاقة صحيح من 12 إلى 19 رقماً.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
      setPaymentError('يرجى إدخال تاريخ الانتهاء بصيغة MM/YY.');
      return;
    }
    if (!/^\d{3,4}$/.test(cardCvv.trim())) {
      setPaymentError('يرجى إدخال رمز الأمان CVV من 3 أو 4 أرقام.');
      return;
    }

    setPaymentProcessing(true);
    try {
      const payRes = await fetch('/api/interaction/pay-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          cardHolder: cardHolder.trim(),
          cardNumber: cleanDigits,
          cardExpiry: cardExpiry.trim(),
          cardCvv: cardCvv.trim(),
        }),
      });
      const payData = await payRes.json();
      if (!payRes.ok || !payData.success || !payData.downloadToken) {
        throw new Error(payData.error || 'فشل إتمام الدفع الإلكتروني.');
      }

      const dlRes = await fetch('/api/interaction/download-book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          downloadToken: payData.downloadToken,
          book,
        }),
      });
      if (!dlRes.ok) {
        const errJson = await dlRes.json().catch(() => ({}));
        throw new Error(errJson.error || 'تعذر تنزيل الكتاب التفاعلي بعد الدفع.');
      }

      const blob = await dlRes.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName =
        book.title.replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '') ||
        'interactive-book';
      a.download = `${safeName}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      paidAndDownloadedRef.current = true;
      setPaymentOpen(false);
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setStatusBanner('تم الدفع وتنزيل الكتاب التفاعلي كاملاً بنجاح! تم حفظ نسختك القابلة للتصفح.');
    } catch (err: any) {
      setPaymentError(err?.message || 'حدث خطأ أثناء إتمام الدفع والتنزيل.');
    } finally {
      setPaymentProcessing(false);
    }
  };

  const activeTheme = book?.theme || INTERACTIVE_BOOK_THEMES[0];
  const isDarkBook = activeTheme.bgColor.toLowerCase() === '#0f172a';

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-hidden"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-7xl h-[94vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden text-right font-['Cairo',sans-serif]">
        {/* Top Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100 truncate">
                خانة التفاعل — استوديو الكتاب التفاعلي
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                ارفع ملفك ليصبح كتاباً تفاعلياً بفهرس وصفحات وصور وروابط مع تحكم كامل · يحذف تلقائياً عند الخروج
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Remove Ads / Active Subscription Badge */}
            {isSubscriber ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-black">
                <ShieldCheck className="w-4 h-4" />
                <span>بدون إعلانات (مشترك)</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={onOpenSubscriptions}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black transition-colors cursor-pointer shadow-xs"
              >
                <Crown className="w-4 h-4 fill-slate-950" />
                <span>إلغاء الإعلانات</span>
              </button>
            )}

            {/* Upload new file shortcut when book is already loaded */}
            {book && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
              >
                <FileUp className="w-4 h-4" />
                <span>رفع ملف آخر</span>
              </button>
            )}

            {/* Paid Download Button — ALWAYS gated by payment */}
            {book && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  setPaymentError('');
                  setPaymentOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-black transition-colors cursor-pointer shadow-sm"
              >
                <Lock className="w-3.5 h-3.5" />
                <Download className="w-3.5 h-3.5" />
                <span>تنزيل الكتاب التفاعلي ($4.99)</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => resetAndPurgeAll(true)}
              title="إغلاق وحذف الملفات المؤقتة"
              className="w-9 h-9 rounded-full bg-slate-200/80 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-950/60 hover:text-rose-600 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hidden global file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_EXTENSIONS}
          onChange={handleSelectUploadFile}
          className="hidden"
        />

        {/* Status / Error Notifications */}
        {(errorMsg || statusBanner || isBusy || translationProgress.active) && (
          <div className="px-4 sm:px-6 pt-3 space-y-2 shrink-0">
            {translationProgress.active ? (
              <div className="p-3.5 rounded-2xl bg-violet-50 dark:bg-violet-950/60 border border-violet-300 dark:border-violet-700 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-black text-violet-900 dark:text-violet-100">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-violet-600 border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>
                      جاري ترجمة الكتاب كاملاً إلى {translationProgress.targetLabel}...
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-violet-700 dark:text-violet-300">
                    {translationProgress.percent}% ({translationProgress.completedPages} / {translationProgress.totalPages} صفحة)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-violet-200 dark:bg-violet-900 overflow-hidden">
                  <div
                    className="h-full bg-violet-600 transition-all duration-300 rounded-full"
                    style={{ width: `${translationProgress.percent}%` }}
                  />
                </div>
              </div>
            ) : isBusy ? (
              <div className="p-3 rounded-2xl bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 flex items-center gap-3 text-xs sm:text-sm font-bold text-violet-800 dark:text-violet-200">
                <div className="w-4 h-4 border-2 border-violet-600 border-t-transparent rounded-full animate-spin shrink-0" />
                <span>{busyMessage || 'جاري التنفيذ...'}</span>
              </div>
            ) : null}
            {errorMsg && (
              <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center justify-between gap-2 text-xs font-bold text-rose-700 dark:text-rose-300">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMsg('')}
                  className="p-1 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-lg cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {statusBanner && !errorMsg && (
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{statusBanner}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusBanner('')}
                  className="p-1 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-lg cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Main Workspace Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
          {!book ? (
            /* Upload & Auto-Convert Landing Zone */
            <div className="h-full flex flex-col items-center justify-center max-w-3xl mx-auto text-center space-y-6 py-8">
              <div
                onClick={() => !isBusy && fileInputRef.current?.click()}
                className="w-full p-8 sm:p-12 rounded-3xl border-2 border-dashed border-violet-300 dark:border-violet-700 bg-violet-50/40 dark:bg-violet-950/20 hover:bg-violet-50/80 dark:hover:bg-violet-950/40 transition-all cursor-pointer space-y-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-violet-600 text-white mx-auto flex items-center justify-center shadow-lg shadow-violet-600/20">
                  <FileUp className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-slate-100">
                    ارفع أي ملف ليتم تحويله تلقائياً إلى كتاب تفاعلي
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
                    يدعم: PDF، Word (.doc / .docx)، PowerPoint (.ppt / .pptx)، الصور (.png / .jpg)، والملفات النصية (.txt / .md)
                  </p>
                </div>

                <div className="pt-2">
                  <span className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-black shadow-md transition-colors">
                    <Sparkles className="w-4 h-4" />
                    <span>اختر ملفاً وابدأ التفاعل</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full text-right">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="text-xs font-black text-violet-700 dark:text-violet-300 flex items-center gap-1.5">
                    <ListTree className="w-4 h-4" />
                    <span>فهرس وصفحات تفاعلية</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    فهرس قابل للنقر، صفحات قابلة للتصفح، صور مدمجة، وروابط سريعة.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="text-xs font-black text-violet-700 dark:text-violet-300 flex items-center gap-1.5">
                    <Wand2 className="w-4 h-4" />
                    <span>أوامر وتعديل فوري</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    عدّل النصوص والصفحات والألوان والغلاف، واطلب التلخيص أو الأسئلة أو الشرح والترجمة.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="text-xs font-black text-violet-700 dark:text-violet-300 flex items-center gap-1.5">
                    <Lock className="w-4 h-4" />
                    <span>خصوصية وحذف تلقائي</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    يُحذف الملف والكتاب نهائياً بمجرد إغلاق الخانة، ولا يُتاح التنزيل إلا بعد الدفع.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Interactive Book Studio & Live Reader */
            <div className="space-y-4">
              {/* Book Cover Header Banner */}
              <div
                className="rounded-3xl p-5 sm:p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4"
                style={{
                  background: `linear-gradient(135deg, ${activeTheme.primaryColor}, ${activeTheme.accentColor})`,
                }}
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  {book.coverImageDataUrl ? (
                    <img
                      src={book.coverImageDataUrl}
                      alt={book.title}
                      className="w-16 h-20 sm:w-20 sm:h-24 object-cover rounded-2xl border-2 border-white/40 shadow-lg shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-16 sm:w-16 sm:h-20 rounded-2xl bg-white/15 border border-white/30 flex items-center justify-center shrink-0">
                      <BookOpen className="w-7 h-7 text-white" />
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-lg sm:text-2xl font-black truncate">{book.title}</h3>
                    <p className="text-xs sm:text-sm text-white/90 line-clamp-2">{book.subtitle}</p>
                    <div className="text-[11px] font-bold text-white/80">
                      {book.author} · {book.pages.length} صفحات تفاعلية · المصدر: {stagedFile?.name || book.sourceFileName}
                    </div>
                  </div>
                </div>

                {/* Book Edit & Page Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditorMode((prev) => (prev === 'edit-page' ? 'none' : 'edit-page'))
                    }
                    className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer ${
                      editorMode === 'edit-page'
                        ? 'bg-white text-slate-900'
                        : 'bg-white/20 hover:bg-white/30 text-white'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل الصفحة</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddPage}
                    className="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    <span>إضافة صفحة</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteCurrentPage}
                    className="px-3 py-2 rounded-xl bg-rose-500/80 hover:bg-rose-600 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف صفحة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setEditorMode((prev) => (prev === 'design-cover' ? 'none' : 'design-cover'))
                    }
                    className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer ${
                      editorMode === 'design-cover'
                        ? 'bg-white text-slate-900'
                        : 'bg-white/20 hover:bg-white/30 text-white'
                    }`}
                  >
                    <Palette className="w-3.5 h-3.5" />
                    <span>الألوان والغلاف</span>
                  </button>
                </div>
              </div>

              {/* Edit Drawer (when toggled) */}
              {editorMode === 'edit-page' && currentPage && (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-black text-slate-900 dark:text-slate-100">
                      تعديل محتوى الصفحة ({activePageIndex + 1})
                    </h4>
                    <button
                      type="button"
                      onClick={() => setEditorMode('none')}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                        عنوان الفصل (يظهر في الفهرس)
                      </label>
                      <input
                        type="text"
                        value={draftChapter}
                        onChange={(e) => setDraftChapter(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                        عنوان الصفحة
                      </label>
                      <input
                        type="text"
                        value={draftPageTitle}
                        onChange={(e) => setDraftPageTitle(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      نص الصفحة
                    </label>
                    <textarea
                      rows={5}
                      value={draftBody}
                      onChange={(e) => setDraftBody(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                        صندوق ملاحظة / ملخص جانبي (اختياري)
                      </label>
                      <input
                        type="text"
                        value={draftCallout}
                        onChange={(e) => setDraftCallout(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                        صورة داخل الصفحة
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          ref={pageImageInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleUploadPageImage}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => pageImageInputRef.current?.click()}
                          className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>{draftPageImage ? 'تغيير الصورة' : 'إضافة صورة'}</span>
                        </button>
                        {draftPageImage && (
                          <button
                            type="button"
                            onClick={() => setDraftPageImage(undefined)}
                            className="px-2.5 py-2 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                          >
                            إزالة
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Links editor */}
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="text-xs font-black text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 text-violet-600" />
                      <span>روابط تفاعلية في هذه الصفحة</span>
                    </div>

                    {draftLinks.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {draftLinks.map((lk) => (
                          <span
                            key={lk.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 text-xs font-bold"
                          >
                            <span>{lk.label}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftLinks((prev) => prev.filter((item) => item.id !== lk.id))
                              }
                              className="text-rose-500 hover:text-rose-700 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={newLinkLabel}
                        onChange={(e) => setNewLinkLabel(e.target.value)}
                        placeholder="عنوان الرابط"
                        className="flex-1 min-w-[140px] rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                      />
                      <select
                        value={newLinkType}
                        onChange={(e) => setNewLinkType(e.target.value as 'page' | 'url')}
                        className="rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                      >
                        <option value="page">ربط بصفحة</option>
                        <option value="url">رابط خارجي</option>
                      </select>
                      {newLinkType === 'page' ? (
                        <input
                          type="number"
                          min={1}
                          max={book.pages.length}
                          value={newLinkTargetPage}
                          onChange={(e) => setNewLinkTargetPage(Number(e.target.value))}
                          className="w-20 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                        />
                      ) : (
                        <input
                          type="url"
                          dir="ltr"
                          value={newLinkUrl}
                          onChange={(e) => setNewLinkUrl(e.target.value)}
                          placeholder="https://..."
                          className="flex-1 min-w-[160px] rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                        />
                      )}
                      <button
                        type="button"
                        onClick={handleAddDraftLink}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 dark:bg-slate-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إضافة رابط</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleSavePageEdits}
                      className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-black cursor-pointer"
                    >
                      حفظ التعديلات في الصفحة
                    </button>
                  </div>
                </div>
              )}

              {/* Cover & Colors Editor */}
              {editorMode === 'design-cover' && (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-black text-slate-900 dark:text-slate-100">
                      تعديل عنوان الكتاب والألوان والغلاف
                    </h4>
                    <button
                      type="button"
                      onClick={() => setEditorMode('none')}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">اسم الكتاب</label>
                      <input
                        type="text"
                        value={draftBookTitle}
                        onChange={(e) => setDraftBookTitle(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">الوصف الفرعي</label>
                      <input
                        type="text"
                        value={draftBookSubtitle}
                        onChange={(e) => setDraftBookSubtitle(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">المؤلف / الناشر</label>
                      <input
                        type="text"
                        value={draftBookAuthor}
                        onChange={(e) => setDraftBookAuthor(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold">اختر سمة الألوان للكتاب:</label>
                    <div className="flex flex-wrap gap-2">
                      {INTERACTIVE_BOOK_THEMES.map((th) => {
                        const isSelected = draftTheme.id === th.id;
                        return (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => setDraftTheme(th)}
                            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                              isSelected
                                ? 'border-slate-900 dark:border-white ring-2 ring-violet-500/40'
                                : 'border-slate-300 dark:border-slate-600'
                            }`}
                          >
                            <span
                              className="w-4 h-4 rounded-full border border-white/50"
                              style={{ background: th.primaryColor }}
                            />
                            <span>{th.nameAr}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <input
                        ref={coverInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleUploadCoverImage}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => coverInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <ImageIcon className="w-4 h-4" />
                        <span>{draftCoverImage ? 'تغيير صورة الغلاف' : 'رفع صورة غلاف مخصصة'}</span>
                      </button>
                      {draftCoverImage && (
                        <button
                          type="button"
                          onClick={() => setDraftCoverImage(undefined)}
                          className="px-2.5 py-2 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                        >
                          إزالة الغلاف
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveDesignCover}
                      className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-black cursor-pointer"
                    >
                      تطبيق الألوان والغلاف
                    </button>
                  </div>
                </div>
              )}

              {/* Interactive AI Command Bar */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Wand2 className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                    <span>الأوامر التفاعلية (تُنفذ فوراً داخل الكتاب)</span>
                  </div>

                  {/* Bilingual Toggle & Save Translation Controls */}
                  {originalBookSnapshot && translatedBookSnapshot && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={handleToggleBilingualBook}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black transition-colors cursor-pointer"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                        <span>
                          التبديل بين اللغتين ({viewingTranslated ? `عرض ${translatedLanguageLabel}` : 'عرض الأصل'})
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || isTranslationSaved}
                        onClick={handleSaveTranslatedBook}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                          isTranslationSaved
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>{isTranslationSaved ? 'تم حفظ الترجمة' : 'حفظ الترجمة'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Preset Interactive Commands */}
                <div className="flex flex-wrap gap-2">
                  {['لخص هذا الفصل', 'أضف أسئلة', 'اشرح هذه الصفحة ببساطة'].map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRunCommand(cmd)}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-violet-800 hover:border-violet-500 text-violet-700 dark:text-violet-300 text-xs font-black transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {cmd}
                    </button>
                  ))}

                  {/* Dedicated Full-Book Translate Trigger */}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setErrorMsg('');
                      setTranslatePickerOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
                  >
                    <Languages className="w-3.5 h-3.5" />
                    <span>ترجمة الكتاب كاملاً</span>
                  </button>
                </div>

                {/* Custom Command Input */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={commandInput}
                    onChange={(e) => setCommandInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !isBusy) {
                        e.preventDefault();
                        void handleRunCommand();
                      }
                    }}
                    placeholder="اكتب أي أمر للكتاب... مثال: أضف أمثلة عملية من الحياة على هذه الصفحة"
                    className="flex-1 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm focus:outline-hidden focus:border-violet-500"
                  />
                  <button
                    type="button"
                    disabled={isBusy || !commandInput.trim()}
                    onClick={() => handleRunCommand()}
                    className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>تنفيذ</span>
                  </button>
                </div>
              </div>

              {/* Split Book Layout: Interactive TOC + Active Browsable Page */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* Clickable Table of Contents (TOC) */}
                <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <ListTree className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                      <span>فهرس الكتاب التفاعلي</span>
                    </h4>
                    <span className="text-[11px] font-bold text-slate-500">
                      {book.pages.length} صفحات
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-[420px] overflow-y-auto pl-1">
                    {book.toc.map((item, idx) => {
                      const active = idx === activePageIndex;
                      return (
                        <button
                          key={item.pageId}
                          type="button"
                          onClick={() => {
                            setActivePageIndex(idx);
                            setEditorMode('none');
                          }}
                          className={`w-full text-right p-2.5 rounded-xl border flex items-start gap-2.5 transition-all cursor-pointer ${
                            active
                              ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                              : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-violet-400'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-lg text-[11px] font-black flex items-center justify-center shrink-0 ${
                              active
                                ? 'bg-white/20 text-white'
                                : 'bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-black truncate">{item.chapterTitle}</div>
                            <div
                              className={`text-[11px] truncate ${
                                active ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {item.shortSummary}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </aside>

                {/* Active Interactive Book Page Reader */}
                {currentPage && (
                  <article
                    className="lg:col-span-8 rounded-3xl border p-5 sm:p-7 shadow-sm space-y-5 transition-colors"
                    style={{
                      backgroundColor: activeTheme.bgColor,
                      color: activeTheme.textColor,
                      borderColor: isDarkBook ? '#334155' : '#e2e8f0',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-current/10">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-black text-white"
                        style={{ backgroundColor: activeTheme.primaryColor }}
                      >
                        {currentPage.chapterTitle}
                      </span>
                      <span className="text-xs font-bold opacity-75">
                        صفحة {activePageIndex + 1} من {book.pages.length}
                      </span>
                    </div>

                    <h3
                      className="text-xl sm:text-2xl font-black leading-snug"
                      style={{ color: isDarkBook ? '#f8fafc' : activeTheme.primaryColor }}
                    >
                      {currentPage.pageTitle}
                    </h3>

                    {currentPage.imageDataUrl && (
                      <div className="rounded-2xl overflow-hidden border border-current/15 bg-white/60 text-center">
                        <img
                          src={currentPage.imageDataUrl}
                          alt={currentPage.pageTitle}
                          className="max-h-72 mx-auto object-contain"
                        />
                      </div>
                    )}

                    <div className="space-y-3 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                      {currentPage.body}
                    </div>

                    {currentPage.callout && (
                      <div
                        className="p-4 rounded-2xl border-r-4 text-xs sm:text-sm leading-relaxed"
                        style={{
                          borderColor: activeTheme.accentColor,
                          backgroundColor: isDarkBook
                            ? 'rgba(255,255,255,0.06)'
                            : 'rgba(99,102,241,0.08)',
                        }}
                      >
                        <div className="font-black mb-1">خلاصة وملاحظة مهمّة:</div>
                        <div>{currentPage.callout}</div>
                      </div>
                    )}

                    {/* Links (Internal page jumps + External links) */}
                    {currentPage.links.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <div className="text-xs font-black opacity-80 flex items-center gap-1.5">
                          <Link2 className="w-3.5 h-3.5" />
                          <span>روابط تفاعلية ومراجع</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {currentPage.links.map((lk) => {
                            if (typeof lk.targetPageNumber === 'number') {
                              const targetIdx = Math.max(
                                0,
                                Math.min(book.pages.length - 1, lk.targetPageNumber - 1)
                              );
                              return (
                                <button
                                  key={lk.id}
                                  type="button"
                                  onClick={() => setActivePageIndex(targetIdx)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer hover:opacity-85 transition-opacity"
                                  style={{
                                    borderColor: activeTheme.primaryColor,
                                    color: isDarkBook ? '#e2e8f0' : activeTheme.primaryColor,
                                  }}
                                >
                                  <span>
                                    {lk.label} (صفحة {targetIdx + 1})
                                  </span>
                                </button>
                              );
                            }
                            if (lk.url) {
                              return (
                                <a
                                  key={lk.id}
                                  href={lk.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold hover:opacity-85 transition-opacity"
                                  style={{
                                    borderColor: activeTheme.accentColor,
                                    color: isDarkBook ? '#e2e8f0' : activeTheme.accentColor,
                                  }}
                                >
                                  <span>{lk.label}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              );
                            }
                            return null;
                          })}
                        </div>
                      </div>
                    )}

                    {/* Interactive Quiz Cards inside the page */}
                    {currentPage.quizItems.length > 0 && (
                      <div className="space-y-3 pt-4 border-t border-current/10">
                        <h4 className="text-sm font-black">
                          اختبر فهمك في هذه الصفحة ({currentPage.quizItems.length} أسئلة)
                        </h4>
                        {currentPage.quizItems.map((q, qIdx) => {
                          const key = `${currentPage.id}_${q.id}`;
                          const chosen = selectedQuizAnswers[key];
                          const answered = typeof chosen === 'number';
                          const isCorrectChosen = answered && chosen === q.answerIndex;
                          const correctOptionText = q.options[q.answerIndex] || q.options[0] || '';
                          return (
                            <div
                              key={q.id}
                              className="p-4 rounded-2xl border border-current/15 space-y-2.5"
                            >
                              <p className="text-xs sm:text-sm font-black">
                                {qIdx + 1}. {q.question}
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {q.options.map((opt, oIdx) => {
                                  const isRight = oIdx === q.answerIndex;
                                  const isChosen = chosen === oIdx;
                                  let btnClass =
                                    'border-current/20 hover:border-current/50 bg-transparent';
                                  if (answered) {
                                    if (isRight) {
                                      btnClass =
                                        'bg-emerald-600 text-white border-emerald-600';
                                    } else if (isChosen) {
                                      btnClass = 'bg-rose-600 text-white border-rose-600';
                                    }
                                  }
                                  return (
                                    <button
                                      key={oIdx}
                                      type="button"
                                      onClick={() =>
                                        setSelectedQuizAnswers((prev) => ({
                                          ...prev,
                                          [key]: oIdx,
                                        }))
                                      }
                                      className={`text-right px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${btnClass}`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                              {answered && (
                                <div
                                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                                    isCorrectChosen
                                      ? 'bg-emerald-50/90 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100'
                                      : 'bg-rose-50/90 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-100'
                                  }`}
                                >
                                  <div className="font-black">
                                    {isCorrectChosen
                                      ? 'إجابة صحيحة! أحسنت.'
                                      : `إجابة غير صحيحة! الإجابة الصحيحة هي: «${correctOptionText}»`}
                                  </div>
                                  {q.explanation && (
                                    <p className="font-bold opacity-90 leading-relaxed">
                                      الشرح: {q.explanation}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Prev / Next Book Navigation */}
                    <div className="flex items-center justify-between gap-3 pt-4 border-t border-current/10">
                      <button
                        type="button"
                        disabled={activePageIndex <= 0}
                        onClick={() => setActivePageIndex((i) => Math.max(0, i - 1))}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs font-black disabled:opacity-40 cursor-pointer"
                        style={{ backgroundColor: activeTheme.primaryColor }}
                      >
                        <ChevronRight className="w-4 h-4" />
                        <span>الصفحة السابقة</span>
                      </button>

                      <span className="text-xs font-black tabular-nums">
                        {activePageIndex + 1} / {book.pages.length}
                      </span>

                      <button
                        type="button"
                        disabled={activePageIndex >= book.pages.length - 1}
                        onClick={() =>
                          setActivePageIndex((i) => Math.min(book.pages.length - 1, i + 1))
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs font-black disabled:opacity-40 cursor-pointer"
                        style={{ backgroundColor: activeTheme.primaryColor }}
                      >
                        <span>الصفحة التالية</span>
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Electronic Payment Modal — Mandatory before Interactive Book Download */}
      {paymentOpen && book && (
        <div
          dir="rtl"
          className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden text-right">
            <div className="px-5 py-4 bg-violet-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                <h3 className="text-sm sm:text-base font-black">
                  بوابة الدفع لتنزيل الكتاب التفاعلي
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPaymentOpen(false)}
                className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitPaidDownload} className="p-5 space-y-4">
              <div className="p-3.5 rounded-2xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 space-y-1">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  الكتاب الجاهز للتنزيل بصيغته التفاعلية الكاملة
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-black text-slate-900 dark:text-slate-100 truncate">
                    {book.title}
                  </span>
                  <span className="text-lg font-black text-violet-700 dark:text-violet-300 font-mono shrink-0">
                    $4.99
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  التنزيل مدفوع فقط. فور الدفع يتم تنزيل الكتاب التفاعلي بنفس الألوان والفهرس والصفحات والروابط والاختبارات.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1">اسم حامل البطاقة</label>
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="الاسم كما يظهر على البطاقة"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">رقم البطاقة</label>
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
                      setCardNumber(digits.replace(/(\d{4})(?=\d)/g, '$1 '));
                    }}
                    placeholder="4242 4242 4242 4242"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs sm:text-sm font-mono text-left"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">تاريخ الانتهاء (MM/YY)</label>
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      value={cardExpiry}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setCardExpiry(raw.length > 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw);
                      }}
                      placeholder="12/28"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs sm:text-sm font-mono text-left"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">رمز الأمان (CVV)</label>
                    <input
                      type="password"
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="123"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs sm:text-sm font-mono text-left"
                    />
                  </div>
                </div>
              </div>

              {paymentError && (
                <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
                  {paymentError}
                </div>
              )}

              <button
                type="submit"
                disabled={paymentProcessing}
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                {paymentProcessing ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>
                  {paymentProcessing
                    ? 'جارٍ التحقق من الدفع وتنزيل الكتاب...'
                    : 'دفع $4.99 وتنزيل الكتاب التفاعلي الآن'}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Language Selection Picker Modal — Shown BEFORE Full-Book Translation */}
      {translatePickerOpen && book && (
        <div
          dir="rtl"
          className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden text-right flex flex-col max-h-[88vh]">
            <div className="px-5 py-4 bg-violet-600 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Languages className="w-5 h-5" />
                <h3 className="text-sm sm:text-base font-black">
                  اختر لغة ترجمة الكتاب التفاعلي كاملاً
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTranslatePickerOpen(false)}
                className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                سيتم ترجمة الكتاب كاملاً ({book.pages.length} صفحات): الفهرس، العناوين، الفصول، النصوص، الملاحظات، والأسئلة على دفعات مع الحفاظ على نفس الصور والترتيب والتصميم.
              </p>

              {/* Search input */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={languageSearchQuery}
                  onChange={(e) => setLanguageSearchQuery(e.target.value)}
                  placeholder="ابحث عن أي لغة..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pr-9 pl-3 py-2 text-xs sm:text-sm focus:outline-hidden focus:border-violet-500"
                />
              </div>

              {/* Popular Suggested Languages First */}
              <div className="space-y-2">
                <div className="text-xs font-black text-violet-700 dark:text-violet-300">
                  اللغات الأكثر استخداماً (مقترحة)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SUGGESTED_POPULAR_LANGUAGES.filter((l) => {
                    const q = languageSearchQuery.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      l.label.toLowerCase().includes(q) ||
                      l.nativeName.toLowerCase().includes(q) ||
                      l.id.toLowerCase().includes(q)
                    );
                  }).map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => void handleStartFullBookTranslation(lang)}
                      className="p-2.5 rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/50 dark:bg-violet-950/30 hover:bg-violet-600 hover:text-white hover:border-violet-600 text-slate-900 dark:text-slate-100 text-right transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-black">{lang.label}</div>
                      <div className="text-[11px] opacity-75">{lang.nativeName}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Rest of World Languages */}
              <div className="space-y-2">
                <div className="text-xs font-black text-slate-700 dark:text-slate-300">
                  باقي اللغات العالمية
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ALL_WORLD_LANGUAGES.filter((l) => !l.popular)
                    .filter((l) => {
                      const q = languageSearchQuery.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        l.label.toLowerCase().includes(q) ||
                        l.nativeName.toLowerCase().includes(q) ||
                        l.id.toLowerCase().includes(q)
                      );
                    })
                    .map((lang) => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => void handleStartFullBookTranslation(lang)}
                        className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 hover:bg-violet-600 hover:text-white hover:border-violet-600 text-slate-800 dark:text-slate-200 text-right transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-bold">{lang.label}</div>
                        <div className="text-[11px] opacity-70">{lang.nativeName}</div>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
