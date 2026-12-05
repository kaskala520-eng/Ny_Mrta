export type LanguageLevel = 'zero' | 'beginner' | 'intermediate' | 'advanced';

export interface DialogueTurn {
  id: string;
  role: 'question' | 'answer' | 'alt_answer';
  speakerLabelAr: string;
  speakerLabelEn: string;
  /** Spoken turn in active Target Language */
  english: string;
  /** Meaning in active Native Language */
  arabicMeaning: string;
  /** Phonetic pronunciation written in active Native Language script */
  arabicPhonetic: string;
  /** Common-mistake alert & pronunciation secret in Native Language */
  pronunciationTip: string;
  /** Spelling & simple grammar note in Native Language */
  spellingAndGrammar: string;
}

export interface LanguageSectionMeta {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
}

export type LibrarySubmissionStatus = 'pending' | 'approved' | 'rejected';
export type LibrarySubmissionSource =
  | 'suggest'
  | 'smart_search'
  | 'endless_feed'
  | 'generated_more'
  | 'number'
  | 'numbers'
  | 'built_in';

export interface LanguageSentence {
  id: string;
  categoryId: string;
  level: LanguageLevel;
  /** Infinite numbered curriculum level (1, 2, 3, ..., 10, 11, 12, ...) */
  levelNumber?: number;
  sectionId?: string;
  sectionTitleAr?: string;
  sectionTitleEn?: string;
  /** Primary sentence in active Target Language (English by default in base dataset) */
  english: string;
  /** Meaning in active Native Language (Arabic by default in base dataset) */
  arabicMeaning: string;
  /** Phonetic reading written in Native Language script */
  arabicPhonetic: string;
  /** Common-mistake alert & pronunciation secret in Native Language */
  pronunciationTip: string;
  /** Spelling & simple grammar rule in Native Language */
  spellingAndGrammar: string;
  dialectNote?: string;
  /** Full multi-turn Q&A conversation (Question + Primary Answer + Alternative Replies) */
  dialogue?: DialogueTurn[];
  /** Language pair metadata when dynamically created/persisted */
  nativeLang?: string;
  targetLang?: string;
  isDynamic?: boolean;
  status?: LibrarySubmissionStatus;
  source?: LibrarySubmissionSource;
  authorName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LanguageCategory {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  iconName: string;
  accentColor: string;
  imageUrl?: string;
  sceneTheme: string;
  isCustom?: boolean;
  isDynamic?: boolean;
  nativeLang?: string;
  targetLang?: string;
  sections?: LanguageSectionMeta[];
  sentences: LanguageSentence[];
}

export interface LibrarySubmission extends LanguageSentence {
  categoryTitleAr?: string;
  categoryTitleEn?: string;
  nativeLang: string;
  targetLang: string;
  originalInput?: string;
  sentence?: LanguageSentence;
  status: LibrarySubmissionStatus;
  source: LibrarySubmissionSource;
  authorId?: string;
  authorUid?: string;
  authorName: string;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NumberTranslationResult {
  id: string;
  numberInput: string;
  rawNumber?: string;
  normalizedNumber?: string;
  levelNumber?: number;
  nativeLang: string;
  targetLang: string;
  wordsTarget: string;
  meaningNative: string;
  phoneticNative: string;
  pronunciationTip: string;
  grammarNote: string;
  sentence: LanguageSentence;
  createdAt?: string;
}

export interface LevelCertificate {
  levelNumber: number;
  badgeTitleAr: string;
  badgeTitleEn: string;
  certificateTitleAr: string;
  certificateTitleEn: string;
  completedCount: number;
  earnedAt: string;
}

export interface LanguageLibrarySnapshot {
  permanentSentences: LanguageSentence[];
  dynamicCategories: LanguageCategory[];
  numbersFeed: NumberTranslationResult[];
  userPendingSubmissions: LibrarySubmission[];
}

export interface PronunciationMistake {
  word: string;
  whatYouSaid: string;
  correctWay: string;
  arabicPhoneticTip: string;
}

export interface PronunciationFeedback {
  score: number; // 0 to 10
  spokenTranscript: string;
  overallFeedback: string;
  correctedPhonetic: string;
  mistakes: PronunciationMistake[];
  encouragement: string;
  source?: 'gemini' | 'speech_check';
}

export interface VoiceCoachResult {
  detectedTranscript: string;
  detectedLanguage: string;
  naturalEnglish: string;
  formalEnglish: string;
  arabicMeaning: string;
  arabicPhonetic: string;
  pronunciationTip: string;
  spellingAndGrammar: string;
  correctionNotes: string;
  score: number | null;
}

export interface QuizQuestion {
  id: string;
  type: 'multiple_choice' | 'word_order';
  promptAr: string;
  promptEn: string;
  sentence: LanguageSentence;
  options?: string[];
  correctAnswer: string;
  shuffledWords?: string[];
}

export interface LanguageSecretsUserState {
  nativeLang?: string;
  targetLang?: string;
  selectedLevel: LanguageLevel | 'all';
  activeLevelNumber?: number;
  unlockedMaxLevel?: number;
  levelCompletedIds?: Record<number, string[]>;
  earnedCertificates?: LevelCertificate[];
  favorites: string[];
  practicedIds: string[];
  pronunciationScores: Record<string, number>;
  quizBestScores: Record<string, number>;
  customCategories: LanguageCategory[];
  updatedAt?: string;
}
