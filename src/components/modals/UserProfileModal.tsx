import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  User as UserIcon,
  Crown,
  Check,
  Sun,
  Moon,
  GraduationCap,
  KeyRound,
  Eye,
  EyeOff,
  Sparkles,
  Trash2,
  Loader2,
} from 'lucide-react';
import { User, isLoggedInAccount } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { formatStudyCountryName, formatStudyGradeLabel } from '../../utils/studyProfileData';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onUpdateUser: (user: User) => void;
  onOpenAuth?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateUser,
  onOpenAuth,
}) => {
  const [name, setName] = useState(currentUser?.name || '');
  const [success, setSuccess] = useState(false);
  const { isDark, setTheme } = useTheme();
  const { t, isRTL, language } = useLanguage();
  const isArabic = language === 'ar' || isRTL;
  const isSignedIn = isLoggedInAccount(currentUser);

  // Gemini API Key settings state
  const [geminiApiKeyInput, setGeminiApiKeyInput] = useState('');
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [geminiConnected, setGeminiConnected] = useState(false);
  const [geminiHasCustom, setGeminiHasCustom] = useState(false);
  const [geminiMaskedKey, setGeminiMaskedKey] = useState('');
  const [geminiBusy, setGeminiBusy] = useState(false);
  const [geminiFeedback, setGeminiFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const loadGeminiStatus = useCallback(async () => {
    try {
      const q = currentUser?.id ? `?userId=${encodeURIComponent(currentUser.id)}` : '';
      const resp = await fetch(`/api/settings/gemini${q}`);
      if (!resp.ok) return;
      const data = await resp.json();
      if (data?.success) {
        setGeminiConnected(Boolean(data.connected));
        setGeminiHasCustom(Boolean(data.hasCustomKey));
        setGeminiMaskedKey(String(data.maskedKey || ''));
      }
    } catch {
      // ignore offline
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (isOpen) {
      setName(currentUser?.name || (isArabic ? 'مستخدم Meta.Ny' : 'Meta.Ny User'));
      setSuccess(false);
      setGeminiApiKeyInput('');
      setGeminiFeedback(null);
      void loadGeminiStatus();
    }
  }, [isOpen, currentUser, isArabic, loadGeminiStatus]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const updated: User = {
      ...currentUser,
      name: name.trim() || (isArabic ? 'مستخدم Meta.Ny' : 'Meta.Ny User'),
    };
    onUpdateUser(updated);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  };

  const handleSaveGeminiKey = async (action: 'save' | 'clear') => {
    if (!isSignedIn || !currentUser) {
      setGeminiFeedback({
        kind: 'err',
        text: isArabic
          ? 'يرجى تسجيل الدخول بالبريد الإلكتروني أولاً لحفظ مفتاح Gemini.'
          : 'Please sign in with email first to save your Gemini API Key.',
      });
      return;
    }

    const trimmed = geminiApiKeyInput.trim();
    if (action === 'save' && trimmed.length < 16) {
      setGeminiFeedback({
        kind: 'err',
        text: isArabic ? 'أدخل مفتاح Gemini API صالحاً.' : 'Please enter a valid Gemini API Key.',
      });
      return;
    }

    setGeminiBusy(true);
    setGeminiFeedback(null);
    try {
      const resp = await fetch('/api/settings/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          apiKey: action === 'clear' ? '' : trimmed,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.success) {
        setGeminiFeedback({
          kind: 'err',
          text:
            data?.error ||
            (isArabic ? 'تعذر حفظ المفتاح الآن.' : 'Could not update Gemini API Key.'),
        });
        return;
      }

      setGeminiConnected(Boolean(data.connected));
      setGeminiHasCustom(Boolean(data.hasCustomKey));
      setGeminiMaskedKey(String(data.maskedKey || ''));
      setGeminiApiKeyInput('');
      setGeminiFeedback({
        kind: 'ok',
        text:
          action === 'clear'
            ? isArabic
              ? 'تم مسح المفتاح المخصص.'
              : 'Custom Gemini key cleared.'
            : isArabic
              ? 'تم ربط وتفعيل مفتاح Gemini بنجاح في روبوكون.'
              : 'Gemini API Key connected and active in RoboCon.',
      });
      onUpdateUser({ ...currentUser, hasCustomGeminiKey: Boolean(data.hasCustomKey) });
      window.dispatchEvent(new CustomEvent('metany:gemini-status-changed'));
    } catch {
      setGeminiFeedback({
        kind: 'err',
        text: isArabic ? 'خطأ في الاتصال بالخادم.' : 'Network error connecting to server.',
      });
    } finally {
      setGeminiBusy(false);
    }
  };

  const studyProfile = currentUser?.studyProfile;

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        className={`bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-auto ${
          isRTL ? 'text-right' : 'text-left'
        }`}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t.profileModalTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.profileModalSubtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
            <div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                {t.accountStatusLabel}
              </span>
              <div className="mt-1">
                {currentUser?.isVIP ? (
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 border border-transparent dark:border-amber-800/60 px-2.5 py-1 rounded-md inline-flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5 fill-amber-600 dark:fill-amber-400" />{' '}
                    {t.vipMemberLabel}
                  </span>
                ) : (
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-700 px-2.5 py-1 rounded-md inline-block">
                    {t.freeMemberLabel}
                  </span>
                )}
              </div>
            </div>

            <div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                {t.streakDaysLabel}
              </span>
              <div className="mt-1 text-sm font-black text-amber-600 dark:text-amber-400 font-mono">
                {currentUser?.dailyStreak || 1} {t.dayStreakSuffix} 🔥
              </div>
            </div>
          </div>

          {studyProfile && (
            <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-800 dark:text-blue-300">
                <GraduationCap className="w-4 h-4" />
                <span>{isArabic ? 'ملفي الدراسي' : 'My Study Profile'}</span>
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-200 flex flex-wrap gap-x-4 gap-y-1">
                <span>
                  <strong>{isArabic ? 'البلد:' : 'Country:'}</strong>{' '}
                  {formatStudyCountryName(studyProfile.country, isArabic)}
                </span>
                <span>
                  <strong>{isArabic ? 'العمر:' : 'Age:'}</strong> {studyProfile.age}
                </span>
                <span>
                  <strong>{isArabic ? 'المرحلة:' : 'Grade:'}</strong>{' '}
                  {formatStudyGradeLabel(studyProfile.country, studyProfile.grade, isArabic)}
                </span>
              </div>
            </div>
          )}

          {/* Language Preference Switcher */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.appLanguageLabel}
            </label>
            <LanguageSwitcher variant="settings" />
          </div>

          {/* Theme Preference Switcher */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.appThemeLabel}
            </label>
            <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  !isDark
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>{t.lightMode}</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isDark
                    ? 'bg-slate-900 text-amber-300 shadow-xs border border-slate-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-blue-400" />
                <span>{t.darkMode}</span>
              </button>
            </div>
          </div>

          {/* Gemini API Key Settings Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                <KeyRound className="w-4 h-4 text-blue-600" />
                <span>{isArabic ? 'مفتاح Gemini API لروبوكون' : 'Gemini API Key for RoboCon'}</span>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  geminiConnected
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>
                  {geminiConnected
                    ? isArabic
                      ? 'متصل'
                      : 'Connected'
                    : isArabic
                      ? 'الوضع الاحتياطي'
                      : 'Fallback Mode'}
                </span>
              </span>
            </div>

            {geminiMaskedKey && (
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono" dir="ltr">
                {isArabic ? 'المفتاح النشط: ' : 'Active key: '}
                {geminiMaskedKey}
              </div>
            )}

            <div className="relative flex items-center">
              <input
                type={showGeminiKey ? 'text' : 'password'}
                dir="ltr"
                value={geminiApiKeyInput}
                onChange={(e) => setGeminiApiKeyInput(e.target.value)}
                placeholder={isArabic ? 'أدخل Gemini API Key (اختياري)...' : 'Enter Gemini API Key (optional)...'}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 pe-9 text-xs font-mono text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowGeminiKey((v) => !v)}
                className="absolute end-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                aria-label={showGeminiKey ? 'Hide key' : 'Show key'}
              >
                {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={geminiBusy || !geminiApiKeyInput.trim()}
                onClick={() => void handleSaveGeminiKey('save')}
                className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {geminiBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>{isArabic ? 'حفظ وتفعيل المفتاح' : 'Save & Activate Key'}</span>
              </button>
              {geminiHasCustom && (
                <button
                  type="button"
                  disabled={geminiBusy}
                  onClick={() => void handleSaveGeminiKey('clear')}
                  className="py-2 px-3 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-rose-100 hover:text-rose-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isArabic ? 'مسح' : 'Clear'}</span>
                </button>
              )}
            </div>

            {geminiFeedback && (
              <div
                className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg ${
                  geminiFeedback.kind === 'ok'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                }`}
              >
                {geminiFeedback.text}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {t.fullNameLabel}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 ${
                isRTL ? 'text-right' : 'text-left'
              }`}
            />
          </div>

          {success && (
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 border border-emerald-200 dark:border-emerald-800/70">
              <Check className="w-4 h-4" /> {t.profileSavedMsg}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
          >
            {t.saveChangesBtn}
          </button>

          {onOpenAuth && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
            >
              {isRTL ? 'تسجيل الدخول / تبديل الحساب بالبريد الإلكتروني' : 'Sign In / Switch Account by Email'}
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

