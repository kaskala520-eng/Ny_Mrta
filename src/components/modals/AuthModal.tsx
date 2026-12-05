import React, { useEffect, useState } from 'react';
import { X, Check, Mail, User as UserIcon, Lock, Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import { User } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  getRegisteredUsers,
  isAuthorizedAdminEmail,
  syncUserToRegistry,
} from '../../utils/adminTracking';
import { signInWithGoogleAccount } from '../../firebase';
import { MetaNyLogo } from '../MetaNyLogo';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  isSecretAdmin?: boolean;
  onLoginSuccess: (user: User) => void;
}

const LOCAL_CREDENTIAL_STORE_KEY = 'metany_email_accounts_v1';

interface StoredLocalCredential {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  preferredLanguage?: string;
}

function hashPasswordFallbackSync(raw: string): string {
  // Deterministic lightweight hash for client fallback storage
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h_${(h >>> 0).toString(16)}_${raw.length}`;
}

async function hashPasswordClient(password: string, email: string): Promise<string> {
  const salted = `metany::${email.toLowerCase().trim()}::${password}`;
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salted));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fallback
  }
  return hashPasswordFallbackSync(salted);
}

function readLocalCredentials(): StoredLocalCredential[] {
  try {
    const raw = localStorage.getItem(LOCAL_CREDENTIAL_STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalCredential(cred: StoredLocalCredential) {
  try {
    const list = readLocalCredentials();
    const idx = list.findIndex((c) => c.email.toLowerCase() === cred.email.toLowerCase());
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...cred };
    } else {
      list.push(cred);
    }
    localStorage.setItem(LOCAL_CREDENTIAL_STORE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  onClose,
  isSecretAdmin = false,
  onLoginSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { language, setLanguage, isRTL } = useLanguage();
  const isArabic = language === 'ar' || isRTL;

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrorMsg('');
      setSavedBanner(false);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const finalizeSignedInUser = (userObj: User) => {
    const withAuth: User = {
      ...userObj,
      isAuthenticated: true,
      preferredLanguage: userObj.preferredLanguage || language,
    };
    const synced = syncUserToRegistry(withAuth);
    if (synced.preferredLanguage && ['ar', 'en', 'ku', 'fr', 'es', 'tr', 'de', 'fa'].includes(synced.preferredLanguage)) {
      setLanguage(synced.preferredLanguage as any);
    }
    setSavedBanner(true);
    setTimeout(() => {
      setSavedBanner(false);
      setSubmitting(false);
      setEmail('');
      setPassword('');
      setName('');
      onLoginSuccess(synced);
      onClose();
    }, 300);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim();
    const normalizedEmail = trimmedEmail.toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg(
        isArabic
          ? 'يرجى إدخال بريد إلكتروني صحيح للمتابعة.'
          : 'Please enter a valid email address.'
      );
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg(
        isArabic
          ? 'يرجى إدخال كلمة مرور من 6 أحرف على الأقل.'
          : 'Please enter a password of at least 6 characters.'
      );
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setErrorMsg(
        isArabic
          ? 'يرجى كتابة اسمك لإنشاء الحساب الجديد.'
          : 'Please enter your name to create your account.'
      );
      return;
    }

    setSubmitting(true);
    const today = new Date().toISOString().split('T')[0];

    try {
      const matchedAdminEmail = await isAuthorizedAdminEmail(trimmedEmail);
      const grantAdmin = Boolean(isSecretAdmin || matchedAdminEmail);
      const passHash = await hashPasswordClient(password, normalizedEmail);
      const derivedName =
        name.trim() ||
        trimmedEmail.split('@')[0] ||
        (isArabic ? 'طالب Meta.Ny' : 'Meta.Ny Student');

      // 1. Try server-backed Email + Password auth first
      let serverUser: User | null = null;
      let serverRejectedMsg: string | null = null;

      try {
        const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: trimmedEmail,
            password,
            name: derivedName,
            preferredLanguage: language,
          }),
        });
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data?.success && data?.user) {
          serverUser = data.user as User;
        } else if (resp.status >= 400 && resp.status < 500 && data?.error) {
          serverRejectedMsg = isArabic ? data.errorAr || data.error : data.errorEn || data.error;
        }
      } catch {
        // Offline / server unavailable -> fall through to local persistent account store
      }

      if (serverRejectedMsg) {
        setSubmitting(false);
        setErrorMsg(serverRejectedMsg);
        return;
      }

      if (serverUser) {
        saveLocalCredential({
          id: serverUser.id,
          name: serverUser.name || derivedName,
          email: normalizedEmail,
          passwordHash: passHash,
          preferredLanguage: serverUser.preferredLanguage || language,
        });

        const existingUsers = getRegisteredUsers();
        const localSaved = existingUsers.find(
          (u) => u.id === serverUser!.id || u.email?.toLowerCase() === normalizedEmail
        );

        const mergedUser: User = {
          ...localSaved,
          ...serverUser,
          id: grantAdmin ? 'local_secret_admin' : serverUser.id,
          email: grantAdmin ? '' : serverUser.email || trimmedEmail,
          name: serverUser.name || localSaved?.name || derivedName,
          isAdmin: Boolean(grantAdmin || serverUser.isAdmin),
          isVIP: Boolean(grantAdmin || serverUser.isVIP || localSaved?.isVIP),
          hideAds: Boolean(grantAdmin || serverUser.hideAds || localSaved?.hideAds),
          isAuthenticated: true,
          preferredLanguage: serverUser.preferredLanguage || localSaved?.preferredLanguage || language,
          studyProfile: serverUser.studyProfile || localSaved?.studyProfile,
          studyPartnerPrefs: serverUser.studyPartnerPrefs || localSaved?.studyPartnerPrefs,
          lastLoginDate: today,
          visitCount: ((localSaved?.visitCount || serverUser.visitCount || 0) + 1),
          usageCount: localSaved?.usageCount ?? serverUser.usageCount ?? 0,
          dailyStreak: localSaved?.dailyStreak ?? serverUser.dailyStreak ?? 1,
          createdAt: serverUser.createdAt || localSaved?.createdAt || today,
        };

        finalizeSignedInUser(mergedUser);
        return;
      }

      // 2. Fallback local account store (preserves offline registration & password check)
      const localCreds = readLocalCredentials();
      const matchedCred = localCreds.find((c) => c.email.toLowerCase() === normalizedEmail);
      const existingUsers = getRegisteredUsers();
      const existingProfile = existingUsers.find((u) => u.email?.toLowerCase() === normalizedEmail);

      if (mode === 'register') {
        if (matchedCred) {
          setSubmitting(false);
          setErrorMsg(
            isArabic
              ? 'هذا البريد الإلكتروني مسجل مسبقاً. اختر "تسجيل دخول" وأدخل كلمة المرور.'
              : 'This email is already registered. Please switch to Sign In.'
          );
          return;
        }
        const newId = grantAdmin ? 'local_secret_admin' : `user_${Date.now()}`;
        saveLocalCredential({
          id: newId,
          name: derivedName,
          email: normalizedEmail,
          passwordHash: passHash,
          preferredLanguage: language,
        });

        finalizeSignedInUser({
          id: newId,
          name: derivedName,
          email: grantAdmin ? '' : trimmedEmail,
          isAuthenticated: true,
          preferredLanguage: language,
          isAdmin: grantAdmin,
          isVIP: grantAdmin,
          hideAds: grantAdmin,
          isBanned: false,
          usageCount: 0,
          visitCount: 1,
          dailyStreak: 1,
          lastLoginDate: today,
          createdAt: today,
        });
        return;
      }

      // Sign-In mode against local store
      if (!matchedCred) {
        setSubmitting(false);
        setErrorMsg(
          isArabic
            ? 'لا يوجد حساب مسجل بهذا البريد الإلكتروني. اضغط "إنشاء حساب جديد".'
            : 'No account found for this email. Please select Create New Account.'
        );
        return;
      }

      if (matchedCred.passwordHash !== passHash) {
        setSubmitting(false);
        setErrorMsg(
          isArabic ? 'كلمة المرور غير صحيحة. حاول مرة أخرى.' : 'Incorrect password. Please try again.'
        );
        return;
      }

      const signedUser: User = existingProfile
        ? {
            ...existingProfile,
            id: grantAdmin ? 'local_secret_admin' : existingProfile.id,
            name: existingProfile.name || matchedCred.name || derivedName,
            email: grantAdmin ? '' : trimmedEmail,
            isAuthenticated: true,
            isAdmin: Boolean(grantAdmin || existingProfile.isAdmin),
            isVIP: Boolean(grantAdmin || existingProfile.isVIP),
            hideAds: Boolean(grantAdmin || existingProfile.hideAds),
            visitCount: (existingProfile.visitCount || 0) + 1,
            lastLoginDate: today,
          }
        : {
            id: grantAdmin ? 'local_secret_admin' : matchedCred.id,
            name: matchedCred.name || derivedName,
            email: grantAdmin ? '' : trimmedEmail,
            isAuthenticated: true,
            preferredLanguage: matchedCred.preferredLanguage || language,
            isAdmin: grantAdmin,
            isVIP: grantAdmin,
            hideAds: grantAdmin,
            isBanned: false,
            usageCount: 0,
            visitCount: 1,
            dailyStreak: 1,
            lastLoginDate: today,
            createdAt: today,
          };

      finalizeSignedInUser(signedUser);
    } catch {
      setSubmitting(false);
      setErrorMsg(isArabic ? 'تعذر إتمام العملية حالياً.' : 'Unable to complete authentication.');
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const fbAccount = await signInWithGoogleAccount();
      const today = new Date().toISOString().split('T')[0];
      const grantAdmin = Boolean(isSecretAdmin || fbAccount.isAdmin);
      const userObj: User = {
        id: grantAdmin ? 'local_secret_admin' : fbAccount.uid,
        name: fbAccount.displayName,
        email: grantAdmin ? '' : fbAccount.email,
        isAuthenticated: true,
        preferredLanguage: language,
        isAdmin: grantAdmin,
        isVIP: grantAdmin,
        hideAds: grantAdmin,
        isBanned: false,
        usageCount: 0,
        visitCount: 1,
        dailyStreak: 1,
        lastLoginDate: today,
        createdAt: today,
      };
      finalizeSignedInUser(userObj);
    } catch (err: any) {
      setSubmitting(false);
      setErrorMsg(
        err?.message ||
          (isArabic
            ? 'تعذر تسجيل الدخول عبر Google. استخدم البريد الإلكتروني وكلمة المرور أدناه.'
            : 'Google Sign-In failed. Please use Email & Password below.')
      );
    }
  };

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[80] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        className={`bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden ${
          isArabic ? 'text-right' : 'text-left'
        } p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200 transition-colors`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <MetaNyLogo size="md" />
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 font-['Cairo',sans-serif]">
                {mode === 'login'
                  ? isArabic
                    ? 'تسجيل دخول'
                    : 'Sign In'
                  : isArabic
                  ? 'انشاء حساب جديد'
                  : 'Create New Account'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Meta.Ny · {isArabic ? 'روبوكون' : 'RoboCon'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mt-4 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mode === 'login'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{isArabic ? 'تسجيل دخول' : 'Sign In'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg('');
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mode === 'register'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{isArabic ? 'انشاء حساب جديد' : 'Create Account'}</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 mt-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isArabic ? 'الاسم الكامل' : 'Full Name'}
              </label>
              <div className="relative">
                <UserIcon
                  className={`w-4 h-4 text-slate-400 absolute top-3 ${isArabic ? 'right-3.5' : 'left-3.5'}`}
                />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isArabic ? 'مثال: سارة علي' : 'e.g. Sarah Ali'}
                  required={mode === 'register'}
                  className={`w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl ${
                    isArabic ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'
                  } py-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-blue-500`}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {isArabic ? 'البريد الإلكتروني (الإيميل)' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute top-3 left-3.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 text-left"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {isArabic ? 'كلمة المرور' : 'Password'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute top-3 left-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 text-left"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute top-2.5 right-3 p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={isArabic ? 'إظهار/إخفاء كلمة المرور' : 'Toggle password visibility'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-xs font-bold border border-rose-200 dark:border-rose-800/70">
              {errorMsg}
            </div>
          )}

          {savedBanner && (
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 border border-emerald-200 dark:border-emerald-800/70">
              <Check className="w-4 h-4" />{' '}
              {isArabic ? 'تم تسجيل الدخول وتفعيل الحساب بنجاح' : 'Signed in successfully'}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/25 transition-all cursor-pointer"
          >
            {mode === 'login'
              ? isArabic
                ? 'تسجيل دخول'
                : 'Sign In'
              : isArabic
              ? 'انشاء حساب جديد'
              : 'Create New Account'}
          </button>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="font-black text-blue-600">G</span>
            <span>{isArabic ? 'المتابعة بحساب Google' : 'Continue with Google'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
