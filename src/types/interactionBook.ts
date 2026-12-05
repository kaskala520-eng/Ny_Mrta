export interface InteractiveBookLink {
  id: string;
  label: string;
  targetPageNumber?: number;
  url?: string;
}

export interface InteractiveBookQuizItem {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
}

export interface InteractiveBookPage {
  id: string;
  pageNumber: number;
  chapterTitle: string;
  pageTitle: string;
  body: string;
  callout?: string;
  imageDataUrl?: string;
  links: InteractiveBookLink[];
  quizItems: InteractiveBookQuizItem[];
}

export interface InteractiveBookTocItem {
  pageId: string;
  pageNumber: number;
  chapterTitle: string;
  shortSummary: string;
}

export interface InteractiveBookTheme {
  id: string;
  nameAr: string;
  primaryColor: string;
  accentColor: string;
  bgColor: string;
  textColor: string;
}

export interface InteractiveBook {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  sourceFileName: string;
  coverImageDataUrl?: string;
  theme: InteractiveBookTheme;
  toc: InteractiveBookTocItem[];
  pages: InteractiveBookPage[];
  createdAt: string;
  updatedAt: string;
}

export const INTERACTIVE_BOOK_THEMES: InteractiveBookTheme[] = [
  {
    id: 'royal-indigo',
    nameAr: 'أزرق ملكي',
    primaryColor: '#1d4ed8',
    accentColor: '#4f46e5',
    bgColor: '#f8fafc',
    textColor: '#0f172a',
  },
  {
    id: 'emerald-scholar',
    nameAr: 'زمردي هادئ',
    primaryColor: '#047857',
    accentColor: '#0d9488',
    bgColor: '#f0fdf4',
    textColor: '#064e3b',
  },
  {
    id: 'amber-classic',
    nameAr: 'ذهبي كلاسيكي',
    primaryColor: '#b45309',
    accentColor: '#d97706',
    bgColor: '#fffbeb',
    textColor: '#451a03',
  },
  {
    id: 'violet-luxury',
    nameAr: 'بنفسجي فاخر',
    primaryColor: '#6d28d9',
    accentColor: '#9333ea',
    bgColor: '#faf5ff',
    textColor: '#2e1065',
  },
  {
    id: 'rose-editorial',
    nameAr: 'ياقوتي عصري',
    primaryColor: '#be123c',
    accentColor: '#e11d48',
    bgColor: '#fff1f2',
    textColor: '#4c0519',
  },
  {
    id: 'slate-dark',
    nameAr: 'ليلي عميق',
    primaryColor: '#0f172a',
    accentColor: '#38bdf8',
    bgColor: '#0f172a',
    textColor: '#f8fafc',
  },
];
