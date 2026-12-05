import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  FolderPlus,
  Globe,
  Hash,
  Heart,
  HelpCircle,
  Layers,
  Loader2,
  Lock,
  Mic,
  Pause,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Trash2,
  Trophy,
  Unlock,
  Upload,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { User, isLoggedInAccount } from '../../types';
import {
  DialogueTurn,
  LanguageCategory,
  LanguageLevel,
  LanguageLibrarySnapshot,
  LanguageSectionMeta,
  LanguageSecretsUserState,
  LanguageSentence,
  LevelCertificate,
  LibrarySubmission,
  NumberTranslationResult,
  PronunciationFeedback,
  QuizQuestion,
  VoiceCoachResult,
} from '../../types/languageSecrets';
import {
  BUILTIN_LANGUAGE_CATEGORIES,
  LEVEL_META,
  buildCategoryQuiz,
  getSentenceOfTheDay,
  searchSentencesLocal,
} from '../../data/languageSecrets';
import { LANGUAGE_SECRETS_HERO_IMAGE } from '../../data/languageSecretsImages';
import { LanguageCategoryVisual, getCategoryIcon } from './LanguageCategoryVisual';
import { PeoplesNumbersPanel } from './PeoplesNumbersPanel';
import { PeoplesSuggestPanel } from './PeoplesSuggestPanel';
import { useLanguage } from '../../i18n/LanguageContext';
import { WORLD_LANGUAGES, isRtlLangCode } from '../../utils/clientTranslator';
import {
  formatUiTpl,
  formatWorldLanguageOptionLabel,
  getEnglishUiTemplateForTranslation,
  getLocalizedLevelSubtitleFromUi,
  getLocalizedLevelTitleFromUi,
  getLocalizedTierLabel,
  getSecretsUiText,
  getSpeechSynthesisLangTag,
  getWorldLanguageOption,
  hasBuiltinSecretsUiTranslation,
  readAdaptedMetaCache,
  readAdaptedPackCache,
  readAdaptedUiCache,
  writeAdaptedMetaCache,
  writeAdaptedPackCache,
  writeAdaptedUiCache,
} from '../../utils/languageSecretsI18n';
import { getLevelMeta, inferSentenceLevelNumber } from '../../utils/peoplesLevels';
import {
  auth,
  fetchPeoplesTongueFromFirestore,
  submitPeoplesTongueToFirestore,
} from '../../firebase';
import { pushAdminNotification } from '../../utils/adminTracking';

interface LanguageSecretsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  checkAdOrVIP?: () => Promise<boolean>;
}

type MainSectionTab = 'categories' | 'numbers' | 'suggest' | 'voice-lab' | 'favorites';

const DEFAULT_STATE: LanguageSecretsUserState = {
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

function getLocalStorageKey(userId: string): string {
  return `metany_lang_secrets_${userId || 'local_user'}`;
}

function readLocalState(userId: string): LanguageSecretsUserState {
  try {
    const raw = localStorage.getItem(getLocalStorageKey(userId));
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    const unlockedMax = Math.max(1, Math.floor(Number(parsed.unlockedMaxLevel) || 1));
    const activeLvl = Math.min(
      Math.max(1, Math.floor(Number(parsed.activeLevelNumber) || 1)),
      unlockedMax
    );
    return {
      nativeLang: typeof parsed.nativeLang === 'string' ? parsed.nativeLang : undefined,
      targetLang: typeof parsed.targetLang === 'string' ? parsed.targetLang : undefined,
      selectedLevel: 'all',
      activeLevelNumber: 1,
      unlockedMaxLevel: unlockedMax,
      levelCompletedIds:
        parsed.levelCompletedIds && typeof parsed.levelCompletedIds === 'object'
          ? parsed.levelCompletedIds
          : {},
      earnedCertificates: Array.isArray(parsed.earnedCertificates) ? parsed.earnedCertificates : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      practicedIds: Array.isArray(parsed.practicedIds) ? parsed.practicedIds : [],
      pronunciationScores:
        parsed.pronunciationScores && typeof parsed.pronunciationScores === 'object'
          ? parsed.pronunciationScores
          : {},
      quizBestScores:
        parsed.quizBestScores && typeof parsed.quizBestScores === 'object' ? parsed.quizBestScores : {},
      customCategories: Array.isArray(parsed.customCategories) ? parsed.customCategories : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function writeLocalState(userId: string, state: LanguageSecretsUserState): void {
  try {
    localStorage.setItem(getLocalStorageKey(userId), JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function blobToBase64Payload(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read audio stream'));
    reader.readAsDataURL(blob);
  });
}

export const LanguageSecretsModal: React.FC<LanguageSecretsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  checkAdOrVIP,
}) => {
  const { language: siteLang } = useLanguage();
  const userId = currentUser?.id || 'local_user';

  const [state, setState] = useState<LanguageSecretsUserState>(() => readLocalState(userId));

  // Resolve active Native & Target world languages (saved or smart default from site language)
  const nativeLang = state.nativeLang || siteLang || 'ar';
  const targetLang = state.targetLang || (nativeLang === 'en' ? 'ar' : 'en');
  const nativeSpec = useMemo(() => getWorldLanguageOption(nativeLang), [nativeLang]);
  const targetSpec = useMemo(() => getWorldLanguageOption(targetLang), [targetLang]);
  const isNativeRtl = isRtlLangCode(nativeLang);
  const isTargetRtl = isRtlLangCode(targetLang);
  const isDefaultArEn = nativeLang === 'ar' && targetLang === 'en';

  const [activeTab, setActiveTab] = useState<MainSectionTab>('categories');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedHomeSection, setSelectedHomeSection] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Multilingual adapted packs, metadata & UI caches scoped strictly to their language/pair
  const [adaptedPacks, setAdaptedPacks] = useState<Record<string, LanguageSentence[]>>({});
  const [adaptingCategoryId, setAdaptingCategoryId] = useState<string | null>(null);
  const [adaptError, setAdaptError] = useState<string | null>(null);
  const [localizedMetaState, setLocalizedMetaState] = useState<{
    lang: string;
    map: Record<string, { title: string; subtitle: string }>;
  } | null>(null);
  const [localizedUiState, setLocalizedUiState] = useState<{
    lang: string;
    map: Record<string, string>;
  } | null>(null);
  const [adaptingMetaLang, setAdaptingMetaLang] = useState<string | null>(null);
  const [adaptedDailyState, setAdaptedDailyState] = useState<{
    pairKey: string;
    sentence: LanguageSentence;
  } | null>(null);
  const [adaptingDaily, setAdaptingDaily] = useState<boolean>(false);

  const localizedMeta = useMemo(
    () => (localizedMetaState?.lang === nativeLang ? localizedMetaState.map : {}),
    [localizedMetaState, nativeLang]
  );

  const dynamicUiOverride = useMemo(() => {
    if (hasBuiltinSecretsUiTranslation(nativeLang)) return null;
    if (localizedUiState?.lang === nativeLang) return localizedUiState.map;
    return readAdaptedUiCache(nativeLang);
  }, [nativeLang, localizedUiState]);

  const ui = useMemo(
    () => getSecretsUiText(nativeLang, targetLang, dynamicUiOverride),
    [nativeLang, targetLang, dynamicUiOverride]
  );

  const isWaitingForFullUiTranslation =
    nativeLang !== 'en' &&
    !hasBuiltinSecretsUiTranslation(nativeLang) &&
    !dynamicUiOverride &&
    adaptingMetaLang === nativeLang;

  // AI search translation state & smart auto-classification notice
  const [aiSearchLoading, setAiSearchLoading] = useState<boolean>(false);
  const [aiSearchError, setAiSearchError] = useState<string | null>(null);
  const [aiSearchResults, setAiSearchResults] = useState<LanguageSentence[]>([]);
  const [smartSearchNotice, setSmartSearchNotice] = useState<string | null>(null);

  // Endless DB-persisted Library Snapshot (permanent sentences, dynamic categories, numbers feed, user pending suggestions)
  const [librarySnapshot, setLibrarySnapshot] = useState<LanguageLibrarySnapshot>({
    permanentSentences: [],
    dynamicCategories: [],
    numbersFeed: [],
    userPendingSubmissions: [],
  });
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);
  const lastScrollMoreAtRef = useRef<number>(0);
  const lastAutoSearchedRef = useRef<string>('');

  // Custom category creator state
  const [showAddCategory, setShowAddCategory] = useState<boolean>(false);
  const [newCategoryName, setNewCategoryName] = useState<string>('');
  const [creatingCategory, setCreatingCategory] = useState<boolean>(false);
  const [createCategoryError, setCreateCategoryError] = useState<string | null>(null);

  // Audio Playback Engine (Multilingual Gemini TTS WAV + BCP-47 Web Speech fallback)
  const [speakingSentenceId, setSpeakingSentenceId] = useState<string | null>(null);
  const [speakingMode, setSpeakingMode] = useState<'normal' | 'slow' | null>(null);
  const [playingDialogueId, setPlayingDialogueId] = useState<string | null>(null);
  const [lastPlayedSentence, setLastPlayedSentence] = useState<{
    id: string;
    text: string;
    slow: boolean;
  } | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const clientAudioCacheRef = useRef<Map<string, string>>(new Map());
  const dialogueRunIdRef = useRef<number>(0);

  // Per-sentence Pronunciation Mic Evaluation State
  const [recordingSentenceId, setRecordingSentenceId] = useState<string | null>(null);
  const [evaluatingSentenceId, setEvaluatingSentenceId] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [pronunciationFeedbackMap, setPronunciationFeedbackMap] = useState<
    Record<string, PronunciationFeedback>
  >({});
  const [pronunciationErrorMap, setPronunciationErrorMap] = useState<Record<string, string>>({});
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);

  // Freeform Voice Coach Lab State
  const [coachRecording, setCoachRecording] = useState<boolean>(false);
  const [coachLoading, setCoachLoading] = useState<boolean>(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachResult, setCoachResult] = useState<VoiceCoachResult | null>(null);
  const coachRecorderRef = useRef<MediaRecorder | null>(null);
  const coachStreamRef = useRef<MediaStream | null>(null);
  const coachChunksRef = useRef<Blob[]>([]);
  const coachFileInputRef = useRef<HTMLInputElement | null>(null);

  // Category Quiz Mode State
  const [quizActive, setQuizActive] = useState<boolean>(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);
  const [selectedMcOption, setSelectedMcOption] = useState<string | null>(null);
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [quizAnswerChecked, setQuizAnswerChecked] = useState<boolean>(false);
  const [quizCurrentCorrect, setQuizCurrentCorrect] = useState<boolean>(false);

  // Level progression, unlock banner, & certificates UI state
  const [showCertificatesModal, setShowCertificatesModal] = useState<boolean>(false);
  const [selectedCertificate, setSelectedCertificate] = useState<LevelCertificate | null>(null);
  const [justUnlockedCert, setJustUnlockedCert] = useState<LevelCertificate | null>(null);
  const [lockedLevelNotice, setLockedLevelNotice] = useState<number | null>(null);
  const [showAllLevelsInCategory, setShowAllLevelsInCategory] = useState<boolean>(false);
  const autoSeededLevelCatRef = useRef<Set<string>>(new Set());

  const activeLevelNumber = Math.max(1, state.activeLevelNumber || 1);
  const unlockedMaxLevel = Math.max(1, state.unlockedMaxLevel || 1);
  const activeLevelMeta = useMemo(() => getLevelMeta(activeLevelNumber), [activeLevelNumber]);
  const activeLevelTitle = useMemo(
    () => getLocalizedLevelTitleFromUi(ui, activeLevelNumber),
    [ui, activeLevelNumber]
  );
  const activeLevelSubtitle = useMemo(
    () => getLocalizedLevelSubtitleFromUi(ui, activeLevelNumber),
    [ui, activeLevelNumber]
  );
  const levelCompletedIdsMap = state.levelCompletedIds || {};
  const earnedCertificates = state.earnedCertificates || [];
  const activeLevelCompletedIds = levelCompletedIdsMap[activeLevelNumber] || [];
  const activeLevelProgressPct = Math.min(
    100,
    Math.round((activeLevelCompletedIds.length / Math.max(1, activeLevelMeta.targetCount)) * 100)
  );

  // Close cleanly on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Reset scroll to top on open or navigation change
  useEffect(() => {
    if (!isOpen) return;
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [isOpen, activeTab, selectedCategoryId]);

  // Load synced progress from backend when modal opens, always starting navigation at Level 1 / Overview
  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('categories');
    setSelectedCategoryId(null);
    setSelectedHomeSection('all');
    setSearchQuery('');
    setAiSearchResults([]);
    setSmartSearchNotice(null);
    setAiSearchError(null);
    setQuizActive(false);
    setCoachResult(null);
    setShowCertificatesModal(false);
    setSelectedCertificate(null);
    setJustUnlockedCert(null);
    setShowAddCategory(false);
    setNewCategoryName('');

    const local = readLocalState(userId);
    setState({ ...local, selectedLevel: 'all', activeLevelNumber: 1 });

    let cancelled = false;
    void fetch(`/api/language-secrets/state?userId=${encodeURIComponent(userId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.success || !data.state) return;
        const remote: LanguageSecretsUserState = data.state;
        setState((prev) => {
          const mergedFavorites = Array.from(new Set([...prev.favorites, ...(remote.favorites || [])]));
          const mergedPracticed = Array.from(
            new Set([...prev.practicedIds, ...(remote.practicedIds || [])])
          );
          const mergedCustom = [...(prev.customCategories || [])];
          for (const cat of remote.customCategories || []) {
            if (!mergedCustom.some((c) => c.id === cat.id)) {
              mergedCustom.push(cat);
            }
          }
          const mergedUnlocked = Math.max(
            1,
            prev.unlockedMaxLevel || 1,
            remote.unlockedMaxLevel || 1
          );
          const mergedCompletedMap: Record<number, string[]> = { ...(remote.levelCompletedIds || {}) };
          for (const [k, list] of Object.entries(prev.levelCompletedIds || {})) {
            const numK = Number(k);
            mergedCompletedMap[numK] = Array.from(
              new Set([...(mergedCompletedMap[numK] || []), ...(Array.isArray(list) ? list : [])])
            );
          }
          const certMap = new Map<number, LevelCertificate>();
          for (const c of [...(remote.earnedCertificates || []), ...(prev.earnedCertificates || [])]) {
            if (c?.levelNumber) certMap.set(c.levelNumber, c);
          }
          const merged: LanguageSecretsUserState = {
            nativeLang: prev.nativeLang || remote.nativeLang,
            targetLang: prev.targetLang || remote.targetLang,
            selectedLevel: 'all',
            activeLevelNumber: 1,
            unlockedMaxLevel: mergedUnlocked,
            levelCompletedIds: mergedCompletedMap,
            earnedCertificates: Array.from(certMap.values()).sort(
              (a, b) => a.levelNumber - b.levelNumber
            ),
            favorites: mergedFavorites,
            practicedIds: mergedPracticed,
            pronunciationScores: {
              ...(remote.pronunciationScores || {}),
              ...prev.pronunciationScores,
            },
            quizBestScores: { ...(remote.quizBestScores || {}), ...prev.quizBestScores },
            customCategories: mergedCustom,
          };
          writeLocalState(userId, merged);
          return merged;
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isOpen, userId]);

  const persistState = useCallback(
    (updater: (prev: LanguageSecretsUserState) => LanguageSecretsUserState) => {
      setState((prev) => {
        const next = updater(prev);
        writeLocalState(userId, next);
        void fetch('/api/language-secrets/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, state: next }),
        }).catch(() => {});
        return next;
      });
    },
    [userId]
  );

  const stopAllAudioPlayback = useCallback(() => {
    dialogueRunIdRef.current += 1;
    setPlayingDialogueId(null);
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setSpeakingSentenceId(null);
    setSpeakingMode(null);
  }, []);

  const stopRecordingTracks = useCallback(() => {
    if (recordingTimerRef.current !== null) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (coachStreamRef.current) {
      coachStreamRef.current.getTracks().forEach((t) => t.stop());
      coachStreamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopAllAudioPlayback();
      stopRecordingTracks();
      setRecordingSentenceId(null);
      setCoachRecording(false);
    }
  }, [isOpen, stopAllAudioPlayback, stopRecordingTracks]);

  // Load shared persistent endless library (server DB + Firestore approved sync)
  const fetchGlobalLibrary = useCallback(async () => {
    try {
      const [apiRes, fsDocs] = await Promise.all([
        fetch(`/api/language-secrets/library?userId=${encodeURIComponent(userId)}`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        auth.currentUser
          ? fetchPeoplesTongueFromFirestore(Boolean(currentUser?.isAdmin)).catch(() => [])
          : Promise.resolve([]),
      ]);

      const remoteLib: LanguageLibrarySnapshot = apiRes?.library || {
        permanentSentences: [],
        dynamicCategories: [],
        numbersFeed: [],
        userPendingSubmissions: [],
      };

      const permMap = new Map<string, LanguageSentence>();
      for (const s of remoteLib.permanentSentences || []) {
        if (s?.id) permMap.set(s.id, s);
      }

      for (const docItem of fsDocs) {
        if (docItem.status === 'approved' && docItem.id && !permMap.has(docItem.id)) {
          let parsedDialogue: DialogueTurn[] | undefined;
          if (docItem.dialogueJson) {
            try {
              parsedDialogue = JSON.parse(docItem.dialogueJson);
            } catch {
              parsedDialogue = undefined;
            }
          }
          permMap.set(docItem.id, {
            id: docItem.id,
            categoryId: docItem.categoryId,
            sectionId: docItem.sectionId,
            level: docItem.level || 'beginner',
            levelNumber: docItem.levelNumber,
            english: docItem.english,
            arabicMeaning: docItem.arabicMeaning,
            arabicPhonetic: docItem.arabicPhonetic,
            pronunciationTip: docItem.pronunciationTip,
            spellingAndGrammar: docItem.spellingAndGrammar,
            dialogue: parsedDialogue,
            nativeLang: docItem.nativeLang,
            targetLang: docItem.targetLang,
            isDynamic: true,
            status: docItem.status,
            source: docItem.source,
            authorName: docItem.authorName,
          });
        }
      }

      setLibrarySnapshot({
        permanentSentences: Array.from(permMap.values()),
        dynamicCategories: Array.isArray(remoteLib.dynamicCategories) ? remoteLib.dynamicCategories : [],
        numbersFeed: Array.isArray(remoteLib.numbersFeed) ? remoteLib.numbersFeed : [],
        userPendingSubmissions: Array.isArray(remoteLib.userPendingSubmissions)
          ? remoteLib.userPendingSubmissions
          : [],
      });
    } catch {
      // non-fatal
    }
  }, [userId, currentUser?.isAdmin]);

  useEffect(() => {
    if (!isOpen) return;
    void fetchGlobalLibrary();
    const handleLibraryUpdated = () => {
      void fetchGlobalLibrary();
    };
    window.addEventListener('metany:library-updated', handleLibraryUpdated);
    return () => {
      window.removeEventListener('metany:library-updated', handleLibraryUpdated);
    };
  }, [isOpen, fetchGlobalLibrary]);

  const allCategories = useMemo<LanguageCategory[]>(() => {
    const baseCats: LanguageCategory[] = [
      ...BUILTIN_LANGUAGE_CATEGORIES,
      ...(librarySnapshot.dynamicCategories || []).map((c: any) => ({
        ...c,
        sentences: Array.isArray(c.sentences) ? c.sentences : [],
      })),
      ...(state.customCategories || []),
    ];

    const seenCats = new Set<string>();
    const dedupedCats: LanguageCategory[] = [];
    for (const cat of baseCats) {
      if (!cat?.id || seenCats.has(cat.id)) continue;
      seenCats.add(cat.id);
      const extraSentences = [
        ...librarySnapshot.permanentSentences.filter((s) => s.categoryId === cat.id),
        ...librarySnapshot.userPendingSubmissions.filter((s) => s.categoryId === cat.id),
      ];
      const existingIds = new Set(cat.sentences.map((s) => s.id));
      const mergedSentences = [...cat.sentences];
      for (const extra of extraSentences) {
        if (extra?.id && !existingIds.has(extra.id)) {
          existingIds.add(extra.id);
          mergedSentences.push({ ...extra, isDynamic: true });
        }
      }
      dedupedCats.push({
        ...cat,
        sentences: mergedSentences,
      });
    }
    return dedupedCats;
  }, [librarySnapshot, state.customCategories]);

  const allCategoriesIdSig = useMemo(
    () => allCategories.map((c) => c.id).join('|'),
    [allCategories]
  );

  // Localize ALL Category Titles, Subtitles & Dynamic UI Strings immediately when nativeLang changes
  useEffect(() => {
    if (!isOpen) return;
    if (nativeLang === 'ar' || nativeLang === 'en') {
      setLocalizedMetaState({ lang: nativeLang, map: {} });
      setLocalizedUiState({ lang: nativeLang, map: {} });
      setAdaptingMetaLang(null);
      return;
    }

    const cachedMeta = readAdaptedMetaCache(nativeLang) || {};
    const cachedUi = readAdaptedUiCache(nativeLang) || {};
    setLocalizedMetaState({ lang: nativeLang, map: cachedMeta });
    if (Object.keys(cachedUi).length > 0) {
      setLocalizedUiState({ lang: nativeLang, map: cachedUi });
    }

    const allSections = allCategories.flatMap((c) => c.sections || []);
    const needsUiFetch =
      !hasBuiltinSecretsUiTranslation(nativeLang) && Object.keys(cachedUi).length < 20;
    const missingAnyCatMeta = allCategories.some((c) => !cachedMeta[c.id]?.title);
    const missingAnySecMeta = allSections.some((sec) => !cachedMeta[`sec_${sec.id}`]?.title);

    if (!needsUiFetch && !missingAnyCatMeta && !missingAnySecMeta) {
      setAdaptingMetaLang(null);
      return;
    }

    let cancelled = false;
    setAdaptingMetaLang(nativeLang);

    void fetch('/api/language-secrets/adapt-meta', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nativeLang,
        categories: allCategories.map((c) => ({
          id: c.id,
          titleEn: c.titleEn || c.titleAr,
          subtitleEn: c.subtitleEn || c.subtitleAr,
        })),
        sections: allSections.map((sec) => ({
          id: sec.id,
          titleEn: sec.titleEn || sec.titleAr,
          subtitleEn: sec.subtitleEn || sec.subtitleAr,
        })),
        uiTemplate: needsUiFetch ? getEnglishUiTemplateForTranslation() : undefined,
        userId,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.success) return;
        if (data.localizedMeta && typeof data.localizedMeta === 'object') {
          const mergedMeta = { ...cachedMeta, ...data.localizedMeta };
          setLocalizedMetaState({ lang: nativeLang, map: mergedMeta });
          writeAdaptedMetaCache(nativeLang, mergedMeta);
        }
        if (data.localizedUi && typeof data.localizedUi === 'object') {
          const mergedUi = { ...cachedUi, ...data.localizedUi };
          setLocalizedUiState({ lang: nativeLang, map: mergedUi });
          writeAdaptedUiCache(nativeLang, mergedUi);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) {
          setAdaptingMetaLang((cur) => (cur === nativeLang ? null : cur));
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, nativeLang, userId, allCategoriesIdSig]);

  const getCategoryDisplayMeta = useCallback(
    (cat: LanguageCategory): { title: string; subtitle: string } => {
      if (nativeLang === 'ar' && cat.titleAr) {
        return { title: cat.titleAr, subtitle: cat.subtitleAr || '' };
      }
      if (nativeLang === 'en' && cat.titleEn) {
        return { title: cat.titleEn, subtitle: cat.subtitleEn || '' };
      }
      const loc = localizedMeta[cat.id];
      if (loc?.title) {
        return {
          title: loc.title,
          subtitle: loc.subtitle || cat.subtitleEn || cat.subtitleAr || '',
        };
      }
      if (cat.isCustom && cat.nativeLang === nativeLang && cat.titleAr) {
        return { title: cat.titleAr, subtitle: cat.subtitleAr || '' };
      }
      return {
        title: cat.titleEn || cat.titleAr || cat.id,
        subtitle: cat.subtitleEn || cat.subtitleAr || '',
      };
    },
    [nativeLang, localizedMeta]
  );

  const getSectionDisplayMeta = useCallback(
    (sec: LanguageSectionMeta): { title: string; subtitle: string } => {
      if (nativeLang === 'ar') return { title: sec.titleAr, subtitle: sec.subtitleAr };
      if (nativeLang === 'en') return { title: sec.titleEn, subtitle: sec.subtitleEn };
      const loc = localizedMeta[`sec_${sec.id}`];
      return {
        title: loc?.title || sec.titleEn,
        subtitle: loc?.subtitle || sec.subtitleEn,
      };
    },
    [nativeLang, localizedMeta]
  );

  // Sentence of the Day adapted strictly to active (nativeLang, targetLang) without flashing old language
  const baseSentenceOfTheDay = useMemo(() => getSentenceOfTheDay(allCategories), [allCategories]);
  const dailyPairKey = `${nativeLang}::${targetLang}::${baseSentenceOfTheDay.sentence.id}`;

  const cachedDailySentence = useMemo(() => {
    if (isDefaultArEn) return baseSentenceOfTheDay.sentence;
    const cachedDaily = readAdaptedPackCache(nativeLang, targetLang, 'daily_single');
    const candidate = cachedDaily?.[0];
    if (
      candidate &&
      candidate.id === baseSentenceOfTheDay.sentence.id &&
      candidate.nativeLang === nativeLang &&
      candidate.targetLang === targetLang
    ) {
      return candidate;
    }
    return null;
  }, [isDefaultArEn, nativeLang, targetLang, baseSentenceOfTheDay.sentence]);

  useEffect(() => {
    if (!isOpen) return;
    if (isDefaultArEn) {
      setAdaptedDailyState(null);
      setAdaptingDaily(false);
      return;
    }
    if (cachedDailySentence) {
      setAdaptedDailyState({ pairKey: dailyPairKey, sentence: cachedDailySentence });
      setAdaptingDaily(false);
      return;
    }

    let cancelled = false;
    setAdaptingDaily(true);
    void fetch('/api/language-secrets/adapt-category', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        categoryId: 'daily_single',
        categoryTitle: baseSentenceOfTheDay.category.titleEn,
        nativeLang,
        targetLang,
        sentences: [baseSentenceOfTheDay.sentence],
        userId,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.success || !Array.isArray(data.sentences) || !data.sentences[0]) {
          return;
        }
        const adaptedOne: LanguageSentence = {
          ...data.sentences[0],
          nativeLang,
          targetLang,
        };
        setAdaptedDailyState({ pairKey: dailyPairKey, sentence: adaptedOne });
        writeAdaptedPackCache(nativeLang, targetLang, 'daily_single', [adaptedOne]);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setAdaptingDaily(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    isDefaultArEn,
    nativeLang,
    targetLang,
    dailyPairKey,
    cachedDailySentence,
    baseSentenceOfTheDay,
    userId,
  ]);

  const activeDailySentence: LanguageSentence | null = isDefaultArEn
    ? baseSentenceOfTheDay.sentence
    : adaptedDailyState?.pairKey === dailyPairKey
    ? adaptedDailyState.sentence
    : cachedDailySentence;

  const selectedCategory = useMemo(
    () => allCategories.find((c) => c.id === selectedCategoryId) || null,
    [allCategories, selectedCategoryId]
  );

  const sentenceMatchesActivePair = useCallback(
    (s: LanguageSentence, isCustomCat?: boolean): boolean => {
      if (s.nativeLang && s.targetLang) {
        return s.nativeLang === nativeLang && s.targetLang === targetLang;
      }
      if (isCustomCat) return true;
      return !s.isDynamic && isDefaultArEn;
    },
    [nativeLang, targetLang, isDefaultArEn]
  );

  // Adapt ALL sentences (built-in + dynamic extras + custom) whenever (nativeLang, targetLang) changes
  const adaptSelectedCategory = useCallback(
    async (category: LanguageCategory) => {
      if (category.sentences.length === 0) return;

      const packKey = `${nativeLang}::${targetLang}::${category.id}`;
      const stateList = adaptedPacks[packKey];
      const localList = readAdaptedPackCache(nativeLang, targetLang, category.id);
      const cachedMap = new Map<string, LanguageSentence>();
      for (const item of [...(localList || []), ...(stateList || [])]) {
        if (item?.id) cachedMap.set(item.id, item);
      }

      const missingOrStale = category.sentences.some((s) => {
        if (sentenceMatchesActivePair(s, category.isCustom)) return false;
        const cached = cachedMap.get(s.id);
        if (!cached) return true;
        if (s.dialogue?.length && !cached.dialogue?.length) return true;
        return false;
      });

      if (!missingOrStale) {
        if (!stateList && localList) {
          setAdaptedPacks((prev) => ({ ...prev, [packKey]: localList }));
        }
        return;
      }

      setAdaptingCategoryId(category.id);
      setAdaptError(null);
      try {
        const res = await fetch('/api/language-secrets/adapt-category', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            categoryId: category.id,
            categoryTitle: category.titleEn || category.titleAr,
            nativeLang,
            targetLang,
            sentences: category.sentences,
            userId,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.success || !Array.isArray(data.sentences)) {
          throw new Error(data?.error || 'Could not translate category sentences');
        }
        const tagged: LanguageSentence[] = data.sentences.map((s: LanguageSentence) => ({
          ...s,
          nativeLang,
          targetLang,
        }));
        writeAdaptedPackCache(nativeLang, targetLang, category.id, tagged);
        setAdaptedPacks((prev) => ({ ...prev, [packKey]: tagged }));
      } catch (err: any) {
        setAdaptError(err?.message || ui.adaptingCategoryErrDefault);
      } finally {
        setAdaptingCategoryId((cur) => (cur === category.id ? null : cur));
      }
    },
    [nativeLang, targetLang, adaptedPacks, userId, ui.adaptingCategoryErrDefault, sentenceMatchesActivePair]
  );

  useEffect(() => {
    setSelectedHomeSection('all');
    setShowAllLevelsInCategory(false);
    setAdaptError(null);
    stopAllAudioPlayback();
  }, [selectedCategoryId, stopAllAudioPlayback]);

  useEffect(() => {
    if (!isOpen || !selectedCategory) return;
    void adaptSelectedCategory(selectedCategory);
  }, [isOpen, selectedCategory, adaptSelectedCategory]);

  // Language pair switching handlers (immediate cleanup so no old-language content lingers)
  const resetTransientLanguageContent = useCallback(() => {
    stopAllAudioPlayback();
    stopRecordingTracks();
    setRecordingSentenceId(null);
    setCoachRecording(false);
    setQuizActive(false);
    setQuizQuestions([]);
    setCoachResult(null);
    setCoachError(null);
    setSearchQuery('');
    setAiSearchResults([]);
    setSmartSearchNotice(null);
    setAiSearchError(null);
    setPronunciationFeedbackMap({});
    setPronunciationErrorMap({});
    setAdaptError(null);
    setLoadMoreError(null);
    setLockedLevelNotice(null);
  }, [stopAllAudioPlayback, stopRecordingTracks]);

  const handleSelectNativeLang = useCallback(
    (nextNative: string) => {
      resetTransientLanguageContent();
      persistState((prev) => {
        const nextTarget =
          (prev.targetLang || targetLang) === nextNative
            ? nextNative === 'en'
              ? 'ar'
              : 'en'
            : prev.targetLang || targetLang;
        return {
          ...prev,
          nativeLang: nextNative,
          targetLang: nextTarget,
        };
      });
    },
    [resetTransientLanguageContent, persistState, targetLang]
  );

  const handleSelectTargetLang = useCallback(
    (nextTarget: string) => {
      resetTransientLanguageContent();
      persistState((prev) => {
        const currentNative = prev.nativeLang || nativeLang;
        const resolvedNative =
          nextTarget === currentNative ? (nextTarget === 'en' ? 'ar' : 'en') : currentNative;
        return {
          ...prev,
          nativeLang: resolvedNative,
          targetLang: nextTarget,
        };
      });
    },
    [resetTransientLanguageContent, persistState, nativeLang]
  );

  const handleSwapLanguages = useCallback(() => {
    resetTransientLanguageContent();
    persistState((prev) => ({
      ...prev,
      nativeLang: targetLang,
      targetLang: nativeLang,
    }));
  }, [resetTransientLanguageContent, persistState, nativeLang, targetLang]);

  const totalSentenceCount = useMemo(() => {
    return allCategories.reduce((sum, cat) => sum + cat.sentences.length, 0);
  }, [allCategories]);

  // Active sentences for the currently opened category (ONLY return sentences matching current pair)
  const selectedCategorySentences = useMemo<LanguageSentence[]>(() => {
    if (!selectedCategory) return [];
    const packKey = `${nativeLang}::${targetLang}::${selectedCategory.id}`;
    const adaptedList =
      adaptedPacks[packKey] || readAdaptedPackCache(nativeLang, targetLang, selectedCategory.id);
    const adaptedMap = new Map<string, LanguageSentence>();
    if (Array.isArray(adaptedList)) {
      for (const item of adaptedList) {
        if (item?.id) adaptedMap.set(item.id, item);
      }
    }

    const resolved: LanguageSentence[] = [];
    for (const s of selectedCategory.sentences) {
      if (sentenceMatchesActivePair(s, selectedCategory.isCustom)) {
        resolved.push(s);
        continue;
      }
      const adapted = adaptedMap.get(s.id);
      if (adapted && (!s.dialogue?.length || Boolean(adapted.dialogue?.length))) {
        resolved.push(adapted);
      }
    }
    return resolved;
  }, [selectedCategory, nativeLang, targetLang, adaptedPacks, sentenceMatchesActivePair]);

  const isSelectedCategoryReady = useMemo(() => {
    if (!selectedCategory) return true;
    if (adaptingCategoryId === selectedCategory.id) return false;
    if (selectedCategory.sentences.length === 0) return true;
    return selectedCategorySentences.length > 0 || Boolean(adaptError);
  }, [selectedCategory, adaptingCategoryId, selectedCategorySentences.length, adaptError]);

  const levelScopedSentences = useMemo(() => {
    if (!selectedCategory || showAllLevelsInCategory) return selectedCategorySentences;
    return selectedCategorySentences.filter(
      (s) => inferSentenceLevelNumber(s, selectedCategory.id) === activeLevelNumber
    );
  }, [selectedCategory, showAllLevelsInCategory, selectedCategorySentences, activeLevelNumber]);

  const sectionScopedSentences = useMemo(() => {
    if (!selectedCategory?.sections?.length || selectedHomeSection === 'all') {
      return levelScopedSentences;
    }
    return levelScopedSentences.filter((s) => s.sectionId === selectedHomeSection);
  }, [selectedCategory, selectedHomeSection, levelScopedSentences]);

  const filteredCategorySentences = useMemo(() => {
    if (state.selectedLevel === 'all') return sectionScopedSentences;
    return sectionScopedSentences.filter((s) => s.level === state.selectedLevel);
  }, [sectionScopedSentences, state.selectedLevel]);

  // Resolve any adapted version of a sentence for Search/Favorites display
  const resolveAdaptedSentence = useCallback(
    (sentence: LanguageSentence, category: LanguageCategory): LanguageSentence | null => {
      if (sentenceMatchesActivePair(sentence, category.isCustom)) {
        return sentence;
      }
      const expectsDialogue = Boolean(sentence.dialogue?.length);
      const packKey = `${nativeLang}::${targetLang}::${category.id}`;
      const list = adaptedPacks[packKey] || readAdaptedPackCache(nativeLang, targetLang, category.id);
      const found = list?.find((item) => item.id === sentence.id);
      if (found && (!expectsDialogue || Boolean(found.dialogue?.length))) {
        return found;
      }
      const favPackKey = `${nativeLang}::${targetLang}::favorites_batch`;
      const favList =
        adaptedPacks[favPackKey] || readAdaptedPackCache(nativeLang, targetLang, 'favorites_batch');
      const foundFav = favList?.find((item) => item.id === sentence.id);
      if (foundFav && (!expectsDialogue || Boolean(foundFav.dialogue?.length))) {
        return foundFav;
      }
      return null;
    },
    [nativeLang, targetLang, adaptedPacks, sentenceMatchesActivePair]
  );

  // Adapt any unadapted favorited sentences automatically when Favorites tab opens or language changes
  useEffect(() => {
    if (!isOpen || activeTab !== 'favorites' || state.favorites.length === 0) return;
    const favSet = new Set(state.favorites);
    const unadaptedFavs: LanguageSentence[] = [];
    for (const cat of allCategories) {
      for (const s of cat.sentences) {
        if (favSet.has(s.id) && !resolveAdaptedSentence(s, cat)) {
          unadaptedFavs.push(s);
        }
      }
    }
    if (unadaptedFavs.length === 0) return;
    let cancelled = false;
    void fetch('/api/language-secrets/adapt-category', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        categoryId: 'favorites_batch',
        categoryTitle: 'Favorites',
        nativeLang,
        targetLang,
        sentences: unadaptedFavs,
        userId,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.success || !Array.isArray(data.sentences)) return;
        const tagged: LanguageSentence[] = data.sentences.map((s: LanguageSentence) => ({
          ...s,
          nativeLang,
          targetLang,
        }));
        const favKey = `${nativeLang}::${targetLang}::favorites_batch`;
        writeAdaptedPackCache(nativeLang, targetLang, 'favorites_batch', tagged);
        setAdaptedPacks((prev) => ({ ...prev, [favKey]: tagged }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, activeTab, state.favorites, allCategories, resolveAdaptedSentence, nativeLang, targetLang, userId]);

  const favoriteEntries = useMemo(() => {
    const favSet = new Set(state.favorites);
    const list: Array<{ sentence: LanguageSentence; category: LanguageCategory }> = [];
    for (const cat of allCategories) {
      for (const s of cat.sentences) {
        if (favSet.has(s.id)) {
          const resolved = resolveAdaptedSentence(s, cat);
          if (resolved) {
            list.push({ sentence: resolved, category: cat });
          }
        }
      }
    }
    const seen = new Set(list.map((i) => i.sentence.id));
    for (const s of aiSearchResults) {
      if (favSet.has(s.id) && !seen.has(s.id) && sentenceMatchesActivePair(s)) {
        list.push({
          sentence: s,
          category: {
            id: 'ai_search',
            titleAr: ui.aiSearchResultsTitle,
            titleEn: ui.aiSearchResultsTitle,
            subtitleAr: ui.aiSearchResultsSubtitle,
            subtitleEn: ui.aiSearchResultsSubtitle,
            iconName: 'Sparkles',
            accentColor: 'cyan',
            sceneTheme: 'custom',
            sentences: [],
          },
        });
      }
    }
    return list;
  }, [
    allCategories,
    state.favorites,
    aiSearchResults,
    resolveAdaptedSentence,
    sentenceMatchesActivePair,
    ui.aiSearchResultsTitle,
    ui.aiSearchResultsSubtitle,
  ]);

  const localSearchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const categoriesToSearch = allCategories.map((cat) => {
      const resolvedSentences = cat.sentences
        .map((s) => resolveAdaptedSentence(s, cat))
        .filter((s): s is LanguageSentence => Boolean(s));
      return { ...cat, sentences: resolvedSentences };
    });
    return searchSentencesLocal(searchQuery, categoriesToSearch);
  }, [searchQuery, allCategories, resolveAdaptedSentence]);

  const speakBrowserFallback = useCallback(
    (text: string, sentenceId: string, slow: boolean, langCode: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSpeakingSentenceId(null);
        setSpeakingMode(null);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const speechTag = getSpeechSynthesisLangTag(langCode);
        utterance.lang = speechTag;
        utterance.rate = slow ? 0.62 : 0.94;
        utterance.pitch = 1.0;

        const voices = window.speechSynthesis.getVoices();
        const langBase = langCode.split('-')[0].toLowerCase();
        const preferred =
          voices.find(
            (v) =>
              v.lang.toLowerCase() === speechTag.toLowerCase() &&
              !v.name.toLowerCase().includes('compact')
          ) || voices.find((v) => v.lang.toLowerCase().startsWith(langBase));
        if (preferred) {
          utterance.voice = preferred;
        }

        utterance.onend = () => {
          setSpeakingSentenceId((cur) => (cur === sentenceId ? null : cur));
          setSpeakingMode(null);
        };
        utterance.onerror = () => {
          setSpeakingSentenceId((cur) => (cur === sentenceId ? null : cur));
          setSpeakingMode(null);
        };
        window.speechSynthesis.speak(utterance);
      } catch {
        setSpeakingSentenceId(null);
        setSpeakingMode(null);
      }
    },
    []
  );

  const handleSpeakSentence = useCallback(
    async (sentenceId: string, textToSpeak: string, slow = false, langOverride?: string) => {
      const spokenLang = langOverride || targetLang;
      if (speakingSentenceId === sentenceId && speakingMode === (slow ? 'slow' : 'normal')) {
        stopAllAudioPlayback();
        return;
      }

      stopAllAudioPlayback();
      setSpeakingSentenceId(sentenceId);
      setSpeakingMode(slow ? 'slow' : 'normal');
      setLastPlayedSentence({ id: sentenceId, text: textToSpeak, slow });

      const cacheKey = `${spokenLang}::${slow ? 'slow' : 'normal'}::${textToSpeak}`;
      const cachedDataUri = clientAudioCacheRef.current.get(cacheKey);

      const playDataUri = (dataUri: string) => {
        const audio = new Audio(dataUri);
        audio.playbackRate = slow ? 0.85 : 1.0;
        activeAudioRef.current = audio;
        audio.onended = () => {
          setSpeakingSentenceId((cur) => (cur === sentenceId ? null : cur));
          setSpeakingMode(null);
          activeAudioRef.current = null;
        };
        audio.onerror = () => {
          activeAudioRef.current = null;
          speakBrowserFallback(textToSpeak, sentenceId, slow, spokenLang);
        };
        void audio.play().catch(() => {
          activeAudioRef.current = null;
          speakBrowserFallback(textToSpeak, sentenceId, slow, spokenLang);
        });
      };

      if (cachedDataUri) {
        playDataUri(cachedDataUri);
        return;
      }

      try {
        const res = await fetch('/api/language-secrets/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: textToSpeak,
            targetLang: spokenLang,
            slow,
            userId,
          }),
        });
        const data = await res.json();
        if (data?.success && data.audioBase64) {
          const dataUri = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          if (clientAudioCacheRef.current.size >= 50) {
            const firstKey = clientAudioCacheRef.current.keys().next().value;
            if (firstKey) clientAudioCacheRef.current.delete(firstKey);
          }
          clientAudioCacheRef.current.set(cacheKey, dataUri);
          playDataUri(dataUri);
          return;
        }
      } catch {
        // Fallback below
      }

      speakBrowserFallback(textToSpeak, sentenceId, slow, spokenLang);
    },
    [
      targetLang,
      speakingSentenceId,
      speakingMode,
      stopAllAudioPlayback,
      speakBrowserFallback,
      userId,
    ]
  );

  const playSingleTurnAudioAndWait = useCallback(
    async (turn: DialogueTurn, runId: number) => {
      if (dialogueRunIdRef.current !== runId) return;
      setSpeakingSentenceId(turn.id);
      setSpeakingMode('normal');

      const cacheKey = `${targetLang}::normal::${turn.english}`;
      let dataUri = clientAudioCacheRef.current.get(cacheKey);

      if (!dataUri) {
        try {
          const res = await fetch('/api/language-secrets/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: turn.english,
              targetLang,
              slow: false,
              userId,
            }),
          });
          const data = await res.json();
          if (data?.success && data.audioBase64) {
            dataUri = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
            if (clientAudioCacheRef.current.size >= 50) {
              const firstKey = clientAudioCacheRef.current.keys().next().value;
              if (firstKey) clientAudioCacheRef.current.delete(firstKey);
            }
            clientAudioCacheRef.current.set(cacheKey, dataUri);
          }
        } catch {
          // fallback to browser speech synthesis below
        }
      }

      if (dialogueRunIdRef.current !== runId) return;

      const speakViaBrowserPromise = () =>
        new Promise<void>((resolve) => {
          if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
            resolve();
            return;
          }
          try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(turn.english);
            const speechTag = getSpeechSynthesisLangTag(targetLang);
            utterance.lang = speechTag;
            utterance.rate = 0.94;
            const voices = window.speechSynthesis.getVoices();
            const langBase = targetLang.split('-')[0].toLowerCase();
            const preferred =
              voices.find(
                (v) =>
                  v.lang.toLowerCase() === speechTag.toLowerCase() &&
                  !v.name.toLowerCase().includes('compact')
              ) || voices.find((v) => v.lang.toLowerCase().startsWith(langBase));
            if (preferred) utterance.voice = preferred;
            utterance.onend = () => resolve();
            utterance.onerror = () => resolve();
            window.speechSynthesis.speak(utterance);
          } catch {
            resolve();
          }
        });

      if (dataUri) {
        const played = await new Promise<boolean>((resolve) => {
          const audio = new Audio(dataUri);
          activeAudioRef.current = audio;
          audio.onended = () => {
            if (activeAudioRef.current === audio) activeAudioRef.current = null;
            resolve(true);
          };
          audio.onerror = () => {
            if (activeAudioRef.current === audio) activeAudioRef.current = null;
            resolve(false);
          };
          void audio.play().catch(() => {
            if (activeAudioRef.current === audio) activeAudioRef.current = null;
            resolve(false);
          });
        });
        if (!played && dialogueRunIdRef.current === runId) {
          await speakViaBrowserPromise();
        }
      } else {
        await speakViaBrowserPromise();
      }
    },
    [targetLang, userId]
  );

  const handlePlayFullDialogue = useCallback(
    async (sentence: LanguageSentence) => {
      const turns = sentence.dialogue || [];
      if (turns.length === 0) return;
      if (playingDialogueId === sentence.id) {
        stopAllAudioPlayback();
        return;
      }

      stopAllAudioPlayback();
      const runId = ++dialogueRunIdRef.current;
      setPlayingDialogueId(sentence.id);

      try {
        for (let i = 0; i < turns.length; i++) {
          if (dialogueRunIdRef.current !== runId) break;
          await playSingleTurnAudioAndWait(turns[i], runId);
          if (dialogueRunIdRef.current !== runId) break;
          if (i < turns.length - 1) {
            await new Promise<void>((r) => window.setTimeout(r, 260));
          }
        }
      } finally {
        if (dialogueRunIdRef.current === runId) {
          setPlayingDialogueId(null);
          setSpeakingSentenceId(null);
          setSpeakingMode(null);
        }
      }
    },
    [playingDialogueId, stopAllAudioPlayback, playSingleTurnAudioAndWait]
  );

  const toggleFavorite = useCallback(
    (sentenceId: string) => {
      persistState((prev) => {
        const exists = prev.favorites.includes(sentenceId);
        return {
          ...prev,
          favorites: exists
            ? prev.favorites.filter((id) => id !== sentenceId)
            : [...prev.favorites, sentenceId],
        };
      });
    },
    [persistState]
  );

  const buildLevelCompletionUpdate = useCallback(
    (
      prev: LanguageSecretsUserState,
      completionId: string,
      levelNumber: number
    ): { nextState: LanguageSecretsUserState; newlyEarnedCert: LevelCertificate | null } => {
      const lvl = Math.max(1, Math.floor(levelNumber || 1));
      const lvlMeta = getLevelMeta(lvl);
      const prevMap = prev.levelCompletedIds || {};
      const existingForLvl = prevMap[lvl] || [];
      const nextForLvl = existingForLvl.includes(completionId)
        ? existingForLvl
        : [...existingForLvl, completionId];
      const nextMap: Record<number, string[]> = { ...prevMap, [lvl]: nextForLvl };

      const prevCerts = prev.earnedCertificates || [];
      const alreadyHasCert = prevCerts.some((c) => c.levelNumber === lvl);
      let nextCerts = prevCerts;
      let nextUnlocked = Math.max(1, prev.unlockedMaxLevel || 1);
      let newlyEarnedCert: LevelCertificate | null = null;

      if (nextForLvl.length >= lvlMeta.targetCount) {
        if (lvl + 1 > nextUnlocked) {
          nextUnlocked = lvl + 1;
        }
        if (!alreadyHasCert) {
          const newCert: LevelCertificate = {
            levelNumber: lvl,
            badgeTitleAr: lvlMeta.badgeTitleAr,
            badgeTitleEn: lvlMeta.badgeTitleEn,
            certificateTitleAr: lvlMeta.certificateTitleAr,
            certificateTitleEn: lvlMeta.certificateTitleEn,
            completedCount: nextForLvl.length,
            earnedAt: new Date().toISOString(),
          };
          nextCerts = [...prevCerts, newCert].sort((a, b) => a.levelNumber - b.levelNumber);
          newlyEarnedCert = newCert;
        }
      }

      return {
        nextState: {
          ...prev,
          levelCompletedIds: nextMap,
          unlockedMaxLevel: nextUnlocked,
          earnedCertificates: nextCerts,
        },
        newlyEarnedCert,
      };
    },
    []
  );

  const togglePracticed = useCallback(
    (sentence: LanguageSentence) => {
      const sentenceId = sentence.id;
      const sentenceLvl = inferSentenceLevelNumber(sentence, selectedCategory?.id || sentence.categoryId);
      const existingInState = state.practicedIds.includes(sentenceId);
      if (!existingInState) {
        const { newlyEarnedCert } = buildLevelCompletionUpdate(state, sentenceId, sentenceLvl);
        if (newlyEarnedCert) {
          setJustUnlockedCert(newlyEarnedCert);
        }
      }
      persistState((prev) => {
        const exists = prev.practicedIds.includes(sentenceId);
        if (exists) {
          return {
            ...prev,
            practicedIds: prev.practicedIds.filter((id) => id !== sentenceId),
          };
        }
        const withPracticed: LanguageSecretsUserState = {
          ...prev,
          practicedIds: [...prev.practicedIds, sentenceId],
        };
        return buildLevelCompletionUpdate(withPracticed, sentenceId, sentenceLvl).nextState;
      });
    },
    [persistState, state, selectedCategory?.id, buildLevelCompletionUpdate]
  );

  // Per-sentence Mic Recorder for ANY Target Language Pronunciation Evaluation (/10)
  const stopAndEvaluateSentenceRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (recordingTimerRef.current !== null) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
  }, []);

  const startSentenceRecording = useCallback(
    async (sentence: LanguageSentence) => {
      if (recordingSentenceId === sentence.id) {
        stopAndEvaluateSentenceRecording();
        return;
      }
      if (recordingSentenceId) {
        stopAndEvaluateSentenceRecording();
      }
      stopAllAudioPlayback();
      setPronunciationErrorMap((prev) => {
        const next = { ...prev };
        delete next[sentence.id];
        return next;
      });

      if (!navigator.mediaDevices?.getUserMedia) {
        setPronunciationErrorMap((prev) => ({
          ...prev,
          [sentence.id]: ui.micNotSupported,
        }));
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        recordedChunksRef.current = [];

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            recordedChunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
          setRecordingSentenceId(null);

          const blob = new Blob(recordedChunksRef.current, {
            type: recorder.mimeType || 'audio/webm',
          });
          if (blob.size < 400) {
            setPronunciationErrorMap((prev) => ({
              ...prev,
              [sentence.id]: ui.recordingTooShort,
            }));
            return;
          }

          void (async () => {
            setEvaluatingSentenceId(sentence.id);
            try {
              const audioBase64 = await blobToBase64Payload(blob);
              const res = await fetch('/api/language-secrets/evaluate-pronunciation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  audioBase64,
                  mimeType: blob.type || 'audio/webm',
                  targetSentence: sentence.english,
                  targetLang,
                  nativeMeaning: sentence.arabicMeaning,
                  nativeLang,
                  userId,
                }),
              });
              const data = await res.json();
              if (!res.ok || !data?.success || !data.feedback) {
                throw new Error(data?.error || 'Evaluation failed');
              }

              const fb: PronunciationFeedback = data.feedback;
              setPronunciationFeedbackMap((prev) => ({ ...prev, [sentence.id]: fb }));

              const sentenceLvl = inferSentenceLevelNumber(
                sentence,
                selectedCategory?.id || sentence.categoryId
              );
              const potentialUpdate = buildLevelCompletionUpdate(state, sentence.id, sentenceLvl);
              if (potentialUpdate.newlyEarnedCert) {
                setJustUnlockedCert(potentialUpdate.newlyEarnedCert);
              }
              persistState((prev) => {
                const prevBest = prev.pronunciationScores[sentence.id] || 0;
                const nextPracticed = prev.practicedIds.includes(sentence.id)
                  ? prev.practicedIds
                  : [...prev.practicedIds, sentence.id];
                const baseNext: LanguageSecretsUserState = {
                  ...prev,
                  practicedIds: nextPracticed,
                  pronunciationScores: {
                    ...prev.pronunciationScores,
                    [sentence.id]: Math.max(prevBest, fb.score),
                  },
                };
                return buildLevelCompletionUpdate(baseNext, sentence.id, sentenceLvl).nextState;
              });
            } catch (err: any) {
              setPronunciationErrorMap((prev) => ({
                ...prev,
                [sentence.id]: err?.message || ui.failedPronEval,
              }));
            } finally {
              setEvaluatingSentenceId(null);
            }
          })();
        };

        mediaRecorderRef.current = recorder;
        setRecordingSentenceId(sentence.id);
        setRecordingSeconds(0);
        recordingTimerRef.current = window.setInterval(() => {
          setRecordingSeconds((s) => s + 1);
        }, 1000);
        recorder.start();
      } catch {
        setPronunciationErrorMap((prev) => ({
          ...prev,
          [sentence.id]: ui.micAllowAccess,
        }));
      }
    },
    [
      recordingSentenceId,
      stopAndEvaluateSentenceRecording,
      stopAllAudioPlayback,
      ui.micNotSupported,
      ui.recordingTooShort,
      ui.failedPronEval,
      ui.micAllowAccess,
      targetLang,
      nativeLang,
      userId,
      persistState,
    ]
  );

  // Freeform Voice Coach Lab (Record live OR Upload clip in ANY language pair)
  const submitAudioToVoiceCoach = useCallback(
    async (blob: Blob) => {
      setCoachLoading(true);
      setCoachError(null);
      try {
        const audioBase64 = await blobToBase64Payload(blob);
        const res = await fetch('/api/language-secrets/voice-coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64,
            mimeType: blob.type || 'audio/webm',
            nativeLang,
            targetLang,
            userId,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.success || !data.result) {
          throw new Error(data?.error || 'Voice Coach error');
        }
        setCoachResult(data.result);
      } catch (err: any) {
        setCoachError(err?.message || ui.failedAnalyzeAudio);
      } finally {
        setCoachLoading(false);
      }
    },
    [nativeLang, targetLang, userId, ui.failedAnalyzeAudio]
  );

  const toggleCoachRecording = useCallback(async () => {
    if (coachRecording) {
      if (coachRecorderRef.current && coachRecorderRef.current.state !== 'inactive') {
        coachRecorderRef.current.stop();
      }
      return;
    }

    stopAllAudioPlayback();
    setCoachError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCoachError(ui.micRecordingNotSupported);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      coachStreamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      coachChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) coachChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        coachStreamRef.current = null;
        setCoachRecording(false);
        const blob = new Blob(coachChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 400) {
          setCoachError(ui.recordingTooShort);
          return;
        }
        void submitAudioToVoiceCoach(blob);
      };
      coachRecorderRef.current = recorder;
      setCoachRecording(true);
      recorder.start();
    } catch {
      setCoachError(ui.micAllowAccess);
    }
  }, [
    coachRecording,
    stopAllAudioPlayback,
    ui.micRecordingNotSupported,
    ui.recordingTooShort,
    ui.micAllowAccess,
    submitAudioToVoiceCoach,
  ]);

  const handleCoachFileUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      if (file.size > 14 * 1024 * 1024) {
        setCoachError(ui.audioTooLarge);
        return;
      }
      void submitAudioToVoiceCoach(file);
    },
    [ui.audioTooLarge, submitAudioToVoiceCoach]
  );

  // Smart Search ("NEVER say not found") -> auto-translates, builds Q&A, categorizes, and saves for Admin approval
  const handleAiSearchTranslate = useCallback(
    async (explicitQuery?: string) => {
      const q = (explicitQuery ?? searchQuery).trim();
      if (!q) return;
      setAiSearchLoading(true);
      setAiSearchError(null);
      setSmartSearchNotice(null);
      try {
        const res = await fetch('/api/language-secrets/smart-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: q,
            nativeLang,
            targetLang,
            userId,
            authorName: currentUser?.name || ui.defaultLearnerName,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.success || !data.sentence) {
          throw new Error(data?.error || 'Smart search failed');
        }
        const generatedSentence: LanguageSentence = {
          ...data.sentence,
          nativeLang,
          targetLang,
          isDynamic: true,
        };
        const assignedCat = data.assignedCategory;
        const sub: LibrarySubmission | undefined = data.submission;

        setAiSearchResults((prev) => [
          generatedSentence,
          ...prev.filter((item) => item.id !== generatedSentence.id),
        ]);

        setLibrarySnapshot((prev) => {
          const nextDynamicCats =
            assignedCat?.isDynamic && !prev.dynamicCategories.some((c) => c.id === assignedCat.id)
              ? [...prev.dynamicCategories, assignedCat]
              : prev.dynamicCategories;
          const nextPending =
            sub && !prev.userPendingSubmissions.some((s) => s.id === sub.id)
              ? [sub, ...prev.userPendingSubmissions]
              : prev.userPendingSubmissions;
          return {
            ...prev,
            dynamicCategories: nextDynamicCats,
            userPendingSubmissions: nextPending,
          };
        });

        if (sub && auth.currentUser?.emailVerified) {
          void submitPeoplesTongueToFirestore({
            id: sub.id,
            authorName: sub.authorName,
            categoryId: sub.categoryId,
            sectionId: sub.sectionId,
            level: sub.level,
            levelNumber: sub.levelNumber,
            nativeLang: sub.nativeLang,
            targetLang: sub.targetLang,
            english: sub.english,
            arabicMeaning: sub.arabicMeaning,
            arabicPhonetic: sub.arabicPhonetic,
            pronunciationTip: sub.pronunciationTip,
            spellingAndGrammar: sub.spellingAndGrammar,
            dialogueJson: sub.dialogue ? JSON.stringify(sub.dialogue) : undefined,
            categoryTitleAr: sub.categoryTitleAr,
            categoryTitleEn: sub.categoryTitleEn,
            status: 'pending',
            source: 'smart_search',
          });
        }

        const matchedLvlNum = inferSentenceLevelNumber(
          generatedSentence,
          generatedSentence.categoryId
        );
        const matchedLvlMeta = getLevelMeta(matchedLvlNum);
        if (sub) {
          pushAdminNotification({
            id: `notif_search_${sub.id}`,
            type: 'new_order',
            title: `بحث ذكي محفوظ (${matchedLvlMeta.titleAr} · ${assignedCat?.titleAr || sub.categoryId})`,
            message: `${sub.authorName}: "${q}" -> "${sub.english}"`,
            userName: sub.authorName,
            command: 'peoples_tongue_search',
            timestamp: new Date().toISOString(),
          });
        }

        const matchedCatObj = allCategories.find((c) => c.id === generatedSentence.categoryId);
        const catLabel = matchedCatObj
          ? getCategoryDisplayMeta(matchedCatObj).title
          : assignedCat
          ? getCategoryDisplayMeta(assignedCat).title
          : generatedSentence.categoryId;
        const lvlLabel = getLocalizedLevelTitleFromUi(ui, matchedLvlNum);
        setSmartSearchNotice(
          formatUiTpl(ui.smartSearchSuccessTpl, { level: lvlLabel, category: catLabel })
        );
      } catch (err: any) {
        setAiSearchError(err?.message || ui.smartSearchError);
      } finally {
        setAiSearchLoading(false);
      }
    },
    [
      searchQuery,
      nativeLang,
      targetLang,
      userId,
      currentUser?.name,
      allCategories,
      getCategoryDisplayMeta,
      ui,
    ]
  );

  // Automatic smart-search trigger whenever local search returns 0 hits (never "not found")
  useEffect(() => {
    const q = searchQuery.trim();
    if (!isOpen || activeTab !== 'categories' || q.length < 2) {
      return;
    }
    if (localSearchResults.length > 0) {
      return;
    }
    const sig = `${nativeLang}::${targetLang}::${q}`;
    if (lastAutoSearchedRef.current === sig || aiSearchLoading) {
      return;
    }
    const timer = window.setTimeout(() => {
      lastAutoSearchedRef.current = sig;
      void handleAiSearchTranslate(q);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [
    isOpen,
    activeTab,
    searchQuery,
    localSearchResults.length,
    nativeLang,
    targetLang,
    aiSearchLoading,
    handleAiSearchTranslate,
  ]);

  // Endless non-repeating "أظهر جملة جديدة" generator inside any category/section & active levelNumber
  const handleLoadMoreSentences = useCallback(async () => {
    if (!selectedCategory || loadingMore) return;
    setLoadingMore(true);
    setLoadMoreError(null);
    lastScrollMoreAtRef.current = Date.now();
    try {
      const catMetaTitle =
        nativeLang === 'ar'
          ? selectedCategory.titleAr
          : selectedCategory.titleEn || selectedCategory.titleAr;
      const res = await fetch('/api/language-secrets/generate-more', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId: selectedCategory.id,
          sectionId: selectedHomeSection !== 'all' ? selectedHomeSection : undefined,
          categoryTitle: catMetaTitle,
          nativeLang,
          targetLang,
          levelNumber: activeLevelNumber,
          existingEnglishList: levelScopedSentences.map((s) => s.english).slice(-60),
          count: 3,
          userId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !Array.isArray(data.sentences)) {
        throw new Error(data?.error || 'Could not generate new sentences');
      }
      if (data.sentences.length > 0) {
        setLibrarySnapshot((prev) => {
          const existingIds = new Set(prev.permanentSentences.map((s) => s.id));
          const added = data.sentences.filter((s: LanguageSentence) => !existingIds.has(s.id));
          return {
            ...prev,
            permanentSentences: [...prev.permanentSentences, ...added],
          };
        });
      }
    } catch (err: any) {
      setLoadMoreError(err?.message || ui.loadMoreErrDefault);
    } finally {
      setLoadingMore(false);
    }
  }, [
    selectedCategory,
    loadingMore,
    nativeLang,
    selectedHomeSection,
    targetLang,
    activeLevelNumber,
    levelScopedSentences,
    userId,
    ui.loadMoreErrDefault,
  ]);

  // Auto-seed an open category if its selected higher level (e.g. Level 11+) has 0 sentences yet
  useEffect(() => {
    if (
      !isOpen ||
      activeTab !== 'categories' ||
      !selectedCategory ||
      quizActive ||
      showAllLevelsInCategory ||
      loadingMore ||
      adaptingCategoryId === selectedCategory.id
    ) {
      return;
    }
    if (levelScopedSentences.length === 0) {
      const seedKey = `${selectedCategory.id}::${activeLevelNumber}::${nativeLang}::${targetLang}`;
      if (!autoSeededLevelCatRef.current.has(seedKey)) {
        autoSeededLevelCatRef.current.add(seedKey);
        void handleLoadMoreSentences();
      }
    }
  }, [
    isOpen,
    activeTab,
    selectedCategory,
    quizActive,
    showAllLevelsInCategory,
    loadingMore,
    adaptingCategoryId,
    levelScopedSentences.length,
    activeLevelNumber,
    nativeLang,
    targetLang,
    handleLoadMoreSentences,
  ]);

  // Automatic infinite scroll observer inside open category
  useEffect(() => {
    if (
      !isOpen ||
      activeTab !== 'categories' ||
      !selectedCategory ||
      quizActive ||
      !loadMoreSentinelRef.current
    ) {
      return;
    }
    const targetEl = loadMoreSentinelRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;
        if (loadingMore || loadMoreError || adaptingCategoryId === selectedCategory.id) return;
        if (Date.now() - lastScrollMoreAtRef.current < 2800) return;
        void handleLoadMoreSentences();
      },
      { rootMargin: '220px' }
    );
    observer.observe(targetEl);
    return () => observer.disconnect();
  }, [
    isOpen,
    activeTab,
    selectedCategory,
    quizActive,
    loadingMore,
    loadMoreError,
    adaptingCategoryId,
    handleLoadMoreSentences,
  ]);

  // Create custom category (50 pure domain sentences in active nativeLang -> targetLang pair)
  const handleCreateCustomCategory = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const name = newCategoryName.trim();
      if (!name) return;

      if (checkAdOrVIP && isLoggedInAccount(currentUser)) {
        const ok = await checkAdOrVIP();
        if (!ok) return;
      }

      setCreatingCategory(true);
      setCreateCategoryError(null);
      try {
        const res = await fetch('/api/language-secrets/generate-category', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            categoryName: name,
            nativeLang,
            targetLang,
            userId,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.success || !data.category) {
          throw new Error(data?.error || 'Generation failed');
        }
        const created: LanguageCategory = data.category;
        persistState((prev) => ({
          ...prev,
          customCategories: [created, ...(prev.customCategories || [])],
        }));
        setNewCategoryName('');
        setShowAddCategory(false);
        setSelectedCategoryId(created.id);
        setActiveTab('categories');
      } catch (err: any) {
        setCreateCategoryError(err?.message || ui.failedCreateDomain);
      } finally {
        setCreatingCategory(false);
      }
    },
    [
      newCategoryName,
      checkAdOrVIP,
      currentUser,
      nativeLang,
      targetLang,
      userId,
      persistState,
      ui.failedCreateDomain,
    ]
  );

  const handleDeleteCustomCategory = useCallback(
    (catId: string) => {
      persistState((prev) => ({
        ...prev,
        customCategories: (prev.customCategories || []).filter((c) => c.id !== catId),
      }));
      if (selectedCategoryId === catId) {
        setSelectedCategoryId(null);
      }
    },
    [persistState, selectedCategoryId]
  );

  // Interactive Quiz Handlers using the currently adapted language pair
  const startCategoryQuiz = useCallback(
    (category: LanguageCategory, activeSentences: LanguageSentence[]) => {
      const questions = buildCategoryQuiz(
        { ...category, sentences: activeSentences },
        6,
        nativeLang,
        {
          wordOrderTpl: ui.quizWordOrderPromptTpl,
          multiChoiceTpl: ui.quizMultiChoicePromptTpl,
        }
      );
      if (questions.length === 0) return;
      setQuizQuestions(questions);
      setQuizIndex(0);
      setQuizScore(0);
      setQuizFinished(false);
      setSelectedMcOption(null);
      setSelectedWordIndices([]);
      setQuizAnswerChecked(false);
      setQuizCurrentCorrect(false);
      setQuizActive(true);
    },
    [nativeLang, ui.quizWordOrderPromptTpl, ui.quizMultiChoicePromptTpl]
  );

  const currentQuizQuestion = quizQuestions[quizIndex] || null;

  const builtWordOrderAnswer = useMemo(() => {
    if (!currentQuizQuestion?.shuffledWords) return '';
    const useNoSpaces =
      !currentQuizQuestion.correctAnswer.includes(' ') && currentQuizQuestion.shuffledWords.length >= 3;
    return selectedWordIndices
      .map((idx) => currentQuizQuestion.shuffledWords![idx])
      .join(useNoSpaces ? '' : ' ');
  }, [currentQuizQuestion, selectedWordIndices]);

  const handleCheckQuizAnswer = useCallback(() => {
    if (!currentQuizQuestion || quizAnswerChecked) return;
    let isRight = false;
    if (currentQuizQuestion.type === 'multiple_choice') {
      isRight = selectedMcOption === currentQuizQuestion.correctAnswer;
    } else {
      isRight =
        builtWordOrderAnswer.trim().toLowerCase() ===
        currentQuizQuestion.correctAnswer.trim().toLowerCase();
    }
    setQuizAnswerChecked(true);
    setQuizCurrentCorrect(isRight);
    if (isRight) {
      setQuizScore((s) => s + 1);
    }
  }, [currentQuizQuestion, quizAnswerChecked, selectedMcOption, builtWordOrderAnswer]);

  const handleNextQuizQuestion = useCallback(() => {
    if (quizIndex + 1 >= quizQuestions.length) {
      setQuizFinished(true);
      if (selectedCategory) {
        const passedQuiz = quizScore >= Math.max(1, Math.ceil(quizQuestions.length * 0.5));
        const quizCompletionKey = `quiz_pass_${selectedCategory.id}_lvl_${activeLevelNumber}`;
        if (passedQuiz) {
          const { newlyEarnedCert } = buildLevelCompletionUpdate(
            state,
            quizCompletionKey,
            activeLevelNumber
          );
          if (newlyEarnedCert) {
            setJustUnlockedCert(newlyEarnedCert);
          }
        }
        persistState((prev) => {
          const updatedScores: LanguageSecretsUserState = {
            ...prev,
            quizBestScores: {
              ...prev.quizBestScores,
              [selectedCategory.id]: Math.max(prev.quizBestScores[selectedCategory.id] || 0, quizScore),
            },
          };
          if (!passedQuiz) return updatedScores;
          return buildLevelCompletionUpdate(updatedScores, quizCompletionKey, activeLevelNumber)
            .nextState;
        });
      }
      return;
    }
    setQuizIndex((i) => i + 1);
    setSelectedMcOption(null);
    setSelectedWordIndices([]);
    setQuizAnswerChecked(false);
    setQuizCurrentCorrect(false);
  }, [
    quizIndex,
    quizQuestions.length,
    selectedCategory,
    quizScore,
    persistState,
    activeLevelNumber,
    buildLevelCompletionUpdate,
    state,
  ]);

  if (!isOpen) return null;

  const renderDialogueTurn = (
    turn: DialogueTurn,
    parentSentence: LanguageSentence,
    turnIndex: number
  ) => {
    const isPlayingNormal = speakingSentenceId === turn.id && speakingMode === 'normal';
    const isPlayingSlow = speakingSentenceId === turn.id && speakingMode === 'slow';
    const isRecording = recordingSentenceId === turn.id;
    const isEvaluating = evaluatingSentenceId === turn.id;
    const turnBestScore = state.pronunciationScores[turn.id];
    const turnFeedback = pronunciationFeedbackMap[turn.id];
    const turnErrText = pronunciationErrorMap[turn.id];

    const roleLabel =
      turn.role === 'question'
        ? ui.questionBadge
        : turn.role === 'alt_answer'
        ? ui.altAnswerBadge
        : ui.answerBadge;

    const frameClass =
      turn.role === 'question'
        ? 'bg-blue-50/45 dark:bg-blue-950/20 border-blue-200/80 dark:border-blue-800/50'
        : turn.role === 'alt_answer'
        ? 'bg-amber-50/35 dark:bg-amber-950/15 border-amber-200/75 dark:border-amber-800/45'
        : 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-800/50';

    const roleTextClass =
      turn.role === 'question'
        ? 'text-blue-700 dark:text-blue-300'
        : turn.role === 'alt_answer'
        ? 'text-amber-700 dark:text-amber-300'
        : 'text-emerald-700 dark:text-emerald-300';

    const turnSentenceProxy: LanguageSentence = {
      ...parentSentence,
      id: turn.id,
      english: turn.english,
      arabicMeaning: turn.arabicMeaning,
      arabicPhonetic: turn.arabicPhonetic,
      pronunciationTip: turn.pronunciationTip,
      spellingAndGrammar: turn.spellingAndGrammar,
    };

    return (
      <div key={turn.id} className={`rounded-xl border p-3.5 sm:p-4 space-y-2.5 ${frameClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <span className={`tabular-nums ${roleTextClass}`}>
              {turnIndex + 1}. {roleLabel}
            </span>
          </div>
          {typeof turnBestScore === 'number' && (
            <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
              {turnBestScore} / 10
            </span>
          )}
        </div>

        {/* Target Sentence */}
        <div
          dir={isTargetRtl ? 'rtl' : 'ltr'}
          className={`${
            isTargetRtl ? 'text-right' : 'text-left'
          } font-['Plus_Jakarta_Sans',sans-serif] text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug`}
        >
          {turn.english}
        </div>

        {/* Meaning in User's Native Language */}
        <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
          {turn.arabicMeaning}
        </div>

        {/* Phonetic Pronunciation in Native Script */}
        <div className="rounded-lg bg-white/85 dark:bg-slate-900/70 border border-sky-200/80 dark:border-sky-800/60 px-3 py-2">
          <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300 mb-0.5">
            {ui.phoneticLabel}
          </div>
          <div className="text-sm font-extrabold text-sky-950 dark:text-sky-100 leading-relaxed">
            {turn.arabicPhonetic}
          </div>
        </div>

        {/* Tip & Grammar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div className="rounded-lg bg-white/75 dark:bg-slate-900/55 border border-amber-200/70 dark:border-amber-800/45 px-3 py-2">
            <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 mb-0.5">
              {ui.tipLabel}
            </div>
            <p className="text-xs font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
              {turn.pronunciationTip}
            </p>
          </div>
          <div className="rounded-lg bg-white/75 dark:bg-slate-900/55 border border-slate-200/80 dark:border-slate-700/70 px-3 py-2">
            <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              {ui.grammarLabel}
            </div>
            <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
              {turn.spellingAndGrammar}
            </p>
          </div>
        </div>

        {/* Turn Audio & Mic Controls */}
        <div className="flex flex-wrap items-center gap-2 pt-1.5">
          <button
            type="button"
            onClick={() => void handleSpeakSentence(turn.id, turn.english, false)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              isPlayingNormal
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/40'
            }`}
          >
            {isPlayingNormal ? <Pause className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{isPlayingNormal ? ui.stop : ui.listenClear}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleSpeakSentence(turn.id, turn.english, true)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              isPlayingSlow
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {isPlayingSlow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{ui.listenSlow}</span>
          </button>

          {lastPlayedSentence?.id === turn.id && (
            <button
              type="button"
              onClick={() =>
                void handleSpeakSentence(turn.id, turn.english, lastPlayedSentence.slow)
              }
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{ui.replay}</span>
            </button>
          )}

          <button
            type="button"
            disabled={isEvaluating}
            onClick={() => void startSentenceRecording(turnSentenceProxy)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ms-auto ${
              isRecording
                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs disabled:opacity-60'
            }`}
          >
            {isEvaluating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{ui.evaluating}</span>
              </>
            ) : isRecording ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                <span className="tabular-nums">
                  {ui.stop} ({recordingSeconds}s)
                </span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5" />
                <span>{ui.recordScore}</span>
              </>
            )}
          </button>
        </div>

        {turnErrText && (
          <div className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-300">
            {turnErrText}
          </div>
        )}

        {turnFeedback && (
          <div className="rounded-xl bg-emerald-50/85 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  {targetSpec.nativeName} · {ui.pronunciationScoreLabel}
                </span>
              </div>
              <div className="text-base font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                {turnFeedback.score} / 10
              </div>
            </div>

            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span className="font-bold text-slate-900 dark:text-white">
                {ui.detectedSpeechLabel}{' '}
              </span>
              <span dir={isTargetRtl ? 'rtl' : 'ltr'} className="font-mono">
                {turnFeedback.spokenTranscript}
              </span>
            </div>

            <p className="text-xs font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
              {turnFeedback.overallFeedback}
            </p>

            {turnFeedback.correctedPhonetic && (
              <div className="text-xs font-bold text-sky-800 dark:text-sky-200 bg-white/80 dark:bg-slate-900/60 rounded-lg px-2.5 py-1.5 border border-sky-200/70 dark:border-sky-800/60">
                {ui.phoneticLabel} {turnFeedback.correctedPhonetic}
              </div>
            )}

            {Array.isArray(turnFeedback.mistakes) && turnFeedback.mistakes.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {turnFeedback.mistakes.map((m, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-2 text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center gap-2 font-bold">
                      <span dir={isTargetRtl ? 'rtl' : 'ltr'} className="text-slate-900 dark:text-white">
                        {m.word}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-rose-600 dark:text-rose-400">{m.whatYouSaid}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-sky-700 dark:text-sky-300">{m.arabicPhoneticTip}</span>
                    </div>
                    <div className="text-slate-700 dark:text-slate-300">{m.correctWay}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
              {turnFeedback.encouragement}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderSentenceCard = (sentence: LanguageSentence, categoryBadge?: string) => {
    const isFav = state.favorites.includes(sentence.id);
    const isPracticed = state.practicedIds.includes(sentence.id);
    const bestScore = state.pronunciationScores[sentence.id];
    const isRecording = recordingSentenceId === sentence.id;
    const isEvaluating = evaluatingSentenceId === sentence.id;
    const isPlayingNormal = speakingSentenceId === sentence.id && speakingMode === 'normal';
    const isPlayingSlow = speakingSentenceId === sentence.id && speakingMode === 'slow';
    const isPlayingFull = playingDialogueId === sentence.id;
    const feedback = pronunciationFeedbackMap[sentence.id];
    const errText = pronunciationErrorMap[sentence.id];
    const levelInfo = LEVEL_META[sentence.level] || LEVEL_META.beginner;
    const sentLevelNum = inferSentenceLevelNumber(
      sentence,
      selectedCategory?.id || sentence.categoryId
    );
    const sentLevelTitle = getLocalizedLevelTitleFromUi(ui, sentLevelNum);
    const resolvedDomainObj = allCategories.find((c) => c.id === sentence.categoryId);
    const resolvedDomainBadge =
      categoryBadge || (resolvedDomainObj ? getCategoryDisplayMeta(resolvedDomainObj).title : undefined);

    const hasDialogue = Array.isArray(sentence.dialogue) && sentence.dialogue.length > 0;
    const matchedSection =
      sentence.sectionId && (selectedCategory?.sections || resolvedDomainObj?.sections)
        ? (selectedCategory?.sections || resolvedDomainObj?.sections || []).find(
            (sec) => sec.id === sentence.sectionId
          )
        : null;
    const sectionLabel = matchedSection
      ? getSectionDisplayMeta(matchedSection).title
      : sentence.sectionId
      ? localizedMeta[`sec_${sentence.sectionId}`]?.title ||
        (nativeLang === 'ar' ? sentence.sectionTitleAr : sentence.sectionTitleEn)
      : undefined;

    return (
      <div
        key={sentence.id}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs transition-colors"
      >
        {/* Top Metadata Strip + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="text-indigo-700 dark:text-indigo-300 font-black">
              {sentLevelTitle}
            </span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span className={levelInfo.badgeClass}>
              {getLocalizedTierLabel(ui, sentence.level)}
            </span>
            {resolvedDomainBadge && (
              <>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-blue-600 dark:text-blue-400">{resolvedDomainBadge}</span>
              </>
            )}
            {sectionLabel && (
              <>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-slate-600 dark:text-slate-300">{sectionLabel}</span>
              </>
            )}
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span className="text-slate-500 dark:text-slate-400">{targetSpec.nativeName}</span>
            {typeof bestScore === 'number' && (
              <>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {bestScore} / 10
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {hasDialogue && (
              <button
                type="button"
                onClick={() => void handlePlayFullDialogue(sentence)}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                  isPlayingFull
                    ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                    : 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40'
                }`}
              >
                {isPlayingFull ? (
                  <Square className="w-3 h-3 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>{isPlayingFull ? ui.stopDialogue : ui.playFullDialogue}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => togglePracticed(sentence)}
              title={ui.markDone}
              className={`min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                isPracticed
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isPracticed ? ui.doneLabel : ui.markDone}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(sentence.id)}
              title={ui.favoritesTab}
              className={`min-h-[36px] min-w-[36px] p-2 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                isFav
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {hasDialogue ? (
          <div className="space-y-3">
            {sentence.dialogue!.map((turn, ti) => renderDialogueTurn(turn, sentence, ti))}
          </div>
        ) : (
          <>
            {/* 1. Target Language Sentence */}
            <div
              dir={isTargetRtl ? 'rtl' : 'ltr'}
              className={`${
                isTargetRtl ? 'text-right' : 'text-left'
              } font-['Plus_Jakarta_Sans',sans-serif] text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug mb-2`}
            >
              {sentence.english}
            </div>

            {/* 2. Meaning in User's Native Language */}
            <div className="text-sm sm:text-base font-bold text-slate-700 dark:text-slate-200 mb-3">
              {sentence.arabicMeaning}
            </div>

            {/* 3. Phonetic Pronunciation in User's Native Script */}
            <div className="rounded-xl bg-sky-50/80 dark:bg-sky-950/35 border border-sky-200/80 dark:border-sky-800/60 px-3.5 py-2.5 mb-2.5">
              <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300 mb-0.5">
                {ui.phoneticLabel}
              </div>
              <div className="text-sm sm:text-base font-extrabold text-sky-950 dark:text-sky-100 leading-relaxed">
                {sentence.arabicPhonetic}
              </div>
            </div>

            {/* 4 & 5. Pronunciation Tip & Grammar/Spelling in Native Language */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-3.5">
              <div className="rounded-xl bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 px-3 py-2.5">
                <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 mb-0.5">
                  {ui.tipLabel}
                </div>
                <p className="text-xs sm:text-[13px] font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
                  {sentence.pronunciationTip}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 px-3 py-2.5">
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
                  {ui.grammarLabel}
                </div>
                <p className="text-xs sm:text-[13px] font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {sentence.spellingAndGrammar}
                </p>
              </div>
            </div>

            {/* Audio & Microphone Action Row */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => void handleSpeakSentence(sentence.id, sentence.english, false)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  isPlayingNormal
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/40'
                }`}
              >
                {isPlayingNormal ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isPlayingNormal ? ui.stop : ui.listenClear}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleSpeakSentence(sentence.id, sentence.english, true)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  isPlayingSlow
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {isPlayingSlow ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{ui.listenSlow}</span>
              </button>

              {lastPlayedSentence?.id === sentence.id && (
                <button
                  type="button"
                  onClick={() =>
                    void handleSpeakSentence(sentence.id, sentence.english, lastPlayedSentence.slow)
                  }
                  className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{ui.replay}</span>
                </button>
              )}

              <button
                type="button"
                disabled={isEvaluating}
                onClick={() => void startSentenceRecording(sentence)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ms-auto ${
                  isRecording
                    ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs disabled:opacity-60'
                }`}
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{ui.evaluating}</span>
                  </>
                ) : isRecording ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span className="tabular-nums">
                      {ui.stop} ({recordingSeconds}s)
                    </span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>{ui.recordScore}</span>
                  </>
                )}
              </button>
            </div>

            {errText && (
              <div className="mt-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs font-bold text-rose-700 dark:text-rose-300">
                {errText}
              </div>
            )}

            {feedback && (
              <div className="mt-3 rounded-xl bg-emerald-50/75 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {targetSpec.nativeName} · {ui.pronunciationScoreLabel}
                    </span>
                  </div>
                  <div className="text-lg font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {feedback.score} / 10
                  </div>
                </div>

                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {ui.detectedSpeechLabel}{' '}
                  </span>
                  <span dir={isTargetRtl ? 'rtl' : 'ltr'} className="font-mono">
                    {feedback.spokenTranscript}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                  {feedback.overallFeedback}
                </p>

                {feedback.correctedPhonetic && (
                  <div className="text-xs font-bold text-sky-800 dark:text-sky-200 bg-white/80 dark:bg-slate-900/60 rounded-lg px-3 py-2 border border-sky-200/70 dark:border-sky-800/60">
                    {ui.phoneticLabel} {feedback.correctedPhonetic}
                  </div>
                )}

                {Array.isArray(feedback.mistakes) && feedback.mistakes.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {feedback.mistakes.map((m, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-2.5 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center gap-2 font-bold">
                          <span dir={isTargetRtl ? 'rtl' : 'ltr'} className="text-slate-900 dark:text-white">
                            {m.word}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-rose-600 dark:text-rose-400">{m.whatYouSaid}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-sky-700 dark:text-sky-300">{m.arabicPhoneticTip}</span>
                        </div>
                        <div className="text-slate-700 dark:text-slate-300">{m.correctWay}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
                  {feedback.encouragement}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-0 sm:p-4"
    >
      <div
        dir={isNativeRtl ? 'rtl' : 'ltr'}
        className="relative flex flex-col w-full h-full sm:h-[92vh] sm:max-w-6xl bg-[#f4f7fc] dark:bg-slate-950 sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
      >
        {/* Top Modal Header + Segmented Navigation */}
        <div className="shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                {ui.title}
              </h2>
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {nativeSpec.nativeName} → {targetSpec.nativeName} · {totalSentenceCount}+{' '}
                {ui.phrasesWord} · {ui.unlimitedBadge} · {allCategories.length} {ui.domainsWord}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Segmented Mode Tabs */}
            <div className="flex flex-wrap items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 gap-1">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('categories');
                  setQuizActive(false);
                }}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'categories'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{ui.domainsTab}</span>
              </button>

              <button
                type="button"
                data-testid="peoples-tab-numbers"
                onClick={() => {
                  setActiveTab('numbers');
                  setQuizActive(false);
                }}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'numbers'
                    ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Hash className="w-3.5 h-3.5" />
                <span>{ui.numbersTab}</span>
              </button>

              <button
                type="button"
                data-testid="peoples-tab-suggest"
                onClick={() => {
                  setActiveTab('suggest');
                  setQuizActive(false);
                }}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'suggest'
                    ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{ui.suggestTab}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('voice-lab');
                  setQuizActive(false);
                }}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'voice-lab'
                    ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{ui.voiceLabTab}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('favorites');
                  setQuizActive(false);
                }}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'favorites'
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                <span className="tabular-nums">
                  {ui.favoritesTab} ({state.favorites.length})
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* === DUAL GLOBAL LANGUAGE PICKER BAR (Persistent across all 74+ World Languages) === */}
        <div className="shrink-0 bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
            {/* Native Language Picker */}
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-extrabold text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>{ui.nativeLangLabel}</span>
              </label>
              <select
                data-testid="secrets-native-lang-select"
                value={nativeLang}
                onChange={(e) => handleSelectNativeLang(e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {WORLD_LANGUAGES.map((lang) => (
                  <option key={`nat-${lang.code}`} value={lang.code}>
                    {formatWorldLanguageOptionLabel(lang, nativeLang)}
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Swap Languages Button */}
            <button
              type="button"
              onClick={handleSwapLanguages}
              title={ui.swapLangsTip}
              aria-label={ui.swapLangsTip}
              className="min-h-[40px] min-w-[40px] px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-blue-600 dark:text-blue-400 flex items-center justify-center transition-colors cursor-pointer self-center sm:self-end shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            {/* Target Language Picker */}
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-extrabold text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{ui.targetLangLabel}</span>
              </label>
              <select
                data-testid="secrets-target-lang-select"
                value={targetLang}
                onChange={(e) => handleSelectTargetLang(e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-400/80 dark:border-emerald-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                {WORLD_LANGUAGES.map((lang) => (
                  <option key={`tgt-${lang.code}`} value={lang.code}>
                    {formatWorldLanguageOptionLabel(lang, nativeLang)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Main Scrollable Content Area */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
          {isWaitingForFullUiTranslation ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 p-8 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-7 h-7 animate-spin text-blue-600 dark:text-blue-400" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {nativeSpec.nativeName} · {ui.adaptingInterfaceText}
              </p>
            </div>
          ) : (
            <>
          {/* === TAB: UNLIMITED NUMBERS === */}
          {activeTab === 'numbers' && (
            <PeoplesNumbersPanel
              nativeLang={nativeLang}
              targetLang={targetLang}
              ui={ui}
              userId={userId}
              activeLevelNumber={activeLevelNumber}
              unlockedMaxLevel={unlockedMaxLevel}
              onChangeLevelNumber={(lvl) => {
                if (lvl <= unlockedMaxLevel) {
                  persistState((prev) => ({ ...prev, activeLevelNumber: lvl }));
                }
              }}
              numbersFeed={librarySnapshot.numbersFeed}
              onNumberSaved={(result: NumberTranslationResult) => {
                setLibrarySnapshot((prev) => ({
                  ...prev,
                  numbersFeed: [result, ...prev.numbersFeed.filter((n) => n.id !== result.id)],
                  permanentSentences: result.sentence
                    ? [
                        ...prev.permanentSentences,
                        ...prev.permanentSentences.some((p) => p.id === result.sentence!.id)
                          ? []
                          : [result.sentence],
                      ]
                    : prev.permanentSentences,
                }));
              }}
              onSpeakText={(id, text, slow) => handleSpeakSentence(id, text, slow)}
              speakingId={speakingSentenceId}
              speakingMode={speakingMode}
              onStartRecording={(s) => startSentenceRecording(s)}
              recordingId={recordingSentenceId}
              evaluatingId={evaluatingSentenceId}
              recordingSeconds={recordingSeconds}
              pronunciationFeedbackMap={pronunciationFeedbackMap}
              pronunciationScores={state.pronunciationScores}
              renderSentenceCard={renderSentenceCard}
            />
          )}

          {/* === TAB: ADD YOUR SENTENCE === */}
          {activeTab === 'suggest' && (
            <PeoplesSuggestPanel
              nativeLang={nativeLang}
              targetLang={targetLang}
              ui={ui}
              activeLevelNumber={activeLevelNumber}
              userId={userId}
              authorName={currentUser?.name || ui.defaultLearnerName}
              getLocalizedCategoryTitle={(catId, fallbackAr, fallbackEn) => {
                const found = allCategories.find((c) => c.id === catId);
                if (found) return getCategoryDisplayMeta(found).title;
                const loc = localizedMeta[catId];
                if (loc?.title) return loc.title;
                return nativeLang === 'ar'
                  ? fallbackAr || fallbackEn || catId
                  : fallbackEn || fallbackAr || catId;
              }}
              onSubmissionCreated={(sub, assignedCategory) => {
                setLibrarySnapshot((prev) => ({
                  ...prev,
                  dynamicCategories:
                    assignedCategory?.isDynamic &&
                    !prev.dynamicCategories.some((c) => c.id === assignedCategory.id)
                      ? [...prev.dynamicCategories, assignedCategory]
                      : prev.dynamicCategories,
                  userPendingSubmissions: [
                    sub,
                    ...prev.userPendingSubmissions.filter((s) => s.id !== sub.id),
                  ],
                }));
              }}
              renderSentenceCard={renderSentenceCard}
            />
          )}

          {/* === TAB 2: FREEFORM VOICE LAB (ALL LANGUAGES) === */}
          {activeTab === 'voice-lab' && (
            <div className="max-w-3xl mx-auto space-y-5">
              <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-5 sm:p-6 border border-slate-800 shadow-lg">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0">
                    <Mic className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black mb-1">
                      {ui.voiceLabTab} · {nativeSpec.nativeName} ↔ {targetSpec.nativeName}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {formatUiTpl(ui.voiceLabDescTpl, {
                        nativeName: nativeSpec.nativeName,
                        targetName: targetSpec.nativeName,
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={coachLoading}
                    onClick={() => void toggleCoachRecording()}
                    className={`min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-extrabold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                      coachRecording
                        ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-500/30'
                        : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-md disabled:opacity-60'
                    }`}
                  >
                    {coachRecording ? (
                      <>
                        <Square className="w-4 h-4 fill-current" />
                        <span>{ui.stopAnalyzeBtn}</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" />
                        <span>{ui.startRecordingBtn}</span>
                      </>
                    )}
                  </button>

                  <input
                    ref={coachFileInputRef}
                    type="file"
                    accept="audio/*,.mp3,.wav,.m4a,.webm,.ogg"
                    onChange={handleCoachFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={coachLoading || coachRecording}
                    onClick={() => coachFileInputRef.current?.click()}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{ui.uploadAudioBtn}</span>
                  </button>
                </div>

                {coachLoading && (
                  <div className="mt-4 flex items-center gap-2 text-sm font-bold text-cyan-300">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{ui.evaluating}</span>
                  </div>
                )}

                {coachError && (
                  <div className="mt-4 rounded-xl bg-rose-500/20 border border-rose-400/40 px-4 py-2.5 text-xs sm:text-sm font-bold text-rose-200">
                    {coachError}
                  </div>
                )}
              </div>

              {coachResult && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        {ui.detectedInAudioLabel}
                      </div>
                      <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                        “{coachResult.detectedTranscript}”
                      </div>
                    </div>
                    {typeof coachResult.score === 'number' && (
                      <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-black text-base tabular-nums">
                        {coachResult.score} / 10
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="text-xs font-bold text-blue-600 dark:text-blue-400 mb-1">
                      {targetSpec.nativeName} · {ui.naturalEverydayLabel}
                    </div>
                    <div
                      dir={isTargetRtl ? 'rtl' : 'ltr'}
                      className={`${
                        isTargetRtl ? 'text-right' : 'text-left'
                      } font-['Plus_Jakarta_Sans',sans-serif] text-xl font-extrabold text-slate-900 dark:text-white`}
                    >
                      {coachResult.naturalEnglish}
                    </div>
                    <div className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-1">
                      {coachResult.arabicMeaning}
                    </div>
                  </div>

                  <div className="rounded-xl bg-sky-50/80 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800/60 px-4 py-3">
                    <div className="text-xs font-bold text-sky-700 dark:text-sky-300 mb-0.5">
                      {ui.phoneticLabel}
                    </div>
                    <div className="text-base font-extrabold text-sky-950 dark:text-sky-100">
                      {coachResult.arabicPhonetic}
                    </div>
                  </div>

                  {coachResult.formalEnglish && coachResult.formalEnglish !== coachResult.naturalEnglish && (
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs sm:text-sm">
                      <span className="font-bold text-slate-600 dark:text-slate-300">
                        {ui.formalAltLabel}{' '}
                      </span>
                      <span dir={isTargetRtl ? 'rtl' : 'ltr'} className="font-bold text-slate-900 dark:text-white">
                        {coachResult.formalEnglish}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 px-3.5 py-2.5 text-xs sm:text-sm">
                      <div className="font-bold text-amber-800 dark:text-amber-300 mb-1">
                        {ui.tipLabel}
                      </div>
                      <p className="text-slate-800 dark:text-slate-200">{coachResult.pronunciationTip}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs sm:text-sm">
                      <div className="font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {ui.grammarLabel}
                      </div>
                      <p className="text-slate-800 dark:text-slate-200">
                        {coachResult.spellingAndGrammar}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-950 dark:text-emerald-100">
                    {coachResult.correctionNotes}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        void handleSpeakSentence('voice_coach_res', coachResult.naturalEnglish, false)
                      }
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{ui.listenClear}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void handleSpeakSentence('voice_coach_res', coachResult.naturalEnglish, true)
                      }
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      <span>{ui.listenSlow}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === TAB 3: FAVORITES === */}
          {activeTab === 'favorites' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {ui.favoritesTab} · {nativeSpec.nativeName} → {targetSpec.nativeName}
                </h3>
              </div>

              {favoriteEntries.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center">
                  <Heart className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <h4 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-1">
                    {ui.noFavoritesYet}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveTab('categories')}
                    className="mt-3 min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    {ui.backToDomains}
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {favoriteEntries.map(({ sentence, category }) =>
                    renderSentenceCard(sentence, getCategoryDisplayMeta(category).title)
                  )}
                </div>
              )}
            </div>
          )}

          {/* === TAB 1: CATEGORIES OVERVIEW & DETAIL === */}
          {activeTab === 'categories' && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-blue-200 dark:border-blue-800/80 p-3.5 sm:p-4 shadow-sm space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Search className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>{ui.searchHeading}</span>
                </label>
                {aiSearchLoading && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 dark:text-cyan-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{ui.translatingSavingText}</span>
                  </span>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                  <input
                    type="text"
                    data-testid="peoples-smart-search-input"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSmartSearchNotice(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchQuery.trim()) {
                        void handleAiSearchTranslate();
                      }
                    }}
                    placeholder={ui.searchPlaceholder}
                    className="w-full min-h-[46px] ps-10 pe-9 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setAiSearchResults([]);
                        setAiSearchError(null);
                        setSmartSearchNotice(null);
                      }}
                      className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {searchQuery.trim() && (
                  <button
                    type="button"
                    disabled={aiSearchLoading}
                    onClick={() => void handleAiSearchTranslate()}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    {aiSearchLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Wand2 className="w-4 h-4" />
                    )}
                    <span>{ui.aiPracticeBtn}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Global Smart Search Results when typing in Search Box */}
          {activeTab === 'categories' && searchQuery.trim() ? (
            <div className="space-y-4">
              {smartSearchNotice && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{smartSearchNotice}</span>
                </div>
              )}

              {aiSearchError && (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-4 py-2.5 text-xs font-bold text-amber-800 dark:text-amber-200">
                  {aiSearchError}
                </div>
              )}

              {aiSearchResults.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-black text-cyan-700 dark:text-cyan-300 flex items-center gap-2">
                    <Wand2 className="w-4 h-4" />
                    <span>{ui.aiPracticeBtn}</span>
                  </h4>
                  {aiSearchResults.map((s) => renderSentenceCard(s))}
                </div>
              )}

              <div className="space-y-3">
                <h4 className="text-sm font-black text-slate-800 dark:text-slate-200 tabular-nums">
                  {formatUiTpl(ui.searchResultsAllLevelsTpl, { count: localSearchResults.length })}
                </h4>
                {localSearchResults.length === 0 ? (
                  aiSearchLoading ? (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex items-center justify-center gap-3 text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>
                        {formatUiTpl(ui.translatingQueryWaitTpl, {
                          query: searchQuery.trim(),
                          targetName: targetSpec.nativeName,
                        })}
                      </span>
                    </div>
                  ) : aiSearchResults.length === 0 ? (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-3">
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-bold">
                        {formatUiTpl(ui.searchTapGenerateTpl, { query: searchQuery.trim() })}
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleAiSearchTranslate()}
                        className="min-h-[42px] px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Wand2 className="w-4 h-4" />
                        <span>{ui.aiPracticeBtn}</span>
                      </button>
                    </div>
                  ) : null
                ) : (
                  localSearchResults.map(({ sentence, category }) =>
                    renderSentenceCard(sentence, getCategoryDisplayMeta(category).title)
                  )
                )}
              </div>
            </div>
          ) : activeTab === 'categories' && !selectedCategory && (
            <>
              {/* Hero Welcome Card */}
              <div className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-lg">
                <img
                  src={LANGUAGE_SECRETS_HERO_IMAGE}
                  alt={ui.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-30"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-blue-950/75" />

                <div className="relative z-10 p-5 sm:p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="max-w-2xl">
                      <h3 className="text-xl sm:text-2xl font-black tracking-tight mb-1.5">
                        {formatUiTpl(ui.heroHeadingTpl, {
                          title: ui.title,
                          levelTitle: activeLevelTitle,
                          targetName: targetSpec.nativeName,
                          nativeName: nativeSpec.nativeName,
                        })}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {ui.heroDesc}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start">
                      <button
                        type="button"
                        data-testid="peoples-certificates-btn"
                        onClick={() => setShowCertificatesModal(true)}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-black flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Award className="w-4 h-4 text-amber-300" />
                        <span className="tabular-nums">
                          {ui.certificatesBtn} ({earnedCertificates.length})
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowAddCategory((v) => !v)}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-black flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <FolderPlus className="w-4 h-4" />
                        <span>{ui.addDomainBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Newly Unlocked Level & Certificate Celebration Banner */}
              {justUnlockedCert && (
                <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-cyan-600 text-white p-4 sm:p-5 shadow-md flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <Trophy className="w-6 h-6 text-amber-200" />
                    </div>
                    <div>
                      <div className="text-sm sm:text-base font-black">{ui.unlockedBanner}</div>
                      <div className="text-xs sm:text-sm text-emerald-50 font-bold">
                        {formatUiTpl(ui.completionBadgeTpl, {
                          n: justUnlockedCert.levelNumber,
                          levelTitle: getLocalizedLevelTitleFromUi(ui, justUnlockedCert.levelNumber),
                        })}{' '}
                        · {getLocalizedLevelTitleFromUi(ui, justUnlockedCert.levelNumber + 1)}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCertificate(justUnlockedCert);
                        setShowCertificatesModal(true);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white text-slate-950 text-xs font-black cursor-pointer whitespace-nowrap"
                    >
                      {ui.certificatesBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextLvl = justUnlockedCert.levelNumber + 1;
                        persistState((prev) => ({ ...prev, activeLevelNumber: nextLvl }));
                        setJustUnlockedCert(null);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer whitespace-nowrap"
                    >
                      {formatUiTpl(ui.goToNextLevelTpl, {
                        levelTitle: getLocalizedLevelTitleFromUi(
                          ui,
                          justUnlockedCert.levelNumber + 1
                        ),
                      })}
                    </button>
                    <button
                      type="button"
                      onClick={() => setJustUnlockedCert(null)}
                      className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Progressive Infinite Numbered Levels Strip (Level 1 -> Level 10 -> ∞) */}
              <div
                data-testid="peoples-levels-strip"
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3.5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                      {ui.levelsLabel}
                    </span>
                  </div>
                  <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums">
                    {activeLevelTitle} · {activeLevelCompletedIds.length} /{' '}
                    {activeLevelMeta.targetCount} ({activeLevelProgressPct}%)
                  </div>
                </div>

                {/* Progress Bar for Current Active Level */}
                <div className="space-y-1.5">
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all duration-300"
                      style={{ width: `${activeLevelProgressPct}%` }}
                    />
                  </div>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {activeLevelSubtitle}
                  </p>
                </div>

                {/* Scrollable Level Selector Pills (1..10+∞) */}
                <div className="flex flex-wrap items-center gap-2">
                  {Array.from(
                    { length: Math.max(10, unlockedMaxLevel + 2) },
                    (_, idx) => idx + 1
                  ).map((lvlNum) => {
                    const isUnlocked = lvlNum <= unlockedMaxLevel;
                    const isActive = lvlNum === activeLevelNumber;
                    const isCompleted = earnedCertificates.some((c) => c.levelNumber === lvlNum);

                    return (
                      <button
                        key={`lvl-pill-${lvlNum}`}
                        type="button"
                        data-testid={`peoples-level-btn-${lvlNum}`}
                        onClick={() => {
                          if (!isUnlocked) {
                            setLockedLevelNotice(lvlNum);
                            return;
                          }
                          setLockedLevelNotice(null);
                          persistState((prev) => ({ ...prev, activeLevelNumber: lvlNum }));
                        }}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition-all whitespace-nowrap ${
                          isActive
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs cursor-pointer'
                            : isUnlocked
                            ? 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-indigo-400 cursor-pointer'
                            : 'bg-slate-100/70 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 border-slate-200/70 dark:border-slate-800 cursor-not-allowed'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : isUnlocked ? (
                          <Unlock className="w-3.5 h-3.5 shrink-0 opacity-75" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 shrink-0 opacity-75" />
                        )}
                        <span>{getLocalizedLevelTitleFromUi(ui, lvlNum)}</span>
                      </button>
                    );
                  })}
                </div>

                {lockedLevelNotice !== null && (
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3.5 py-2 text-xs font-bold text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2">
                    <span>
                      {formatUiTpl(ui.lockedLevelMsgTpl, {
                        lockedTitle: getLocalizedLevelTitleFromUi(ui, lockedLevelNotice),
                        hint: ui.lockedLevelHint,
                        remaining: Math.max(
                          0,
                          activeLevelMeta.targetCount - activeLevelCompletedIds.length
                        ),
                        activeTitle: activeLevelTitle,
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLockedLevelNotice(null)}
                      className="text-amber-700 dark:text-amber-300 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Inline Create Custom Category Panel */}
              {showAddCategory && (
                <form
                  onSubmit={handleCreateCustomCategory}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700/70 p-4 sm:p-5 space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>
                        {ui.addDomainBtn} · {nativeSpec.nativeName} → {targetSpec.nativeName}
                      </span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowAddCategory(false)}
                      className="text-xs font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
                    >
                      {ui.cancelBtn}
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder={ui.createDomainPlaceholder}
                      className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={creatingCategory || !newCategoryName.trim()}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                    >
                      {creatingCategory ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{ui.generatingDomainBtn}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          <span>{ui.createDomainBtn}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {createCategoryError && (
                    <p className="text-xs font-bold text-rose-600 dark:text-rose-400">
                      {createCategoryError}
                    </p>
                  )}
                </form>
              )}

              {/* Overview Main Content */}
                  {/* Level Selector Bar */}
                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                        {ui.savedLevelLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {(['all', 'zero', 'beginner', 'intermediate', 'advanced'] as Array<
                        LanguageLevel | 'all'
                      >).map((lvlId) => {
                        const active = state.selectedLevel === lvlId;
                        return (
                          <button
                            key={lvlId}
                            type="button"
                            onClick={() =>
                              persistState((prev) => ({ ...prev, selectedLevel: lvlId }))
                            }
                            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {getLocalizedTierLabel(ui, lvlId)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sentence of the Day */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-amber-700 dark:text-amber-300">
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {ui.sentenceOfDay} ·{' '}
                          {getCategoryDisplayMeta(baseSentenceOfTheDay.category).title}
                        </span>
                      </div>
                      {adaptingDaily && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>{targetSpec.nativeName}</span>
                        </span>
                      )}
                    </div>
                    {activeDailySentence ? (
                      renderSentenceCard(
                        activeDailySentence,
                        getCategoryDisplayMeta(baseSentenceOfTheDay.category).title
                      )
                    ) : (
                      <div className="rounded-2xl border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 p-5 flex items-center gap-3 text-xs sm:text-sm font-bold text-blue-700 dark:text-blue-300">
                        <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                        <span>{ui.adaptingDailyText}</span>
                      </div>
                    )}
                  </div>

                  {/* Pure Domain Categories Grid + Numbers Card inside Active Level */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                        {formatUiTpl(ui.domainsGridHeadingTpl, {
                          levelTitle: activeLevelTitle,
                          targetName: targetSpec.nativeName,
                          unlimited: ui.unlimitedBadge,
                        })}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {/* Numbers Entry Inside EVERY Level */}
                      <div
                        data-testid="peoples-level-numbers-card"
                        onClick={() => {
                          setActiveTab('numbers');
                          setQuizActive(false);
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveTab('numbers');
                            setQuizActive(false);
                          }
                        }}
                        className="group rounded-2xl bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-900 border border-cyan-500/40 hover:border-cyan-400 text-white overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 flex items-center justify-center shrink-0">
                            <Hash className="w-6 h-6" />
                          </div>
                          <span className="text-[11px] font-black text-cyan-300">
                            {activeLevelTitle} · {ui.unlimitedBadge}
                          </span>
                        </div>
                        <div className="my-3">
                          <h4 className="text-base font-black text-white group-hover:text-cyan-300 transition-colors mb-1">
                            {ui.numbersTab} · {targetSpec.nativeName}
                          </h4>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {formatUiTpl(ui.numbersCardDescTpl, { levelTitle: activeLevelTitle })}
                          </p>
                        </div>
                        <div className="text-xs font-black text-amber-300 flex items-center justify-between pt-2 border-t border-white/10">
                          <span>
                            {
                              librarySnapshot.numbersFeed.filter(
                                (n) =>
                                  n.nativeLang === nativeLang &&
                                  n.targetLang === targetLang &&
                                  (n.levelNumber || 1) === activeLevelNumber
                              ).length
                            }{' '}
                            {ui.savedInThisLevelWord}
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 ${isNativeRtl ? 'rotate-180' : ''}`}
                          />
                        </div>
                      </div>

                      {allCategories.map((cat) => {
                        const Icon = getCategoryIcon(cat.iconName);
                        const meta = getCategoryDisplayMeta(cat);
                        const levelSentencesInCat = cat.sentences.filter(
                          (s) => inferSentenceLevelNumber(s, cat.id) === activeLevelNumber
                        );
                        const masteredInLevel = levelSentencesInCat.filter((s) =>
                          state.practicedIds.includes(s.id)
                        ).length;
                        const progressPct =
                          levelSentencesInCat.length > 0
                            ? Math.round((masteredInLevel / levelSentencesInCat.length) * 100)
                            : 0;
                        const quizBest = state.quizBestScores[cat.id];

                        return (
                          <div
                            key={cat.id}
                            onClick={() => setSelectedCategoryId(cat.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedCategoryId(cat.id);
                              }
                            }}
                            className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col"
                          >
                            <div className="relative">
                              <LanguageCategoryVisual
                                themeKey={cat.sceneTheme}
                                imageUrl={cat.imageUrl}
                                title={meta.title}
                                iconName={cat.iconName}
                                className="h-32 w-full"
                              />
                              <div className="absolute bottom-2.5 start-3 end-3 flex items-center justify-between text-white">
                                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold drop-shadow">
                                  <Icon className="w-4 h-4" />
                                  <span className="tabular-nums">
                                    {levelSentencesInCat.length} {ui.inLevelShort} {activeLevelNumber} ·{' '}
                                    {cat.sentences.length} {ui.totalWord}
                                  </span>
                                </span>
                                {cat.isCustom && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteCustomCategory(cat.id);
                                    }}
                                    title={ui.removeDomainTitle}
                                    className="p-1.5 rounded-lg bg-slate-950/60 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                              <div>
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    {meta.title}
                                  </h4>
                                  <ChevronRight
                                    className={`w-4 h-4 text-slate-400 shrink-0 ${
                                      isNativeRtl ? 'rotate-180' : ''
                                    }`}
                                  />
                                </div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                                  {meta.subtitle}
                                </p>
                              </div>

                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                                  <span>
                                    {masteredInLevel} / {levelSentencesInCat.length}
                                  </span>
                                  {typeof quizBest === 'number' && (
                                    <span className="text-amber-600 dark:text-amber-400">
                                      {quizBest}/6
                                    </span>
                                  )}
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                                    style={{ width: `${progressPct}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
            </>
          )}

          {/* === CATEGORY DETAIL & INTERACTIVE QUIZ VIEW === */}
          {activeTab === 'categories' && !searchQuery.trim() && selectedCategory && (
            <div className="space-y-5">
              {/* Category Header + Back Button + Scope Toggle + Quiz Trigger */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategoryId(null);
                      setQuizActive(false);
                    }}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {isNativeRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                    <span>{ui.backToDomains}</span>
                  </button>

                  <div>
                    <h3 className="text-base sm:text-xl font-black text-slate-900 dark:text-white">
                      {getCategoryDisplayMeta(selectedCategory).title} ·{' '}
                      <span className="text-indigo-600 dark:text-indigo-400">
                        {activeLevelTitle}
                      </span>
                    </h3>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                      {nativeSpec.nativeName} → {targetSpec.nativeName} ·{' '}
                      {filteredCategorySentences.length} {ui.shownWord} ·{' '}
                      {selectedCategorySentences.length}+ {ui.inDomainWord}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAllLevelsInCategory((v) => !v)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                      showAllLevelsInCategory
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {showAllLevelsInCategory
                      ? formatUiTpl(ui.onlyThisLevelTpl, { levelTitle: activeLevelTitle })
                      : formatUiTpl(ui.allLevelsCountTpl, {
                          count: selectedCategorySentences.length,
                        })}
                  </button>

                  <button
                    type="button"
                    disabled={!isSelectedCategoryReady}
                    onClick={() =>
                      quizActive
                        ? setQuizActive(false)
                        : startCategoryQuiz(
                            selectedCategory,
                            levelScopedSentences.length >= 4
                              ? levelScopedSentences
                              : selectedCategorySentences
                          )
                    }
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                      quizActive
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-xs'
                    }`}
                  >
                    <Trophy className="w-4 h-4" />
                    <span>{quizActive ? ui.backToPhrases : ui.startQuizBtn}</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Multilingual Adaptation Banner (blocks stale old-language cards while adapting) */}
              {!isSelectedCategoryReady && !adaptError && (
                <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 px-4 py-4 flex items-center gap-3 text-xs sm:text-sm font-bold text-blue-800 dark:text-blue-200">
                  <Loader2 className="w-5 h-5 animate-spin shrink-0 text-blue-600 dark:text-blue-400" />
                  <span>{ui.adaptingBanner}</span>
                </div>
              )}

              {adaptError && (
                <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-4 py-3 flex items-center justify-between gap-3 text-xs font-bold text-amber-800 dark:text-amber-200">
                  <span>{adaptError}</span>
                  <button
                    type="button"
                    onClick={() => void adaptSelectedCategory(selectedCategory)}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-black cursor-pointer shrink-0"
                  >
                    {ui.replay}
                  </button>
                </div>
              )}

              {/* Quiz Panel OR Sentence List (rendered only once adapted for active pair) */}
              {isSelectedCategoryReady && (quizActive ? (
                <div className="max-w-2xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
                  {quizFinished ? (
                    <div className="text-center py-4 space-y-4">
                      <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                        <Trophy className="w-8 h-8" />
                      </div>
                      <h4 className="text-xl font-black text-slate-900 dark:text-white">
                        {ui.quizTitle}
                      </h4>
                      <div className="text-3xl font-black text-blue-600 dark:text-blue-400 tabular-nums">
                        {quizScore} / {quizQuestions.length}
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            startCategoryQuiz(selectedCategory, selectedCategorySentences)
                          }
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>{ui.replay}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuizActive(false)}
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-bold cursor-pointer"
                        >
                          {ui.backToPhrases}
                        </button>
                      </div>
                    </div>
                  ) : currentQuizQuestion ? (
                    <>
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>
                          {quizIndex + 1} / {quizQuestions.length}
                        </span>
                        <span>{targetSpec.nativeName}</span>
                      </div>

                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-amber-500 transition-all"
                          style={{
                            width: `${((quizIndex + 1) / quizQuestions.length) * 100}%`,
                          }}
                        />
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-relaxed">
                          {nativeLang === 'ar' ? currentQuizQuestion.promptAr : currentQuizQuestion.promptEn}
                        </h4>
                        <button
                          type="button"
                          onClick={() =>
                            void handleSpeakSentence(
                              `quiz_${currentQuizQuestion.id}`,
                              currentQuizQuestion.sentence.english,
                              false
                            )
                          }
                          className="shrink-0 min-h-[40px] px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" />
                          <span>{ui.listenClear}</span>
                        </button>
                      </div>

                      {currentQuizQuestion.type === 'multiple_choice' && (
                        <div className="space-y-2.5">
                          {(currentQuizQuestion.options || []).map((option, idx) => {
                            const isSelected = selectedMcOption === option;
                            const isCorrectOpt = option === currentQuizQuestion.correctAnswer;
                            let btnClass =
                              'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-blue-400';
                            if (quizAnswerChecked) {
                              if (isCorrectOpt) {
                                btnClass =
                                  'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                              } else if (isSelected && !isCorrectOpt) {
                                btnClass =
                                  'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200';
                              }
                            } else if (isSelected) {
                              btnClass =
                                'bg-blue-50 dark:bg-blue-950/50 border-blue-600 text-blue-900 dark:text-blue-100';
                            }

                            return (
                              <button
                                key={idx}
                                type="button"
                                disabled={quizAnswerChecked}
                                onClick={() => setSelectedMcOption(option)}
                                dir={isTargetRtl ? 'rtl' : 'ltr'}
                                className={`w-full ${
                                  isTargetRtl ? 'text-right' : 'text-left'
                                } min-h-[48px] px-4 py-3 rounded-xl border text-sm sm:text-base font-bold transition-colors cursor-pointer ${btnClass}`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {currentQuizQuestion.type === 'word_order' && (
                        <div className="space-y-4">
                          <div
                            dir={isTargetRtl ? 'rtl' : 'ltr'}
                            className="min-h-[68px] p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-dashed border-slate-300 dark:border-slate-700 flex flex-wrap items-center gap-2"
                          >
                            {selectedWordIndices.length === 0 ? (
                              <span className="text-xs font-medium text-slate-400">
                                {ui.quizTapWordsHint}
                              </span>
                            ) : (
                              selectedWordIndices.map((wordIdx, pos) => (
                                <button
                                  key={`${wordIdx}-${pos}`}
                                  type="button"
                                  disabled={quizAnswerChecked}
                                  onClick={() =>
                                    setSelectedWordIndices((prev) =>
                                      prev.filter((_, i) => i !== pos)
                                    )
                                  }
                                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-bold cursor-pointer"
                                >
                                  {currentQuizQuestion.shuffledWords![wordIdx]}
                                </button>
                              ))
                            )}
                          </div>

                          <div dir={isTargetRtl ? 'rtl' : 'ltr'} className="flex flex-wrap gap-2">
                            {(currentQuizQuestion.shuffledWords || []).map((word, idx) => {
                              const alreadyPicked = selectedWordIndices.includes(idx);
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  disabled={quizAnswerChecked || alreadyPicked}
                                  onClick={() =>
                                    setSelectedWordIndices((prev) => [...prev, idx])
                                  }
                                  className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-sm font-bold transition-all ${
                                    alreadyPicked
                                      ? 'opacity-30 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 cursor-default'
                                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white hover:border-blue-500 cursor-pointer'
                                  }`}
                                >
                                  {word}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {quizAnswerChecked && (
                        <div
                          className={`rounded-xl border p-3.5 text-xs sm:text-sm space-y-1 ${
                            quizCurrentCorrect
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100'
                              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-100'
                          }`}
                        >
                          <div className="font-black flex items-center gap-1.5">
                            {quizCurrentCorrect ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <HelpCircle className="w-4 h-4" />
                            )}
                            <span>{quizCurrentCorrect ? '✓' : '×'}</span>
                          </div>
                          <div dir={isTargetRtl ? 'rtl' : 'ltr'} className="font-bold">
                            {currentQuizQuestion.sentence.english}
                          </div>
                          <div className="font-semibold">
                            {ui.phoneticLabel} {currentQuizQuestion.sentence.arabicPhonetic}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-2 pt-2">
                        {!quizAnswerChecked ? (
                          <button
                            type="button"
                            disabled={
                              currentQuizQuestion.type === 'multiple_choice'
                                ? !selectedMcOption
                                : selectedWordIndices.length === 0
                            }
                            onClick={handleCheckQuizAnswer}
                            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-black disabled:opacity-50 cursor-pointer"
                          >
                            {ui.checkAnswer}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleNextQuizQuestion}
                            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black cursor-pointer"
                          >
                            {quizIndex + 1 >= quizQuestions.length
                              ? ui.finishQuiz
                              : ui.nextQuestion}
                          </button>
                        )}
                      </div>
                    </>
                  ) : null}
                </div>
              ) : (
                <>
                  {/* Category Sections Filter (for multi-section categories like Home) */}
                  {selectedCategory.sections && selectedCategory.sections.length > 0 && (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedHomeSection('all')}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                            selectedHomeSection === 'all'
                              ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                          }`}
                        >
                          {ui.allSections} ({selectedCategorySentences.length})
                        </button>
                        {selectedCategory.sections.map((sec) => {
                          const secMeta = getSectionDisplayMeta(sec);
                          const active = selectedHomeSection === sec.id;
                          const secCount = selectedCategorySentences.filter(
                            (s) => s.sectionId === sec.id
                          ).length;
                          return (
                            <button
                              key={sec.id}
                              type="button"
                              onClick={() => setSelectedHomeSection(sec.id)}
                              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                                active
                                  ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                                  : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                              }`}
                            >
                              {secMeta.title} ({secCount})
                            </button>
                          );
                        })}
                      </div>
                      {selectedHomeSection !== 'all' && (
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          {
                            getSectionDisplayMeta(
                              selectedCategory.sections.find((s) => s.id === selectedHomeSection) ||
                                selectedCategory.sections[0]
                            ).subtitle
                          }
                        </p>
                      )}
                    </div>
                  )}

                  {/* Level Filter inside Category */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(['all', 'zero', 'beginner', 'intermediate', 'advanced'] as Array<
                      LanguageLevel | 'all'
                    >).map((lvlId) => {
                      const active = state.selectedLevel === lvlId;
                      const countInLevel =
                        lvlId === 'all'
                          ? sectionScopedSentences.length
                          : sectionScopedSentences.filter((s) => s.level === lvlId).length;
                      return (
                        <button
                          key={lvlId}
                          type="button"
                          onClick={() =>
                            persistState((prev) => ({ ...prev, selectedLevel: lvlId }))
                          }
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                            active
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-400'
                          }`}
                        >
                          {lvlId === 'all' ? ui.tierAllInside : getLocalizedTierLabel(ui, lvlId)} (
                          {countInLevel})
                        </button>
                      );
                    })}
                  </div>

                  {/* Category Sentences Feed (Unlimited) */}
                  <div className="space-y-3.5">
                    {filteredCategorySentences.map((sentence) => renderSentenceCard(sentence))}
                  </div>

                  {/* Endless Load More Controls + Infinite Scroll Sentinel */}
                  <div className="pt-2 space-y-3">
                    {loadMoreError && (
                      <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-4 py-2.5 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
                        <span>{loadMoreError}</span>
                        <button
                          type="button"
                          onClick={() => void handleLoadMoreSentences()}
                          className="px-3 py-1 rounded-lg bg-rose-600 text-white font-black cursor-pointer shrink-0"
                        >
                          {ui.replay}
                        </button>
                      </div>
                    )}

                    <div className="flex justify-center">
                      <button
                        type="button"
                        data-testid="peoples-show-more-btn"
                        disabled={loadingMore}
                        onClick={() => void handleLoadMoreSentences()}
                        className="min-h-[46px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-black flex items-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {loadingMore ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>{ui.loadingMoreText}</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            <span>{ui.showMoreBtn}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div ref={loadMoreSentinelRef} className="h-3" aria-hidden="true" />
                  </div>
                </>
              ))}
            </div>
          )}
            </>
          )}
        </div>
      </div>

      {/* === CERTIFICATES & LEVEL BADGES MODAL === */}
      {showCertificatesModal && (
        <div
          dir={isNativeRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-3 sm:p-6"
        >
          <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <Award className="w-6 h-6 text-amber-500" />
                <div>
                  <h4 className="text-lg font-black text-slate-900 dark:text-white">
                    {ui.certificatesBtn} · {ui.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {ui.certsSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowCertificatesModal(false);
                  setSelectedCertificate(null);
                }}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedCertificate ? (
              <div className="space-y-4">
                <div className="rounded-2xl border-4 border-amber-400 bg-gradient-to-br from-amber-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950 p-6 sm:p-8 text-center space-y-4 shadow-inner">
                  <div className="w-16 h-16 rounded-2xl bg-amber-400/20 border border-amber-400 text-amber-600 dark:text-amber-300 flex items-center justify-center mx-auto">
                    <Trophy className="w-8 h-8" />
                  </div>
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {ui.title} · {nativeSpec.nativeName} → {targetSpec.nativeName}
                  </div>
                  <h5 className="text-2xl font-black text-slate-900 dark:text-white">
                    {formatUiTpl(ui.certificateTitleTpl, {
                      n: selectedCertificate.levelNumber,
                      levelTitle: getLocalizedLevelTitleFromUi(ui, selectedCertificate.levelNumber),
                    })}
                  </h5>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {formatUiTpl(ui.awardedToTpl, {
                      name: currentUser?.name || ui.defaultLearnerName,
                    })}
                  </p>
                  <div className="inline-block px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-base font-black">
                    {formatUiTpl(ui.completionBadgeTpl, {
                      n: selectedCertificate.levelNumber,
                      levelTitle: getLocalizedLevelTitleFromUi(ui, selectedCertificate.levelNumber),
                    })}
                  </div>
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                    {new Date(selectedCertificate.earnedAt).toLocaleDateString()} ·{' '}
                    {selectedCertificate.completedCount} {ui.masteredPhrasesWord}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCertificate(null)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                  >
                    {ui.backToAllBadgesBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{ui.printCertBtn}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Array.from(
                  { length: Math.max(10, unlockedMaxLevel + 1) },
                  (_, idx) => idx + 1
                ).map((lvl) => {
                  const meta = getLevelMeta(lvl);
                  const cert = earnedCertificates.find((c) => c.levelNumber === lvl);
                  const doneCount = (levelCompletedIdsMap[lvl] || []).length;
                  const unlocked = lvl <= unlockedMaxLevel;

                  return (
                    <div
                      key={`cert-card-${lvl}`}
                      className={`rounded-2xl border p-4 space-y-2.5 ${
                        cert
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700'
                          : unlocked
                          ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                          : 'bg-slate-100/60 dark:bg-slate-900 border-slate-200/70 dark:border-slate-800 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black text-slate-900 dark:text-white">
                          {getLocalizedLevelTitleFromUi(ui, lvl)}
                        </span>
                        {cert ? (
                          <span className="text-xs font-black text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>
                              {formatUiTpl(ui.completionBadgeTpl, {
                                n: lvl,
                                levelTitle: getLocalizedLevelTitleFromUi(ui, lvl),
                              })}
                            </span>
                          </span>
                        ) : unlocked ? (
                          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                            {doneCount} / {meta.targetCount}
                          </span>
                        ) : (
                          <Lock className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {getLocalizedLevelSubtitleFromUi(ui, lvl)}
                      </p>
                      {cert && (
                        <button
                          type="button"
                          onClick={() => setSelectedCertificate(cert)}
                          className="w-full min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>{ui.viewCertBtn}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
