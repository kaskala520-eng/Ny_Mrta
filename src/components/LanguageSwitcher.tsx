import React from 'react';
import { Globe, MapPin } from 'lucide-react';
import { useLanguage, VALID_SITE_LANGUAGES } from '../i18n/LanguageContext';
import { SupportedLanguage, translations } from '../i18n/translations';

interface LanguageSwitcherProps {
  variant?: 'segmented' | 'button' | 'settings';
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'segmented',
  className = '',
}) => {
  const { language, languageMode, setLanguage, resetToAutoLanguage, toggleLanguage, t, isRTL } =
    useLanguage();
  const isArabic = language === 'ar';

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={toggleLanguage}
        data-testid="language-switcher"
        aria-label={t.toggleLangTooltip}
        title={t.toggleLangTooltip}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors shadow-2xs cursor-pointer ${className}`}
      >
        <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
        <span>{isArabic ? 'English' : 'العربية'}</span>
      </button>
    );
  }

  if (variant === 'settings') {
    return (
      <div
        data-testid="language-switcher-settings"
        role="group"
        aria-label={t.appLanguageLabel}
        className={`space-y-2 ${className}`}
      >
        <button
          type="button"
          onClick={resetToAutoLanguage}
          aria-pressed={languageMode === 'auto'}
          className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            languageMode === 'auto'
              ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700'
              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>
            {isRTL
              ? `تلقائي حسب الموقع ولغة الهاتف (${translations[language]?.langName || language})`
              : `Auto (Location & Phone: ${translations[language]?.langName || language})`}
          </span>
        </button>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
          {VALID_SITE_LANGUAGES.map((code) => {
            const spec = translations[code];
            const active = language === code && languageMode === 'manual';
            const testId = code === 'ar' ? 'lang-ar-settings' : code === 'en' ? 'lang-en-settings' : undefined;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setLanguage(code)}
                aria-pressed={language === code}
                data-testid={testId}
                className={`flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  active || language === code
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/80 dark:border-slate-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span>{spec.flag}</span>
                <span className="truncate">{spec.language}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="language-switcher"
      role="group"
      aria-label={t.toggleLangTooltip}
      title={t.toggleLangTooltip}
      className={`inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-800 shadow-2xs ${className}`}
    >
      <span className="px-1 text-blue-600 dark:text-blue-400 flex items-center" aria-hidden="true">
        <Globe className="w-3.5 h-3.5" />
      </span>
      <button
        type="button"
        onClick={() => setLanguage('ar')}
        data-testid="lang-ar"
        aria-pressed={isArabic}
        className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
          isArabic
            ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/80 dark:border-slate-700'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        العربية
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        data-testid="lang-en"
        aria-pressed={language === 'en'}
        className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
          language === 'en'
            ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/80 dark:border-slate-700'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        EN
      </button>

      {/* Full Site Languages & Auto Location/Device Dropdown */}
      <select
        aria-label={t.appLanguageLabel}
        value={languageMode === 'auto' ? '__auto__' : language}
        onChange={(e) => {
          const val = e.target.value;
          if (val === '__auto__') {
            resetToAutoLanguage();
          } else {
            setLanguage(val as SupportedLanguage);
          }
        }}
        className="px-1.5 py-1 rounded-lg text-[11px] font-bold bg-white/80 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 focus:outline-none cursor-pointer"
      >
        <option value="__auto__">
          {isRTL
            ? `تلقائي (${translations[language]?.language || language})`
            : `Auto (${translations[language]?.language || language})`}
        </option>
        {VALID_SITE_LANGUAGES.map((code) => (
          <option key={code} value={code}>
            {translations[code].flag} {translations[code].langName}
          </option>
        ))}
      </select>
    </div>
  );
};
