export type ServiceType = 
  | 'translate'
  | 'convert'
  | 'voice'
  | 'image'
  | 'research'
  | 'solve'
  | 'robocon'
  | 'language-secrets'
  | 'interaction';

export interface UserLocationInfo {
  country: string;
  countryAr?: string;
  countryCode: string;
  city?: string;
  region?: string;
  timezone?: string;
  flagEmoji?: string;
  source: 'ip_api' | 'server_headers' | 'timezone_locale';
  detectedAt: string;
}

export type SubscriptionPlanId = 'daily' | 'monthly' | 'yearly' | 'lifetime';

export interface StudyProfile {
  country: string;
  age: number;
  grade: string;
}

export interface StudyPartnerPrefs {
  gender: 'female' | 'male';
  preferredPartnerGender: 'female' | 'male' | 'any';
  matchScope: 'same_grade' | 'any_grade';
}

export interface PublicStudyPartner {
  id: string;
  name: string;
  age: number;
  country: string;
  grade: string;
  gender: 'female' | 'male';
  isRegisteredUser?: boolean;
  isOnline?: boolean;
}

export interface StudyPartnerRequest {
  id: string;
  fromUserId: string;
  fromName: string;
  fromCountry?: string;
  fromAge?: number;
  fromGrade?: string;
  toPartnerId: string;
  toPartnerName: string;
  toCountry?: string;
  toAge?: number;
  toGrade?: string;
  status: 'pending' | 'accepted' | 'declined';
  roomId: string;
  createdAt: string;
  updatedAt?: string;
}

export interface StudyPartnerChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  content: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  isAuthenticated?: boolean;
  preferredLanguage?: string;
  studyProfile?: StudyProfile;
  studyPartnerPrefs?: StudyPartnerPrefs;
  hasCustomGeminiKey?: boolean;
  isAdmin: boolean;
  isVIP: boolean;
  vipPlan?: SubscriptionPlanId;
  vipExpiresAt?: string;
  autoRenew?: false;
  subscriptionExpired?: boolean;
  lastExpiredPlan?: SubscriptionPlanId;
  hideAds: boolean;
  isBanned?: boolean;
  visitCount?: number;
  usageCount: number;
  dailyStreak: number;
  lastLoginDate: string;
  createdAt: string;
  streakRewardClaimed?: boolean;
  country?: string;
  countryCode?: string;
  city?: string;
  region?: string;
  timezone?: string;
  location?: UserLocationInfo;
}

export function isLoggedInAccount(user?: User | null): boolean {
  if (!user) return false;
  if (user.isAuthenticated === true) return true;
  if (user.isAdmin) return true;
  return Boolean(user.id && user.id !== 'local_user' && user.email && user.email.includes('@'));
}

export interface CommandAuditMeta {
  queryText?: string;
  inputPreview?: string;
  outputPreview?: string;
  attachedFileName?: string;
  attachedFileSize?: number;
  attachedFileType?: string;
  targetLang?: string;
  userCountry?: string;
  userCountryCode?: string;
  userCity?: string;
  originalFileUrl?: string;
  originalFileStoragePath?: string;
  resultFileUrl?: string;
  resultFileStoragePath?: string;
  resultFileName?: string;
  resultFileType?: string;
  filesDeletedFromServer?: boolean;
  retentionDays?: number;
  expiresAt?: string;
  autoDeleted?: boolean;
  autoDeletedAt?: string;
}

export type AdminNotificationType = 'new_order' | 'banned_attempt' | 'auto_delete';

export interface AdminNotification {
  id: string;
  type: AdminNotificationType;
  title: string;
  message: string;
  userId?: string;
  userName?: string;
  orderId?: string;
  command?: string;
  timestamp: string;
  read: boolean;
}

export interface CommandLogEntry {
  id: string;
  userId: string;
  userName: string;
  command: string;
  details: string;
  status: 'success' | 'started' | 'blocked' | 'error';
  timestamp: string;
  audit?: CommandAuditMeta;
}


export interface FileRecord {
  id: string;
  userId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  serviceUsed: ServiceType;
  title: string;
  resultContent: string;
  metadata?: Record<string, any>;
  createdAt: string;
  retentionDays?: number;
  expiresAt?: string;
  autoDeleted?: boolean;
  autoDeletedAt?: string;
  orderId?: string;
  originalFileUrl?: string;
  resultFileUrl?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'user' | 'admin';
  recipientId: string;
  content: string;
  timestamp: string;
  read: boolean;
}

export interface AdminStats {
  totalUsers: number;
  dailyUsage: number;
  weeklyUsage: number;
  monthlyUsage: number;
  estimatedAdRevenue: number;
  vipSubscribers: number;
  topServices: { name: string; count: number; percentage: number }[];
}

export interface DynamicPageContent {
  id: string;
  key: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface AdStatus {
  hasUsedFreeOnce: boolean;
  adsWatchedThisSession: number;
  requiredAds: number;
  canProceed: boolean;
}

export type AnnouncementSeverity = 'info' | 'success' | 'warning' | 'urgent';

export interface GlobalAnnouncement {
  id: string;
  title: string;
  message: string;
  severity: AnnouncementSeverity;
  actionLabel?: string;
  actionUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  expiresAt?: string;
}

export type AdProviderId =
  | 'hilltopads'
  | 'admaven'
  | 'popads'
  | 'aads'
  | 'adsterra_direct'
  | 'custom';

export interface AdBannerUnit {
  enabled: boolean;
  mode: 'script_key' | 'aads_unit' | 'script_url';
  key: string;
  width: number;
  height: number;
  invokeUrl: string;
}

export interface AdPlatformStats {
  impressions: number;
  directLinkClicks: number;
  lastUpdatedAt?: string;
}

export interface AdPlatformConfig {
  provider: AdProviderId;
  enabled: boolean;
  directLinkUrl: string;
  inPageScriptUrl: string;
  popunderScriptUrl: string;
  nativeContainerId: string;
  nativeScriptUrl: string;
  bannerTop: AdBannerUnit;
  bannerBottom: AdBannerUnit;
  verificationMetaName: string;
  verificationMetaContent: string;
  verificationFileName: string;
  verificationFileContent: string;
  adsTxtContent: string;
  stats: AdPlatformStats;
  updatedAt: string;
}

