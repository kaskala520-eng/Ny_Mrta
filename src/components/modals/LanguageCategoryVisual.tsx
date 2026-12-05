import React, { useState } from 'react';
import {
  BookOpenCheck,
  Briefcase,
  Compass,
  GraduationCap,
  HeartPulse,
  Home,
  Pill,
  Plane,
  Scale,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  UserCheck,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react';
import { CATEGORY_GRADIENT_THEMES } from '../../data/languageSecretsImages';

interface LanguageCategoryVisualProps {
  themeKey: string;
  imageUrl?: string;
  title: string;
  iconName: string;
  className?: string;
}

export function getCategoryIcon(iconName: string) {
  switch (iconName) {
    case 'Home':
      return Home;
    case 'ShoppingBag':
      return ShoppingBag;
    case 'GraduationCap':
      return GraduationCap;
    case 'Briefcase':
      return Briefcase;
    case 'UserCheck':
      return UserCheck;
    case 'Plane':
      return Plane;
    case 'Compass':
      return Compass;
    case 'BookOpenCheck':
      return BookOpenCheck;
    case 'Pill':
      return Pill;
    case 'Wrench':
      return Wrench;
    case 'Scale':
      return Scale;
    case 'HeartPulse':
      return HeartPulse;
    case 'TrendingUp':
      return TrendingUp;
    case 'UtensilsCrossed':
      return UtensilsCrossed;
    default:
      return Sparkles;
  }
}

export const LanguageCategoryVisual: React.FC<LanguageCategoryVisualProps> = ({
  themeKey,
  imageUrl,
  title,
  iconName,
  className = 'h-32 w-full',
}) => {
  const [imgError, setImgError] = useState(false);
  const theme = CATEGORY_GRADIENT_THEMES[themeKey] || CATEGORY_GRADIENT_THEMES.custom;
  const Icon = getCategoryIcon(iconName);

  if (imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(135deg, ${theme.bgFrom} 0%, ${theme.bgTo} 100%)`,
      }}
    >
      {/* Bespoke geometric layered architectural scene */}
      <svg
        viewBox="0 0 320 140"
        className="absolute inset-0 h-full w-full opacity-25"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid-${themeKey}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="white" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="320" height="140" fill={`url(#grid-${themeKey})`} />
        <circle cx="272" cy="28" r="52" fill="white" fillOpacity="0.16" />
        <circle cx="48" cy="126" r="46" fill="white" fillOpacity="0.12" />
        <path
          d="M0 112 Q 80 86, 165 104 T 320 88 L 320 140 L 0 140 Z"
          fill="white"
          fillOpacity="0.14"
        />
      </svg>

      <div className="relative z-10 flex h-full w-full items-center justify-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 border border-white/25 text-white shadow-lg backdrop-blur-xs transition-transform duration-300 group-hover:scale-110">
          <Icon className="h-7 w-7" />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-slate-950/45 to-transparent" />
    </div>
  );
};
