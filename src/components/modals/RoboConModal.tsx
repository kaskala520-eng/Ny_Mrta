import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileDown,
  FileText,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Loader2,
  Menu,
  MessageSquare,
  Mic,
  MicOff,
  Music,
  Paperclip,
  Plus,
  RotateCw,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CommandAuditMeta,
  User,
  isLoggedInAccount,
} from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { WORLD_LANGUAGES, isRtlLangCode, resolveLangCode } from '../../utils/clientTranslator';
import { readFileClientSide } from '../../utils/clientFileReader';
import {
  RoboConVoiceController,
  detectRoboConTextDirection,
  extractImageOcrClientSide,
  getRoboConSpeechLangTag,
  sanitizeRoboConSvg,
} from '../../utils/roboconClient';
import {
  buildRoboConAnswerWordBlob,
  buildRoboConReportWordBlob,
  exportRoboConReportPDF,
  exportRoboConStudyPDF,
  renderReportPagesHtmlArray,
} from '../../utils/roboconPdfExport';
import {
  ImageEditOptions,
  RoboConAttachmentInfo,
  RoboConChatSession,
  RoboConReportData,
  RoboConReplyMode,
  RoboConUiMessage,
  computeReportPageWordCount,
  createEmptyRoboConSession,
  detectReportIntent,
  editAndConvertImageDataUrl,
  formatReportAsPlainText,
  loadRoboConSessions,
  normalizeStrictReportPages,
  saveRoboConSessions,
} from '../../utils/roboconReportUtils';
import {
  blobToBase64DataUrl,
  isAudioFile,
  isVideoFile,
  processMediaFileClientSide,
  triggerBlobDownload,
} from '../../utils/roboconMediaExtractor';
import {
  KnowunitySocialState,
  KnowunitySummaryCardFeedItem,
} from '../../utils/roboconKnowunityTypes';
import { detectRequestedChatLanguage } from '../../utils/studyProfileData';
import { StudyPartnerWorkspace } from '../study/StudyPartnerWorkspace';
import { AuthRequiredDialog } from './AuthRequiredDialog';

interface RoboConModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentContent?: string;
  fileName?: string;
  uploadedFile?: File | null;
  selectedSummaryCard?: KnowunitySummaryCardFeedItem | null;
  studentUser?: User | null;
  onSocialStateChange?: (social: KnowunitySocialState) => void;
  onSaveFile?: (
    title: string,
    content: string,
    format: string,
    audit?: CommandAuditMeta,
    resultFile?: { blob: Blob; fileName: string; mimeType?: string; originalFile?: File | null }
  ) => void;
  onUpdateUser?: (user: User) => void;
  onRequireAuth?: (initialMode?: 'login' | 'register') => void;
  onOpenStudyPartner?: () => void;
  checkAdOrVIP?: () => Promise<boolean>;
}

const FONT_STACK =
  "'Cairo', 'Noto Sans Arabic', 'Plus Jakarta Sans', 'Noto Sans', system-ui, -apple-system, sans-serif";

function formatMsgTime(): string {
  try {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

interface RoboConUiDictionary {
  isAr: boolean;
  brandTitle: string;
  brandSubtitle: string;
  chatTab: string;
  partnerTab: string;
  newChat: string;
  newChatShort: string;
  recentChats: string;
  messagesUnit: string;
  deleteChat: string;
  autoSaved: string;
  welcomePrefix: string;
  heroGreetingNamed: (name: string) => string;
  heroGreetingGuest: string;
  heroSubtitle: string;
  composerPlaceholder: string;
  addImage: string;
  addFile: string;
  microphone: string;
  stopRecording: string;
  send: string;
  replyText: string;
  replyVoice: string;
  replyBoth: string;
  listen: string;
  stopAudio: string;
  voicePlaying: string;
  voiceReady: string;
  showTextAlso: string;
  copy: string;
  copied: string;
  downloadPdfReport: string;
  downloadWordReport: string;
  previewBeforeDownload: string;
  previewModalTitle: string;
  poweredByGemini: string;
  downloadFullReport: (pages: number) => string;
  downloadExtractedAudio: string;
  thinkingHint: string;
  preparingReportHint: (pages: number) => string;
  mathStepsTitle: string;
  finalResultLabel: string;
  keyEquationLabel: string;
  solvedExampleLabel: string;
  pageLabel: (n: number, heading: string) => string;
  reportMetaLabel: (pages: number, words: number) => string;
  verifiedLabel: string;
  editConvertImage: string;
  editImageTitle: string;
  brightness: string;
  contrast: string;
  grayscale: string;
  rotate: string;
  downloadEditedImage: string;
  pendingImgNote: string;
  pendingAudioNote: string;
  pendingDocNote: string;
  forcedLangBanner: (langCode: string) => string;
  resetLangBtn: string;
  signInBanner: string;
  signInBtn: string;
  createAccountBtn: string;
  quickPrompts: Array<{ label: string; sub: string }>;
  // Study Partner UI
  studyPartnerHeader: string;
  studyPartnerDesc: string;
  myProfileTitle: string;
  countryLabel: string;
  ageLabel: string;
  gradeLabel: string;
  saveProfileBtn: string;
  profileSavedMsg: string;
  savedSummaryTitle: string;
  partnerPrefsTitle: string;
  q1YourGender: string;
  q2PartnerGender: string;
  q3MatchScope: string;
  girlLabel: string;
  boyLabel: string;
  eitherLabel: string;
  sameGradeLabel: string;
  anyGradeLabel: string;
  findPartnersBtn: string;
  matchingTitle: string;
  noMatchesTitle: string;
  noMatchesDesc: string;
  requestStudyBtn: string;
  requestSentBtn: string;
  requestSentToast: (name: string) => string;
  ageUnit: string;
  saveProfileFirstHint: string;
  closeLabel: string;
  openHistoryLabel: string;
}

function getRoboConUi(lang: string): RoboConUiDictionary {
  const isAr = /^ar|^fa|^ku/i.test(lang || 'ar');
  if (isAr) {
    return {
      isAr: true,
      brandTitle: 'روبوكون',
      brandSubtitle: 'Meta.Ny AI · مساعد ذكي شامل',
      chatTab: 'المحادثة',
      partnerTab: 'شريك دراستي',
      newChat: 'محادثة جديدة',
      newChatShort: 'جديد',
      recentChats: 'سجل المحادثات السابقة',
      messagesUnit: 'رسالة',
      deleteChat: 'حذف المحادثة',
      autoSaved: 'محفوظ تلقائياً',
      welcomePrefix: 'أهلاً',
      heroGreetingNamed: (name) => `هلا بيك يا ${name}! أنا روبوكون في Meta.Ny`,
      heroGreetingGuest: 'هلا بيك! أنا روبوكون في Meta.Ny',
      heroSubtitle:
        'اسألني أي سؤال دراسي أو عام، اطلب تقريراً مفصلاً من 10 صفحات أو أكثر، أو ارفع صورة أو ملف PDF أو Word أو صوت وسأشرحه وأحوّله لك فوراً.',
      composerPlaceholder: 'اسأل روبوكون أي سؤال، أو اطلب تقريراً من 10 صفحات، أو أرفق ملفاً أو صورة...',
      addImage: 'إضافة صورة',
      addFile: 'إضافة ملف',
      microphone: 'مايكروفون',
      stopRecording: 'إيقاف التسجيل',
      send: 'إرسال',
      replyText: 'رد علي بالنص',
      replyVoice: 'رد علي بالصوت',
      replyBoth: 'رد علي بالنص والصوت',
      listen: 'استماع',
      stopAudio: 'إيقاف الصوت',
      voicePlaying: 'روبوكون يتحدث الآن بالصوت...',
      voiceReady: 'تم إرسال الرد بالصوت (اضغط استماع لإعادة التشغيل)',
      showTextAlso: 'إظهار النص أيضاً',
      copy: 'نسخ',
      copied: 'تم النسخ',
      downloadPdfReport: 'تحميل التقرير كـ PDF',
      downloadWordReport: 'تحميل كـ Word',
      previewBeforeDownload: 'معاينة قبل التحميل',
      previewModalTitle: 'معاينة التقرير الكامل قبل التحميل (A4)',
      poweredByGemini: 'يعمل بقوة Gemini',
      downloadFullReport: (pages) => `تنزيل التقرير الكامل (${pages} صفحات):`,
      downloadExtractedAudio: 'تنزيل الصوت المستخرج',
      thinkingHint: 'روبوكون يكتب الإجابة...',
      preparingReportHint: (pages) =>
        `جاري إعداد تقرير متكامل من ${pages} صفحات مع المعادلات والجداول والرسوم التوضيحية...`,
      mathStepsTitle: 'الحل الرياضي المنظّم خطوة بخطوة',
      finalResultLabel: 'الناتج النهائي',
      keyEquationLabel: 'المعادلة الأساسية',
      solvedExampleLabel: 'مثال عددي محلول: ',
      pageLabel: (n, heading) => `الصفحة ${n}: ${heading}`,
      reportMetaLabel: (pages, words) => `عدد الصفحات: ${pages} · إجمالي الكلمات: ${words} كلمة`,
      verifiedLabel: '✓ موثّق',
      editConvertImage: 'تعديل / تحويل الصيغة',
      editImageTitle: 'تعديل الصورة وتحويل الصيغة',
      brightness: 'السطوع',
      contrast: 'التباين',
      grayscale: 'أبيض وأسود',
      rotate: 'تدوير',
      downloadEditedImage: 'تنزيل الصورة المعدلة',
      pendingImgNote: 'صورة جاهزة للشرح أو التعديل',
      pendingAudioNote: 'ملف صوتي مفرّغ وجاهز',
      pendingDocNote: 'ملف مقروء وجاهز للتلخيص أو التقرير',
      forcedLangBanner: (langCode) => `لغة الرد الحالية داخل المحادثة: ${langCode.toUpperCase()}`,
      resetLangBtn: 'العودة للغة الموقع',
      signInBanner: 'سجل دخول بالايميل اولا حتى تستخدم روبوكون',
      signInBtn: 'تسجيل دخول',
      createAccountBtn: 'انشاء حساب جديد',
      quickPrompts: [
        {
          label: 'اكتب لي تقرير عن قانون اوم من 10 صفحات',
          sub: 'تقرير متكامل مع المعادلات والجدول والرسم',
        },
        {
          label: 'حل معادلة: V = I × R إذا كان التيار 3 أمبير والمقاومة 5 أوم',
          sub: 'حل خطوة بخطوة',
        },
        {
          label: 'ترجم إلى الإنكليزية: الذكاء الاصطناعي يسهّل الدراسة والفهم السريع للطلاب',
          sub: 'ترجمة عربية ⇄ إنكليزية',
        },
        {
          label: 'لخّص لي أهمية الطاقة المتجددة وسوّي 3 أسئلة اختبار عليها',
          sub: 'تلخيص + أسئلة',
        },
      ],
      studyPartnerHeader: 'شريك دراستي — تكوين ملفك الدراسي والبحث عن زملاء دراسة',
      studyPartnerDesc: 'احفظ معلوماتك الدراسية واختر مواصفات شريك الدراسة المناسب لك بدون عرض أي معلومات خاصة.',
      myProfileTitle: 'ملفي الدراسي',
      countryLabel: 'البلد',
      ageLabel: 'عمرك',
      gradeLabel: 'المرحلة الدراسية',
      saveProfileBtn: 'حفظ ملفي الدراسي',
      profileSavedMsg: 'تم حفظ ملفك الدراسي بنجاح في حسابك.',
      savedSummaryTitle: 'ملفك الدراسي المحفوظ',
      partnerPrefsTitle: 'شريك الدراسة',
      q1YourGender: 'انت بنت او ولد؟',
      q2PartnerGender: 'ماذا تريد شريك دراستك؟',
      q3MatchScope: 'هل تريد شريك دراسة من نفس مرحلتك الدراسية فقط، ام من اي مرحلة؟',
      girlLabel: 'بنت',
      boyLabel: 'ولد',
      eitherLabel: 'لا يهم',
      sameGradeLabel: 'نفس مرحلتي فقط',
      anyGradeLabel: 'اي مرحلة',
      findPartnersBtn: 'ابحث عن شريك دراسة',
      matchingTitle: 'الطلاب المتطابقون مع تفضيلاتك',
      noMatchesTitle: 'لا يوجد طلاب مطابقون حالياً',
      noMatchesDesc: 'جرّب اختيار "لا يهم" أو "أي مرحلة" لعرض طلاب أكثر.',
      requestStudyBtn: 'اطلب دراسة معه',
      requestSentBtn: 'تم إرسال الطلب ✓',
      requestSentToast: (name) => `تم إرسال طلب دراسة إلى ${name} بنجاح.`,
      ageUnit: 'سنة',
      saveProfileFirstHint: 'احفظ ملفك الدراسي وأجب عن الأسئلة الثلاثة ثم اضغط بحث.',
      closeLabel: 'إغلاق نافذة روبوكون',
      openHistoryLabel: 'سجل المحادثات',
    };
  }

  return {
    isAr: false,
    brandTitle: 'RoboCon',
    brandSubtitle: 'Meta.Ny AI · Smart Study Assistant',
    chatTab: 'Chat',
    partnerTab: 'Study Partner',
    newChat: 'New Chat',
    newChatShort: 'New',
    recentChats: 'Recent Conversations',
    messagesUnit: 'messages',
    deleteChat: 'Delete Chat',
    autoSaved: 'Auto-saved',
    welcomePrefix: 'Welcome',
    heroGreetingNamed: (name) => `Hi ${name}! I am RoboCon on Meta.Ny`,
    heroGreetingGuest: 'Hi there! I am RoboCon on Meta.Ny',
    heroSubtitle:
      'Ask any study or general question, request a structured 10+ page report, or attach an image, PDF, Word, audio, or video file for instant analysis.',
    composerPlaceholder: 'Ask RoboCon anything, request a 10-page report, or attach a file or image...',
    addImage: 'Add Image',
    addFile: 'Add File',
    microphone: 'Microphone',
    stopRecording: 'Stop Recording',
    send: 'Send',
    replyText: 'Reply in Text',
    replyVoice: 'Reply in Voice',
    replyBoth: 'Text & Voice',
    listen: 'Listen',
    stopAudio: 'Stop Audio',
    voicePlaying: 'RoboCon is speaking...',
    voiceReady: 'Voice reply sent (click Listen to replay)',
    showTextAlso: 'Show text too',
    copy: 'Copy',
    copied: 'Copied',
    downloadPdfReport: 'Download Report PDF',
    downloadWordReport: 'Download Word',
    previewBeforeDownload: 'Preview Before Download',
    previewModalTitle: 'Full A4 Report Preview Before Download',
    poweredByGemini: 'Powered by Gemini',
    downloadFullReport: (pages) => `Download full report (${pages} pages):`,
    downloadExtractedAudio: 'Download Extracted Audio',
    thinkingHint: 'RoboCon is writing an answer...',
    preparingReportHint: (pages) =>
      `Generating a full ${pages}-page report with equations, tables, and diagrams...`,
    mathStepsTitle: 'Step-by-Step Mathematical Solution',
    finalResultLabel: 'Final Result',
    keyEquationLabel: 'Key Equation',
    solvedExampleLabel: 'Solved Numerical Example: ',
    pageLabel: (n, heading) => `Page ${n}: ${heading}`,
    reportMetaLabel: (pages, words) => `Pages: ${pages} · Total words: ${words}`,
    verifiedLabel: '✓ Verified',
    editConvertImage: 'Edit / Convert Format',
    editImageTitle: 'Edit Image & Convert Format',
    brightness: 'Brightness',
    contrast: 'Contrast',
    grayscale: 'Grayscale',
    rotate: 'Rotate',
    downloadEditedImage: 'Download Edited Image',
    pendingImgNote: 'Image ready to analyze or edit',
    pendingAudioNote: 'Audio extracted and ready',
    pendingDocNote: 'Document extracted and ready for summary or report',
    forcedLangBanner: (langCode) => `Chat reply language override active: ${langCode.toUpperCase()}`,
    resetLangBtn: 'Reset to site language',
    signInBanner: 'Sign in with email first to use RoboCon',
    signInBtn: 'Sign In',
    createAccountBtn: 'Create New Account',
    quickPrompts: [
      {
        label: "Write a 10-page report on Ohm's Law",
        sub: 'Full report with equations, tables & diagrams',
      },
      {
        label: 'Solve equation: V = I × R when current is 3 A and resistance is 5 Ω',
        sub: 'Step-by-step solution',
      },
      {
        label: 'Summarize renewable energy and create 3 quiz questions',
        sub: 'Summary + Quiz',
      },
      {
        label: 'Explain Newton’s Second Law with a real-life example',
        sub: 'Clear explanation',
      },
    ],
    studyPartnerHeader: 'Study Partner — Build Your Study Profile & Match Peers',
    studyPartnerDesc: 'Save your study profile and choose your partner preferences. Private account details are never shown.',
    myProfileTitle: 'My Study Profile',
    countryLabel: 'Country',
    ageLabel: 'Your Age',
    gradeLabel: 'Grade / Stage',
    saveProfileBtn: 'Save My Study Profile',
    profileSavedMsg: 'Your study profile has been saved to your account.',
    savedSummaryTitle: 'Saved Study Profile',
    partnerPrefsTitle: 'Study Partner',
    q1YourGender: 'Are you a girl or a boy?',
    q2PartnerGender: 'Who do you want as your study partner?',
    q3MatchScope: 'Do you want a study partner from your same grade only, or any grade?',
    girlLabel: 'Girl',
    boyLabel: 'Boy',
    eitherLabel: 'Either',
    sameGradeLabel: 'Same Grade Only',
    anyGradeLabel: 'Any Grade',
    findPartnersBtn: 'Find Study Partner',
    matchingTitle: 'Students Matching Your Preferences',
    noMatchesTitle: 'No matching students right now',
    noMatchesDesc: 'Try selecting "Either" or "Any Grade" to broaden your match results.',
    requestStudyBtn: 'Request Study Session',
    requestSentBtn: 'Request Sent ✓',
    requestSentToast: (name) => `Study request sent to ${name}.`,
    ageUnit: 'yrs',
    saveProfileFirstHint: 'Save your study profile and choose your preferences, then click Search.',
    closeLabel: 'Close RoboCon window',
    openHistoryLabel: 'Chat history',
  };
}

export const RoboConModal: React.FC<RoboConModalProps> = ({
  isOpen,
  onClose,
  documentContent = '',
  fileName = '',
  uploadedFile = null,
  selectedSummaryCard = null,
  studentUser = null,
  onSaveFile,
  onUpdateUser,
  onRequireAuth,
  onOpenStudyPartner,
  checkAdOrVIP,
}) => {
  const { language: appLanguage, setLanguage: setAppLanguage } = useLanguage();
  const ui = useMemo(() => getRoboConUi(appLanguage), [appLanguage]);
  const isSignedIn = isLoggedInAccount(studentUser);
  const userId = studentUser?.id || null;
  const studentName = isSignedIn ? studentUser?.name || '' : '';

  const [localAuthDialogOpen, setLocalAuthDialogOpen] = useState(false);
  const [activeRoboTab, setActiveRoboTab] = useState<'chat' | 'study_partner'>('chat');
  const [geminiConnected, setGeminiConnected] = useState(false);
  const [previewReport, setPreviewReport] = useState<RoboConReportData | null>(null);
  const serverSyncLoadedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isSignedIn && activeRoboTab !== 'chat') {
      setActiveRoboTab('chat');
    }
  }, [isSignedIn, activeRoboTab]);

  // Check Gemini API Key connectivity status
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const checkGemini = async () => {
      try {
        const q = userId ? `?userId=${encodeURIComponent(userId)}` : '';
        const resp = await fetch(`/api/settings/gemini${q}`);
        if (!resp.ok || cancelled) return;
        const data = await resp.json();
        if (!cancelled && data?.success) {
          setGeminiConnected(Boolean(data.connected));
        }
      } catch {
        // ignore
      }
    };
    void checkGemini();
    const onStatusChanged = () => void checkGemini();
    window.addEventListener('metany:gemini-status-changed', onStatusChanged);
    return () => {
      cancelled = true;
      window.removeEventListener('metany:gemini-status-changed', onStatusChanged);
    };
  }, [isOpen, userId]);

  const ensureLoggedIn = useCallback((): boolean => {
    if (isLoggedInAccount(studentUser)) {
      return true;
    }
    setLocalAuthDialogOpen(true);
    return false;
  }, [studentUser]);

  // Persistent Chat History Sessions (localStorage + account server sync)
  const [sessions, setSessions] = useState<RoboConChatSession[]>(() => {
    const loaded = loadRoboConSessions(userId);
    return loaded.length > 0 ? loaded : [createEmptyRoboConSession(appLanguage, 'text', ui.newChat)];
  });
  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    const loaded = loadRoboConSessions(userId);
    return loaded[0]?.id || '';
  });

  useEffect(() => {
    if (!sessions.length) {
      const fresh = createEmptyRoboConSession(appLanguage, 'text', ui.newChat);
      setSessions([fresh]);
      setActiveSessionId(fresh.id);
      return;
    }
    if (!sessions.some((s) => s.id === activeSessionId)) {
      setActiveSessionId(sessions[0].id);
    }
  }, [sessions, activeSessionId, appLanguage, ui.newChat]);

  useEffect(() => {
    const loaded = loadRoboConSessions(userId);
    if (loaded.length > 0) {
      setSessions(loaded);
      setActiveSessionId(loaded[0].id);
    }
    serverSyncLoadedRef.current = null;
  }, [userId]);

  // Load saved Gemini sessions from account on sign-in / modal open
  useEffect(() => {
    if (!isOpen || !isSignedIn || !userId) return;
    if (serverSyncLoadedRef.current === userId) return;
    serverSyncLoadedRef.current = userId;
    let cancelled = false;
    (async () => {
      try {
        const resp = await fetch(`/api/robocon/sessions?userId=${encodeURIComponent(userId)}`);
        if (!resp.ok || cancelled) return;
        const data = await resp.json();
        const remote: RoboConChatSession[] = Array.isArray(data?.sessions) ? data.sessions : [];
        if (remote.length > 0 && !cancelled) {
          setSessions((local) => {
            const byId = new Map<string, RoboConChatSession>();
            for (const s of local) byId.set(s.id, s);
            for (const rs of remote) {
              const ex = byId.get(rs.id);
              if (!ex || (rs.messages?.length || 0) >= (ex.messages?.length || 0)) {
                byId.set(rs.id, rs);
              }
            }
            const merged = Array.from(byId.values()).sort(
              (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
            );
            return merged.slice(0, 30);
          });
        }
      } catch {
        // offline fallback uses localStorage
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen, isSignedIn, userId]);

  useEffect(() => {
    saveRoboConSessions(sessions, userId);
    if (!isSignedIn || !userId) return;
    const hasMessages = sessions.some((s) => s.messages.length > 0);
    if (!hasMessages) return;
    const timer = window.setTimeout(() => {
      void fetch('/api/robocon/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, sessions: sessions.slice(0, 25) }),
      }).catch(() => {});
    }, 900);
    return () => window.clearTimeout(timer);
  }, [sessions, userId, isSignedIn]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) || sessions[0],
    [sessions, activeSessionId]
  );

  // Sync untitled default session names cleanly when language switches
  useEffect(() => {
    setSessions((prev) =>
      prev.map((sess) => {
        if (sess.messages.length === 0 && (sess.title === 'محادثة جديدة' || sess.title === 'New Chat')) {
          return { ...sess, title: ui.newChat, language: appLanguage };
        }
        return sess;
      })
    );
  }, [appLanguage, ui.newChat]);

  // UI & Composer state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [replyMode, setReplyMode] = useState<RoboConReplyMode>(activeSession?.replyMode || 'text');
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [loadingHint, setLoadingHint] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Pending Attachment & Media state
  const [pendingAttachment, setPendingAttachment] = useState<RoboConAttachmentInfo | null>(null);
  const [isExtractingAttachment, setIsExtractingAttachment] = useState(false);
  const [pendingAudioBlob, setPendingAudioBlob] = useState<Blob | null>(null);

  // Image Editor / Converter Drawer state
  const [editingImageMsgId, setEditingImageMsgId] = useState<string | null>(null);
  const [editingSourceUrl, setEditingSourceUrl] = useState<string>('');
  const [editingPreviewUrl, setEditingPreviewUrl] = useState<string>('');
  const [imageEditOpts, setImageEditOpts] = useState<ImageEditOptions>({
    brightness: 100,
    contrast: 100,
    grayscale: false,
    invert: false,
    rotateDeg: 0,
    format: 'png',
  });
  const [isApplyingImageEdit, setIsApplyingImageEdit] = useState(false);

  // Audio Playback & Mic Recording
  const voiceCtrlRef = useRef<RoboConVoiceController | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [revealedVoiceTextIds, setRevealedVoiceTextIds] = useState<Record<string, boolean>>({});
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const speechRecRef = useRef<any>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const mediaChunksRef = useRef<BlobPart[]>([]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const processedSummaryRef = useRef<string | null>(null);
  const processedExternalFileRef = useRef<string | null>(null);

  useEffect(() => {
    if (activeSession) {
      setReplyMode(activeSession.replyMode || 'text');
    }
  }, [activeSession?.id]);

  useEffect(() => {
    voiceCtrlRef.current = new RoboConVoiceController();
    return () => {
      voiceCtrlRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      globalThis.setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  }, [isOpen, activeSession?.messages.length, isSending]);

  useEffect(() => {
    if (!isOpen) {
      voiceCtrlRef.current?.stop();
      setSpeakingMessageId(null);
      if (isRecording) {
        try {
          speechRecRef.current?.stop?.();
          mediaRecRef.current?.stop?.();
        } catch {
          // ignore
        }
        setIsRecording(false);
      }
    }
  }, [isOpen, isRecording]);

  const updateActiveSession = useCallback(
    (updater: (prev: RoboConChatSession) => RoboConChatSession) => {
      setSessions((prev) =>
        prev.map((sess) => (sess.id === activeSessionId ? updater(sess) : sess))
      );
    },
    [activeSessionId]
  );

  // Explicit header language switch ("عربي | Arabic" / "English | انكليزي" / world dropdown)
  const handleSwitchSiteAndRoboConLanguage = useCallback(
    (langCode: string) => {
      setAppLanguage(langCode as any);
      updateActiveSession((sess) => ({
        ...sess,
        language: langCode,
        forcedReplyLang: null,
      }));
      setStatusNotice(null);
    },
    [setAppLanguage, updateActiveSession]
  );

  const effectiveReplyLang = activeSession?.forcedReplyLang || appLanguage || 'ar';

  const handleNewChat = useCallback(() => {
    voiceCtrlRef.current?.stop();
    setSpeakingMessageId(null);
    const fresh = createEmptyRoboConSession(appLanguage, replyMode, ui.newChat);
    setSessions((prev) => [fresh, ...prev]);
    setActiveSessionId(fresh.id);
    setPendingAttachment(null);
    setPendingAudioBlob(null);
    setInputText('');
    setSidebarOpen(false);
  }, [appLanguage, replyMode, ui.newChat]);

  const handleDeleteSession = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setSessions((prev) => {
        const remaining = prev.filter((s) => s.id !== id);
        if (remaining.length === 0) {
          const fresh = createEmptyRoboConSession(appLanguage, replyMode, ui.newChat);
          setActiveSessionId(fresh.id);
          return [fresh];
        }
        if (id === activeSessionId) {
          setActiveSessionId(remaining[0].id);
        }
        return remaining;
      });
    },
    [activeSessionId, appLanguage, replyMode, ui.newChat]
  );

  const speakMessage = useCallback(
    async (msgId: string, textToSpeak: string, langHint?: string) => {
      if (!ensureLoggedIn()) return;
      const clean = (textToSpeak || '').trim();
      if (!clean || !voiceCtrlRef.current) return;

      if (speakingMessageId === msgId) {
        voiceCtrlRef.current.stop();
        setSpeakingMessageId(null);
        return;
      }

      setSpeakingMessageId(msgId);
      await voiceCtrlRef.current.speakWithSyncedSubtitles({
        text: clean,
        language: langHint || effectiveReplyLang || 'ar',
        voiceName: 'Puck',
        rate: 0.98,
        useNaturalAiVoice: true,
        userId: userId || undefined,
        onEnd: () => {
          setSpeakingMessageId((curr) => (curr === msgId ? null : curr));
        },
      });
    },
    [ensureLoggedIn, speakingMessageId, effectiveReplyLang, userId]
  );

  // Incoming Knowunity Summary Card preview
  useEffect(() => {
    if (!isOpen || !selectedSummaryCard) return;
    const marker = `${selectedSummaryCard.id}:${appLanguage}`;
    if (processedSummaryRef.current === marker) return;
    processedSummaryRef.current = marker;

    const fresh = createEmptyRoboConSession(appLanguage, replyMode, selectedSummaryCard.title.slice(0, 42));
    const introPrompt = ui.isAr
      ? `اشرح لي ملخص "${selectedSummaryCard.title}" في مادة ${selectedSummaryCard.subject} بشكل منظم وواضح:`
      : `Summarize and explain "${selectedSummaryCard.title}" (${selectedSummaryCard.subject}) clearly:`;
    const overviewText =
      selectedSummaryCard.noteData?.overview || selectedSummaryCard.shortDesc || '';
    const highlightsList = selectedSummaryCard.noteData?.highlightedPoints || [];
    const sectionsText = (selectedSummaryCard.noteData?.sections || [])
      .map((sec) => `${sec.heading}:\n${(sec.bullets || []).map((b) => `• ${b}`).join('\n')}`)
      .join('\n\n');
    const aiText = [
      `${selectedSummaryCard.title} (${selectedSummaryCard.subject})`,
      overviewText,
      sectionsText,
      highlightsList.length > 0
        ? `${ui.isAr ? 'نقاط رئيسية' : 'Key takeaways'}:\n${highlightsList.map((h: string) => `• ${h}`).join('\n')}`
        : '',
      ui.isAr
        ? 'هل تريد أن أحوّل هذا الملخص إلى تقرير من 10 صفحات، أم نصنع منه اختباراً، أم أشرح لك أي نقطة فيه؟'
        : 'Would you like me to turn this summary into a 10-page report, create a quiz, or explain any concept?',
    ]
      .filter(Boolean)
      .join('\n\n');

    const studentMsg: RoboConUiMessage = {
      id: `m_${Date.now()}_u`,
      role: 'student',
      text: introPrompt,
      timestamp: formatMsgTime(),
    };
    const botMsg: RoboConUiMessage = {
      id: `m_${Date.now()}_b`,
      role: 'robocon',
      text: aiText,
      timestamp: formatMsgTime(),
      replyMode: 'text',
    };
    fresh.messages = [studentMsg, botMsg];
    setSessions((prev) => [fresh, ...prev]);
    setActiveSessionId(fresh.id);
  }, [isOpen, selectedSummaryCard, appLanguage, replyMode, ui.isAr]);

  // Process uploaded file (Image / Audio / Video / PDF / Word / TXT)
  const processUploadedAttachment = useCallback(
    async (file: File) => {
      if (!ensureLoggedIn()) return;
      setIsExtractingAttachment(true);
      setStatusNotice(
        ui.isAr ? `جاري قراءة واستخراج محتوى "${file.name}"...` : `Reading and extracting "${file.name}"...`
      );

      try {
        const mime = (file.type || '').toLowerCase();
        const ext = file.name.toLowerCase().split('.').pop() || '';
        const isImg = mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext);

        if (isImg) {
          const dataUrl = await blobToBase64DataUrl(file);
          let ocrText = '';
          try {
            const resp = await fetch('/api/robocon/vision-ocr', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                imageBase64: dataUrl,
                mimeType: file.type || 'image/jpeg',
                fileName: file.name,
                language: effectiveReplyLang,
                userId,
              }),
            });
            if (resp.ok) {
              const ocrData = await resp.json();
              if (ocrData?.success && ocrData?.extractedText) {
                ocrText = String(ocrData.extractedText);
              }
            }
          } catch {
            // Fall through to client OCR
          }

          if (!ocrText) {
            const clientOcr = await extractImageOcrClientSide(dataUrl, file.name);
            ocrText = clientOcr.summaryText || clientOcr.extractedText || '';
          }

          setPendingAttachment({
            id: `att_${Date.now()}`,
            kind: 'image',
            name: file.name,
            mimeType: file.type || 'image/png',
            previewUrl: dataUrl,
            dataUrl,
            extractedText: ocrText,
          });
          setStatusNotice(
            ui.isAr ? `تم تجهيز الصورة "${file.name}" بنجاح.` : `Image "${file.name}" is ready.`
          );
          return;
        }

        if (isAudioFile(file) || isVideoFile(file)) {
          const mediaRes = await processMediaFileClientSide(file, (_, msg) => setStatusNotice(msg));
          setPendingAudioBlob(mediaRes.extractedAudioBlob || null);

          let transcript = '';
          let summary = '';
          try {
            const extResp = await fetch('/api/robocon/extract-media', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                mediaKind: mediaRes.mediaKind,
                fileName: file.name,
                audioBase64: mediaRes.extractedAudioBase64,
                audioMimeType: mediaRes.extractedAudioMime,
                videoBase64: mediaRes.videoBase64,
                videoMimeType: mediaRes.videoMime,
                keyframes: mediaRes.keyframes.slice(0, 4),
                language: effectiveReplyLang,
                userId,
              }),
            });
            if (extResp.ok) {
              const extData = await extResp.json();
              transcript = extData?.transcript || '';
              summary = extData?.summary || '';
            }
          } catch {
            // keep local extracted metadata
          }

          const combined = [
            transcript ? `${ui.isAr ? 'التفريغ النصي' : 'Transcript'}:\n${transcript}` : '',
            summary ? `${ui.isAr ? 'الملخص' : 'Summary'}:\n${summary}` : '',
          ]
            .filter(Boolean)
            .join('\n\n');

          setPendingAttachment({
            id: `att_${Date.now()}`,
            kind: mediaRes.mediaKind,
            name: file.name,
            mimeType: file.type || (mediaRes.mediaKind === 'audio' ? 'audio/mpeg' : 'video/mp4'),
            previewUrl: mediaRes.previewUrl,
            extractedText: combined || `${mediaRes.mediaKind.toUpperCase()}: ${file.name}`,
          });
          setStatusNotice(
            ui.isAr ? `تم تحليل الملف الصوتي/المرئي "${file.name}" بنجاح.` : `Processed media file "${file.name}".`
          );
          return;
        }

        const parsed = await readFileClientSide(file);
        setPendingAttachment({
          id: `att_${Date.now()}`,
          kind: 'document',
          name: file.name,
          mimeType: file.type || 'application/pdf',
          extractedText: (parsed.extractedText || '').trim() || file.name,
        });
        setStatusNotice(
          ui.isAr
            ? `تم قراءة الملف "${file.name}" (${parsed.pageCount || 1} صفحة).`
            : `Read "${file.name}" (${parsed.pageCount || 1} pages).`
        );
      } catch (err: any) {
        setStatusNotice(
          err?.message || (ui.isAr ? 'حدث خطأ أثناء قراءة الملف المرفق.' : 'Error reading attached file.')
        );
      } finally {
        setIsExtractingAttachment(false);
      }
    },
    [ensureLoggedIn, effectiveReplyLang, ui.isAr]
  );

  useEffect(() => {
    if (!isOpen || !uploadedFile || !isSignedIn) return;
    const key = `${uploadedFile.name}:${uploadedFile.size}:${uploadedFile.lastModified}`;
    if (processedExternalFileRef.current === key) return;
    processedExternalFileRef.current = key;
    void processUploadedAttachment(uploadedFile);
  }, [isOpen, uploadedFile, isSignedIn, processUploadedAttachment]);

  useEffect(() => {
    if (!editingImageMsgId || !editingSourceUrl) return;
    let cancelled = false;
    setIsApplyingImageEdit(true);
    editAndConvertImageDataUrl(editingSourceUrl, imageEditOpts)
      .then((res) => {
        if (!cancelled) setEditingPreviewUrl(res.dataUrl);
      })
      .catch(() => {
        if (!cancelled) setEditingPreviewUrl(editingSourceUrl);
      })
      .finally(() => {
        if (!cancelled) setIsApplyingImageEdit(false);
      });
    return () => {
      cancelled = true;
    };
  }, [editingImageMsgId, editingSourceUrl, imageEditOpts]);

  const handleOpenImageEditor = (msgId: string, dataUrl: string) => {
    if (!ensureLoggedIn()) return;
    setEditingImageMsgId(msgId);
    setEditingSourceUrl(dataUrl);
    setEditingPreviewUrl(dataUrl);
    setImageEditOpts({
      brightness: 100,
      contrast: 100,
      grayscale: false,
      invert: false,
      rotateDeg: 0,
      format: 'png',
    });
  };

  const handleDownloadEditedImage = async () => {
    if (!ensureLoggedIn() || !editingSourceUrl) return;
    setIsApplyingImageEdit(true);
    try {
      const res = await editAndConvertImageDataUrl(editingSourceUrl, imageEditOpts);
      triggerBlobDownload(res.blob, `MetaNy-RoboCon-Edited.${res.ext}`);
      setStatusNotice(
        ui.isAr
          ? `تم تنزيل الصورة المعدلة بصيغة ${res.ext.toUpperCase()} بنجاح.`
          : `Downloaded edited image as ${res.ext.toUpperCase()}.`
      );
    } catch {
      setStatusNotice(ui.isAr ? 'تعذر تصدير الصورة المعدلة.' : 'Could not export edited image.');
    } finally {
      setIsApplyingImageEdit(false);
    }
  };

  // Send Message
  const handleSendMessage = useCallback(
    async (overridePrompt?: string) => {
      if (!ensureLoggedIn()) return;

      const text = (overridePrompt ?? inputText).trim();
      if ((!text && !pendingAttachment) || isSending) return;

      if (checkAdOrVIP) {
        const allowed = await checkAdOrVIP();
        if (!allowed) return;
      }

      const requestedOverride = detectRequestedChatLanguage(text);
      const targetLanguage = requestedOverride || activeSession?.forcedReplyLang || appLanguage || 'ar';
      const targetIsAr = targetLanguage === 'ar';

      const userPrompt =
        text ||
        (pendingAttachment?.kind === 'image'
          ? targetIsAr
            ? 'اشرح لي هذه الصورة واستخرج كل ما فيها بالتفصيل'
            : 'Explain this image and extract all text and details clearly'
          : pendingAttachment?.kind === 'audio'
            ? targetIsAr
              ? 'فرّغ هذا الملف الصوتي إلى نص واكتب ملخصاً شاملاً له'
              : 'Transcribe this audio file and summarize it clearly'
            : targetIsAr
              ? 'اقرأ هذا الملف ولخّصه واشرحه لي بالتفصيل'
              : 'Read this document and explain and summarize it clearly');

      const currentAtt = pendingAttachment;
      if (!overridePrompt) setInputText('');
      setPendingAttachment(null);
      setStatusNotice(null);

      const userMsg: RoboConUiMessage = {
        id: `m_${Date.now()}_u`,
        role: 'student',
        text: userPrompt,
        timestamp: formatMsgTime(),
        attachment: currentAtt,
      };

      const prevHistory = (activeSession?.messages || []).slice(-10).map((m) => ({
        role: m.role,
        text: m.report ? `Report (${m.report.totalPages} pages): ${m.report.topic}` : m.text.slice(0, 800),
      }));

      updateActiveSession((sess) => ({
        ...sess,
        title:
          sess.messages.length === 0 || sess.title === 'محادثة جديدة' || sess.title === 'New Chat'
            ? userPrompt.slice(0, 42)
            : sess.title,
        updatedAt: new Date().toISOString(),
        language: appLanguage,
        forcedReplyLang: requestedOverride || sess.forcedReplyLang || null,
        replyMode,
        messages: [...sess.messages, userMsg],
      }));

      setIsSending(true);
      const reportCheck = detectReportIntent(userPrompt);
      const sourceContext = currentAtt?.extractedText || documentContent || '';

      try {
        if (reportCheck.isReport) {
          setLoadingHint(ui.preparingReportHint(reportCheck.pageCount));

          const requestNonce = `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
          const resp = await fetch('/api/robocon/generate-report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              topic: reportCheck.topic || userPrompt,
              pageCount: reportCheck.pageCount,
              language: targetLanguage,
              studentName,
              studentStage: studentUser?.studyProfile?.grade || '',
              sourceText: sourceContext,
              conversationHistory: prevHistory,
              userId,
              requestNonce,
            }),
          });

          const data = await resp.json();
          if (resp.status === 401 || data?.authRequired) {
            setLocalAuthDialogOpen(true);
            return;
          }
          const reportData: RoboConReportData | undefined = data?.report;
          if (!reportData || !Array.isArray(reportData.pages) || reportData.pages.length === 0) {
            throw new Error(targetIsAr ? 'تعذر توليد التقرير حالياً' : 'Unable to generate report right now.');
          }

          const repIsAr =
            /^ar/i.test(reportData.language || targetLanguage) ||
            /[\u0600-\u06FF]/.test(reportData.title || '');
          const introSummary = repIsAr
            ? `تم إعداد التقرير الكامل حول "${reportData.topic}" (${reportData.totalPages} صفحات · إجمالي ${reportData.totalWords} كلمة) بالتنسيق الأكاديمي الكامل:`
            : `Your complete ${reportData.totalPages}-page report on "${reportData.topic}" (${reportData.totalWords} words total) is ready in clean A4 academic layout:`;

          const botMsgId = `m_${Date.now()}_r`;
          const botMsg: RoboConUiMessage = {
            id: botMsgId,
            role: 'robocon',
            text: introSummary,
            timestamp: formatMsgTime(),
            report: reportData,
            detectedLanguage: reportData.language || targetLanguage,
            replyMode,
          };

          updateActiveSession((sess) => ({
            ...sess,
            updatedAt: new Date().toISOString(),
            messages: [...sess.messages, botMsg],
          }));

          if (replyMode === 'voice' || replyMode === 'text_and_voice') {
            const firstPageVoice = `${reportData.title}. ${reportData.pages[1]?.paragraphs?.[0] || reportData.pages[0]?.paragraphs?.[0] || introSummary}`;
            void speakMessage(botMsgId, firstPageVoice.slice(0, 900), reportData.language || targetLanguage);
          }
          return;
        }

        // Standard Gemini / ChatGPT / Tutor Conversation Turn
        setLoadingHint(ui.thinkingHint);
        const resp = await fetch('/api/robocon/teach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversationHistory: prevHistory,
            studentMessage: userPrompt,
            language: targetLanguage,
            sourceType: currentAtt?.kind || (sourceContext ? 'pdf' : 'text'),
            documentText: sourceContext,
            imageBase64: currentAtt?.kind === 'image' ? currentAtt.dataUrl : undefined,
            imageMimeType: currentAtt?.kind === 'image' ? currentAtt.mimeType : undefined,
            stepNumber: (activeSession?.messages.length || 0) + 1,
            tutorTone: 'friendly',
            chatMode: currentAtt?.kind === 'image' ? 'tutor' : 'chatgpt',
            studentName,
            userId,
          }),
        });

        const data = await resp.json();
        if (resp.status === 401 || data?.authRequired) {
          setLocalAuthDialogOpen(true);
          return;
        }
        const lesson = data?.lesson;
        const resolvedReplyLang = lesson?.detectedLanguage || targetLanguage;
        const replyIsAr = /^ar/i.test(resolvedReplyLang);

        const replyParts: string[] = [
          lesson?.writtenSubtitleText ||
            lesson?.spokenText ||
            lesson?.coreIdea ||
            (replyIsAr ? 'تم استلام رسالتك بنجاح.' : 'Your message has been received.'),
        ];
        if (lesson?.visualDescription && currentAtt?.kind === 'image') {
          replyParts.push(
            replyIsAr
              ? `\nالنصوص والتفاصيل المستخرجة من الصورة:\n${lesson.visualDescription}`
              : `\nExtracted text and details from the image:\n${lesson.visualDescription}`
          );
        }
        if (lesson?.realLifeExample && !replyParts[0].includes(lesson.realLifeExample)) {
          replyParts.push(
            replyIsAr ? `\nمثال توضيحي: ${lesson.realLifeExample}` : `\nExample: ${lesson.realLifeExample}`
          );
        }

        const fullReplyText = replyParts.filter(Boolean).join('\n').trim();
        const botMsgId = `m_${Date.now()}_b`;
        const botMsg: RoboConUiMessage = {
          id: botMsgId,
          role: 'robocon',
          text: fullReplyText,
          timestamp: formatMsgTime(),
          equationBoard: lesson?.equationBoard || null,
          whiteboardSvg: lesson?.whiteboardSvg || '',
          diagramBreakdown: Array.isArray(lesson?.diagramBreakdown) ? lesson.diagramBreakdown : [],
          realLifeExample: lesson?.realLifeExample || '',
          detectedLanguage: resolvedReplyLang,
          replyMode,
        };

        updateActiveSession((sess) => ({
          ...sess,
          updatedAt: new Date().toISOString(),
          messages: [...sess.messages, botMsg],
        }));

        if (replyMode === 'voice' || replyMode === 'text_and_voice') {
          void speakMessage(botMsgId, lesson?.spokenText || fullReplyText, resolvedReplyLang);
        }
      } catch (err: any) {
        const errMsg: RoboConUiMessage = {
          id: `m_${Date.now()}_err`,
          role: 'robocon',
          text:
            err?.message ||
            (targetIsAr
              ? 'حدث خطأ مؤقت أثناء التواصل مع روبوكون، حاول مرة أخرى.'
              : 'Temporary connection issue with RoboCon. Please try again.'),
          timestamp: formatMsgTime(),
          replyMode: 'text',
        };
        updateActiveSession((sess) => ({
          ...sess,
          updatedAt: new Date().toISOString(),
          messages: [...sess.messages, errMsg],
        }));
      } finally {
        setIsSending(false);
        setLoadingHint('');
      }
    },
    [
      ensureLoggedIn,
      inputText,
      pendingAttachment,
      isSending,
      activeSession,
      appLanguage,
      replyMode,
      studentName,
      documentContent,
      updateActiveSession,
      speakMessage,
      ui,
      checkAdOrVIP,
    ]
  );

  // Microphone Voice Input
  const toggleMicRecording = useCallback(async () => {
    if (!ensureLoggedIn()) return;

    if (isRecording) {
      try {
        speechRecRef.current?.stop?.();
        mediaRecRef.current?.stop?.();
      } catch {
        // ignore
      }
      setIsRecording(false);
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = getRoboConSpeechLangTag(effectiveReplyLang, inputText);
        rec.interimResults = true;
        rec.continuous = false;
        let finalTranscript = '';

        rec.onresult = (event: any) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const tr = event.results[i][0]?.transcript || '';
            if (event.results[i].isFinal) {
              finalTranscript += tr + ' ';
            } else {
              interim += tr;
            }
          }
          const combined = `${finalTranscript}${interim}`.trim();
          if (combined) setInputText(combined);
        };

        rec.onend = () => {
          setIsRecording(false);
          if (finalTranscript.trim()) {
            void handleSendMessage(finalTranscript.trim());
          }
        };

        rec.onerror = () => {
          setIsRecording(false);
        };

        speechRecRef.current = rec;
        setIsRecording(true);
        rec.start();
        return;
      } catch {
        // Fallback to MediaRecorder
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaChunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) mediaChunksRef.current.push(ev.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(mediaChunksRef.current, { type: mr.mimeType || 'audio/webm' });
        if (blob.size < 200) return;
        setStatusNotice(ui.isAr ? 'جاري تحويل تسجيلك الصوتي إلى نص...' : 'Transcribing your voice message...');
        try {
          const b64 = await blobToBase64DataUrl(blob);
          const resp = await fetch('/api/robocon/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: b64,
              mimeType: blob.type || 'audio/webm',
              languageHint: effectiveReplyLang,
              userId,
            }),
          });
          const data = await resp.json();
          if (data?.transcript) {
            setStatusNotice(null);
            void handleSendMessage(data.transcript);
          } else {
            setStatusNotice(
              ui.isAr
                ? 'لم يتم التقاط صوت واضح، حاول التحدث بالقرب من الميكروفون.'
                : 'No clear voice detected. Try speaking closer to the microphone.'
            );
          }
        } catch {
          setStatusNotice(ui.isAr ? 'تعذر تفريغ الصوت حالياً.' : 'Voice transcription failed.');
        }
      };
      mediaRecRef.current = mr;
      setIsRecording(true);
      mr.start();
    } catch {
      setStatusNotice(
        ui.isAr
          ? 'يرجى السماح بالوصول إلى الميكروفون للتحدث مع روبوكون.'
          : 'Please allow microphone access to speak with RoboCon.'
      );
    }
  }, [ensureLoggedIn, isRecording, effectiveReplyLang, inputText, handleSendMessage, ui.isAr]);

  const handleCopyText = async (id: string, text: string) => {
    if (!ensureLoggedIn()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(id);
      globalThis.setTimeout(() => setCopiedMessageId(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleDownloadReportPdf = async (msgId: string, report: RoboConReportData) => {
    if (!ensureLoggedIn()) return;
    setExportingId(`${msgId}_pdf`);
    try {
      const rtl =
        /[\u0600-\u06FF]/.test(report.title || '') ||
        isRtlLangCode(resolveLangCode(report.language || appLanguage));
      await exportRoboConReportPDF(report, rtl);
    } finally {
      setExportingId(null);
    }
  };

  const handleDownloadReportWord = async (msgId: string, report: RoboConReportData) => {
    if (!ensureLoggedIn()) return;
    setExportingId(`${msgId}_word`);
    try {
      const rtl =
        /[\u0600-\u06FF]/.test(report.title || '') ||
        isRtlLangCode(resolveLangCode(report.language || appLanguage));
      const blob = await buildRoboConReportWordBlob(report, rtl);
      const safeName = (report.topic || report.title || 'RoboCon_Report')
        .replace(/[\\/:*?"<>|]/g, '_')
        .trim()
        .slice(0, 60);
      const fileName = `${safeName || 'RoboCon_Report'}.docx`;
      triggerBlobDownload(blob, fileName);
      onSaveFile?.(report.title, formatReportAsPlainText(report), 'docx', undefined, {
        blob,
        fileName,
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
    } finally {
      setExportingId(null);
    }
  };

  const handleDownloadSingleMessageWord = async (msg: RoboConUiMessage) => {
    if (!ensureLoggedIn()) return;
    setExportingId(`${msg.id}_sword`);
    try {
      const msgLang = msg.detectedLanguage || appLanguage || 'en';
      const blob = await buildRoboConAnswerWordBlob({
        title: /^ar/i.test(msgLang) ? 'ملخص الإجابة' : 'Study Response',
        content: msg.text,
        targetLang: msgLang,
        equationBoard: msg.equationBoard || null,
      });
      triggerBlobDownload(blob, `RoboCon-Answer-${Date.now()}.docx`);
    } finally {
      setExportingId(null);
    }
  };

  const handleDownloadSingleMessagePdf = async (msg: RoboConUiMessage) => {
    if (!ensureLoggedIn()) return;
    setExportingId(`${msg.id}_spdf`);
    try {
      const msgLang = msg.detectedLanguage || appLanguage || 'en';
      const msgIsAr = /^ar/i.test(msgLang);
      await exportRoboConStudyPDF({
        turns: [
          {
            id: msg.id,
            role: 'robocon',
            text: msg.text,
            timestamp: msg.timestamp,
          },
        ],
        sourceTitle: msgIsAr ? 'روبوكون - Meta.Ny' : 'RoboCon - Meta.Ny',
        language: msgLang,
        languageLabel: msgLang.toUpperCase(),
        pageRangeLabel: msgIsAr ? 'محادثة' : 'Chat',
      });
    } finally {
      setExportingId(null);
    }
  };

  if (!isOpen) return null;

  const isAppRtl = isRtlLangCode(resolveLangCode(appLanguage || 'ar'));
  const activeMessages = activeSession?.messages || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-4"
      style={{ fontFamily: FONT_STACK }}
      dir={isAppRtl ? 'rtl' : 'ltr'}
    >
      {/* Hidden File Inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void processUploadedAttachment(f);
          e.target.value = '';
        }}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,audio/*,video/*,image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void processUploadedAttachment(f);
          e.target.value = '';
        }}
      />

      {/* Main Clean White Gemini + ChatGPT Modal Container */}
      <div className="relative flex w-full h-full sm:max-w-[1260px] sm:h-[92vh] bg-white sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Left Chat History Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'fixed inset-y-0 start-0 z-30 flex' : 'hidden md:flex'
          } w-64 lg:w-72 shrink-0 flex-col bg-slate-50 border-e border-slate-200`}
        >
          <div className="p-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleNewChat}
              className="flex-1 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{ui.newChat}</span>
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-200 cursor-pointer"
              aria-label={ui.closeLabel}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-3.5 py-2 text-xs font-bold text-slate-500">
            {ui.recentChats}
          </div>

          <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1">
            {sessions.map((sess) => {
              const isActive = sess.id === activeSession?.id;
              return (
                <div
                  key={sess.id}
                  onClick={() => {
                    setActiveSessionId(sess.id);
                    setSidebarOpen(false);
                  }}
                  className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-800 border border-blue-200 font-bold'
                      : 'text-slate-700 hover:bg-slate-200/70 border border-transparent'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px]">{sess.title || ui.newChat}</div>
                    <div className="text-[11px] text-slate-500 font-normal mt-0.5 tabular-nums">
                      {sess.messages.length} {ui.messagesUnit}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteSession(sess.id, e)}
                    className="opacity-70 group-hover:opacity-100 p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                    title={ui.deleteChat}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="p-3 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Meta.Ny · {ui.brandTitle}</span>
            <span>{studentName ? `${ui.welcomePrefix} ${studentName}` : ui.autoSaved}</span>
          </div>
        </aside>

        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-20 bg-slate-900/25 md:hidden"
          />
        )}

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0 bg-white">
          {/* Top Bar */}
          <header className="min-h-14 shrink-0 px-3 sm:px-5 py-2 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2">
            {/* Left Zone: Brand + Tab Switcher */}
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen((v) => !v)}
                className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                title={ui.openHistoryLabel}
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight truncate">
                  {ui.brandTitle}
                </h2>
                <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                  {ui.brandSubtitle}
                </p>
              </div>

              {/* Navigation Switch: Chat | Study Partner (embedded inside RoboConModal, visible ONLY for signed-in users) */}
              <div className="ms-1 sm:ms-3 flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveRoboTab('chat')}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeRoboTab === 'chat'
                      ? 'bg-white text-blue-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{ui.chatTab}</span>
                </button>
                {isSignedIn && (
                  <button
                    type="button"
                    onClick={() => setActiveRoboTab('study_partner')}
                    className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeRoboTab === 'study_partner'
                        ? 'bg-white text-emerald-700 shadow-2xs'
                        : 'text-slate-600 hover:text-emerald-700 hover:bg-white'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>{ui.partnerTab}</span>
                  </button>
                )}
              </div>

              {geminiConnected && (
                <div className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold whitespace-nowrap shrink-0">
                  <Sparkles className="w-3 h-3" />
                  <span>{ui.poweredByGemini}</span>
                </div>
              )}
            </div>

            {/* Right Zone: Explicit Two Language Buttons + World Selector + Close */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleSwitchSiteAndRoboConLanguage('ar')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  appLanguage === 'ar'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                عربي | Arabic
              </button>

              <button
                type="button"
                onClick={() => handleSwitchSiteAndRoboConLanguage('en')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  appLanguage === 'en'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                English | انكليزي
              </button>

              <div className="hidden lg:flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50">
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                <select
                  value={appLanguage}
                  onChange={(e) => handleSwitchSiteAndRoboConLanguage(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer max-w-[110px]"
                  aria-label="Language"
                >
                  <option value="ar">العربية</option>
                  <option value="en">English</option>
                  {WORLD_LANGUAGES.filter((l) =>
                    ['fr', 'es', 'de', 'tr', 'fa', 'ku'].includes(l.code)
                  ).map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                aria-label={ui.closeLabel}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </header>

          {/* Signed-out Warning Strip (Informational + Quick Sign-in Buttons) */}
          {!isSignedIn && (
            <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-amber-900">{ui.signInBanner}</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onRequireAuth?.('login')}
                  className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-extrabold whitespace-nowrap cursor-pointer"
                >
                  {ui.signInBtn}
                </button>
                <button
                  type="button"
                  onClick={() => onRequireAuth?.('register')}
                  className="px-3 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 font-extrabold whitespace-nowrap cursor-pointer"
                >
                  {ui.createAccountBtn}
                </button>
              </div>
            </div>
          )}

          {/* Forced Reply Language Override Indicator (only if message overrode site lang) */}
          {activeSession?.forcedReplyLang &&
            activeSession.forcedReplyLang !== appLanguage && (
              <div className="px-4 py-1.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-700">
                <span className="font-bold">
                  {ui.forcedLangBanner(activeSession.forcedReplyLang)}
                </span>
                <button
                  type="button"
                  onClick={() => updateActiveSession((s) => ({ ...s, forcedReplyLang: null }))}
                  className="text-blue-600 hover:underline font-bold cursor-pointer whitespace-nowrap"
                >
                  {ui.resetLangBtn}
                </button>
              </div>
            )}

          {/* Status Banner if extracting media or saving notice */}
          {statusNotice && (
            <div className="px-4 py-2 bg-blue-50 border-b border-blue-100 flex items-center justify-between text-xs font-semibold text-blue-800">
              <div className="flex items-center gap-2">
                {isExtractingAttachment && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{statusNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusNotice(null)}
                className="p-0.5 hover:bg-blue-100 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeRoboTab === 'study_partner' && isSignedIn ? (
            <StudyPartnerWorkspace
              embedded
              isActive={isOpen && activeRoboTab === 'study_partner'}
              studentUser={studentUser}
              onUpdateUser={onUpdateUser}
              onRequireAuth={onRequireAuth}
              onClose={onClose}
            />
          ) : (
          <>
          {/* =================== CHAT WORKSPACE =================== */}
          <div className="flex-1 overflow-y-auto bg-white px-3 sm:px-6 lg:px-10 py-5 space-y-5">
                {activeMessages.length === 0 ? (
                  <div className="max-w-2xl mx-auto py-8 sm:py-14 text-center space-y-6">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                        {studentName ? ui.heroGreetingNamed(studentName) : ui.heroGreetingGuest}
                      </h3>
                      <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                        {ui.heroSubtitle}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-start">
                      {ui.quickPrompts.map((qp) => (
                        <button
                          key={qp.label}
                          type="button"
                          onClick={() => void handleSendMessage(qp.label)}
                          className="p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-blue-300 transition-colors text-start cursor-pointer"
                        >
                          <div className="text-xs font-bold text-blue-600 mb-1">{qp.sub}</div>
                          <div className="text-sm font-semibold text-slate-800 leading-snug">
                            {qp.label}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="max-w-4xl mx-auto space-y-5">
                    {activeMessages.map((msg) => {
                      const isStudent = msg.role === 'student';
                      const msgDir = detectRoboConTextDirection(msg.text, appLanguage === 'ar');

                      if (isStudent) {
                        return (
                          <div key={msg.id} dir="ltr" className="flex justify-end">
                            <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm bg-blue-600 text-white px-4 py-3 shadow-xs space-y-2">
                              {msg.attachment && (
                                <div className="rounded-xl bg-blue-700/70 p-2 text-xs flex items-center gap-2.5">
                                  {msg.attachment.kind === 'image' && msg.attachment.dataUrl ? (
                                    <img
                                      src={msg.attachment.dataUrl}
                                      alt={msg.attachment.name}
                                      className="w-16 h-16 object-cover rounded-lg border border-blue-400 shrink-0"
                                    />
                                  ) : (
                                    <FileText className="w-5 h-5 shrink-0" />
                                  )}
                                  <div className="min-w-0 flex-1 text-start" dir="auto">
                                    <div className="font-bold truncate">{msg.attachment.name}</div>
                                    {msg.attachment.kind === 'image' && msg.attachment.dataUrl && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleOpenImageEditor(msg.id, msg.attachment!.dataUrl!)
                                        }
                                        className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white text-blue-700 font-bold text-[11px] hover:bg-blue-50 cursor-pointer"
                                      >
                                        <SlidersHorizontal className="w-3 h-3" />
                                        <span>{ui.editConvertImage}</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}

                              <p
                                dir={msgDir}
                                className="text-sm sm:text-[15px] leading-7 whitespace-pre-wrap break-words font-medium"
                              >
                                {msg.text}
                              </p>
                              <div className="text-[10px] text-blue-100 text-end tabular-nums">
                                {msg.timestamp}
                              </div>
                            </div>
                          </div>
                        );
                      }

                      const isVoiceOnly = msg.replyMode === 'voice' && !revealedVoiceTextIds[msg.id];
                      const cleanSvg = sanitizeRoboConSvg(msg.whiteboardSvg);
                      const msgLangIsAr =
                        /^ar/i.test(msg.detectedLanguage || '') || /[\u0600-\u06FF]/.test(msg.text || '');
                      const repLangIsAr = msg.report
                        ? /^ar/i.test(msg.report.language || '') ||
                          /[\u0600-\u06FF]/.test(msg.report.title || '')
                        : msgLangIsAr;
                      const repUi = repLangIsAr ? getRoboConUi('ar') : getRoboConUi('en');

                      return (
                        <div key={msg.id} dir="ltr" className="flex justify-start">
                          <div
                            className={`${
                              msg.report ? 'w-full' : 'max-w-[92%] sm:max-w-[85%]'
                            } rounded-2xl rounded-tl-sm bg-white border border-slate-200 text-slate-900 px-4 sm:px-5 py-4 shadow-xs space-y-3.5`}
                          >
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                                  <Bot className="w-3.5 h-3.5" />
                                </div>
                                <span className="text-xs font-extrabold text-slate-800">
                                  {ui.brandTitle}
                                </span>
                                {msg.timestamp && (
                                  <span className="text-[11px] text-slate-400 tabular-nums">
                                    · {msg.timestamp}
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  void speakMessage(
                                    msg.id,
                                    msg.report ? formatReportAsPlainText(msg.report).slice(0, 1200) : msg.text,
                                    msg.detectedLanguage
                                  )
                                }
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                  speakingMessageId === msg.id
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50 hover:text-blue-700'
                                }`}
                              >
                                {speakingMessageId === msg.id ? (
                                  <>
                                    <VolumeX className="w-3.5 h-3.5" />
                                    <span>{ui.stopAudio}</span>
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-3.5 h-3.5" />
                                    <span>{ui.listen}</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {isVoiceOnly ? (
                              <div
                                dir={isAppRtl ? 'rtl' : 'ltr'}
                                className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3"
                              >
                                <div className="flex items-center gap-2.5 text-sm font-bold text-blue-900">
                                  <Volume2 className="w-5 h-5 text-blue-600" />
                                  <span>
                                    {speakingMessageId === msg.id ? ui.voicePlaying : ui.voiceReady}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedVoiceTextIds((p) => ({ ...p, [msg.id]: true }))
                                  }
                                  className="px-3 py-1 rounded-lg bg-white border border-blue-200 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                                >
                                  {ui.showTextAlso}
                                </button>
                              </div>
                            ) : (
                              <div
                                dir={msgDir}
                                className="text-sm sm:text-[15px] leading-8 text-slate-800 whitespace-pre-wrap break-words"
                              >
                                {msg.text}
                              </div>
                            )}

                            {/* Inline Equation Board */}
                            {msg.equationBoard && (
                              <div
                                dir={msgLangIsAr ? 'rtl' : 'ltr'}
                                className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 space-y-2 text-sm"
                              >
                                <div className="text-xs font-extrabold text-blue-800">
                                  {msgLangIsAr ? 'الحل الرياضي المنظّم خطوة بخطوة' : 'Step-by-Step Mathematical Solution'}
                                </div>
                                <div
                                  dir="ltr"
                                  className="text-center font-mono font-bold text-base bg-white border border-blue-200 rounded-lg py-2 px-3 text-slate-900"
                                >
                                  {msg.equationBoard.law}
                                </div>
                                {msg.equationBoard.steps?.length > 0 && (
                                  <ul className="space-y-1 text-slate-700">
                                    {msg.equationBoard.steps.map((st, idx) => (
                                      <li key={idx}>• {st}</li>
                                    ))}
                                  </ul>
                                )}
                                {msg.equationBoard.result && (
                                  <div className="font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
                                    {msgLangIsAr ? 'الناتج النهائي' : 'Final Result'}: {msg.equationBoard.result}
                                  </div>
                                )}
                              </div>
                            )}

                            {cleanSvg && (
                              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                                <div
                                  className="max-w-lg mx-auto"
                                  dangerouslySetInnerHTML={{ __html: cleanSvg }}
                                />
                              </div>
                            )}

                            {/* Full 100% WYSIWYG A4 Report Viewer (identical HTML to Preview, PDF & Word) */}
                            {msg.report && (() => {
                              const strictPages = normalizeStrictReportPages(msg.report);
                              const dynamicTotalPages = strictPages.length;
                              const dynamicTotalWords = strictPages.reduce(
                                (sum, p) => sum + computeReportPageWordCount(p),
                                0
                              );
                              return (
                              <div dir={repLangIsAr ? 'rtl' : 'ltr'} className="space-y-4 pt-2">
                                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
                                  <div>
                                    <div className="text-sm font-extrabold text-slate-900">
                                      {msg.report.title}
                                    </div>
                                    <div className="text-xs text-slate-600 mt-0.5 tabular-nums">
                                      {repUi.reportMetaLabel(dynamicTotalPages, dynamicTotalWords)}
                                    </div>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setPreviewReport(msg.report!)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>{repUi.previewBeforeDownload}</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={exportingId === `${msg.id}_pdf`}
                                      onClick={() => void handleDownloadReportPdf(msg.id, msg.report!)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                                    >
                                      {exportingId === `${msg.id}_pdf` ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      ) : (
                                        <FileDown className="w-3.5 h-3.5" />
                                      )}
                                      <span>{repUi.downloadPdfReport}</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={exportingId === `${msg.id}_word`}
                                      onClick={() => void handleDownloadReportWord(msg.id, msg.report!)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                                    >
                                      {exportingId === `${msg.id}_word` ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      ) : (
                                        <FileText className="w-3.5 h-3.5" />
                                      )}
                                      <span>{repUi.downloadWordReport}</span>
                                    </button>
                                  </div>
                                </div>

                                {/* Exact A4 WYSIWYG Pages */}
                                <div className="space-y-5 bg-slate-100 p-3 sm:p-5 rounded-2xl border border-slate-200 overflow-x-auto">
                                  {renderReportPagesHtmlArray(msg.report, { explicitIsRTL: repLangIsAr }).map((pageHtml, pIdx) => (
                                    <div
                                      key={`${msg.id}_a4_${pIdx}`}
                                      className="mx-auto shadow-md rounded-lg overflow-hidden bg-white border border-slate-200"
                                      style={{ maxWidth: '794px' }}
                                      dangerouslySetInnerHTML={{ __html: pageHtml }}
                                    />
                                  ))}
                                </div>

                                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-blue-900 tabular-nums">
                                    {repUi.downloadFullReport(dynamicTotalPages)} • {repUi.reportMetaLabel(dynamicTotalPages, dynamicTotalWords)}
                                  </span>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setPreviewReport(msg.report!)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>{repUi.previewBeforeDownload}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void handleDownloadReportPdf(msg.id, msg.report!)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                                    >
                                      <FileDown className="w-3.5 h-3.5" />
                                      <span>{repUi.downloadPdfReport}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void handleDownloadReportWord(msg.id, msg.report!)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                                    >
                                      <FileText className="w-3.5 h-3.5" />
                                      <span>{repUi.downloadWordReport}</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                              );
                            })()}

                            {/* Bottom Action Row */}
                            <div className="pt-1 flex flex-wrap items-center gap-2 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopyText(
                                    msg.id,
                                    msg.report ? formatReportAsPlainText(msg.report) : msg.text
                                  )
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                {copiedMessageId === msg.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>{ui.copied}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>{ui.copy}</span>
                                  </>
                                )}
                              </button>

                              {!msg.report && (
                                <>
                                  <button
                                    type="button"
                                    disabled={exportingId === `${msg.id}_spdf`}
                                    onClick={() => void handleDownloadSingleMessagePdf(msg)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    <FileDown className="w-3.5 h-3.5" />
                                    <span>PDF</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={exportingId === `${msg.id}_sword`}
                                    onClick={() => void handleDownloadSingleMessageWord(msg)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                                  >
                                    <FileText className="w-3.5 h-3.5" />
                                    <span>Word</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {isSending && (
                      <div dir="ltr" className="flex justify-start">
                        <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-200 px-4 py-3 flex items-center gap-2.5 text-sm font-semibold text-slate-700">
                          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                          <span dir={isAppRtl ? 'rtl' : 'ltr'}>
                            {loadingHint || ui.thinkingHint}
                          </span>
                        </div>
                      </div>
                    )}

                    <div ref={chatEndRef} />
                  </div>
                )}
              </div>

              {/* Image Editor & Converter Drawer */}
              {editingImageMsgId && (
                <div className="border-t border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {editingPreviewUrl && (
                        <img
                          src={editingPreviewUrl}
                          alt={ui.editImageTitle}
                          className="w-16 h-16 object-cover rounded-xl border border-slate-300 bg-white"
                        />
                      )}
                      <div className="space-y-1.5 text-xs">
                        <div className="font-extrabold text-slate-800 flex items-center gap-1.5">
                          <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                          <span>{ui.editImageTitle}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="flex items-center gap-1 text-slate-700">
                            <span>{ui.brightness}</span>
                            <input
                              type="range"
                              min={60}
                              max={160}
                              value={imageEditOpts.brightness}
                              onChange={(e) =>
                                setImageEditOpts((o) => ({ ...o, brightness: Number(e.target.value) }))
                              }
                              className="w-20"
                            />
                          </label>
                          <label className="flex items-center gap-1 text-slate-700">
                            <span>{ui.contrast}</span>
                            <input
                              type="range"
                              min={60}
                              max={170}
                              value={imageEditOpts.contrast}
                              onChange={(e) =>
                                setImageEditOpts((o) => ({ ...o, contrast: Number(e.target.value) }))
                              }
                              className="w-20"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setImageEditOpts((o) => ({ ...o, grayscale: !o.grayscale }))
                            }
                            className={`px-2 py-1 rounded border font-bold cursor-pointer ${
                              imageEditOpts.grayscale
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-slate-700 border-slate-300'
                            }`}
                          >
                            {ui.grayscale}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setImageEditOpts((o) => ({ ...o, rotateDeg: (o.rotateDeg + 90) % 360 }))
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-slate-300 text-slate-700 font-bold cursor-pointer"
                          >
                            <RotateCw className="w-3 h-3" />
                            <span>{ui.rotate}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={imageEditOpts.format}
                        onChange={(e) =>
                          setImageEditOpts((o) => ({
                            ...o,
                            format: e.target.value as 'png' | 'jpeg' | 'webp',
                          }))
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800 cursor-pointer"
                      >
                        <option value="png">PNG</option>
                        <option value="jpeg">JPG</option>
                        <option value="webp">WebP</option>
                      </select>
                      <button
                        type="button"
                        disabled={isApplyingImageEdit}
                        onClick={() => void handleDownloadEditedImage()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{ui.downloadEditedImage}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingImageMsgId(null)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Gemini-Style Composer Box */}
              <footer className="shrink-0 bg-white border-t border-slate-200 px-3 sm:px-6 lg:px-10 py-3.5">
                <div className="max-w-4xl mx-auto space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 gap-1">
                      {(
                        [
                          { id: 'text', label: ui.replyText },
                          { id: 'voice', label: ui.replyVoice },
                          { id: 'text_and_voice', label: ui.replyBoth },
                        ] as const
                      ).map((modeOpt) => {
                        const active = replyMode === modeOpt.id;
                        return (
                          <button
                            key={modeOpt.id}
                            type="button"
                            onClick={() => {
                              setReplyMode(modeOpt.id);
                              updateActiveSession((s) => ({ ...s, replyMode: modeOpt.id }));
                            }}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'bg-blue-600 text-white shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                            }`}
                          >
                            {modeOpt.label}
                          </button>
                        );
                      })}
                    </div>

                    {pendingAudioBlob && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!ensureLoggedIn()) return;
                          triggerBlobDownload(pendingAudioBlob, `RoboCon-Extracted-Audio.wav`);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        <Music className="w-3.5 h-3.5 text-blue-600" />
                        <span>{ui.downloadExtractedAudio}</span>
                      </button>
                    )}
                  </div>

                  <div className="rounded-3xl border border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 bg-white shadow-xs px-4 py-3 transition-all">
                    {pendingAttachment && (
                      <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {pendingAttachment.kind === 'image' && pendingAttachment.dataUrl ? (
                            <img
                              src={pendingAttachment.dataUrl}
                              alt={pendingAttachment.name}
                              className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-800 truncate">
                              {pendingAttachment.name}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {pendingAttachment.kind === 'image'
                                ? ui.pendingImgNote
                                : pendingAttachment.kind === 'audio'
                                  ? ui.pendingAudioNote
                                  : ui.pendingDocNote}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {pendingAttachment.kind === 'image' && pendingAttachment.dataUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenImageEditor('pending_att', pendingAttachment.dataUrl!)
                              }
                              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-blue-700 hover:bg-blue-50 cursor-pointer"
                            >
                              {ui.editConvertImage}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setPendingAttachment(null)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}

                    <textarea
                      ref={textareaRef}
                      rows={2}
                      dir="auto"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          void handleSendMessage();
                        }
                      }}
                      placeholder={ui.composerPlaceholder}
                      className="w-full resize-none bg-transparent text-sm sm:text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none min-h-[52px] max-h-[170px] leading-relaxed"
                    />

                    <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (!ensureLoggedIn()) return;
                            imageInputRef.current?.click();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <ImageIcon className="w-4 h-4 text-blue-600" />
                          <span>{ui.addImage}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (!ensureLoggedIn()) return;
                            fileInputRef.current?.click();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Paperclip className="w-4 h-4 text-emerald-600" />
                          <span>{ui.addFile}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void toggleMicRecording()}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            isRecording
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {isRecording ? (
                            <>
                              <MicOff className="w-4 h-4" />
                              <span>{ui.stopRecording}</span>
                            </>
                          ) : (
                            <>
                              <Mic className="w-4 h-4 text-rose-600" />
                              <span>{ui.microphone}</span>
                            </>
                          )}
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={isSending || (!inputText.trim() && !pendingAttachment)}
                        onClick={() => void handleSendMessage()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isSending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        <span>{ui.send}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </footer>
          </>
          )}
        </div>
      </div>

      {/* Full-Screen WYSIWYG Report Preview Before Download Modal */}
      {previewReport && (
        <div
          dir={/^ar/i.test(previewReport.language || '') || /[\u0600-\u06FF]/.test(previewReport.title || '') ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5"
          onClick={() => setPreviewReport(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl h-[94vh] bg-slate-100 rounded-2xl shadow-2xl border border-slate-300 flex flex-col overflow-hidden"
          >
            <div className="px-4 sm:px-6 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                  {previewReport.title}
                </div>
                <div className="text-xs text-slate-500">
                  {ui.previewModalTitle} ({previewReport.totalPages})
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={exportingId === 'preview_pdf'}
                  onClick={() => void handleDownloadReportPdf('preview', previewReport)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  {exportingId === 'preview_pdf' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileDown className="w-3.5 h-3.5" />
                  )}
                  <span>{ui.downloadPdfReport}</span>
                </button>
                <button
                  type="button"
                  disabled={exportingId === 'preview_word'}
                  onClick={() => void handleDownloadReportWord('preview', previewReport)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  {exportingId === 'preview_word' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                  <span>{ui.downloadWordReport}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewReport(null)}
                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                  aria-label={ui.closeLabel}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              {renderReportPagesHtmlArray(previewReport, {
                explicitIsRTL:
                  /^ar/i.test(previewReport.language || '') || /[\u0600-\u06FF]/.test(previewReport.title || ''),
              }).map((html, idx) => (
                <div
                  key={`preview_a4_${idx}`}
                  className="mx-auto shadow-lg rounded-lg overflow-hidden bg-white border border-slate-200"
                  style={{ maxWidth: '794px' }}
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Strict Email Sign-In Required Dialog inside RoboCon */}
      <AuthRequiredDialog
        isOpen={localAuthDialogOpen}
        onClose={() => setLocalAuthDialogOpen(false)}
        onSelectSignIn={() => {
          setLocalAuthDialogOpen(false);
          onRequireAuth?.('login');
        }}
        onSelectRegister={() => {
          setLocalAuthDialogOpen(false);
          onRequireAuth?.('register');
        }}
      />
    </div>
  );
};
