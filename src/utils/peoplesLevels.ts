import { LanguageLevel, LanguageSentence } from '../types/languageSecrets';

export interface PeoplesLevelMeta {
  levelNumber: number;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  badgeTitleAr: string;
  badgeTitleEn: string;
  certificateTitleAr: string;
  certificateTitleEn: string;
  targetCount: number;
  legacyTier: LanguageLevel;
  accentColor: string;
  aiDifficultyDirective: string;
}

const ARABIC_ORDINALS: Record<number, string> = {
  1: 'الأول',
  2: 'الثاني',
  3: 'الثالث',
  4: 'الرابع',
  5: 'الخامس',
  6: 'السادس',
  7: 'السابع',
  8: 'الثامن',
  9: 'التاسع',
  10: 'العاشر',
  11: 'الحادي عشر',
  12: 'الثاني عشر',
  13: 'الثالث عشر',
  14: 'الرابع عشر',
  15: 'الخامس عشر',
  16: 'السادس عشر',
  17: 'السابع عشر',
  18: 'الثامن عشر',
  19: 'التاسع عشر',
  20: 'العشرون',
};

export function getArabicLevelTitle(levelNumber: number): string {
  const n = Math.max(1, Math.floor(Number(levelNumber) || 1));
  if (ARABIC_ORDINALS[n]) {
    return `المستوى ${ARABIC_ORDINALS[n]}`;
  }
  return `المستوى رقم ${n}`;
}

export function getArabicCompletionBadge(levelNumber: number): string {
  const n = Math.max(1, Math.floor(Number(levelNumber) || 1));
  if (ARABIC_ORDINALS[n]) {
    return `أكملت المستوى ${ARABIC_ORDINALS[n]}`;
  }
  return `أكملت المستوى ${n}`;
}

const CORE_LEVEL_DEFINITIONS: Array<{
  levelNumber: number;
  subtitleAr: string;
  subtitleEn: string;
  legacyTier: LanguageLevel;
  targetCount: number;
  accentColor: string;
  aiDifficultyDirective: string;
}> = [
  {
    levelNumber: 1,
    subtitleAr: 'جمل سهلة جداً للمبتدئين: صباح الخير، التعريف بالنفس، كم عمرك، أين الحمام، أساسيات كل موقف',
    subtitleEn: 'Very easy starter phrases: greetings, name, age, bathroom & ultra-simple everyday words',
    legacyTier: 'zero',
    targetCount: 6,
    accentColor: 'sky',
    aiDifficultyDirective:
      'Level 1 (Absolute Starter): Very short, super easy high-frequency phrases (3–7 words). Everyday polite survival basics like good morning, my name is, how old are you, where is the bathroom, water, thank you.',
  },
  {
    levelNumber: 2,
    subtitleAr: 'جمل أطول قليلاً: ماذا نطبخ اليوم، أريد أن أذهب إلى السوق، أسئلة وطلبات يومية واضحة',
    subtitleEn: 'Slightly longer everyday sentences: cooking today, going to market, simple daily requests',
    legacyTier: 'beginner',
    targetCount: 6,
    accentColor: 'emerald',
    aiDifficultyDirective:
      'Level 2 (Early Beginner): Simple full-clause everyday sentences (6–10 words). Clear direct questions & answers about cooking, groceries, needs, time, prices.',
  },
  {
    levelNumber: 3,
    subtitleAr: 'محادثات كاملة في البيت والضيوف: الضيافة، الشاي والقهوة، الطبخ، الأكل، النوم والنظافة',
    subtitleEn: 'Full conversations at home & with guests: hosting, tea/coffee, cooking, meals, sleep & hygiene',
    legacyTier: 'beginner',
    targetCount: 8,
    accentColor: 'amber',
    aiDifficultyDirective:
      'Level 3 (Home & Hospitality Conversations): Warm, natural conversational Q&A at home and welcoming guests, offering tea/coffee, food, chores, sleep & daily routine.',
  },
  {
    levelNumber: 4,
    subtitleAr: 'جمل في الشارع والسوق والمطعم والتكسي: طلب الطعام، المساومة، السؤال عن الطريق والأجرة',
    subtitleEn: 'Street, market, taxi & restaurant: ordering food, bargaining, directions & transit fares',
    legacyTier: 'intermediate',
    targetCount: 8,
    accentColor: 'orange',
    aiDifficultyDirective:
      'Level 4 (Street, Market & Restaurant Fluency): Practical public-life Q&A with polite negotiation, menus, directions, taxi stops, sizes and discounts.',
  },
  {
    levelNumber: 5,
    subtitleAr: 'جمل في العمل والمدرسة والجامعة ومقابلات التوظيف: الاجتماعات، الدراسة، المهارات، المشاريع',
    subtitleEn: 'Work, school, university & job interviews: meetings, classes, resumes, teamwork & deadlines',
    legacyTier: 'intermediate',
    targetCount: 8,
    accentColor: 'blue',
    aiDifficultyDirective:
      'Level 5 (Work, School & Interviews): Clear structured workplace, academic, and interview conversations explaining tasks, schedules, skills and goals.',
  },
  {
    levelNumber: 6,
    subtitleAr: 'جمل في المستشفى والصيدلية والسفر والمطار: وصف الأعراض، الجرعات، الجوازات والرحلات',
    subtitleEn: 'Hospital, pharmacy, travel & airports: describing symptoms, dosage, passports & boarding gates',
    legacyTier: 'intermediate',
    targetCount: 10,
    accentColor: 'cyan',
    aiDifficultyDirective:
      'Level 6 (Health, Pharmacy, Airport & Travel): Accurate situational Q&A involving medical symptoms, prescriptions, customs, baggage, reservations and emergency help.',
  },
  {
    levelNumber: 7,
    subtitleAr: 'جمل في البنك والدوائر الحكومية والفنادق والهاتف والإنترنت: المعاملات الرسمية والحجوزات',
    subtitleEn: 'Banks, government offices, hotels, phone & internet: official paperwork, cards & bookings',
    legacyTier: 'intermediate',
    targetCount: 10,
    accentColor: 'indigo',
    aiDifficultyDirective:
      'Level 7 (Banks, Government Offices, Hotels & Tech): Polite bureaucratic and service dialogues covering accounts, permits, forms, hotel rooms, Wi-Fi and troubleshooting.',
  },
  {
    levelNumber: 8,
    subtitleAr: 'جمل في المناسبات والزواج والعائلة والأصدقاء والعزاء والرياضة والمسجد والكنيسة',
    subtitleEn: 'Occasions, weddings, family, friends, condolences, sports, mosque & church conversations',
    legacyTier: 'advanced',
    targetCount: 10,
    accentColor: 'rose',
    aiDifficultyDirective:
      'Level 8 (Social, Cultural & Community Life): Rich culturally nuanced dialogues for family gatherings, friendships, weddings, sympathy/condolences, sports and places of worship.',
  },
  {
    levelNumber: 9,
    subtitleAr: 'جمل متقدمة: التعبير عن الآراء، المشاعر العميقة، النقاشات الطويلة، الإقناع والتدريس',
    subtitleEn: 'Advanced expression: opinions, deep emotions, long discussions, persuasion & teaching',
    legacyTier: 'advanced',
    targetCount: 10,
    accentColor: 'purple',
    aiDifficultyDirective:
      'Level 9 (Advanced Rhetoric & Opinions): Nuanced multi-clause discussions, expressing complex feelings, empathy, debating viewpoints gracefully and teaching concepts.',
  },
  {
    levelNumber: 10,
    subtitleAr: 'جمل احترافية مثل أهل اللغة تماماً: محادثات كاملة طويلة وتعبيرات أصيلة في كل المواقف',
    subtitleEn: 'Native-level mastery: long idiomatic conversations and natural fluency like native speakers',
    legacyTier: 'advanced',
    targetCount: 10,
    accentColor: 'violet',
    aiDifficultyDirective:
      'Level 10 (Native-Speaker Professional Mastery): Authentic idioms, subtle tone, long sophisticated natural dialogues indistinguishable from an educated native speaker.',
  },
];

export function getLevelMeta(levelNumber: number): PeoplesLevelMeta {
  const n = Math.max(1, Math.floor(Number(levelNumber) || 1));
  const titleAr = getArabicLevelTitle(n);
  const titleEn = `Level ${n}`;
  const badgeTitleAr = getArabicCompletionBadge(n);
  const badgeTitleEn = `Completed Level ${n}`;
  const certificateTitleAr = `شهادة إتمام ${titleAr} — لسان الشعوب`;
  const certificateTitleEn = `Level ${n} Completion Certificate — Tongues of Peoples`;

  const preset = CORE_LEVEL_DEFINITIONS.find((d) => d.levelNumber === n);
  if (preset) {
    return {
      levelNumber: n,
      titleAr,
      titleEn,
      subtitleAr: preset.subtitleAr,
      subtitleEn: preset.subtitleEn,
      badgeTitleAr,
      badgeTitleEn,
      certificateTitleAr,
      certificateTitleEn,
      targetCount: preset.targetCount,
      legacyTier: preset.legacyTier,
      accentColor: preset.accentColor,
      aiDifficultyDirective: preset.aiDifficultyDirective,
    };
  }

  // Infinite levels 11, 12, 13 ... ∞
  const cycleIndex = n - 10;
  return {
    levelNumber: n,
    titleAr,
    titleEn,
    subtitleAr: `جمل احترافية متقدمة مثل أهل اللغة تماماً — المرحلة ${n} (بلا حدود)`,
    subtitleEn: `Infinite Native-Speaker Mastery Stage ${n} — long natural dialogues & idioms`,
    badgeTitleAr,
    badgeTitleEn,
    certificateTitleAr,
    certificateTitleEn,
    targetCount: 10,
    legacyTier: 'advanced',
    accentColor: cycleIndex % 2 === 1 ? 'amber' : 'cyan',
    aiDifficultyDirective: `Level ${n} (Infinite Native-Speaker Mastery · Stage ${n}): Deep, ultra-natural idiomatic multi-turn native-speaker conversations with rich vocabulary, proverbs, subtle humor or diplomacy, and zero textbook stiffness.`,
  };
}

export function getLegacyTierForLevelNumber(levelNumber: number): LanguageLevel {
  return getLevelMeta(levelNumber).legacyTier;
}

/**
 * Deterministic level assignment (1..10) for existing built-in sentences so every
 * level from Level 1 to Level 10 immediately launches populated across domains,
 * while dynamically persisted sentences carry their explicit `levelNumber`.
 */
export function inferSentenceLevelNumber(
  sentence: Pick<LanguageSentence, 'id' | 'categoryId' | 'sectionId' | 'level' | 'levelNumber' | 'english' | 'arabicMeaning'>,
  fallbackCategoryId?: string
): number {
  if (typeof sentence.levelNumber === 'number' && Number.isFinite(sentence.levelNumber) && sentence.levelNumber >= 1) {
    return Math.floor(sentence.levelNumber);
  }

  const catId = String(sentence.categoryId || fallbackCategoryId || 'basics');
  const secId = String(sentence.sectionId || '');
  const en = String(sentence.english || '').toLowerCase();
  const ar = String(sentence.arabicMeaning || '');
  const tier = sentence.level || 'beginner';

  // Explicit Level 1 starter landmarks requested by user
  if (
    /good morning|my name is|how old are you|where is the (bathroom|restroom|toilet)|nice to meet you|how are you/.test(en) ||
    /صباح الخير|اسمي|كم عمرك|أين الحمام/.test(ar)
  ) {
    return 1;
  }

  // Explicit Level 2 landmarks requested by user
  if (
    /what (are we|shall we|to) cook|go to the market|going to the market/.test(en) ||
    /ماذا نطبخ|أريد أن أذهب إلى السوق|نذهب إلى السوق/.test(ar)
  ) {
    return 2;
  }

  if (catId === 'basics') {
    if (tier === 'zero') return 1;
    if (tier === 'beginner') return 2;
    if (tier === 'intermediate') return 3;
    return 9;
  }

  if (catId === 'home') {
    if (secId === 'greetings' || secId === 'family_intro') {
      return tier === 'zero' || tier === 'beginner' ? 1 : 3;
    }
    if (secId === 'cooking' || secId === 'daily_life') {
      if (tier === 'zero') return 2;
      if (tier === 'beginner') return 2;
      if (tier === 'intermediate') return 3;
      return 8;
    }
    if (secId === 'guests') {
      return tier === 'advanced' ? 8 : 3;
    }
    if (tier === 'zero') return 1;
    if (tier === 'beginner') return 2;
    if (tier === 'intermediate') return 3;
    return 8;
  }

  if (catId === 'market' || catId === 'restaurants' || catId === 'street_taxi') {
    if (tier === 'zero') return 2;
    if (tier === 'beginner' || tier === 'intermediate') return 4;
    return 9;
  }

  if (catId === 'study' || catId === 'work' || catId === 'interviews') {
    if (tier === 'zero') return 2;
    if (tier === 'beginner' || tier === 'intermediate') return 5;
    return 10;
  }

  if (catId === 'patients' || catId === 'pharmacy' || catId === 'airports' || catId === 'travel') {
    if (tier === 'zero') return 1;
    if (tier === 'beginner' || tier === 'intermediate') return 6;
    return 10;
  }

  if (catId === 'banks_gov' || catId === 'phone_internet') {
    if (tier === 'zero') return 2;
    if (tier === 'beginner' || tier === 'intermediate') return 7;
    return 10;
  }

  if (catId === 'social_events' || catId === 'worship_faith' || catId === 'sports_fitness') {
    if (tier === 'zero') return 1;
    if (tier === 'beginner' || tier === 'intermediate') return 8;
    return 9;
  }

  if (catId === 'teaching') {
    return tier === 'advanced' ? 10 : 9;
  }

  if (catId === 'engineering' || catId === 'law' || catId === 'business') {
    return tier === 'intermediate' ? 9 : 10;
  }

  // Fallback for dynamic/custom categories
  if (tier === 'zero') return 1;
  if (tier === 'beginner') return 3;
  if (tier === 'intermediate') return 6;
  return 10;
}
