import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SupportedLanguage, Translations, translations } from './translations';
import { detectUserLocation, getCachedUserLocationSync } from '../utils/userLocation';
import { countryCodeToSiteLanguage } from '../utils/studyProfileData';

export const METANY_LANG_KEY = 'metany_lang';
export const METANY_LANG_MANUAL_KEY = 'metany_lang_manual';
export const METANY_LANG_CHANGED_EVENT = 'metany:language-changed';

export type SiteLanguageMode = 'auto' | 'manual';

interface LanguageContextType {
  language: SupportedLanguage;
  languageMode: SiteLanguageMode;
  setLanguage: (lang: SupportedLanguage) => void;
  resetToAutoLanguage: () => void;
  toggleLanguage: () => void;
  t: Translations;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'ar',
  languageMode: 'auto',
  setLanguage: () => {},
  resetToAutoLanguage: () => {},
  toggleLanguage: () => {},
  t: translations.ar,
  isRTL: true,
});

export const VALID_SITE_LANGUAGES: SupportedLanguage[] = [
  'ar',
  'en',
  'ku',
  'fr',
  'es',
  'tr',
  'de',
  'fa',
];

function detectDeviceNavigatorLanguage(): SupportedLanguage | null {
  try {
    if (typeof navigator === 'undefined') return null;
    const navLangs =
      Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language || ''];
    for (const rawLang of navLangs) {
      const l = String(rawLang || '').toLowerCase();
      if (!l) continue;
      if (l.startsWith('ar')) return 'ar';
      if (l.startsWith('ku') || l.startsWith('ckb')) return 'ku';
      if (l.startsWith('fa')) return 'fa';
      if (l.startsWith('tr')) return 'tr';
      if (l.startsWith('fr')) return 'fr';
      if (l.startsWith('es')) return 'es';
      if (l.startsWith('de')) return 'de';
      if (l.startsWith('en')) return 'en';
    }
  } catch {
    // ignore
  }
  return null;
}

function detectTimezoneLanguage(): SupportedLanguage | null {
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const tzLower = timeZone.toLowerCase();
    if (!tzLower) return null;

    if (tzLower.includes('erbil') || tzLower.includes('sulaymaniyah')) return 'ku';
    if (
      tzLower.includes('baghdad') ||
      tzLower.includes('riyadh') ||
      tzLower.includes('cairo') ||
      tzLower.includes('dubai') ||
      tzLower.includes('damascus') ||
      tzLower.includes('beirut') ||
      tzLower.includes('amman') ||
      tzLower.includes('kuwait') ||
      tzLower.includes('qatar') ||
      tzLower.includes('bahrain') ||
      tzLower.includes('muscat') ||
      tzLower.includes('aden') ||
      tzLower.includes('khartoum') ||
      tzLower.includes('tripoli') ||
      tzLower.includes('tunis') ||
      tzLower.includes('algiers') ||
      tzLower.includes('casablanca')
    ) {
      return 'ar';
    }
    if (tzLower.includes('tehran') || tzLower.includes('kabul')) return 'fa';
    if (tzLower.includes('istanbul')) return 'tr';
    if (tzLower.includes('paris') || tzLower.includes('brussels') || tzLower.includes('monaco')) return 'fr';
    if (tzLower.includes('berlin') || tzLower.includes('vienna') || tzLower.includes('zurich')) return 'de';
    if (
      tzLower.includes('madrid') ||
      tzLower.includes('mexico') ||
      tzLower.includes('buenos_aires') ||
      tzLower.includes('bogota') ||
      tzLower.includes('santiago') ||
      tzLower.includes('lima')
    ) {
      return 'es';
    }
    if (
      tzLower.startsWith('america/new_york') ||
      tzLower.startsWith('america/chicago') ||
      tzLower.startsWith('america/denver') ||
      tzLower.startsWith('america/los_angeles') ||
      tzLower.startsWith('america/toronto') ||
      tzLower.includes('london') ||
      tzLower.includes('sydney') ||
      tzLower.includes('melbourne') ||
      tzLower.includes('auckland')
    ) {
      return 'en';
    }
  } catch {
    // ignore
  }
  return null;
}

function resolveCombinedAutoLanguage(countryCode?: string): SupportedLanguage {
  const deviceLang = detectDeviceNavigatorLanguage();
  const tzLang = detectTimezoneLanguage();
  const geoLang = countryCodeToSiteLanguage(countryCode);

  // If user's phone is explicitly set to Kurdish, honor Kurdish in regional proximity
  if (deviceLang === 'ku') return 'ku';

  // If we have a clear regional country mapping (non-generic fallback), prioritize country location
  // unless country is outside dedicated groups where device language should win
  if (geoLang && VALID_SITE_LANGUAGES.includes(geoLang)) {
    // If country maps to Arabic/Turkish/French/German/Spanish/Persian directly:
    if (geoLang !== 'en') return geoLang;
    // If Geo-IP returned 'en' only as a global fallback for e.g. Japan/Sweden/etc., honor device language if supported
    if (deviceLang && deviceLang !== 'en') return deviceLang;
    return 'en';
  }

  return deviceLang || tzLang || 'ar';
}

function detectInitialSiteLanguage(): { lang: SupportedLanguage; mode: SiteLanguageMode } {
  try {
    const manual = localStorage.getItem(METANY_LANG_MANUAL_KEY) === '1';
    const saved = localStorage.getItem(METANY_LANG_KEY) as SupportedLanguage | null;
    if (manual && saved && VALID_SITE_LANGUAGES.includes(saved)) {
      return { lang: saved, mode: 'manual' };
    }

    const cachedLoc = getCachedUserLocationSync();
    if (cachedLoc?.countryCode && cachedLoc.countryCode !== 'XX') {
      return { lang: resolveCombinedAutoLanguage(cachedLoc.countryCode), mode: 'auto' };
    }

    const deviceLang = detectDeviceNavigatorLanguage();
    const tzLang = detectTimezoneLanguage();
    // Respect phone language + timezone immediately on first paint before Geo-IP completes
    if (deviceLang === 'ku') return { lang: 'ku', mode: 'auto' };
    if (tzLang && VALID_SITE_LANGUAGES.includes(tzLang)) {
      return { lang: tzLang, mode: 'auto' };
    }
    if (deviceLang && VALID_SITE_LANGUAGES.includes(deviceLang)) {
      return { lang: deviceLang, mode: 'auto' };
    }
  } catch (err) {
    console.warn('Geo-language detection error:', err);
  }

  return { lang: 'ar', mode: 'auto' };
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = detectInitialSiteLanguage();
  const [language, setLanguageState] = useState<SupportedLanguage>(initial.lang);
  const [languageMode, setLanguageMode] = useState<SiteLanguageMode>(initial.mode);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    const safeLang = VALID_SITE_LANGUAGES.includes(lang) ? lang : 'ar';
    setLanguageState(safeLang);
    setLanguageMode('manual');
    try {
      localStorage.setItem(METANY_LANG_KEY, safeLang);
      localStorage.setItem(METANY_LANG_MANUAL_KEY, '1');
      window.dispatchEvent(
        new CustomEvent(METANY_LANG_CHANGED_EVENT, {
          detail: { language: safeLang, mode: 'manual' },
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const resetToAutoLanguage = useCallback(() => {
    try {
      localStorage.removeItem(METANY_LANG_MANUAL_KEY);
      localStorage.removeItem(METANY_LANG_KEY);
    } catch {
      // ignore
    }
    setLanguageMode('auto');

    const immediate = detectInitialSiteLanguage().lang;
    setLanguageState(immediate);

    void detectUserLocation(true)
      .then((loc) => {
        if (localStorage.getItem(METANY_LANG_MANUAL_KEY) === '1') return;
        const resolved = resolveCombinedAutoLanguage(loc?.countryCode);
        setLanguageState(resolved);
        try {
          localStorage.setItem(METANY_LANG_KEY, resolved);
          window.dispatchEvent(
            new CustomEvent(METANY_LANG_CHANGED_EVENT, {
              detail: { language: resolved, mode: 'auto' },
            })
          );
        } catch {
          // ignore
        }
      })
      .catch(() => {});
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  }, [language, setLanguage]);

  // Passive Geo-IP + phone language detection whenever site language is in auto mode
  useEffect(() => {
    try {
      if (localStorage.getItem(METANY_LANG_MANUAL_KEY) === '1') return;

      let cancelled = false;
      void detectUserLocation()
        .then((loc) => {
          if (cancelled || localStorage.getItem(METANY_LANG_MANUAL_KEY) === '1') return;
          const mapped = resolveCombinedAutoLanguage(loc?.countryCode);
          if (mapped && VALID_SITE_LANGUAGES.includes(mapped)) {
            setLanguageState(mapped);
            setLanguageMode('auto');
            try {
              localStorage.setItem(METANY_LANG_KEY, mapped);
            } catch {
              // ignore
            }
          }
        })
        .catch(() => {});

      return () => {
        cancelled = true;
      };
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    const active = translations[language] || translations.ar;
    document.documentElement.dir = active.dir;
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === METANY_LANG_KEY && e.newValue && e.newValue in translations) {
        setLanguageState(e.newValue as SupportedLanguage);
      }
      if (e.key === METANY_LANG_MANUAL_KEY) {
        setLanguageMode(e.newValue === '1' ? 'manual' : 'auto');
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const activeTranslations = translations[language] || translations.ar;

  const value: LanguageContextType = {
    language,
    languageMode,
    setLanguage,
    resetToAutoLanguage,
    toggleLanguage,
    t: activeTranslations,
    isRTL: activeTranslations.dir === 'rtl',
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage() {
  return useContext(LanguageContext);
}
