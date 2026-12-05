/**
 * Knowunity-Inspired Study Workspace Types, Persistence, Summary Feed Cards, Missions & Comments
 */

export type KnowunityWorkspaceTab =
  | 'notes'
  | 'missions'
  | 'flashcards'
  | 'quiz'
  | 'comments'
  | 'tutor'
  | 'planner'
  | 'library'
  | 'tools';

export type RoboConTutorTone = 'friendly' | 'direct' | 'academic' | 'simple';

export function getSubjectColorClass(subject: string): string {
  switch (subject) {
    case 'الفيزياء':
      return 'text-sky-600';
    case 'الرياضيات':
      return 'text-indigo-600';
    case 'الأحياء':
      return 'text-emerald-600';
    case 'الكيمياء':
      return 'text-amber-600';
    case 'اللغة الإنجليزية':
      return 'text-rose-600';
    case 'اللغة العربية':
      return 'text-teal-600';
    default:
      return 'text-cyan-600';
  }
}

export interface KnowunityStudyNote {
  id: string;
  title: string;
  subject: string;
  overview: string;
  imageUrl?: string;
  highlightedPoints?: string[];
  sections: Array<{
    heading: string;
    bullets: string[];
  }>;
  keyTerms: Array<{ term: string; definition: string }>;
  formulas: string[];
  examTips: string[];
  createdAt: string;
  sourceName?: string;
}

export interface KnowunityFlashcard {
  id: string;
  front: string;
  back: string;
  hint?: string;
  mastery: 'new' | 'shaky' | 'solid';
}

export interface KnowunityFlashcardDeck {
  id: string;
  title: string;
  subject: string;
  cards: KnowunityFlashcard[];
  createdAt: string;
}

export interface KnowunityQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
}

export interface KnowunityQuiz {
  id: string;
  title: string;
  subject: string;
  questions: KnowunityQuizQuestion[];
  createdAt: string;
}

export interface KnowunityMissionMcq4 {
  id: string;
  title: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface KnowunityMissionTrueFalse {
  id: string;
  title: string;
  prompt: string;
  correctAnswer: boolean;
  explanation: string;
}

export interface KnowunityMissionFillBlank {
  id: string;
  title: string;
  promptBefore: string;
  promptAfter: string;
  acceptedAnswers: string[];
  hint: string;
  explanation: string;
}

export interface KnowunityMissionMatchPairs {
  id: string;
  title: string;
  prompt: string;
  pairs: Array<{ id: string; word: string; meaning: string }>;
  explanation: string;
}

export interface KnowunityMissionShortAnswer {
  id: string;
  title: string;
  prompt: string;
  sampleAnswer: string;
  keywords: string[];
  explanation: string;
}

export interface KnowunityMissionSet {
  id: string;
  subject: string;
  lessonTitle: string;
  mission1: KnowunityMissionMcq4;
  mission2: KnowunityMissionTrueFalse;
  mission3: KnowunityMissionFillBlank;
  mission4: KnowunityMissionMatchPairs;
  mission5: KnowunityMissionShortAnswer;
}

export interface KnowunityComment {
  id: string;
  authorName: string;
  authorInitials: string;
  authorColor: string;
  text: string;
  likes: number;
  likedByMe?: boolean;
  createdAt: string;
}

export interface KnowunitySummaryCardFeedItem {
  id: string;
  title: string;
  subject: string;
  shortDesc: string;
  authorName: string;
  authorGrade: string;
  authorInitials: string;
  authorColor: string;
  coverImage: string;
  likesCount: number;
  savesCount: number;
  followersCount: number;
  noteData: KnowunityStudyNote;
  missions: KnowunityMissionSet;
  deckData: KnowunityFlashcardDeck;
  quizData: KnowunityQuiz;
  initialComments: KnowunityComment[];
}

export interface KnowunityStudyDay {
  dayNumber: number;
  dateLabel: string;
  focusTopic: string;
  tasks: Array<{ id: string; label: string; done: boolean }>;
  tip: string;
}

export interface KnowunityStudyPlan {
  id: string;
  planTitle: string;
  examName: string;
  examDate: string;
  dailyMinutes: number;
  days: KnowunityStudyDay[];
  createdAt: string;
}

export interface KnowunityLibraryItem {
  id: string;
  kind: 'note' | 'flashcards' | 'quiz' | 'extracted_media';
  title: string;
  subject: string;
  folder: string;
  previewText: string;
  authorLabel: string;
  createdAt: string;
  noteData?: KnowunityStudyNote;
  deckData?: KnowunityFlashcardDeck;
  quizData?: KnowunityQuiz;
  extractedText?: string;
}

export interface KnowunitySocialState {
  likedIds: string[];
  savedIds: string[];
  followedAuthors: string[];
  completedLessonIds: string[];
}

export const KNOWUNITY_SUBJECTS = [
  'عام / شامل',
  'الرياضيات',
  'الفيزياء',
  'الكيمياء',
  'الأحياء',
  'اللغة الإنجليزية',
  'اللغة العربية',
  'الحاسوب والبرمجة',
  'التاريخ والجغرافيا',
];

const REMOVED_STARTER_CARD_IDS = new Set<string>([
  'card_physics_ohms',
  'card_math_quadratic',
  'card_bio_cell',
  'card_chem_bonds',
]);

export const KNOWUNITY_SUMMARY_CARDS: KnowunitySummaryCardFeedItem[] = [];

export const STARTER_KNOWUNITY_LIBRARY: KnowunityLibraryItem[] = [];

export function buildFallbackMissionsFromNote(note: KnowunityStudyNote): KnowunityMissionSet {
  const bullets = [
    ...(note.highlightedPoints || []),
    ...note.sections.flatMap((s) => s.bullets),
  ].filter(Boolean);
  const firstPoint = bullets[0] || note.overview || note.title;
  const secondPoint = bullets[1] || note.examTips[0] || note.overview;
  const firstTerm = note.keyTerms[0] || { term: note.title.slice(0, 25), definition: firstPoint.slice(0, 80) };
  const secondTerm = note.keyTerms[1] || { term: note.subject, definition: secondPoint.slice(0, 80) };
  const thirdTerm = note.keyTerms[2] || { term: 'الفكرة الرئيسية', definition: note.overview.slice(0, 80) };

  const words = firstPoint.split(/\s+/).filter((w) => w.length > 3);
  const targetWord = words[Math.min(3, Math.max(0, words.length - 1))]?.replace(/[.,:؛،!؟]/g, '') || note.subject;
  const blankSplit = firstPoint.split(targetWord);

  return {
    id: `missions_${note.id}`,
    subject: note.subject,
    lessonTitle: note.title,
    mission1: {
      id: 'm1',
      title: 'المهمة 1: اختر الإجابة الصحيحة',
      prompt: `أي من العبارات التالية تعبر بدقة عن محتوى درس "${note.title}"؟`,
      options: [
        firstPoint.slice(0, 95),
        'هذا المفهوم لا ينطبق على أي حالة علمية أو عملية',
        'يُهمل هذا الموضوع تماماً في المنهج والاختبارات',
        'جميع المعطيات السابقة غير مترابطة مع بعضها',
      ],
      correctIndex: 0,
      explanation: `الإجابة الأولى مأخوذة مباشرة من الدرس: ${firstPoint.slice(0, 120)}`,
    },
    mission2: {
      id: 'm2',
      title: 'المهمة 2: صح أم خطأ',
      prompt: `تنص الفكرة المحورية في هذا الملخص على أن: ${secondPoint.slice(0, 120)}`,
      correctAnswer: true,
      explanation: 'صح! هذه نقطة أساسية مظللة في الملخص وتركز عليها الأسئلة.',
    },
    mission3: {
      id: 'm3',
      title: 'المهمة 3: املأ الفراغ',
      promptBefore: (blankSplit[0] || `من المفاهيم الأساسية في درس ${note.title} هو مفهوم`).trim(),
      promptAfter: (blankSplit.slice(1).join(targetWord) || '.').trim(),
      acceptedAnswers: [targetWord],
      hint: `تبدأ الكلمة بـ "${targetWord.slice(0, 2)}..." (${targetWord.length} أحرف)`,
      explanation: `الكلمة الصحيحة هي "${targetWord}" لأنها تكمل معنى الفكرة في الدرس.`,
    },
    mission4: {
      id: 'm4',
      title: 'المهمة 4: وصّل الكلمة بمعناها',
      prompt: 'اختر كل مصطلح من اليمين ثم وصّله بالمعنى المناسب من اليسار:',
      pairs: [
        { id: 'p1', word: firstTerm.term, meaning: firstTerm.definition.slice(0, 75) },
        { id: 'p2', word: secondTerm.term, meaning: secondTerm.definition.slice(0, 75) },
        { id: 'p3', word: thirdTerm.term, meaning: thirdTerm.definition.slice(0, 75) },
      ],
      explanation: 'ربط المصطلحات بتعاريفها يثبت الفهم بسرعة كبيرة!',
    },
    mission5: {
      id: 'm5',
      title: 'المهمة 5: سؤال كتابي قصير',
      prompt: `اشرح بجملة أو جملتين بأسلوبك الخاص أهم ما فهمته من درس "${note.title}":`,
      sampleAnswer: note.overview.slice(0, 180),
      keywords: note.overview.split(/\s+/).filter((w) => w.length > 3).slice(0, 6),
      explanation: `ملخص الإجابة المثالية: ${note.overview.slice(0, 180)}`,
    },
  };
}

const KEY_LIBRARY = 'metany_robocon_knowunity_library_v1';
const KEY_XP = 'metany_robocon_knowunity_xp_v1';
const KEY_PLAN = 'metany_robocon_knowunity_plan_v1';
const KEY_SOCIAL = 'metany_robocon_knowunity_social_v1';
const KEY_COMMENTS = 'metany_robocon_knowunity_comments_v1';

export interface RoboConGamificationStats {
  xp: number;
  streakCount: number;
  masteredCards: number;
  quizzesCompleted: number;
}

export function loadKnowunityLibrary(): KnowunityLibraryItem[] {
  try {
    const raw = localStorage.getItem(KEY_LIBRARY);
    if (!raw) return STARTER_KNOWUNITY_LIBRARY;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item) => item && !REMOVED_STARTER_CARD_IDS.has(String(item.id || '')));
    }
    return STARTER_KNOWUNITY_LIBRARY;
  } catch {
    return STARTER_KNOWUNITY_LIBRARY;
  }
}

export function saveKnowunityLibrary(items: KnowunityLibraryItem[]): void {
  try {
    localStorage.setItem(KEY_LIBRARY, JSON.stringify(items.slice(0, 80)));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadKnowunityStats(): RoboConGamificationStats {
  try {
    const raw = localStorage.getItem(KEY_XP);
    if (!raw) return { xp: 120, streakCount: 1, masteredCards: 0, quizzesCompleted: 0 };
    const p = JSON.parse(raw);
    return {
      xp: Number(p.xp) || 0,
      streakCount: Number(p.streakCount) || 1,
      masteredCards: Number(p.masteredCards) || 0,
      quizzesCompleted: Number(p.quizzesCompleted) || 0,
    };
  } catch {
    return { xp: 120, streakCount: 1, masteredCards: 0, quizzesCompleted: 0 };
  }
}

export function saveKnowunityStats(stats: RoboConGamificationStats): void {
  try {
    localStorage.setItem(KEY_XP, JSON.stringify(stats));
  } catch {
    // Ignore
  }
}

export function loadKnowunityStudyPlan(): KnowunityStudyPlan | null {
  try {
    const raw = localStorage.getItem(KEY_PLAN);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveKnowunityStudyPlan(plan: KnowunityStudyPlan | null): void {
  try {
    if (!plan) {
      localStorage.removeItem(KEY_PLAN);
      return;
    }
    localStorage.setItem(KEY_PLAN, JSON.stringify(plan));
  } catch {
    // Ignore
  }
}

export function loadKnowunitySocialState(): KnowunitySocialState {
  try {
    const raw = localStorage.getItem(KEY_SOCIAL);
    if (!raw) return { likedIds: [], savedIds: [], followedAuthors: [], completedLessonIds: [] };
    const p = JSON.parse(raw);
    return {
      likedIds: Array.isArray(p.likedIds) ? p.likedIds : [],
      savedIds: Array.isArray(p.savedIds) ? p.savedIds : [],
      followedAuthors: Array.isArray(p.followedAuthors) ? p.followedAuthors : [],
      completedLessonIds: Array.isArray(p.completedLessonIds) ? p.completedLessonIds : [],
    };
  } catch {
    return { likedIds: [], savedIds: [], followedAuthors: [], completedLessonIds: [] };
  }
}

export function saveKnowunitySocialState(state: KnowunitySocialState): void {
  try {
    localStorage.setItem(KEY_SOCIAL, JSON.stringify(state));
  } catch {
    // Ignore
  }
}

export function loadKnowunityCommentsMap(): Record<string, KnowunityComment[]> {
  try {
    const raw = localStorage.getItem(KEY_COMMENTS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveKnowunityCommentsMap(map: Record<string, KnowunityComment[]>): void {
  try {
    localStorage.setItem(KEY_COMMENTS, JSON.stringify(map));
  } catch {
    // Ignore
  }
}
