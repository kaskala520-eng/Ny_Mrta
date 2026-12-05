import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Crown, RotateCcw, ShieldAlert, Sparkles, Tv, X } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { HeroBanner } from './components/HeroBanner';
import { ServiceCards } from './components/ServiceCards';
import { SummaryCardsFeed } from './components/SummaryCardsFeed';
import { UploadSection } from './components/UploadSection';
import { TranslationBox } from './components/TranslationBox';
import { BottomNotificationBar } from './components/BottomNotificationBar';
import { OfflineBanner } from './components/OfflineBanner';
import { GlobalAnnouncementBar } from './components/GlobalAnnouncementBar';
import {
  AdBannerSlot,
  AdPlatformManager,
  AdPlatformRuntimeConfig,
} from './components/AdPlatformManager';
import { RoboConModal } from './components/modals/RoboConModal';
import { LanguageSecretsModal } from './components/modals/LanguageSecretsModal';
import { InteractionBookModal } from './components/modals/InteractionBookModal';
import { StudyPartnerModal } from './components/modals/StudyPartnerModal';
import { TranslateModal } from './components/modals/TranslateModal';
import { ResearchModal } from './components/modals/ResearchModal';
import { SolveModal } from './components/modals/SolveModal';
import { ConvertModal } from './components/modals/ConvertModal';
import { VoiceModal } from './components/modals/VoiceModal';
import { ImageModal } from './components/modals/ImageModal';
import { AdModal } from './components/modals/AdModal';
import { StreakRewardModal } from './components/modals/StreakRewardModal';
import { WhatsAppChatModal } from './components/modals/WhatsAppChatModal';
import { AdminDashboardModal } from './components/modals/AdminDashboardModal';
import { UserProfileModal } from './components/modals/UserProfileModal';
import {
  SubscriptionPlanSpec,
  SubscriptionsModal,
} from './components/modals/SubscriptionsModal';
import { MyFilesModal } from './components/modals/MyFilesModal';
import { AuthModal } from './components/modals/AuthModal';
import { AuthRequiredDialog } from './components/modals/AuthRequiredDialog';
import { SharedResultModal } from './components/modals/SharedResultModal';
import { METANY_LANG_CHANGED_EVENT, useLanguage } from './i18n/LanguageContext';
import { SupportedLanguage } from './i18n/translations';
import {
  CommandAuditMeta,
  DynamicPageContent,
  FileRecord,
  ServiceType,
  User,
  isLoggedInAccount,
} from './types';
import {
  KNOWUNITY_SUMMARY_CARDS,
  KnowunitySocialState,
  KnowunitySummaryCardFeedItem,
  loadKnowunitySocialState,
} from './utils/roboconKnowunityTypes';
import {
  ADMIN_NOTIFICATIONS_EVENT,
  LOCAL_USER_STORAGE_KEY as TRACKING_USER_KEY,
  fetchAdminNotificationsMerged,
  isAuthorizedAdminEmail,
  logClientCommand,
  syncUserToRegistry,
} from './utils/adminTracking';
import {
  UploadedServerFile,
  computeExpiryMeta,
  persistOrderToServerAndCloud,
  runClientAndServerAutoDeleteSweep,
  uploadFileToCloudOrServer,
} from './utils/cloudStorage';
import {
  purgeOldCorruptedQuestionsStorage,
  saveOfflineFile,
} from './utils/offlineDb';
import {
  SharedResultPayload,
  clearShareParamFromUrl,
  parseSharedResultFromUrl,
} from './utils/shareResult';
import { detectUserLocation } from './utils/userLocation';
import {
  auth,
  fetchUserAdAndVipStatusFromFirestore,
  onAuthStateChanged,
  signOutGoogleAccount,
  syncUserLocationToFirestore,
} from './firebase';

export const LOCAL_USER_STORAGE_KEY = TRACKING_USER_KEY;
export const LOCAL_PAGES_STORAGE_KEY = 'metany_local_pages';
export const LOCAL_PAGES_UPDATED_EVENT = 'metany:pages-updated';
export const USERS_UPDATED_EVENT = 'metany:users-updated';

const SECRET_ADMIN_PARAM_VALUE = 'meta-ny-secret';

function isSubscriptionExpired(user: User): boolean {
  if (user.vipPlan === 'lifetime') return false;
  if (!user.isVIP || !user.vipExpiresAt) return false;
  const expMs = new Date(user.vipExpiresAt).getTime();
  return Number.isFinite(expMs) && expMs <= Date.now();
}

function buildDefaultLocalUser(secretAdmin: boolean): User {
  const today = new Date().toISOString().split('T')[0];
  return {
    id: secretAdmin ? 'admin_secret' : 'local_user',
    name: secretAdmin ? 'مدير Meta.Ny' : 'مستخدم Meta.Ny',
    email: '',
    isAuthenticated: secretAdmin,
    isAdmin: secretAdmin,
    isVIP: false,
    hideAds: secretAdmin,
    isBanned: false,
    usageCount: 0,
    visitCount: 1,
    dailyStreak: 1,
    lastLoginDate: today,
    createdAt: today,
  };
}

function readDynamicPages(): DynamicPageContent[] {
  try {
    const raw = localStorage.getItem(LOCAL_PAGES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const { t, isRTL, setLanguage } = useLanguage();

  const [isSecretAdmin, setIsSecretAdmin] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('admin') === SECRET_ADMIN_PARAM_VALUE;
    } catch {
      return false;
    }
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('home');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [activeService, setActiveService] = useState<ServiceType | null>(null);

  // Uploaded document state shared across Hero, Upload, TranslationBox & Modals
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedServerFile, setUploadedServerFile] =
    useState<UploadedServerFile | null>(null);
  const [documentContent, setDocumentContent] = useState<string>('');
  const [translationInitialOptions, setTranslationInitialOptions] = useState<
    | {
        text: string;
        targetLang: string;
        mode: 'single' | 'dual';
      }
    | undefined
  >(undefined);

  // Knowunity summary card state
  const [selectedSummaryCard, setSelectedSummaryCard] =
    useState<KnowunitySummaryCardFeedItem | null>(null);
  const [knowunitySocialState, setKnowunitySocialState] =
    useState<KnowunitySocialState>(() => loadKnowunitySocialState());

  // Admin preview & trial simulation state
  const [isTrialSimulation, setIsTrialSimulation] = useState<boolean>(false);
  const [trialUsageCount, setTrialUsageCount] = useState<number>(0);
  const [adminNotificationBadgeCount, setAdminNotificationBadgeCount] =
    useState<number>(0);

  // Modals & UI banners
  const [authOpen, setAuthOpen] = useState<boolean>(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [authPromptOpen, setAuthPromptOpen] = useState<boolean>(false);
  const [profileOpen, setProfileOpen] = useState<boolean>(false);
  const [myFilesOpen, setMyFilesOpen] = useState<boolean>(false);
  const [subsOpen, setSubsOpen] = useState<boolean>(false);
  const [subsRenewOpen, setSubsRenewOpen] = useState<boolean>(false);
  const [adminOpen, setAdminOpen] = useState<boolean>(false);
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [studyPartnerOpen, setStudyPartnerOpen] = useState<boolean>(false);
  const [streakOpen, setStreakOpen] = useState<boolean>(false);
  const [sharedPayload, setSharedPayload] =
    useState<SharedResultPayload | null>(() => parseSharedResultFromUrl());

  const [adConfig, setAdConfig] = useState<AdPlatformRuntimeConfig | null>(null);
  const [adModalOpen, setAdModalOpen] = useState<boolean>(false);
  const adResolverRef = useRef<((allowed: boolean) => void) | null>(null);

  const [dynamicPages, setDynamicPages] = useState<DynamicPageContent[]>(() =>
    readDynamicPages()
  );
  const [inlineAlert, setInlineAlert] = useState<string | null>(null);

  const persistUser = useCallback((nextUser: User) => {
    const synced = syncUserToRegistry(nextUser);
    try {
      localStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(synced));
    } catch {
      // ignore storage quota errors
    }
    setCurrentUser(synced);
    return synced;
  }, []);

  // Boot: restore user, streak tracking, subscription expiration check, auto-delete sweep & geo-location
  useEffect(() => {
    void purgeOldCorruptedQuestionsStorage();

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    let loaded: User | null = null;

    try {
      const raw = localStorage.getItem(LOCAL_USER_STORAGE_KEY);
      if (raw) {
        loaded = JSON.parse(raw) as User;
      }
    } catch {
      loaded = null;
    }

    if (!loaded || !loaded.id) {
      loaded = buildDefaultLocalUser(isSecretAdmin);
    } else {
      const prevDate = loaded.lastLoginDate;
      let nextStreak = loaded.dailyStreak || 1;
      if (prevDate && prevDate !== today) {
        nextStreak = prevDate === yesterday ? nextStreak + 1 : 1;
      }

      const expired = isSubscriptionExpired(loaded);
      loaded = {
        ...loaded,
        isAuthenticated: Boolean(
          loaded.isAuthenticated ||
            isSecretAdmin ||
            (loaded.id !== 'local_user' && Boolean(loaded.email))
        ),
        isAdmin: Boolean(loaded.isAdmin || isSecretAdmin),
        hideAds: Boolean(loaded.hideAds || loaded.isAdmin || isSecretAdmin),
        visitCount: prevDate !== today ? (loaded.visitCount || 1) + 1 : loaded.visitCount || 1,
        dailyStreak: nextStreak,
        lastLoginDate: today,
        ...(expired
          ? {
              isVIP: false,
              hideAds: Boolean(loaded.isAdmin || isSecretAdmin),
              subscriptionExpired: true,
              lastExpiredPlan: loaded.vipPlan,
            }
          : {}),
      };
    }

    const synced = persistUser(loaded);

    void detectUserLocation()
      .then((loc) => {
        if (!loc || loc.countryCode === 'XX') return;
        setCurrentUser((prev) => {
          if (!prev) return prev;
          const updated: User = {
            ...prev,
            country: loc.countryAr || loc.country,
            countryCode: loc.countryCode,
            city: loc.city,
            region: loc.region,
            timezone: loc.timezone,
            location: loc,
          };
          const res = syncUserToRegistry(updated);
          try {
            localStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(res));
          } catch {
            // ignore
          }
          return res;
        });
        if (auth.currentUser?.uid) {
          void syncUserLocationToFirestore(auth.currentUser.uid, loc).catch(() => {});
        }
      })
      .catch(() => {});

    void runClientAndServerAutoDeleteSweep(Boolean(synced.isAdmin)).catch(() => {});

    if (synced.id && synced.id !== 'local_user' && !synced.isAdmin && !isSecretAdmin) {
      void fetch(`/api/users/${encodeURIComponent(synced.id)}/ad-status`)
        .then((r) => (r.ok ? r.json() : null))
        .then((statusData) => {
          if (!statusData?.success) return;
          setCurrentUser((prev) => {
            if (!prev || prev.id !== synced.id) return prev;
            const nextVip = Boolean(statusData.isVIP);
            const nextVipExp = typeof statusData.vipExpiresAt === 'string' ? statusData.vipExpiresAt : prev.vipExpiresAt;
            const expiredNow = nextVip && nextVipExp ? isSubscriptionExpired({ ...prev, isVIP: nextVip, vipExpiresAt: nextVipExp }) : false;
            const nextUser: User = {
              ...prev,
              isVIP: expiredNow ? false : nextVip,
              vipExpiresAt: expiredNow ? undefined : nextVipExp,
              hideAds: Boolean(statusData.hideAds),
              isBanned: Boolean(statusData.isBanned),
            };
            const res = syncUserToRegistry(nextUser);
            try {
              localStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(res));
            } catch {
              // ignore
            }
            return res;
          });
        })
        .catch(() => {});
    }
  }, [isSecretAdmin, persistUser]);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser) return;
      void (async () => {
        const email = fbUser.email || '';
        const [verifiedAdmin, remoteFlags] = await Promise.all([
          isAuthorizedAdminEmail(email),
          fbUser.emailVerified
            ? fetchUserAdAndVipStatusFromFirestore(fbUser.uid).catch(() => null)
            : Promise.resolve(null),
        ]);
        if (verifiedAdmin) {
          setIsSecretAdmin(true);
        }
        setCurrentUser((prev) => {
          const today = new Date().toISOString().split('T')[0];
          const base = prev || buildDefaultLocalUser(verifiedAdmin);
          const resolvedAdmin = Boolean(base.isAdmin || verifiedAdmin);
          const resolvedVip = resolvedAdmin
            ? true
            : remoteFlags
            ? Boolean(remoteFlags.isVIP)
            : Boolean(base.isVIP);
          const resolvedVipExp = remoteFlags?.vipExpiresAt ?? base.vipExpiresAt;
          const vipExpired =
            !resolvedAdmin &&
            resolvedVip &&
            resolvedVipExp
              ? isSubscriptionExpired({ ...base, isVIP: resolvedVip, vipExpiresAt: resolvedVipExp })
              : false;
          const resolvedHideAds = resolvedAdmin
            ? true
            : remoteFlags
            ? Boolean(remoteFlags.hideAds || (resolvedVip && !vipExpired))
            : Boolean(base.hideAds || (resolvedVip && !vipExpired));

          const merged: User = {
            ...base,
            id: fbUser.uid,
            name: fbUser.displayName || base.name || email.split('@')[0] || 'Meta.Ny User',
            email: verifiedAdmin ? '' : email || base.email,
            isAuthenticated: true,
            isAdmin: resolvedAdmin,
            isVIP: vipExpired ? false : resolvedVip,
            vipExpiresAt: vipExpired ? undefined : resolvedVipExp,
            hideAds: resolvedHideAds,
            isBanned: resolvedAdmin ? false : (remoteFlags ? Boolean(remoteFlags.isBanned) : Boolean(base.isBanned)),
            lastLoginDate: today,
          };
          const synced = syncUserToRegistry(merged);
          try {
            localStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(synced));
          } catch {
            // ignore
          }
          return synced;
        });
      })();
    });
    return () => unsubscribe();
  }, []);

  // Listen to dynamic pages & user registry updates
  useEffect(() => {
    const refreshPages = () => setDynamicPages(readDynamicPages());
    const refreshUserFromStorage = () => {
      try {
        const raw = localStorage.getItem(LOCAL_USER_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as User;
          setCurrentUser(parsed);
        }
      } catch {
        // ignore
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === LOCAL_PAGES_STORAGE_KEY) refreshPages();
      if (e.key === LOCAL_USER_STORAGE_KEY) refreshUserFromStorage();
    };

    window.addEventListener(LOCAL_PAGES_UPDATED_EVENT, refreshPages);
    window.addEventListener(USERS_UPDATED_EVENT, refreshUserFromStorage);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(LOCAL_PAGES_UPDATED_EVENT, refreshPages);
      window.removeEventListener(USERS_UPDATED_EVENT, refreshUserFromStorage);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Refresh unread admin notification count for authorized admins
  useEffect(() => {
    if (!isSecretAdmin && !currentUser?.isAdmin) {
      setAdminNotificationBadgeCount(0);
      return;
    }

    const loadNotifs = async () => {
      try {
        const list = await fetchAdminNotificationsMerged();
        setAdminNotificationBadgeCount(list.filter((n) => !n.read).length);
      } catch {
        // ignore
      }
    };

    void loadNotifs();
    const handleEvent = () => void loadNotifs();
    window.addEventListener(ADMIN_NOTIFICATIONS_EVENT, handleEvent);
    return () => window.removeEventListener(ADMIN_NOTIFICATIONS_EVENT, handleEvent);
  }, [isSecretAdmin, currentUser?.isAdmin]);

  // Effective user accounts for Admin Trial Simulation Preview
  const effectiveUser = useMemo<User | null>(() => {
    if (!currentUser) return null;
    if (isSecretAdmin && isTrialSimulation) {
      return {
        ...currentUser,
        isAdmin: false,
        isVIP: false,
        hideAds: false,
        usageCount: trialUsageCount,
      };
    }
    return currentUser;
  }, [currentUser, isSecretAdmin, isTrialSimulation, trialUsageCount]);

  const welcomeText = useMemo(() => {
    const found = dynamicPages.find((p) => p.key === 'hero_welcome');
    return found?.content?.trim() || undefined;
  }, [dynamicPages]);

  const noticeText = useMemo(() => {
    const found = dynamicPages.find((p) => p.key === 'bottom_notice');
    return found?.content?.trim() || undefined;
  }, [dynamicPages]);

  const requireLoggedIn = useCallback((): boolean => {
    if (isLoggedInAccount(effectiveUser)) {
      return true;
    }
    setAuthPromptOpen(true);
    return false;
  }, [effectiveUser]);

  // Persist site language preference onto signed-in user account when explicitly changed
  useEffect(() => {
    const onLangChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<any>)?.detail;
      const nextLang = typeof detail === 'string' ? detail : detail?.language;
      const mode = typeof detail === 'object' ? detail?.mode : 'manual';
      if (!nextLang) return;
      if (mode === 'auto') {
        if (currentUser && isLoggedInAccount(currentUser) && currentUser.preferredLanguage) {
          persistUser({ ...currentUser, preferredLanguage: undefined });
        }
        return;
      }
      if (currentUser && isLoggedInAccount(currentUser) && currentUser.preferredLanguage !== nextLang) {
        persistUser({ ...currentUser, preferredLanguage: nextLang });
      }
    };
    window.addEventListener(METANY_LANG_CHANGED_EVENT, onLangChanged);
    return () => window.removeEventListener(METANY_LANG_CHANGED_EVENT, onLangChanged);
  }, [currentUser, persistUser]);

  const checkAdOrVIP = useCallback(async (): Promise<boolean> => {
    if (!requireLoggedIn()) {
      return false;
    }
    if (effectiveUser?.isBanned) {
      setInlineAlert(
        isRTL
          ? 'تم تقييد استخدام الأدوات لهذا الحساب حالياً.'
          : 'Tool access is currently restricted for this account.'
      );
      logClientCommand({
        userId: effectiveUser.id,
        userName: effectiveUser.name,
        command: 'access_check',
        details: 'Blocked attempt from banned user',
        status: 'blocked',
      });
      return false;
    }

    const hasActiveVIP = Boolean(effectiveUser?.isVIP && !isSubscriptionExpired(effectiveUser));
    if (effectiveUser?.isAdmin || hasActiveVIP || effectiveUser?.hideAds) {
      return true;
    }

    return new Promise<boolean>((resolve) => {
      if (adResolverRef.current) {
        adResolverRef.current(false);
      }
      adResolverRef.current = resolve;
      setAdModalOpen(true);
    });
  }, [effectiveUser, isRTL, requireLoggedIn]);

  const isInteractionSubscriber = Boolean(
    effectiveUser?.isAdmin ||
      (effectiveUser?.isVIP && !isSubscriptionExpired(effectiveUser)) ||
      effectiveUser?.hideAds
  );

  const requestInteractionAd = useCallback(async (): Promise<boolean> => {
    if (isInteractionSubscriber) {
      return true;
    }
    return new Promise<boolean>((resolve) => {
      if (adResolverRef.current) {
        adResolverRef.current(false);
      }
      adResolverRef.current = resolve;
      setAdModalOpen(true);
    });
  }, [isInteractionSubscriber]);

  const handleAdCompleted = useCallback(() => {
    setAdModalOpen(false);
    if (isTrialSimulation) {
      setTrialUsageCount((c) => c + 1);
    } else if (currentUser) {
      persistUser({ ...currentUser, usageCount: (currentUser.usageCount || 0) + 1 });
    }
    const resolve = adResolverRef.current;
    adResolverRef.current = null;
    resolve?.(true);
  }, [isTrialSimulation, currentUser, persistUser]);

  const handleAdCancelled = useCallback(() => {
    setAdModalOpen(false);
    const resolve = adResolverRef.current;
    adResolverRef.current = null;
    resolve?.(false);
  }, []);

  const handleSaveFile = useCallback(
    (
      title: string,
      content: string,
      format: string,
      audit?: CommandAuditMeta,
      resultFile?: {
        blob: Blob;
        fileName: string;
        mimeType?: string;
        originalFile?: File | null;
      },
      targetLang?: string
    ) => {
      const ownerId = currentUser?.id || 'local_user';
      const ownerName = currentUser?.name || (isRTL ? 'مستخدم Meta.Ny' : 'Meta.Ny User');
      const nowIso = new Date().toISOString();
      const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const expiryMeta = computeExpiryMeta(nowIso);

      const serviceUsed: ServiceType =
        activeService ||
        (format.toLowerCase().includes('robocon')
          ? 'robocon'
          : format.toLowerCase().includes('research')
          ? 'research'
          : format.toLowerCase().includes('solve')
          ? 'solve'
          : format.toLowerCase().includes('voice') || format.toLowerCase().includes('audio')
          ? 'voice'
          : format.toLowerCase().includes('image') || format.toLowerCase().includes('ocr')
          ? 'image'
          : format.toLowerCase().includes('convert')
          ? 'convert'
          : 'translate');

      const record: FileRecord = {
        id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId: ownerId,
        fileName: resultFile?.fileName || selectedFile?.name || `${title}.${format.toLowerCase()}`,
        fileSize: resultFile?.blob?.size || content.length,
        fileType: resultFile?.mimeType || format,
        serviceUsed,
        title,
        resultContent: content,
        createdAt: nowIso,
        retentionDays: expiryMeta.retentionDays,
        expiresAt: expiryMeta.expiresAtIso,
        orderId,
        originalFileUrl: uploadedServerFile?.url,
        metadata: targetLang ? { targetLang } : undefined,
      };

      void saveOfflineFile(record);

      const baseAudit: CommandAuditMeta = {
        ...audit,
        targetLang: targetLang || audit?.targetLang,
        attachedFileName: audit?.attachedFileName || selectedFile?.name,
        attachedFileSize: audit?.attachedFileSize ?? selectedFile?.size,
        attachedFileType: audit?.attachedFileType || selectedFile?.type,
        originalFileUrl: audit?.originalFileUrl || uploadedServerFile?.url,
        originalFileStoragePath:
          audit?.originalFileStoragePath || uploadedServerFile?.storagePath,
        retentionDays: expiryMeta.retentionDays,
        expiresAt: expiryMeta.expiresAtIso,
      };

      logClientCommand({
        id: orderId,
        userId: ownerId,
        userName: ownerName,
        command: serviceUsed,
        details: title,
        status: 'success',
        audit: baseAudit,
      });

      void (async () => {
        try {
          let uploadedResult: UploadedServerFile | null = null;
          if (resultFile?.blob) {
            uploadedResult = await uploadFileToCloudOrServer(
              resultFile.blob,
              resultFile.fileName,
              resultFile.mimeType || resultFile.blob.type || 'application/octet-stream',
              'result',
              ownerId
            );
          }

          let uploadedOrig: UploadedServerFile | null = uploadedServerFile;
          const origCandidate = resultFile?.originalFile || selectedFile;
          if (!uploadedOrig && origCandidate) {
            uploadedOrig = await uploadFileToCloudOrServer(
              origCandidate,
              origCandidate.name,
              origCandidate.type || 'application/octet-stream',
              'original',
              ownerId
            );
          }

          const finalAudit: CommandAuditMeta = {
            ...baseAudit,
            ...(uploadedOrig
              ? {
                  originalFileUrl: uploadedOrig.url,
                  originalFileStoragePath: uploadedOrig.storagePath,
                }
              : {}),
            ...(uploadedResult
              ? {
                  resultFileUrl: uploadedResult.url,
                  resultFileStoragePath: uploadedResult.storagePath,
                  resultFileName: uploadedResult.fileName,
                  resultFileType: uploadedResult.fileType,
                }
              : {}),
          };

          if (uploadedResult?.url || uploadedOrig?.url) {
            await saveOfflineFile({
              ...record,
              originalFileUrl: finalAudit.originalFileUrl,
              resultFileUrl: finalAudit.resultFileUrl,
            });
          }

          await persistOrderToServerAndCloud({
            id: orderId,
            userId: ownerId,
            userName: ownerName,
            command: serviceUsed,
            details: title,
            status: 'success',
            timestamp: nowIso,
            audit: finalAudit,
          });
        } catch {
          // Non-blocking best-effort cloud sync
        }
      })();
    },
    [currentUser, isRTL, activeService, selectedFile, uploadedServerFile]
  );

  const handleSelectService = (service: ServiceType) => {
    setInlineAlert(null);
    if (service === 'robocon' || service === 'language-secrets' || service === 'interaction') {
      setSelectedSummaryCard(null);
      setActiveTab(service);
      setActiveService(service);
      return;
    }
    if (!requireLoggedIn()) return;
    setActiveService(service);
  };

  const handleOpenSummaryCard = (card: KnowunitySummaryCardFeedItem) => {
    setInlineAlert(null);
    setSelectedSummaryCard(card);
    setActiveService('robocon');
  };

  const handleFileSelected = (
    file: File,
    extractedContent?: string,
    serverFile?: UploadedServerFile | null
  ) => {
    setSelectedFile(file);
    setUploadedServerFile(serverFile || null);
    if (typeof extractedContent === 'string' && extractedContent.trim()) {
      setDocumentContent(extractedContent);
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setUploadedServerFile(null);
    setDocumentContent('');
  };

  const handleQuickAction = (action: ServiceType) => {
    if (action === 'robocon' || action === 'language-secrets' || action === 'interaction') {
      setSelectedSummaryCard(null);
      setActiveService(action);
      return;
    }
    if (!requireLoggedIn()) return;
    setActiveService(action);
  };

  const handleInlineTranslate = (options: {
    text: string;
    targetLang: string;
    mode: 'single' | 'dual';
  }) => {
    if (!requireLoggedIn()) return;
    setTranslationInitialOptions(options);
    setActiveService('translate');
  };

  const handleSidebarTabChange = (tab: string) => {
    setActiveTab(tab);
    setSidebarOpen(false);

    if (tab === 'home') {
      setActiveService(null);
    } else if (tab === 'robocon') {
      setSelectedSummaryCard(null);
      setActiveService('robocon');
    } else if (tab === 'language-secrets') {
      setSelectedSummaryCard(null);
      setActiveService('language-secrets');
    } else if (tab === 'interaction') {
      setSelectedSummaryCard(null);
      setActiveService('interaction');
    } else if (tab === 'study-partner') {
      if (!requireLoggedIn()) return;
      setActiveService(null);
      setStudyPartnerOpen(true);
    } else if (tab === 'profile' || tab === 'settings') {
      setProfileOpen(true);
    } else if (tab === 'my-files') {
      if (!requireLoggedIn()) return;
      setMyFilesOpen(true);
    } else if (tab === 'subscriptions') {
      if (!requireLoggedIn()) return;
      setSubsRenewOpen(false);
      setSubsOpen(true);
    } else if (tab === 'admin') {
      if (isSecretAdmin || currentUser?.isAdmin) {
        setAdminOpen(true);
      }
    }
  };

  const handleSwitchRole = (role: 'admin' | 'regular') => {
    if (!currentUser || !isSecretAdmin) return;
    if (role === 'admin') {
      setIsTrialSimulation(false);
      persistUser({ ...currentUser, isAdmin: true, hideAds: true });
    } else {
      setIsTrialSimulation(true);
    }
  };

  const handleLogout = async () => {
    try {
      await signOutGoogleAccount();
    } catch {
      // ignore if signed out already
    }
    const fresh = buildDefaultLocalUser(false);
    setIsSecretAdmin(false);
    setIsTrialSimulation(false);
    setActiveService(null);
    setStudyPartnerOpen(false);
    setActiveTab('home');
    persistUser(fresh);
  };

  const handleUpgradeVIP = (plan: SubscriptionPlanSpec) => {
    const baseUser = currentUser || buildDefaultLocalUser(isSecretAdmin);
    const expiresAt =
      plan.id === 'lifetime'
        ? new Date(Date.now() + 36500 * 24 * 60 * 60 * 1000).toISOString()
        : new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000).toISOString();
    persistUser({
      ...baseUser,
      isVIP: true,
      vipPlan: plan.id,
      vipExpiresAt: expiresAt,
      autoRenew: false,
      subscriptionExpired: false,
      hideAds: true,
    });
    setSubsOpen(false);
    setSubsRenewOpen(false);
  };

  const handleUseFreeWithAds = () => {
    if (currentUser && !currentUser.isAdmin) {
      persistUser({ ...currentUser, isVIP: false, hideAds: false });
    }
    setSubsOpen(false);
    setSubsRenewOpen(false);
  };

  const handleUpdateUser = (updated: User) => {
    persistUser(updated);
  };

  const handleLoginSuccess = (loggedInUser: User) => {
    if (loggedInUser.isAdmin) {
      setIsSecretAdmin(true);
    }
    const authenticatedUser: User = {
      ...loggedInUser,
      isAuthenticated: true,
    };
    if (authenticatedUser.preferredLanguage) {
      setLanguage(authenticatedUser.preferredLanguage as SupportedLanguage);
    }
    persistUser(authenticatedUser);
  };

  const shouldShowBannerAds = Boolean(
    adConfig?.enabled &&
      effectiveUser &&
      !effectiveUser.isAdmin &&
      !effectiveUser.isVIP &&
      !effectiveUser.hideAds
  );

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#f4f7fc] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-['Cairo',sans-serif] antialiased transition-colors duration-200 flex flex-col"
    >
      {/* Offline Mode & Saved Files Bar */}
      <OfflineBanner
        onOpenMyFiles={() => {
          if (!requireLoggedIn()) return;
          setMyFilesOpen(true);
        }}
      />

      {/* Admin Broadcast Global Announcement Bar */}
      <GlobalAnnouncementBar />

      {/* Runtime Ad Platform Manager */}
      <AdPlatformManager effectiveUser={effectiveUser} onConfigLoaded={setAdConfig} />

      <div className="flex flex-1 min-h-0">
        {/* Desktop Persistent Sidebar */}
        <div className="hidden md:block shrink-0">
          <div className="sticky top-0 h-screen overflow-y-auto">
            <Sidebar
              user={effectiveUser}
              isSecretAdmin={isSecretAdmin && !isTrialSimulation}
              activeTab={activeTab}
              setActiveTab={handleSidebarTabChange}
              onLogout={handleLogout}
              onOpenVIP={() => {
                if (!requireLoggedIn()) return;
                setSubsRenewOpen(false);
                setSubsOpen(true);
              }}
            />
          </div>
        </div>

        {/* Mobile Drawer Sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <div className="relative z-10 max-w-[82vw]">
              <Sidebar
                user={effectiveUser}
                isSecretAdmin={isSecretAdmin && !isTrialSimulation}
                activeTab={activeTab}
                setActiveTab={handleSidebarTabChange}
                onLogout={handleLogout}
                onOpenVIP={() => {
                  setSidebarOpen(false);
                  if (!requireLoggedIn()) return;
                  setSubsRenewOpen(false);
                  setSubsOpen(true);
                }}
              />
            </div>
          </div>
        )}

        {/* Main Workspace Column */}
        <div className="flex-1 flex flex-col min-w-0">
          <TopBar
            user={effectiveUser}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            onOpenChat={() => {
              if (!requireLoggedIn()) return;
              setChatOpen(true);
            }}
            onOpenStudyPartner={() => {
              if (!requireLoggedIn()) return;
              setActiveService(null);
              setStudyPartnerOpen(true);
            }}
            onOpenAuth={() => {
              setAuthInitialMode('login');
              setAuthOpen(true);
            }}
            onOpenAdmin={() => setAdminOpen(true)}
            onSwitchRole={handleSwitchRole}
            onOpenStreakModal={() => setStreakOpen(true)}
            isTrialSimulation={isTrialSimulation}
            onToggleTrialSimulation={() => setIsTrialSimulation((v) => !v)}
            trialUsageCount={trialUsageCount}
            isRealAdmin={isSecretAdmin}
            adminNotificationBadgeCount={adminNotificationBadgeCount}
          />

          {/* Trial Simulation Bar (visible only in admin preview simulation) */}
          {isSecretAdmin && isTrialSimulation && (
            <div className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800/70 px-4 md:px-8 py-2.5">
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{t.trialBarTitle}</span>
                  <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-700 font-mono">
                    {t.trialUsagePrefix}: {trialUsageCount}
                  </span>
                  <span className="text-[11px] opacity-85">
                    {trialUsageCount === 0 ? t.trialFirstFree : t.trialAdRequired}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTrialUsageCount(0)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200 font-bold hover:bg-amber-100 cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{t.trialResetFreeBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdModalOpen(true)}
                    className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer flex items-center gap-1"
                  >
                    <Tv className="w-3 h-3" />
                    <span>{t.trialTestAdBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStreakOpen(true)}
                    className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
                  >
                    {t.trialStreakBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubsOpen(true)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-bold cursor-pointer flex items-center gap-1"
                  >
                    <Crown className="w-3 h-3 text-amber-400" />
                    <span>{t.trialVipScreenBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTrialSimulation(false)}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                  >
                    {t.trialExitBtn}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Subscription Expired Renewal Notice */}
          {effectiveUser?.subscriptionExpired && (
            <div className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800 px-4 md:px-8 py-2.5">
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-amber-900 dark:text-amber-200">
                  {isRTL
                    ? 'انتهت مدة اشتراكك VIP ولم يتم التجديد التلقائي. يمكنك التجديد يدوياً في أي وقت.'
                    : 'Your VIP plan expired with no auto-renewal. Renew manually anytime.'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSubsRenewOpen(true);
                    setSubsOpen(true);
                  }}
                  className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-black cursor-pointer"
                >
                  {isRTL ? 'تجديد الاشتراك يدوياً' : 'Renew Subscription'}
                </button>
              </div>
            </div>
          )}

          {/* Non-blocking Inline Alert */}
          {inlineAlert && (
            <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-4">
              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-rose-800 dark:text-rose-200">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{inlineAlert}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setInlineAlert(null)}
                  className="p-1 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/50 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12">
            {/* Top Sponsored Banner */}
            {shouldShowBannerAds && adConfig?.bannerTop?.enabled && (
              <div className="mt-4">
                <AdBannerSlot banner={adConfig.bannerTop} />
              </div>
            )}

            {/* Meta.Ny Hero Banner (with 3D AI Robot & Open RoboCon CTA) */}
            <HeroBanner
              user={effectiveUser}
              onOpenVIP={() => {
                if (!requireLoggedIn()) return;
                setSubsRenewOpen(false);
                setSubsOpen(true);
              }}
              onOpenRoboCon={() => {
                setSelectedSummaryCard(null);
                setActiveService('robocon');
              }}
              welcomeText={welcomeText}
            />

            {/* Service Cards Grid */}
            <ServiceCards
              onSelectService={handleSelectService}
              activeService={activeService}
            />

            {/* Knowunity Study Summary Cards Feed — Opens Inside RoboCon Modal */}
            <SummaryCardsFeed
              onOpenSummaryCard={handleOpenSummaryCard}
              likedIds={knowunitySocialState.likedIds}
              completedIds={knowunitySocialState.completedLessonIds}
            />

            {/* Drag & Drop Smart File Upload Section */}
            <UploadSection
              onFileSelected={handleFileSelected}
              selectedFile={selectedFile}
              onClearFile={handleClearFile}
              onQuickAction={handleQuickAction}
              requireAuth={requireLoggedIn}
            />

            {/* Inline Smart Translation Box */}
            <TranslationBox
              onTranslate={handleInlineTranslate}
              initialText={documentContent}
              fileName={selectedFile?.name}
              selectedFile={selectedFile}
              checkAdOrVIP={checkAdOrVIP}
              requireAuth={requireLoggedIn}
              onSaveFile={handleSaveFile}
            />

            {/* Bottom Plans Notification Bar */}
            <BottomNotificationBar
              noticeText={noticeText}
              onOpenPlans={() => {
                if (!requireLoggedIn()) return;
                setSubsRenewOpen(false);
                setSubsOpen(true);
              }}
            />

            {/* Bottom Sponsored / Native Ad Slot */}
            {shouldShowBannerAds &&
              (adConfig?.bannerBottom?.enabled ||
                (adConfig?.nativeContainerId && adConfig?.nativeScriptUrl)) && (
                <div className="my-4">
                  <AdBannerSlot
                    banner={adConfig.bannerBottom}
                    nativeConfig={
                      adConfig.nativeContainerId && adConfig.nativeScriptUrl
                        ? {
                            containerId: adConfig.nativeContainerId,
                            scriptUrl: adConfig.nativeScriptUrl,
                          }
                        : undefined
                    }
                  />
                </div>
              )}
          </main>
        </div>
      </div>

      {/* === Modals === */}

      {/* 3D RoboCon + Knowunity Interactive Window */}
      <RoboConModal
        isOpen={activeService === 'robocon'}
        onClose={() => setActiveService(null)}
        documentContent={documentContent}
        fileName={selectedFile?.name}
        uploadedFile={selectedFile}
        selectedSummaryCard={selectedSummaryCard}
        studentUser={effectiveUser}
        onSocialStateChange={setKnowunitySocialState}
        onSaveFile={handleSaveFile}
        onUpdateUser={handleUpdateUser}
        onRequireAuth={(mode) => {
          setAuthInitialMode(mode || 'login');
          setAuthOpen(true);
        }}
        onOpenStudyPartner={() => {
          if (!requireLoggedIn()) return;
          setActiveService(null);
          setStudyPartnerOpen(true);
        }}
        checkAdOrVIP={checkAdOrVIP}
      />

      {/* Tongues of Peoples ("لسان الشعوب") Full Interactive Learning Modal */}
      {activeService === 'language-secrets' && (
        <LanguageSecretsModal
          isOpen={true}
          onClose={() => {
            setActiveService(null);
            setActiveTab((prev) => (prev === 'language-secrets' ? 'home' : prev));
          }}
          currentUser={effectiveUser}
          checkAdOrVIP={checkAdOrVIP}
        />
      )}

      {/* Interaction Space ("خانة التفاعل") Interactive Book Studio Modal */}
      {activeService === 'interaction' && (
        <InteractionBookModal
          isOpen={true}
          onClose={() => {
            setActiveService(null);
            setActiveTab((prev) => (prev === 'interaction' ? 'home' : prev));
          }}
          currentUser={effectiveUser}
          isSubscriber={isInteractionSubscriber}
          onRequestAd={requestInteractionAd}
          onOpenSubscriptions={() => {
            setSubsRenewOpen(false);
            setSubsOpen(true);
          }}
        />
      )}

      {/* Separate Study Partner Window ("شريك دراستي") with Live Real-Time Chat */}
      <StudyPartnerModal
        isOpen={studyPartnerOpen}
        onClose={() => setStudyPartnerOpen(false)}
        studentUser={effectiveUser}
        onUpdateUser={handleUpdateUser}
        onRequireAuth={(mode) => {
          setAuthInitialMode(mode || 'login');
          setAuthOpen(true);
        }}
        onOpenRoboCon={() => {
          setStudyPartnerOpen(false);
          setSelectedSummaryCard(null);
          setActiveService('robocon');
        }}
      />

      {/* Smart Translation Modal */}
      <TranslateModal
        isOpen={activeService === 'translate'}
        onClose={() => setActiveService(null)}
        documentContent={documentContent}
        fileName={selectedFile?.name}
        uploadedFile={selectedFile}
        onSaveFile={handleSaveFile}
        checkAdOrVIP={checkAdOrVIP}
        initialOptions={translationInitialOptions}
      />

      {/* Scientific Research Modal */}
      <ResearchModal
        isOpen={activeService === 'research'}
        onClose={() => setActiveService(null)}
        sourceContent={documentContent}
        onSaveFile={handleSaveFile}
        checkAdOrVIP={checkAdOrVIP}
      />

      {/* Problem & Equation Solver Modal */}
      <SolveModal
        isOpen={activeService === 'solve'}
        onClose={() => setActiveService(null)}
        documentContext={documentContent}
        onSaveFile={handleSaveFile}
        checkAdOrVIP={checkAdOrVIP}
      />

      {/* Format Conversion Modal */}
      <ConvertModal
        isOpen={activeService === 'convert'}
        onClose={() => setActiveService(null)}
        documentContent={documentContent}
        fileName={selectedFile?.name}
        selectedFile={selectedFile}
        onSaveFile={handleSaveFile}
        checkAdOrVIP={checkAdOrVIP}
      />

      {/* Voice Tools Modal */}
      <VoiceModal
        isOpen={activeService === 'voice'}
        onClose={() => setActiveService(null)}
        documentContent={documentContent}
        onSaveFile={handleSaveFile}
        checkAdOrVIP={checkAdOrVIP}
      />

      {/* Image Tools & OCR Modal */}
      <ImageModal
        isOpen={activeService === 'image'}
        onClose={() => setActiveService(null)}
        onSaveFile={handleSaveFile}
        checkAdOrVIP={checkAdOrVIP}
      />

      {/* Per-Request Mandatory Ad Modal for Free Users */}
      <AdModal
        isOpen={adModalOpen}
        onClose={handleAdCancelled}
        onAdCompleted={handleAdCompleted}
        onOpenVIP={() => {
          handleAdCancelled();
          setSubsRenewOpen(false);
          setSubsOpen(true);
        }}
        adPlatformEnabled={Boolean(adConfig?.enabled)}
        providerLabel={adConfig?.provider}
        directLinkUrl={adConfig?.directLinkUrl}
      />

      {/* 30-Day Streak Reward Modal */}
      <StreakRewardModal
        isOpen={streakOpen}
        onClose={() => setStreakOpen(false)}
      />

      {/* Direct Support / Contact Chat Modal */}
      <WhatsAppChatModal
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        currentUser={effectiveUser}
      />

      {/* Protected Admin Dashboard Modal */}
      <AdminDashboardModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        currentUser={currentUser}
        isAuthorizedAdmin={isSecretAdmin && Boolean(currentUser?.isAdmin)}
        onOpenChat={() => {
          setAdminOpen(false);
          setChatOpen(true);
        }}
        isTrialSimulation={isTrialSimulation}
        onToggleTrialSimulation={() => setIsTrialSimulation((v) => !v)}
        trialUsageCount={trialUsageCount}
        onResetTrial={(count) => setTrialUsageCount(count)}
      />

      {/* User Profile & Preferences Modal */}
      <UserProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        currentUser={effectiveUser}
        onUpdateUser={handleUpdateUser}
        onOpenAuth={() => {
          setProfileOpen(false);
          setAuthInitialMode('login');
          setAuthOpen(true);
        }}
      />

      {/* Subscriptions / VIP Modal */}
      <SubscriptionsModal
        isOpen={subsOpen}
        onClose={() => {
          setSubsOpen(false);
          setSubsRenewOpen(false);
        }}
        currentUser={effectiveUser}
        onUpgradeVIP={handleUpgradeVIP}
        onUseFreeWithAds={handleUseFreeWithAds}
        initialOpenCheckoutForRenew={subsRenewOpen}
      />

      {/* My Saved Files & Offline History Modal */}
      <MyFilesModal
        isOpen={myFilesOpen}
        onClose={() => setMyFilesOpen(false)}
        currentUser={effectiveUser}
      />

      {/* Email Required Gate Prompt */}
      <AuthRequiredDialog
        isOpen={authPromptOpen}
        onClose={() => setAuthPromptOpen(false)}
        onSelectSignIn={() => {
          setAuthPromptOpen(false);
          setAuthInitialMode('login');
          setAuthOpen(true);
        }}
        onSelectRegister={() => {
          setAuthPromptOpen(false);
          setAuthInitialMode('register');
          setAuthOpen(true);
        }}
      />

      {/* Account Sign-In Modal */}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        isSecretAdmin={isSecretAdmin}
        initialMode={authInitialMode}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Shared Public Result Viewer */}
      <SharedResultModal
        payload={sharedPayload}
        onClose={() => {
          setSharedPayload(null);
          clearShareParamFromUrl();
        }}
      />
    </div>
  );
}

// Keep unused reference guard if needed cleanly via export
export { KNOWUNITY_SUMMARY_CARDS };
