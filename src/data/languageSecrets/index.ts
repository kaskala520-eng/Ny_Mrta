import {
  LanguageCategory,
  LanguageLevel,
  LanguageSentence,
  QuizQuestion,
} from '../../types/languageSecrets';
import { CATEGORY_IMAGE_MAP } from '../languageSecretsImages';
import {
  BASICS_SENTENCES,
  HOME_SECTIONS,
  HOME_SENTENCES,
  MARKET_SENTENCES,
  STUDY_SENTENCES,
} from './part1BasicsHomeMarketStudy';
import {
  WORK_SENTENCES,
  INTERVIEWS_SENTENCES,
  AIRPORTS_SENTENCES,
  TRAVEL_SENTENCES,
} from './part2WorkInterviewsAirportsTravel';
import {
  TEACHING_SENTENCES,
  PHARMACY_SENTENCES,
  ENGINEERING_SENTENCES,
  LAW_SENTENCES,
} from './part3TeachingPharmacyEngineeringLaw';
import {
  PATIENTS_SENTENCES,
  BUSINESS_SENTENCES,
  RESTAURANTS_SENTENCES,
} from './part4PatientsBusinessRestaurants';
import {
  BANKS_GOV_SENTENCES,
  PHONE_INTERNET_SENTENCES,
  SOCIAL_EVENTS_SENTENCES,
  SPORTS_FITNESS_SENTENCES,
  STREET_TAXI_SENTENCES,
  WORSHIP_FAITH_SENTENCES,
} from './part5DailyLifeExtended';

export const BUILTIN_LANGUAGE_CATEGORIES: LanguageCategory[] = [
  {
    id: 'home',
    titleAr: 'خانة البيت',
    titleEn: 'Home & Family',
    subtitleAr: 'محادثات سؤال وجواب: التحيات، الضيوف، الطبخ، النوم والنظافة، والعائلة',
    subtitleEn: 'Full Q&A dialogues: greetings, guests, cooking, daily life & family',
    iconName: 'Home',
    accentColor: 'amber',
    imageUrl: CATEGORY_IMAGE_MAP.home,
    sceneTheme: 'home',
    sections: HOME_SECTIONS,
    sentences: HOME_SENTENCES,
  },
  {
    id: 'basics',
    titleAr: 'من الصفر: الحروف والأرقام',
    titleEn: 'From Zero: ABCs & Numbers',
    subtitleAr: 'الحروف، الأرقام بلا حدود، الأيام، الألوان، وأولى الكلمات',
    subtitleEn: 'Alphabet phonics, unlimited numbers, colors, days & starter words',
    iconName: 'Sparkles',
    accentColor: 'sky',
    sceneTheme: 'basics',
    sentences: BASICS_SENTENCES,
  },
  {
    id: 'market',
    titleAr: 'خانة السوق',
    titleEn: 'Market & Shopping',
    subtitleAr: 'الأسعار، المقاسات، المساومة، الفواتير، والاستبدال',
    subtitleEn: 'Prices, sizing, bargaining, checkout, receipts & returns',
    iconName: 'ShoppingBag',
    accentColor: 'emerald',
    imageUrl: CATEGORY_IMAGE_MAP.market,
    sceneTheme: 'market',
    sentences: MARKET_SENTENCES,
  },
  {
    id: 'restaurants',
    titleAr: 'خانة المطاعم والطعام',
    titleEn: 'Restaurants & Dining',
    subtitleAr: 'حجز الطاولة، طلب الطعام، الحساسية، والحساب',
    subtitleEn: 'Table booking, ordering, dietary preferences, coffee & bill',
    iconName: 'UtensilsCrossed',
    accentColor: 'orange',
    sceneTheme: 'restaurants',
    sentences: RESTAURANTS_SENTENCES,
  },
  {
    id: 'street_taxi',
    titleAr: 'الشارع والتاكسي والمواصلات',
    titleEn: 'Street, Taxi & Transit',
    subtitleAr: 'سؤال الطريق، أجرة التاكسي، الباص، وإشارات المرور',
    subtitleEn: 'Directions, taxi fares, bus stops, crosswalks & drop-off',
    iconName: 'Compass',
    accentColor: 'amber',
    sceneTheme: 'travel',
    sentences: STREET_TAXI_SENTENCES,
  },
  {
    id: 'study',
    titleAr: 'المدرسة والجامعة والدراسة',
    titleEn: 'School, Study & University',
    subtitleAr: 'الصف، المحاضرات، المكتبة، الامتحانات، والمنح',
    subtitleEn: 'School classes, lectures, library, exams & research papers',
    iconName: 'GraduationCap',
    accentColor: 'blue',
    imageUrl: CATEGORY_IMAGE_MAP.study,
    sceneTheme: 'study',
    sentences: STUDY_SENTENCES,
  },
  {
    id: 'work',
    titleAr: 'خانة العمل',
    titleEn: 'Workplace & Office',
    subtitleAr: 'الدوام، الإيميلات، الاجتماعات، الفريق، والتقارير',
    subtitleEn: 'Shifts, emails, meetings, teamwork, deadlines & reporting',
    iconName: 'Briefcase',
    accentColor: 'teal',
    imageUrl: CATEGORY_IMAGE_MAP.work,
    sceneTheme: 'work',
    sentences: WORK_SENTENCES,
  },
  {
    id: 'interviews',
    titleAr: 'خانة مقابلات العمل',
    titleEn: 'Job Interviews',
    subtitleAr: 'التعريف بالنفس، نقاط القوة، الخبرة، والراتب',
    subtitleEn: 'Self-intro, strengths, STAR answers, salary & closing',
    iconName: 'UserCheck',
    accentColor: 'indigo',
    sceneTheme: 'interviews',
    sentences: INTERVIEWS_SENTENCES,
  },
  {
    id: 'airports',
    titleAr: 'خانة المطارات',
    titleEn: 'Airports & Flights',
    subtitleAr: 'تذاكر الصعود، الأمتعة، الجوازات، البوابات، والجمارك',
    subtitleEn: 'Check-in, boarding gates, luggage, immigration & transit',
    iconName: 'Plane',
    accentColor: 'cyan',
    imageUrl: CATEGORY_IMAGE_MAP.airports,
    sceneTheme: 'airports',
    sentences: AIRPORTS_SENTENCES,
  },
  {
    id: 'travel',
    titleAr: 'السفر والفنادق',
    titleEn: 'Travel & Hotels',
    subtitleAr: 'حجز الفندق، الاستقبال، الشرائح، والخرائط',
    subtitleEn: 'Hotel check-in, room service, SIM cards & sightseeing',
    iconName: 'Compass',
    accentColor: 'sky',
    imageUrl: CATEGORY_IMAGE_MAP.travel,
    sceneTheme: 'travel',
    sentences: TRAVEL_SENTENCES,
  },
  {
    id: 'banks_gov',
    titleAr: 'البنوك والدوائر الحكومية',
    titleEn: 'Banks & Government Offices',
    subtitleAr: 'فتح الحساب، الصراف، الهوية، الجواز، والطوابع الرسمية',
    subtitleEn: 'Bank accounts, ATM cards, ID renewal, passports & permits',
    iconName: 'Scale',
    accentColor: 'indigo',
    sceneTheme: 'business',
    sentences: BANKS_GOV_SENTENCES,
  },
  {
    id: 'patients',
    titleAr: 'المستشفى والمرضى',
    titleEn: 'Hospital & Patients',
    subtitleAr: 'وصف الأعراض للطبيب، الحساسية، الفحوصات، والألم',
    subtitleEn: 'Hospital triage, describing pain, fever, allergies & tests',
    iconName: 'HeartPulse',
    accentColor: 'emerald',
    sceneTheme: 'patients',
    sentences: PATIENTS_SENTENCES,
  },
  {
    id: 'pharmacy',
    titleAr: 'خانة الصيدلة والدواء',
    titleEn: 'Pharmacy & Medicine',
    subtitleAr: 'صرف الوصفات، الجرعات، الطوارئ، والتمريض',
    subtitleEn: 'Prescriptions, dosage, medicine guidance & safety',
    iconName: 'Pill',
    accentColor: 'rose',
    sceneTheme: 'pharmacy',
    sentences: PHARMACY_SENTENCES,
  },
  {
    id: 'social_events',
    titleAr: 'الأصدقاء والزواج والمناسبات والعزاء',
    titleEn: 'Friends, Weddings & Condolences',
    subtitleAr: 'دعوات الأصدقاء، تهاني الزواج، الأعياد، وعبارات العزاء',
    subtitleEn: 'Catching up, wedding wishes, occasions & sympathy',
    iconName: 'Sparkles',
    accentColor: 'rose',
    sceneTheme: 'home',
    sentences: SOCIAL_EVENTS_SENTENCES,
  },
  {
    id: 'worship_faith',
    titleAr: 'المسجد والكنيسة والعبادات',
    titleEn: 'Mosque, Church & Worship',
    subtitleAr: 'الصلاة، الوضوء، مواعيد الخطبة والقداس، وعبارات السلام',
    subtitleEn: 'Prayer hall, ablution, service times & peaceful greetings',
    iconName: 'BookOpenCheck',
    accentColor: 'emerald',
    sceneTheme: 'study',
    sentences: WORSHIP_FAITH_SENTENCES,
  },
  {
    id: 'sports_fitness',
    titleAr: 'الرياضة واللياقة',
    titleEn: 'Sports & Fitness',
    subtitleAr: 'النادي الرياضي، كرة القدم، الركض، والإحماء',
    subtitleEn: 'Gym workouts, football, running, stretching & teamwork',
    iconName: 'TrendingUp',
    accentColor: 'teal',
    sceneTheme: 'custom',
    sentences: SPORTS_FITNESS_SENTENCES,
  },
  {
    id: 'phone_internet',
    titleAr: 'الهاتف والإنترنت والتقنية',
    titleEn: 'Phone, Internet & Tech',
    subtitleAr: 'الواي فاي، كلمة السر، الاتصال، والرسائل',
    subtitleEn: 'Wi-Fi, passwords, voice calls, signal & messaging',
    iconName: 'Compass',
    accentColor: 'cyan',
    sceneTheme: 'custom',
    sentences: PHONE_INTERNET_SENTENCES,
  },
  {
    id: 'teaching',
    titleAr: 'خانة التدريس',
    titleEn: 'Teaching & Classroom',
    subtitleAr: 'إدارة الصف، الشرح، التشجيع، والتقويم التربوي',
    subtitleEn: 'Classroom management, explanations, grading & pedagogy',
    iconName: 'BookOpenCheck',
    accentColor: 'violet',
    sceneTheme: 'teaching',
    sentences: TEACHING_SENTENCES,
  },
  {
    id: 'engineering',
    titleAr: 'خانة الهندسة',
    titleEn: 'Engineering & Site',
    subtitleAr: 'المخططات، المقاييس، الكهرباء، الإنشاء، والصيانة',
    subtitleEn: 'Blueprints, CAD, circuits, concrete, structural loads & QA',
    iconName: 'Compass',
    accentColor: 'orange',
    sceneTheme: 'engineering',
    sentences: ENGINEERING_SENTENCES,
  },
  {
    id: 'law',
    titleAr: 'خانة المحاماة',
    titleEn: 'Law & Legal Practice',
    subtitleAr: 'العقود، الاستشارات، المحاكم، الأدلة، والتوكيلات',
    subtitleEn: 'Contracts, consultations, hearings, clauses & litigation',
    iconName: 'Scale',
    accentColor: 'slate',
    sceneTheme: 'law',
    sentences: LAW_SENTENCES,
  },
  {
    id: 'business',
    titleAr: 'خانة البزنس',
    titleEn: 'Business & Commerce',
    subtitleAr: 'الأرباح، الميزانية، الاستثمار، التسويق، والشراكات',
    subtitleEn: 'Margins, ROI, investors, scaling, B2B deals & negotiations',
    iconName: 'TrendingUp',
    accentColor: 'blue',
    imageUrl: CATEGORY_IMAGE_MAP.business,
    sceneTheme: 'business',
    sentences: BUSINESS_SENTENCES,
  },
];

export const LEVEL_META: Record<
  LanguageLevel,
  { labelAr: string; labelEn: string; descAr: string; descEn: string; badgeClass: string }
> = {
  zero: {
    labelAr: 'من الصفر',
    labelEn: 'From Zero',
    descAr: 'الحروف، الأرقام، والكلمات البسيطة',
    descEn: 'Alphabet, numbers & starter words',
    badgeClass: 'text-sky-700 dark:text-sky-300',
  },
  beginner: {
    labelAr: 'مبتدئ',
    labelEn: 'Beginner',
    descAr: 'جمل قصيرة يومية للحياة المباشرة',
    descEn: 'Short everyday real-life sentences',
    badgeClass: 'text-emerald-700 dark:text-emerald-300',
  },
  intermediate: {
    labelAr: 'متوسط',
    labelEn: 'Intermediate',
    descAr: 'محادثات كاملة ومواقف عملية مترابطة',
    descEn: 'Full conversations & situational dialogue',
    badgeClass: 'text-amber-700 dark:text-amber-300',
  },
  advanced: {
    labelAr: 'متقدم',
    labelEn: 'Advanced',
    descAr: 'مقابلات عمل، بزنس، وصياغة تخصصية',
    descEn: 'Interviews, business & specialized fluency',
    badgeClass: 'text-purple-700 dark:text-purple-300',
  },
};

export function getSentenceOfTheDay(allCategories: LanguageCategory[] = BUILTIN_LANGUAGE_CATEGORIES): {
  sentence: LanguageSentence;
  category: LanguageCategory;
} {
  const dailyPool: Array<{ sentence: LanguageSentence; category: LanguageCategory }> = [];
  for (const cat of allCategories) {
    for (const s of cat.sentences) {
      if (s.level === 'beginner' || s.level === 'intermediate') {
        dailyPool.push({ sentence: s, category: cat });
      }
    }
  }
  const pool = dailyPool.length > 0 ? dailyPool : [{ sentence: HOME_SENTENCES[0], category: allCategories[0] }];
  const now = new Date();
  const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  return pool[dayNumber % pool.length];
}

const KEYWORD_SYNONYM_GROUPS: string[][] = [
  ['طبخ', 'نطبخ', 'اطبخ', 'مطبخ', 'طعام', 'اكل', 'ناكل', 'cook', 'kitchen', 'food'],
  ['ضيف', 'ضيوف', 'الضيوف', 'ضيفة', 'زيارة', 'اهلا', 'guest', 'welcome', 'tea', 'coffee'],
  ['حمام', 'الحمام', 'مرحاض', 'دورة مياه', 'تواليت', 'bathroom', 'restroom', 'toilet'],
  ['سعر', 'اسعار', 'بكم', 'كم ثمن', 'فلوس', 'حساب', 'price', 'cost', 'much', 'pay'],
  ['نوم', 'انام', 'ينام', 'تنام', 'نعسان', 'تصبح على خير', 'sleep', 'bed', 'good night'],
  ['نظافة', 'تنظيف', 'نظف', 'غسل', 'صحون', 'clean', 'wash', 'dishes'],
  ['تاكسي', 'تكسي', 'سيارة اجرة', 'توصيل', 'taxi', 'cab', 'fare', 'ride'],
  ['بنك', 'مصرف', 'حساب', 'صراف', 'بطاقة', 'bank', 'atm', 'card', 'account'],
  ['زواج', 'عرس', 'مبروك', 'زفاف', 'wedding', 'congratulations', 'bride'],
  ['عزاء', 'تعزية', 'وفاة', 'رحمة', 'loss', 'sorry', 'condolence'],
  ['مسجد', 'جامع', 'صلاة', 'وضوء', 'كنيسة', 'قداس', 'mosque', 'church', 'prayer'],
  ['رياضة', 'تمرين', 'نادي', 'ركض', 'كرة', 'sport', 'gym', 'run', 'football'],
  ['انترنت', 'نت', 'واي فاي', 'تلفون', 'هاتف', 'جوال', 'شاحن', 'wifi', 'internet', 'phone', 'charger'],
];

export function searchSentencesLocal(
  query: string,
  allCategories: LanguageCategory[]
): Array<{ sentence: LanguageSentence; category: LanguageCategory }> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const cleanText = (txt: string) =>
    txt
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .toLowerCase();

  const nq = cleanText(q);
  const queryWords = nq.split(/\s+/).filter((w) => w.length >= 2);
  const expandedTerms = new Set<string>([nq, q, ...queryWords]);
  for (const w of [nq, ...queryWords]) {
    for (const group of KEYWORD_SYNONYM_GROUPS) {
      if (group.some((kw) => cleanText(kw) === w || w.includes(cleanText(kw)))) {
        group.forEach((kw) => expandedTerms.add(cleanText(kw)));
      }
    }
  }

  const scored: Array<{ score: number; sentence: LanguageSentence; category: LanguageCategory }> = [];

  for (const cat of allCategories) {
    for (const s of cat.sentences) {
      const hayEn = s.english.toLowerCase();
      const hayAr = cleanText(s.arabicMeaning);
      const hayPh = cleanText(s.arabicPhonetic);
      const haySec = cleanText(`${s.sectionTitleAr || ''} ${s.sectionTitleEn || ''} ${cat.titleAr} ${cat.titleEn}`);

      let score = 0;
      if (hayEn.includes(q) || hayAr.includes(nq) || hayPh.includes(nq)) score += 10;

      if (Array.isArray(s.dialogue)) {
        for (const t of s.dialogue) {
          const tEn = t.english.toLowerCase();
          const tAr = cleanText(t.arabicMeaning);
          const tPh = cleanText(t.arabicPhonetic);
          if (tEn.includes(q) || tAr.includes(nq) || tPh.includes(nq)) {
            score += 8;
          }
          for (const term of expandedTerms) {
            if (term.length >= 2 && (tEn.includes(term) || tAr.includes(term))) {
              score += 2;
            }
          }
        }
      }

      for (const term of expandedTerms) {
        if (term.length >= 2 && (hayEn.includes(term) || hayAr.includes(term) || haySec.includes(term))) {
          score += 2;
        }
      }

      if (score > 0) {
        scored.push({ score, sentence: s, category: cat });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 60).map(({ sentence, category }) => ({ sentence, category }));
}

export function buildCategoryQuiz(
  category: LanguageCategory,
  count = 6,
  nativeLang = 'ar',
  prompts?: {
    wordOrderTpl?: string;
    multiChoiceTpl?: string;
  }
): QuizQuestion[] {
  const pool = category.sentences.filter(
    (s) => s.english.trim().length >= 4 && !s.english.includes(' - ')
  );
  const source = pool.length >= 4 ? pool : category.sentences;
  if (source.length === 0) return [];

  const seed = Date.now() % source.length;
  const picked: LanguageSentence[] = [];
  const step = Math.max(1, Math.floor(source.length / count));
  for (let i = 0; i < Math.min(count, source.length); i++) {
    picked.push(source[(seed + i * step) % source.length]);
  }

  return picked.map((sentence, idx) => {
    const cleanedPhrase = sentence.english.replace(/[?!.,;。！？]+$/g, '').trim();
    const spaceTokens = cleanedPhrase.split(/\s+/).filter(Boolean);
    const charTokens =
      spaceTokens.length === 1 && cleanedPhrase.length >= 3 && cleanedPhrase.length <= 10
        ? Array.from(cleanedPhrase)
        : [];
    const tokens = spaceTokens.length >= 3 ? spaceTokens : charTokens;
    const isWordOrder = idx % 2 === 1 && tokens.length >= 3 && tokens.length <= 12;

    if (isWordOrder) {
      const shuffled = [...tokens];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      if (shuffled.join(' ') === tokens.join(' ') && shuffled.length > 1) {
        [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
      }
      const woPrompt = prompts?.wordOrderTpl
        ? prompts.wordOrderTpl.split('{meaning}').join(sentence.arabicMeaning)
        : nativeLang === 'ar'
        ? `رتّب الكلمات التالية لتكوين جملة معناها: «${sentence.arabicMeaning}»`
        : `Arrange the words for: "${sentence.arabicMeaning}"`;
      return {
        id: `q_wo_${sentence.id}_${idx}`,
        type: 'word_order',
        promptAr: woPrompt,
        promptEn: woPrompt,
        sentence,
        correctAnswer: tokens.join(charTokens.length > 0 ? '' : ' '),
        shuffledWords: shuffled,
      };
    }

    const distractors = source
      .filter((s) => s.id !== sentence.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((s) => s.english);

    const options = [sentence.english, ...distractors].sort(() => Math.random() - 0.5);
    const mcPrompt = prompts?.multiChoiceTpl
      ? prompts.multiChoiceTpl.split('{meaning}').join(sentence.arabicMeaning)
      : nativeLang === 'ar'
      ? `اختر الترجمة الصحيحة لمعنى: «${sentence.arabicMeaning}»`
      : `Choose the right phrase for: "${sentence.arabicMeaning}"`;
    return {
      id: `q_mc_${sentence.id}_${idx}`,
      type: 'multiple_choice',
      promptAr: mcPrompt,
      promptEn: mcPrompt,
      sentence,
      options,
      correctAnswer: sentence.english,
    };
  });
}
