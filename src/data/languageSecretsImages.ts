import langHeroImg from '../assets/images/lang_secrets_hero_1796270808984.jpg';
import catHomeImg from '../assets/images/lang_cat_home_1796270809420.jpg';
import catMarketImg from '../assets/images/lang_cat_market_1796270810165.jpg';
import catStudyImg from '../assets/images/lang_cat_study_1796270810324.jpg';
import catWorkBusinessImg from '../assets/images/lang_cat_work_business_1796270809068.jpg';
import catTravelAirportImg from '../assets/images/lang_cat_travel_airport_1796270810988.jpg';

export const LANGUAGE_SECRETS_HERO_IMAGE = langHeroImg;

export const CATEGORY_IMAGE_MAP: Record<string, string> = {
  home: catHomeImg,
  market: catMarketImg,
  study: catStudyImg,
  work: catWorkBusinessImg,
  business: catWorkBusinessImg,
  airports: catTravelAirportImg,
  travel: catTravelAirportImg,
};

/**
 * Generates clean bespoke illustrated SVG scenes for specialized categories
 * beyond the generated raster illustrations so every category card features
 * rich dedicated artwork with zero broken image states.
 */
export const CATEGORY_GRADIENT_THEMES: Record<
  string,
  { bgFrom: string; bgTo: string; badgeBg: string; accentHex: string }
> = {
  basics: {
    bgFrom: '#0ea5e9',
    bgTo: '#2563eb',
    badgeBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
    accentHex: '#0284c7',
  },
  home: {
    bgFrom: '#f59e0b',
    bgTo: '#ea580c',
    badgeBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    accentHex: '#d97706',
  },
  market: {
    bgFrom: '#10b981',
    bgTo: '#059669',
    badgeBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    accentHex: '#059669',
  },
  study: {
    bgFrom: '#3b82f6',
    bgTo: '#1d4ed8',
    badgeBg: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
    accentHex: '#2563eb',
  },
  work: {
    bgFrom: '#0f766e',
    bgTo: '#0e7490',
    badgeBg: 'bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30',
    accentHex: '#0d9488',
  },
  interviews: {
    bgFrom: '#4f46e5',
    bgTo: '#1e40af',
    badgeBg: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    accentHex: '#4f46e5',
  },
  airports: {
    bgFrom: '#0284c7',
    bgTo: '#0369a1',
    badgeBg: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
    accentHex: '#0891b2',
  },
  travel: {
    bgFrom: '#06b6d4',
    bgTo: '#2563eb',
    badgeBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
    accentHex: '#0284c7',
  },
  teaching: {
    bgFrom: '#8b5cf6',
    bgTo: '#6d28d9',
    badgeBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30',
    accentHex: '#7c3aed',
  },
  pharmacy: {
    bgFrom: '#e11d48',
    bgTo: '#be123c',
    badgeBg: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    accentHex: '#e11d48',
  },
  engineering: {
    bgFrom: '#d97706',
    bgTo: '#b45309',
    badgeBg: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30',
    accentHex: '#ea580c',
  },
  law: {
    bgFrom: '#475569',
    bgTo: '#1e293b',
    badgeBg: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
    accentHex: '#334155',
  },
  patients: {
    bgFrom: '#0d9488',
    bgTo: '#0f766e',
    badgeBg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    accentHex: '#0d9488',
  },
  business: {
    bgFrom: '#1e3a8a',
    bgTo: '#0f172a',
    badgeBg: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
    accentHex: '#1d4ed8',
  },
  restaurants: {
    bgFrom: '#ea580c',
    bgTo: '#dc2626',
    badgeBg: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30',
    accentHex: '#ea580c',
  },
  custom: {
    bgFrom: '#2563eb',
    bgTo: '#0891b2',
    badgeBg: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
    accentHex: '#0284c7',
  },
};
