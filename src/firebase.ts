import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  where,
  serverTimestamp,
  deleteField,
} from 'firebase/firestore';
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';
import { CommandLogEntry, User, UserLocationInfo } from './types';
import { isAuthorizedAdminEmail } from './utils/adminTracking';
import { countryCodeToFlag, getCachedUserLocationSync } from './utils/userLocation';

const app = initializeApp(firebaseConfig);

// CRITICAL: Always pass firebaseConfig.firestoreDatabaseId for provisioned Enterprise Firestore
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate connection to Firestore on application boot
async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export { onAuthStateChanged };

export async function signInWithGoogleAccount(): Promise<{
  uid: string;
  email: string;
  displayName: string;
  isAdmin: boolean;
}> {
  const cred = await signInWithPopup(auth, googleProvider);
  const fbUser = cred.user;
  const email = fbUser.email || '';
  const isAdmin = await isAuthorizedAdminEmail(email);

  if (fbUser.uid && fbUser.emailVerified) {
    try {
      await syncFirebaseUserDoc(fbUser, isAdmin);
    } catch {
      // Non-fatal if doc already exists or quota constrained
    }
  }

  return {
    uid: fbUser.uid,
    email: isAdmin ? '' : email,
    displayName: fbUser.displayName || email.split('@')[0] || 'Meta.Ny User',
    isAdmin,
  };
}

export async function signOutGoogleAccount(): Promise<void> {
  await signOut(auth);
}

function buildFirestoreLocationFields(loc?: UserLocationInfo | null): Record<string, string> {
  if (!loc || !loc.countryCode || loc.countryCode === 'XX') return {};
  const out: Record<string, string> = {};
  const country = (loc.countryAr || loc.country || '').trim();
  const code = loc.countryCode.trim().toUpperCase();
  if (country) out.country = country.slice(0, 80);
  if (/^[A-Z]{2,8}$/.test(code)) out.countryCode = code.slice(0, 8);
  if (loc.city?.trim()) out.city = loc.city.trim().slice(0, 80);
  if (loc.region?.trim()) out.region = loc.region.trim().slice(0, 80);
  if (loc.timezone?.trim()) out.timezone = loc.timezone.trim().slice(0, 64);
  return out;
}

async function syncFirebaseUserDoc(fbUser: FirebaseUser, isAdmin: boolean): Promise<void> {
  const userPath = `users/${fbUser.uid}`;
  const userRef = doc(db, 'users', fbUser.uid);
  const locFields = buildFirestoreLocationFields(getCachedUserLocationSync());
  const cleanName = (fbUser.displayName || 'Meta.Ny User').slice(0, 120);

  try {
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        uid: fbUser.uid,
        name: cleanName,
        isVIP: false,
        hideAds: false,
        isBanned: false,
        usageCount: 0,
        visitCount: 1,
        ...locFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingData = existingSnap.data() as Record<string, any>;
      const nextVisits = Math.max(1, Number(existingData.visitCount || 0) + 1);
      await updateDoc(userRef, {
        name: cleanName,
        visitCount: nextVisits,
        ...locFields,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, userPath);
    } catch {
      // swallow if non-blocking
    }
  }

  if (isAdmin) {
    const adminPath = `admins/${fbUser.uid}`;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
      if (!adminSnap.exists()) {
        await setDoc(doc(db, 'admins', fbUser.uid), {
          uid: fbUser.uid,
          role: 'admin',
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, adminPath);
      } catch {
        // non-blocking
      }
    }
  }
}

export async function syncUserLocationToFirestore(
  uid: string,
  loc: UserLocationInfo
): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified || fbUser.uid !== uid) return;

  const locFields = buildFirestoreLocationFields(loc);
  if (Object.keys(locFields).length === 0) return;

  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) return;
    await updateDoc(userRef, {
      ...locFields,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function fetchUserAdAndVipStatusFromFirestore(uid: string): Promise<{
  hideAds: boolean;
  isVIP: boolean;
  vipExpiresAt?: string;
  isBanned: boolean;
} | null> {
  const fbUser = auth.currentUser;
  if (!fbUser || !uid || fbUser.uid !== uid) return null;

  const userPath = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, any>;
    return {
      hideAds: Boolean(data.hideAds),
      isVIP: Boolean(data.isVIP),
      vipExpiresAt: typeof data.vipExpiresAt === 'string' ? data.vipExpiresAt : undefined,
      isBanned: Boolean(data.isBanned),
    };
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.GET, userPath);
    } catch {
      // Non-fatal fallback
    }
    return null;
  }
}

export async function updateUserFlagsInFirestore(
  uid: string,
  flags: {
    hideAds?: boolean;
    isVIP?: boolean;
    vipExpiresAt?: string | null;
    isBanned?: boolean;
  }
): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified || !uid) return;

  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) return;

    const patch: Record<string, any> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof flags.hideAds === 'boolean') patch.hideAds = flags.hideAds;
    if (typeof flags.isVIP === 'boolean') patch.isVIP = flags.isVIP;
    if (typeof flags.isBanned === 'boolean') patch.isBanned = flags.isBanned;
    if (flags.vipExpiresAt === null) {
      patch.vipExpiresAt = deleteField();
    } else if (typeof flags.vipExpiresAt === 'string' && flags.vipExpiresAt.trim()) {
      patch.vipExpiresAt = flags.vipExpiresAt.trim().slice(0, 32);
    }

    await updateDoc(userRef, patch);
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    } catch {
      // Non-fatal if target user only exists locally
    }
  }
}

export async function fetchUsersFromFirestore(): Promise<User[]> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified) return [];

  const path = 'users';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, any>;
      const createdAtIso = data.createdAt?.toDate
        ? data.createdAt.toDate().toISOString()
        : new Date().toISOString();
      const updatedAtIso = data.updatedAt?.toDate
        ? data.updatedAt.toDate().toISOString()
        : createdAtIso;
      const countryCode = typeof data.countryCode === 'string' ? data.countryCode : undefined;
      const country = typeof data.country === 'string' ? data.country : undefined;
      const city = typeof data.city === 'string' ? data.city : undefined;
      const region = typeof data.region === 'string' ? data.region : undefined;
      const timezone = typeof data.timezone === 'string' ? data.timezone : undefined;

      return {
        id: data.uid || d.id,
        name: data.name || 'Meta.Ny User',
        email: '',
        isAdmin: false,
        isVIP: Boolean(data.isVIP),
        vipExpiresAt: data.vipExpiresAt,
        hideAds: Boolean(data.hideAds),
        isBanned: Boolean(data.isBanned),
        usageCount: Number(data.usageCount || 0),
        visitCount: Math.max(1, Number(data.visitCount || 1)),
        dailyStreak: 1,
        lastLoginDate: updatedAtIso.split('T')[0],
        createdAt: createdAtIso.split('T')[0],
        country,
        countryCode,
        city,
        region,
        timezone,
        location:
          country || countryCode
            ? {
                country: country || countryCode || 'Unknown',
                countryAr: country,
                countryCode: countryCode || 'XX',
                city,
                region,
                timezone,
                flagEmoji: countryCodeToFlag(countryCode),
                source: 'ip_api',
                detectedAt: updatedAtIso,
              }
            : undefined,
      } as User;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function uploadBlobToFirebaseStorage(
  blob: Blob,
  storagePath: string
): Promise<string> {
  const ref = storageRef(storage, storagePath);
  await uploadBytes(ref, blob, {
    contentType: blob.type || 'application/octet-stream',
  });
  return getDownloadURL(ref);
}

export async function deleteFromFirebaseStorage(firebaseStoragePath: string): Promise<void> {
  const cleanPath = firebaseStoragePath.replace(/^firebase:\/\//, '').trim();
  if (!cleanPath) return;
  const ref = storageRef(storage, cleanPath);
  await deleteObject(ref);
}

function sanitizeIdForFirestore(id: string): string {
  const clean = String(id || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  return clean.slice(0, 120) || `ord_${Date.now()}`;
}

export async function saveOrderToFirestore(order: CommandLogEntry): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified) return;

  const orderId = sanitizeIdForFirestore(order.id);
  const docPath = `orders/${orderId}`;

  const payload: Record<string, any> = {
    id: orderId,
    ownerUid: fbUser.uid,
    userName: (order.userName || 'Meta.Ny User').slice(0, 120),
    command: (order.command || 'tool').slice(0, 64),
    details: (order.details || 'Action').slice(0, 500),
    status: order.status || 'success',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (order.audit?.queryText) payload.queryText = order.audit.queryText.slice(0, 1000);
  if (order.audit?.inputPreview) payload.inputPreview = order.audit.inputPreview.slice(0, 3000);
  if (order.audit?.outputPreview) payload.outputPreview = order.audit.outputPreview.slice(0, 4000);
  if (order.audit?.targetLang) payload.targetLang = order.audit.targetLang.slice(0, 64);

  const cachedLoc = getCachedUserLocationSync();
  const resolvedCountry =
    order.audit?.userCountry || cachedLoc?.countryAr || cachedLoc?.country || '';
  const resolvedCountryCode =
    order.audit?.userCountryCode || cachedLoc?.countryCode || '';
  const resolvedCity = order.audit?.userCity || cachedLoc?.city || '';
  if (resolvedCountry) payload.userCountry = resolvedCountry.slice(0, 80);
  if (resolvedCountryCode && resolvedCountryCode !== 'XX') {
    payload.userCountryCode = resolvedCountryCode.slice(0, 8);
  }
  if (resolvedCity) payload.userCity = resolvedCity.slice(0, 80);

  if (order.audit?.originalFileUrl) payload.originalFileUrl = order.audit.originalFileUrl.slice(0, 2048);
  if (order.audit?.originalFileStoragePath) {
    payload.originalFileStoragePath = order.audit.originalFileStoragePath.slice(0, 512);
  }
  if (order.audit?.attachedFileName) {
    payload.originalFileName = order.audit.attachedFileName.slice(0, 256);
  }
  if (typeof order.audit?.attachedFileSize === 'number') {
    payload.originalFileSize = Math.max(0, order.audit.attachedFileSize);
  }
  if (order.audit?.attachedFileType) {
    payload.originalFileType = order.audit.attachedFileType.slice(0, 128);
  }
  if (order.audit?.resultFileUrl) payload.resultFileUrl = order.audit.resultFileUrl.slice(0, 2048);
  if (order.audit?.resultFileStoragePath) {
    payload.resultFileStoragePath = order.audit.resultFileStoragePath.slice(0, 512);
  }
  if (order.audit?.resultFileName) payload.resultFileName = order.audit.resultFileName.slice(0, 256);
  if (order.audit?.resultFileType) payload.resultFileType = order.audit.resultFileType.slice(0, 128);
  if (typeof order.audit?.filesDeletedFromServer === 'boolean') {
    payload.filesDeletedFromServer = order.audit.filesDeletedFromServer;
  }
  if (typeof order.audit?.retentionDays === 'number') {
    payload.retentionDays = Math.min(365, Math.max(1, Math.round(order.audit.retentionDays)));
  }
  if (order.audit?.expiresAt) {
    payload.expiresAt = String(order.audit.expiresAt).slice(0, 64);
  }
  if (typeof order.audit?.autoDeleted === 'boolean') {
    payload.autoDeleted = order.audit.autoDeleted;
  }
  if (order.audit?.autoDeletedAt) {
    payload.autoDeletedAt = String(order.audit.autoDeletedAt).slice(0, 64);
  }

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function markOrderFilesDeletedInFirestore(
  orderId: string,
  options?: { autoDeleted?: boolean; autoDeletedAt?: string }
): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified) return;

  const cleanId = sanitizeIdForFirestore(orderId);
  const docPath = `orders/${cleanId}`;
  const updatePayload: Record<string, any> = {
    originalFileUrl: '',
    originalFileStoragePath: '',
    resultFileUrl: '',
    resultFileStoragePath: '',
    filesDeletedFromServer: true,
    updatedAt: serverTimestamp(),
  };
  if (options?.autoDeleted) {
    updatePayload.autoDeleted = true;
    updatePayload.autoDeletedAt = (options.autoDeletedAt || new Date().toISOString()).slice(0, 64);
  }

  try {
    await updateDoc(doc(db, 'orders', cleanId), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function fetchOrdersFromFirestore(isAdminUser: boolean): Promise<CommandLogEntry[]> {
  const fbUser = auth.currentUser;
  if (!fbUser) return [];

  const path = 'orders';
  try {
    const q = isAdminUser
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(150))
      : query(
          collection(db, 'orders'),
          where('ownerUid', '==', fbUser.uid),
          orderBy('createdAt', 'desc'),
          limit(100)
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, any>;
      const ts = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
      return {
        id: data.id || d.id,
        userId: data.ownerUid || 'firebase_user',
        userName: data.userName || 'Meta.Ny User',
        command: data.command || 'tool',
        details: data.details || '',
        status: data.status || 'success',
        timestamp: ts,
        audit: {
          queryText: data.queryText,
          inputPreview: data.inputPreview,
          outputPreview: data.outputPreview,
          targetLang: data.targetLang,
          userCountry: data.userCountry,
          userCountryCode: data.userCountryCode,
          userCity: data.userCity,
          attachedFileName: data.originalFileName,
          attachedFileSize: data.originalFileSize,
          attachedFileType: data.originalFileType,
          originalFileUrl: data.originalFileUrl,
          originalFileStoragePath: data.originalFileStoragePath,
          resultFileUrl: data.resultFileUrl,
          resultFileStoragePath: data.resultFileStoragePath,
          resultFileName: data.resultFileName,
          resultFileType: data.resultFileType,
          filesDeletedFromServer: Boolean(data.filesDeletedFromServer),
          retentionDays: typeof data.retentionDays === 'number' ? data.retentionDays : undefined,
          expiresAt: data.expiresAt,
          autoDeleted: Boolean(data.autoDeleted),
          autoDeletedAt: data.autoDeletedAt,
        },
      } as CommandLogEntry;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface PeoplesTongueFirestoreDoc {
  id: string;
  authorUid: string;
  authorName: string;
  categoryId: string;
  sectionId?: string;
  level?: 'zero' | 'beginner' | 'intermediate' | 'advanced';
  levelNumber?: number;
  nativeLang: string;
  targetLang: string;
  english: string;
  arabicMeaning: string;
  arabicPhonetic: string;
  pronunciationTip: string;
  spellingAndGrammar: string;
  dialogueJson?: string;
  categoryTitleAr?: string;
  categoryTitleEn?: string;
  status: 'pending' | 'approved' | 'rejected';
  source: 'built_in' | 'generated_more' | 'smart_search' | 'suggest' | 'number';
  adminNote?: string;
}

export async function submitPeoplesTongueToFirestore(
  item: Omit<PeoplesTongueFirestoreDoc, 'authorUid'> & { authorUid?: string }
): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified) return;

  const cleanId = sanitizeIdForFirestore(item.id);
  const docPath = `peoplesTongueSentences/${cleanId}`;
  const payload: Record<string, any> = {
    id: cleanId,
    authorUid: fbUser.uid,
    authorName: (item.authorName || fbUser.displayName || 'Meta.Ny User').slice(0, 120),
    categoryId: String(item.categoryId || 'basics').slice(0, 80),
    nativeLang: String(item.nativeLang || 'ar').slice(0, 16),
    targetLang: String(item.targetLang || 'en').slice(0, 16),
    english: String(item.english || '').slice(0, 1000),
    arabicMeaning: String(item.arabicMeaning || '').slice(0, 1000),
    arabicPhonetic: String(item.arabicPhonetic || '').slice(0, 1000),
    pronunciationTip: String(item.pronunciationTip || '').slice(0, 1500),
    spellingAndGrammar: String(item.spellingAndGrammar || '').slice(0, 1500),
    status: item.status === 'approved' || item.status === 'rejected' ? item.status : 'pending',
    source: item.source || 'suggest',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (item.sectionId) payload.sectionId = String(item.sectionId).slice(0, 64);
  if (item.level) payload.level = item.level;
  if (typeof item.levelNumber === 'number' && Number.isFinite(item.levelNumber) && item.levelNumber >= 1) {
    payload.levelNumber = Math.min(10000, Math.floor(item.levelNumber));
  }
  if (item.dialogueJson) payload.dialogueJson = String(item.dialogueJson).slice(0, 6000);
  if (item.categoryTitleAr) payload.categoryTitleAr = String(item.categoryTitleAr).slice(0, 120);
  if (item.categoryTitleEn) payload.categoryTitleEn = String(item.categoryTitleEn).slice(0, 120);
  if (item.adminNote) payload.adminNote = String(item.adminNote).slice(0, 500);

  try {
    await setDoc(doc(db, 'peoplesTongueSentences', cleanId), payload);
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    } catch {
      // Non-fatal if user is non-admin attempting pre-approval or offline
    }
  }
}

export async function updatePeoplesTongueInFirestore(
  sentenceId: string,
  patch: Partial<Pick<
    PeoplesTongueFirestoreDoc,
    | 'status'
    | 'english'
    | 'arabicMeaning'
    | 'arabicPhonetic'
    | 'pronunciationTip'
    | 'spellingAndGrammar'
    | 'categoryId'
    | 'sectionId'
    | 'levelNumber'
    | 'dialogueJson'
    | 'adminNote'
  >>
): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified) return;

  const cleanId = sanitizeIdForFirestore(sentenceId);
  const docPath = `peoplesTongueSentences/${cleanId}`;
  try {
    const ref = doc(db, 'peoplesTongueSentences', cleanId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const updatePayload: Record<string, any> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.status) updatePayload.status = patch.status;
    if (typeof patch.english === 'string') updatePayload.english = patch.english.slice(0, 1000);
    if (typeof patch.arabicMeaning === 'string') updatePayload.arabicMeaning = patch.arabicMeaning.slice(0, 1000);
    if (typeof patch.arabicPhonetic === 'string') updatePayload.arabicPhonetic = patch.arabicPhonetic.slice(0, 1000);
    if (typeof patch.pronunciationTip === 'string') updatePayload.pronunciationTip = patch.pronunciationTip.slice(0, 1500);
    if (typeof patch.spellingAndGrammar === 'string') updatePayload.spellingAndGrammar = patch.spellingAndGrammar.slice(0, 1500);
    if (typeof patch.categoryId === 'string') updatePayload.categoryId = patch.categoryId.slice(0, 80);
    if (typeof patch.sectionId === 'string') updatePayload.sectionId = patch.sectionId.slice(0, 64);
    if (typeof patch.levelNumber === 'number' && Number.isFinite(patch.levelNumber) && patch.levelNumber >= 1) {
      updatePayload.levelNumber = Math.min(10000, Math.floor(patch.levelNumber));
    }
    if (typeof patch.dialogueJson === 'string') updatePayload.dialogueJson = patch.dialogueJson.slice(0, 6000);
    if (typeof patch.adminNote === 'string') updatePayload.adminNote = patch.adminNote.slice(0, 500);
    await updateDoc(ref, updatePayload);
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    } catch {
      // Non-fatal fallback
    }
  }
}

export async function fetchPeoplesTongueFromFirestore(
  isAdminUser: boolean
): Promise<PeoplesTongueFirestoreDoc[]> {
  const fbUser = auth.currentUser;
  if (!fbUser) return [];

  const path = 'peoplesTongueSentences';
  try {
    const q = isAdminUser
      ? query(collection(db, path), orderBy('updatedAt', 'desc'), limit(200))
      : query(
          collection(db, path),
          where('status', '==', 'approved'),
          orderBy('updatedAt', 'desc'),
          limit(200)
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, any>;
      return {
        id: data.id || d.id,
        authorUid: data.authorUid || '',
        authorName: data.authorName || 'Meta.Ny User',
        categoryId: data.categoryId || 'basics',
        sectionId: data.sectionId,
        level: data.level,
        levelNumber: typeof data.levelNumber === 'number' ? data.levelNumber : undefined,
        nativeLang: data.nativeLang || 'ar',
        targetLang: data.targetLang || 'en',
        english: data.english || '',
        arabicMeaning: data.arabicMeaning || '',
        arabicPhonetic: data.arabicPhonetic || '',
        pronunciationTip: data.pronunciationTip || '',
        spellingAndGrammar: data.spellingAndGrammar || '',
        dialogueJson: data.dialogueJson,
        categoryTitleAr: data.categoryTitleAr,
        categoryTitleEn: data.categoryTitleEn,
        status: data.status || 'pending',
        source: data.source || 'suggest',
        adminNote: data.adminNote,
      };
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.LIST, path);
    } catch {
      // Non-fatal fallback
    }
    return [];
  }
}
