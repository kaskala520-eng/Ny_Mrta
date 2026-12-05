import React from 'react';
import { Lock, LogIn, UserPlus, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface AuthRequiredDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSignIn: () => void;
  onSelectRegister: () => void;
}

export const AuthRequiredDialog: React.FC<AuthRequiredDialogProps> = ({
  isOpen,
  onClose,
  onSelectSignIn,
  onSelectRegister,
}) => {
  const { language, isRTL } = useLanguage();
  const isArabic = language === 'ar' || isRTL;

  if (!isOpen) return null;

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[70] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5 ${
          isArabic ? 'text-right' : 'text-left'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                {isArabic ? 'تسجيل الدخول مطلوب' : 'Sign In Required'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Meta.Ny · {isArabic ? 'روبوكون' : 'RoboCon'}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={isArabic ? 'إغلاق' : 'Close'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm sm:text-[15px] font-bold text-slate-800 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-4">
          {isArabic
            ? 'سجل دخول بالايميل اولا حتى تستخدم روبوكون'
            : 'Sign in with email first to use RoboCon and Meta.Ny tools'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onSelectSignIn}
            className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>{isArabic ? 'تسجيل دخول' : 'Sign In'}</span>
          </button>

          <button
            type="button"
            onClick={onSelectRegister}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4 text-blue-600 shrink-0" />
            <span>{isArabic ? 'انشاء حساب جديد' : 'Create New Account'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
