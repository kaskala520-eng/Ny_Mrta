/**
 * Knowunity-Inspired Study Workspace Types, Persistence, Summary Feed Cards, Missions & Comments
 */
import physicsCircuitImg from '../assets/images/summary_physics_electricity_1795525536764.jpg';
import mathAlgebraImg from '../assets/images/summary_math_algebra_1795525537773.jpg';
import biologyCellImg from '../assets/images/summary_biology_cell_1795525537268.jpg';
import chemistryAtomsImg from '../assets/images/summary_chemistry_atoms_1795525539144.jpg';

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

export const KNOWUNITY_SUMMARY_CARDS: KnowunitySummaryCardFeedItem[] = [
  {
    id: 'card_physics_ohms',
    title: 'قانون أوم والدوائر الكهربائية — الشرح الكامل والمبسط',
    subject: 'الفيزياء',
    shortDesc: 'فهم العلاقة بين الجهد والتيار والمقاومة وتوصيل التوالي والتوازي مع مسائل محلولة.',
    authorName: 'يوسف المعماري',
    authorGrade: 'السادس العلمي',
    authorInitials: 'يم',
    authorColor: 'from-sky-500 to-blue-600',
    coverImage: physicsCircuitImg,
    likesCount: 248,
    savesCount: 162,
    followersCount: 1340,
    noteData: {
      id: 'card_physics_ohms',
      title: 'قانون أوم والدوائر الكهربائية',
      subject: 'الفيزياء',
      imageUrl: physicsCircuitImg,
      overview:
        'ينص قانون أوم على أن شدة التيار الكهربائي (I) المار في موصل فلزي تتناسب تناسباً طردياً مع فرق الجهد الكهربائي (V) بين طرفيه عند ثبوت درجة الحرارة، وعكسياً مع المقاومة الكهربائية (R).',
      highlightedPoints: [
        'القاعدة الذهبية: كلما زاد فرق الجهد زاد التيار، وكلما زادت المقاومة قلّ التيار.',
        'في التوصيل على التوالي: التيار ثابت في كل المصابيح، لكن الجهد يتوزع.',
        'في التوصيل على التوازي: فرق الجهد ثابت، وإذا انطفأ مصباح تبقى البقية مضيئة!',
      ],
      sections: [
        {
          heading: '1. عناصر الدائرة الكهربائية الأساسية',
          bullets: [
            'فرق الجهد (V): القوة التي تدفع الإلكترونات، ويقاس بوحدة الفولت (Volt).',
            'شدة التيار (I): كمية الشحنة المارة بالثانية، ويقاس بالأمبير (Ampere).',
            'المقاومة الكهربائية (R): ممانعة الموصل لمرور التيار، وتقاس بالأوم (Ω).',
          ],
        },
        {
          heading: '2. الفرق بين التوصيل على التوالي والتوازي',
          bullets: [
            'التوالي (Series): مسار واحد فقط للتيار؛ المقاومة الكلية = R1 + R2 + R3.',
            'التوازي (Parallel): عدة مسارات للتيار؛ المقاومة الكلية أقل من أصغر مقاومة.',
          ],
        },
      ],
      keyTerms: [
        { term: 'فرق الجهد (V)', definition: 'الشغل المبذول لنقل وحدة الشحنات الكهربائية بين نقطتين.' },
        { term: 'شدة التيار (I)', definition: 'معدل تدفق الشحنات الكهربائية خلال مقطع الموصل في الثانية.' },
        { term: 'المقاومة (R)', definition: 'إعاقة الموصل لحركة الإلكترونات وتتحول إلى حرارة أحياناً.' },
      ],
      formulas: ['V = I × R', 'I = V / R', 'R = V / I', 'P = V × I'],
      examTips: [
        'انتبه للوحدات: حوّل الملي أمبير (mA) إلى أمبير بالقسمة على 1000 دائماً.',
        'ارسم مثلث أوم (V بالأعلى، I و R بالأسفل) لتتجنب خطأ القسمة والضرب بالامتحان.',
      ],
      createdAt: '2026-11-22',
    },
    missions: {
      id: 'missions_physics_ohms',
      subject: 'الفيزياء',
      lessonTitle: 'قانون أوم والدوائر الكهربائية',
      mission1: {
        id: 'm1',
        title: 'المهمة 1: اختر الإجابة الصحيحة',
        prompt: 'إذا كان فرق الجهد بين طرفي مقاومة يساوي 12 فولت، وقيمة المقاومة 4 أوم، فكم تكون شدة التيار المار فيها؟',
        options: ['3 أمبير', '48 أمبير', '0.33 أمبير', '8 أمبير'],
        correctIndex: 0,
        explanation: 'حسب قانون أوم: I = V ÷ R = 12 ÷ 4 = 3 أمبير.',
      },
      mission2: {
        id: 'm2',
        title: 'المهمة 2: صح أم خطأ',
        prompt: 'في التوصيل على التوازي، إذا تعطل أحد المصابيح تنطفئ جميع المصابيح الأخرى في الدائرة.',
        correctAnswer: false,
        explanation: 'خطأ! في التوازي لكل مصباح مسار مستقل للتيار، لذلك تبقى المصابيح الأخرى مضيئة (مثل كهرباء البيت).',
      },
      mission3: {
        id: 'm3',
        title: 'المهمة 3: املأ الفراغ',
        promptBefore: 'يقاس فرق الجهد بوحدة الفولت، بينما تقاس المقاومة الكهربائية بوحدة',
        promptAfter: '.',
        acceptedAnswers: ['الأوم', 'الاوم', 'أوم', 'اوم', 'ohm'],
        hint: 'تبدأ بحرف الألف ورمزها Ω',
        explanation: 'وحدة قياس المقاومة الكهربائية هي الأوم (Ohm) تكريماً للعالم جورج أوم.',
      },
      mission4: {
        id: 'm4',
        title: 'المهمة 4: وصّل الكلمة بمعناها',
        prompt: 'اختر كل مصطلح من اليمين ثم وصّله بالمعنى الصحيح من اليسار:',
        pairs: [
          { id: 'p1', word: 'فرق الجهد (V)', meaning: 'يدفع الشحنات ويقاس بالفولت' },
          { id: 'p2', word: 'شدة التيار (I)', meaning: 'كمية الشحنات المارة بالثانية بالأمبير' },
          { id: 'p3', word: 'المقاومة (R)', meaning: 'تمانع مرور التيار وتقاس بالأوم' },
        ],
        explanation: 'الجهد هو الدافع، التيار هو التدفق، والمقاومة هي الممانعة!',
      },
      mission5: {
        id: 'm5',
        title: 'المهمة 5: سؤال كتابي قصير',
        prompt: 'بأسلوبك البسيط: لماذا تُوصل أجهزة ومصابيح المنزل على التوازي وليس على التوالي؟',
        sampleAnswer: 'حتى يحصل كل جهاز على نفس فرق الجهد، وإذا تعطل جهاز واحد لا تنطفئ باقي الأجهزة.',
        keywords: ['جهد', 'مسار', 'تنطفئ', 'تعمل', 'مستقل', 'أجهزة'],
        explanation: 'لأن التوصيل على التوازي يعطي كل جهاز جهداً ثابتاً ويسمح بتشغيل كل جهاز بشكل مستقل.',
      },
    },
    deckData: {
      id: 'deck_physics_ohms',
      title: 'بطاقات قانون أوم',
      subject: 'الفيزياء',
      createdAt: '2026-11-22',
      cards: [
        {
          id: 'c1',
          front: 'ما هي الصيغة الرياضية لقانون أوم؟',
          back: 'V = I × R (فرق الجهد = شدة التيار × المقاومة)',
          hint: 'مثلث أوم: V بالأعلى',
          mastery: 'new',
        },
        {
          id: 'c2',
          front: 'ماذا يحدث للتيار إذا زادت المقاومة للضعف عند ثبوت الجهد؟',
          back: 'يقل التيار إلى النصف لأن العلاقة بين التيار والمقاومة عكسية.',
          hint: 'تذكّر I = V / R',
          mastery: 'new',
        },
        {
          id: 'c3',
          front: 'ما الذي يبقى ثابتاً في ربط التوالي؟',
          back: 'شدة التيار (I) تكون متساوية في جميع المقاومات.',
          mastery: 'new',
        },
        {
          id: 'c4',
          front: 'ما الذي يبقى ثابتاً في ربط التوازي؟',
          back: 'فرق الجهد (V) يكون متساوياً بين طرفي جميع الفروع.',
          mastery: 'new',
        },
      ],
    },
    quizData: {
      id: 'quiz_physics_ohms',
      title: 'اختبار قانون أوم (5 أسئلة)',
      subject: 'الفيزياء',
      createdAt: '2026-11-22',
      questions: [
        {
          id: 'q1',
          question: 'وحدة قياس شدة التيار الكهربائي هي:',
          options: ['الفولت', 'الأمبير', 'الأوم', 'الواط'],
          correctIndex: 1,
          explanation: 'شدة التيار تقاس بالأمبير (A).',
          points: 20,
        },
        {
          id: 'q2',
          question: 'إذا مر تيار 2 أمبير في مقاومة 5 أوم، فإن فرق الجهد يساوي:',
          options: ['2.5 فولت', '7 فولت', '10 فولت', '3 فولت'],
          correctIndex: 2,
          explanation: 'V = I × R = 2 × 5 = 10 فولت.',
          points: 20,
        },
        {
          id: 'q3',
          question: 'المقاومة المكافئة لمقاومتين 4 أوم و 6 أوم متصلتين على التوالي هي:',
          options: ['10 أوم', '2.4 أوم', '2 أوم', '24 أوم'],
          correctIndex: 0,
          explanation: 'في التوالي نجمع المقاومات مباشرة: 4 + 6 = 10 أوم.',
          points: 20,
        },
        {
          id: 'q4',
          question: 'الشرط الأساسي لتحقق قانون أوم في الموصل هو ثبوت:',
          options: ['اللون', 'درجة الحرارة', 'الزمن', 'كتلة البطارية'],
          correctIndex: 1,
          explanation: 'تزداد مقاومة الموصلات بارتفاع درجة الحرارة، لذا يشترط ثبوتها.',
          points: 20,
        },
        {
          id: 'q5',
          question: 'أي من التالي يمثل قانون القدرة الكهربائية؟',
          options: ['P = V ÷ I', 'P = V × I', 'P = R ÷ V', 'P = I + V'],
          correctIndex: 1,
          explanation: 'القدرة الكهربائية P تساوي حاصل ضرب فرق الجهد في شدة التيار.',
          points: 20,
        },
      ],
    },
    initialComments: [
      {
        id: 'cm_1',
        authorName: 'سارة الشمري',
        authorInitials: 'سش',
        authorColor: 'from-rose-500 to-pink-600',
        text: 'شرح قانون أوم ومثلث الحفظ كلش سهل الفهم، شكراً يوسف!',
        likes: 19,
        createdAt: 'منذ ساعتين',
      },
      {
        id: 'cm_2',
        authorName: 'علي الدليمي',
        authorInitials: 'عد',
        authorColor: 'from-emerald-500 to-teal-600',
        text: 'مثال كهرباء البيت بالتوازي خلّاني ما أنسى الفرق بالامتحان أبد.',
        likes: 11,
        createdAt: 'منذ 45 دقيقة',
      },
    ],
  },
  {
    id: 'card_math_quadratic',
    title: 'المعادلات التربيعية والمميز والدستور — ملخص سريع',
    subject: 'الرياضيات',
    shortDesc: 'حل أي معادلة من الدرجة الثانية بسهولة مع فهم المميز ورسم القطع المكافئ.',
    authorName: 'زينب العبيدي',
    authorGrade: 'الثالث متوسط / الثانوي',
    authorInitials: 'زع',
    authorColor: 'from-indigo-500 to-violet-600',
    coverImage: mathAlgebraImg,
    likesCount: 312,
    savesCount: 215,
    followersCount: 2190,
    noteData: {
      id: 'card_math_quadratic',
      title: 'المعادلات التربيعية والدستور العام',
      subject: 'الرياضيات',
      imageUrl: mathAlgebraImg,
      overview:
        'الصيغة القياسية للمعادلة التربيعية هي ax² + bx + c = 0 (بشرط a ≠ 0). يحدد المميز Δ عدد ونوع جذور المعادلة قبل أن تبدأ بالحل!',
      highlightedPoints: [
        'إذا كان المميز Δ > 0: للمعادلة جذران حقيقيان مختلفان.',
        'إذا كان المميز Δ = 0: للمعادلة جذر حقيقي واحد مكرر (يمس محور x).',
        'إذا كان المميز Δ < 0: لا يوجد حل في الأعداد الحقيقية (الجذور تخيلية).',
      ],
      sections: [
        {
          heading: '1. استخراج المعاملات قبل الحل',
          bullets: [
            'a هو معامل x² (الرقم المضروب بـ x تربيع).',
            'b هو معامل x (الرقم المضروب بـ x مع إشارته!).',
            'c هو الحد المطلق الخالي من x.',
          ],
        },
        {
          heading: '2. متى نستخدم الدستور العام؟',
          bullets: [
            'ينجح الدستور العام مع كل المعادلات التربيعية حتى لو لم تتحلل بالتجربة.',
            'تأكد دائماً من تصفير المعادلة قبل استخراج قيم a و b و c.',
          ],
        },
      ],
      keyTerms: [
        { term: 'المميز (Δ)', definition: 'القيمة b² - 4ac التي تكشف نوع الجذور.' },
        { term: 'القطع المكافئ', definition: 'المنحنى البياني للدالة التربيعية على شكل حرف U.' },
      ],
      formulas: ['ax² + bx + c = 0', 'Δ = b² - 4ac', 'x = (-b ± √Δ) / (2a)'],
      examTips: [
        'أغلب أخطاء الطلاب تكون في نسيان إشارة السالب عند أخذ قيمة b أو c!',
      ],
      createdAt: '2026-11-21',
    },
    missions: {
      id: 'missions_math_quadratic',
      subject: 'الرياضيات',
      lessonTitle: 'المعادلات التربيعية والدستور العام',
      mission1: {
        id: 'm1',
        title: 'المهمة 1: اختر الإجابة الصحيحة',
        prompt: 'في المعادلة x² - 5x + 6 = 0، ما هي قيمة المميز (Δ = b² - 4ac)؟',
        options: ['1', '25', '-1', '49'],
        correctIndex: 0,
        explanation: 'هنا a=1, b=-5, c=6. إذن Δ = (-5)² - 4(1)(6) = 25 - 24 = 1.',
      },
      mission2: {
        id: 'm2',
        title: 'المهمة 2: صح أم خطأ',
        prompt: 'إذا كان المميز Δ يساوي صفراً، فهذا يعني أن للمعادلة التربيعية جذرين حقيقيين مختلفين.',
        correctAnswer: false,
        explanation: 'خطأ! عندما Δ = 0 يكون للمعادلة جذر واحد فقط مكرر (متساويان).',
      },
      mission3: {
        id: 'm3',
        title: 'المهمة 3: املأ الفراغ',
        promptBefore: 'تسمى القيمة (b² - 4ac) التي تحدد نوع جذور المعادلة التربيعية بـ',
        promptAfter: '.',
        acceptedAnswers: ['المميز', 'مميز', 'discriminant', 'دلتا'],
        hint: 'كلمة تبدأ بحرف الميم وتعني الذي يميز الجذور',
        explanation: 'المميز (Δ) هو المقدار تحت الجذر في قانون الدستور العام.',
      },
      mission4: {
        id: 'm4',
        title: 'المهمة 4: وصّل الكلمة بمعناها',
        prompt: 'وصّل كل حالة من حالات المميز بالنتيجة الصحيحة:',
        pairs: [
          { id: 'p1', word: 'Δ > 0 (موجب)', meaning: 'جذران حقيقيان مختلفان' },
          { id: 'p2', word: 'Δ = 0 (صفر)', meaning: 'جذر حقيقي واحد متساوي' },
          { id: 'p3', word: 'Δ < 0 (سالب)', meaning: 'لا يوجد جذور حقيقية' },
        ],
        explanation: 'إشارة المميز وحدها كافية لمعرفة عدد نقاط التقاطع مع محور x!',
      },
      mission5: {
        id: 'm5',
        title: 'المهمة 5: سؤال كتابي قصير',
        prompt: 'ما هي أول خطوة يجب أن تفعلها في المعادلة (x² + 3x = 10) قبل تطبيق قانون الدستور؟',
        sampleAnswer: 'نصفر المعادلة بنقل 10 إلى الطرف الأيسر لتصبح x² + 3x - 10 = 0 ثم نحدد a و b و c.',
        keywords: ['تصفير', 'نصفر', 'ننقل', 'الطرف', 'صفر', '-10', 'c'],
        explanation: 'يجب وضع المعادلة بالصورة القياسية ax² + bx + c = 0 قبل استخراج المعاملات.',
      },
    },
    deckData: {
      id: 'deck_math_quadratic',
      title: 'بطاقات المعادلات التربيعية',
      subject: 'الرياضيات',
      createdAt: '2026-11-21',
      cards: [
        { id: 'c1', front: 'ما هو قانون المميز (Δ)؟', back: 'Δ = b² - 4ac', mastery: 'new' },
        { id: 'c2', front: 'ما هو قانون الدستور العام؟', back: 'x = (-b ± √(b² - 4ac)) / (2a)', mastery: 'new' },
        { id: 'c3', front: 'ماذا يمثل الرمز a في ax² + bx + c = 0؟', back: 'معامل x² ولا يمكن أن يساوي صفراً.', mastery: 'new' },
      ],
    },
    quizData: {
      id: 'quiz_math_quadratic',
      title: 'اختبار المعادلات التربيعية (5 أسئلة)',
      subject: 'الرياضيات',
      createdAt: '2026-11-21',
      questions: [
        { id: 'q1', question: 'جذور المعادلة x² - 9 = 0 هما:', options: ['3 و -3', '9 و -9', '0 و 9', '3 فقط'], correctIndex: 0, explanation: 'x² = 9 إذن x = ±3.', points: 20 },
        { id: 'q2', question: 'في المعادلة 2x² - 4x + 1 = 0، قيمة b هي:', options: ['4', '-4', '2', '1'], correctIndex: 1, explanation: 'نأخذ المعامل مع إشارته: b = -4.', points: 20 },
        { id: 'q3', question: 'إذا كان المميز = -16 فإن المعادلة لها:', options: ['جذران حقيقيان', 'جذر واحد', 'ليس لها حل حقيقي', 'ثلاثة حلول'], correctIndex: 2, explanation: 'لا يوجد جذر تربيعي حقيقي للعدد السالب.', points: 20 },
        { id: 'q4', question: 'إذا كان المميز = 0 لمعادلة ما، فإن المنحنى يقطع محور x في:', options: ['نقطتين', 'نقطة واحدة', 'لا يقطعه', 'ثلاث نقاط'], correctIndex: 1, explanation: 'يمس محور x في نقطة واحدة فقط.', points: 20 },
        { id: 'q5', question: 'مجموع جذري المعادلة x² - 5x + 6 = 0 هو:', options: ['5', '-5', '6', '1'], correctIndex: 0, explanation: 'الجذران هما 2 و 3 ومجموعهما 5.', points: 20 },
      ],
    },
    initialComments: [
      {
        id: 'cm_m1',
        authorName: 'مريم الخالدي',
        authorInitials: 'مخ',
        authorColor: 'from-amber-500 to-orange-600',
        text: 'تنبيه إشارة السالب بالمعامل b أنقذني بالامتحان اليوم، كلش مفيد!',
        likes: 27,
        createdAt: 'منذ 3 ساعات',
      },
    ],
  },
  {
    id: 'card_bio_cell',
    title: 'الخلية الحقيقية النواة وعضياتها وإنتاج الطاقة ATP',
    subject: 'الأحياء',
    shortDesc: 'تعرّف على وظيفة كل عضية داخل الخلية بوضوح مع رسم تفصيلي للخلية.',
    authorName: 'نور الهاشمي',
    authorGrade: 'السادس الإحيائي',
    authorInitials: 'نه',
    authorColor: 'from-emerald-500 to-green-600',
    coverImage: biologyCellImg,
    likesCount: 196,
    savesCount: 141,
    followersCount: 980,
    noteData: {
      id: 'card_bio_cell',
      title: 'الخلية الحقيقية النواة وعضياتها',
      subject: 'الأحياء',
      imageUrl: biologyCellImg,
      overview:
        'الخلية هي الوحدة البنائية والوظيفية لجميع الكائنات الحية. تحتوي الخلية حقيقية النواة على نواة محاطة بغلاف نووي وعضيات متخصصة تعمل كمدينة منظمة.',
      highlightedPoints: [
        'الميتوكوندريا هي "بيت الطاقة" وتنتج جزيئات الطاقة ATP عبر التنفس الخلوي.',
        'الريبوسومات هي مصنع البروتين داخل الخلية.',
        'جهاز غولجي يغلف البروتينات ويوزعها داخل وخارج الخلية.',
      ],
      sections: [
        {
          heading: '1. العضيات الأساسية ووظيفتها',
          bullets: [
            'النواة (Nucleus): مركز التحكم وتحتوي على المادة الوراثية DNA.',
            'الميتوكوندريا (Mitochondria): تولد الطاقة ATP من حرق الجلوكوز والأكسجين.',
            'الليسوسومات (Lysosomes): تهضم الفضلات والأجزاء التالفة (عمال النظافة).',
          ],
        },
      ],
      keyTerms: [
        { term: 'ATP', definition: 'عملة الطاقة الرئيسية في الخلية الحية.' },
        { term: 'الغشاء البلازمي', definition: 'حاجز شبه نفاذ ينظم دخول وخروج المواد.' },
      ],
      formulas: ['C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP'],
      examTips: ['اربط كل عضية بوظيفتها في المدينة (النواة=الحكومة، الميتوكوندريا=محطة الكهرباء).'],
      createdAt: '2026-11-20',
    },
    missions: {
      id: 'missions_bio_cell',
      subject: 'الأحياء',
      lessonTitle: 'الخلية الحقيقية النواة',
      mission1: {
        id: 'm1',
        title: 'المهمة 1: اختر الإجابة الصحيحة',
        prompt: 'أي عضية في الخلية مسؤولة عن إنتاج معظم جزيئات الطاقة (ATP)؟',
        options: ['الميتوكوندريا', 'جهاز غولجي', 'الريبوسومات', 'الفجوة العصارية'],
        correctIndex: 0,
        explanation: 'الميتوكوندريا تُلقّب ببيت الطاقة لأنها تنتج ATP بالتنفس الخلوي.',
      },
      mission2: {
        id: 'm2',
        title: 'المهمة 2: صح أم خطأ',
        prompt: 'الريبوسومات مسؤولة عن تصنيع الدهون فقط ولا علاقة لها بالبروتينات.',
        correctAnswer: false,
        explanation: 'خطأ! الريبوسومات هي المسؤولة عن بناء وتصنيع البروتينات.',
      },
      mission3: {
        id: 'm3',
        title: 'المهمة 3: املأ الفراغ',
        promptBefore: 'تحتوي النواة بداخلها على المادة الوراثية المعروفة اختصاراً بـ',
        promptAfter: '.',
        acceptedAnswers: ['DNA', 'dna', 'الحمض النووي'],
        hint: 'ثلاثة أحرف إنجليزية شهيرة',
        explanation: 'الحمض النووي DNA يحمل الصفات الوراثية والتعليمات للخلية.',
      },
      mission4: {
        id: 'm4',
        title: 'المهمة 4: وصّل العضية بوظيفتها',
        prompt: 'وصّل كل عضية بالدور الذي تقوم به داخل الخلية:',
        pairs: [
          { id: 'p1', word: 'النواة', meaning: 'مركز التحكم وتخزين الـ DNA' },
          { id: 'p2', word: 'الميتوكوندريا', meaning: 'توليد جزيئات الطاقة ATP' },
          { id: 'p3', word: 'جهاز غولجي', meaning: 'تغليف وتوزيع البروتينات' },
        ],
        explanation: 'كل عضية تتكامل مع الأخرى لبقاء الخلية حية ونشيطة.',
      },
      mission5: {
        id: 'm5',
        title: 'المهمة 5: سؤال كتابي قصير',
        prompt: 'لماذا تحتاج خلايا عضلة القلب إلى عدد كبير جداً من الميتوكوندريا مقارنة بباقي الخلايا؟',
        sampleAnswer: 'لأن عضلة القلب تنبض باستمرار وتحتاج إلى كمية ضخمة من الطاقة ATP.',
        keywords: ['طاقة', 'ATP', 'نبض', 'حركة', 'مستمر', 'تعمل'],
        explanation: 'كلما زاد نشاط الخلية وحاجتها للطاقة زاد عدد الميتوكوندريا فيها.',
      },
    },
    deckData: {
      id: 'deck_bio_cell',
      title: 'بطاقات عضيات الخلية',
      subject: 'الأحياء',
      createdAt: '2026-11-20',
      cards: [
        { id: 'c1', front: 'ما وظيفة الميتوكوندريا؟', back: 'إنتاج الطاقة (ATP) عبر التنفس الخلوي.', mastery: 'new' },
        { id: 'c2', front: 'ما وظيفة الريبوسومات؟', back: 'تصنيع وبناء البروتينات في الخلية.', mastery: 'new' },
        { id: 'c3', front: 'ما وظيفة الغشاء البلازمي؟', back: 'تنظيم مرور المواد من وإلى الخلية (نفاذية اختيارية).', mastery: 'new' },
      ],
    },
    quizData: {
      id: 'quiz_bio_cell',
      title: 'اختبار الخلية والطاقة (5 أسئلة)',
      subject: 'الأحياء',
      createdAt: '2026-11-20',
      questions: [
        { id: 'q1', question: 'عملة الطاقة الرئيسية داخل الخلية هي:', options: ['DNA', 'ATP', 'CO2', 'H2O'], correctIndex: 1, explanation: 'ATP هو الناقل الرئيسي للطاقة الخلوية.', points: 20 },
        { id: 'q2', question: 'تتم عملية تصنيع البروتينات في:', options: ['الريبوسومات', 'الليسوسومات', 'الميتوكوندريا', 'النوية فقط'], correctIndex: 0, explanation: 'الريبوسومات تترجم الشفرة لبناء البروتين.', points: 20 },
        { id: 'q3', question: 'مركز التحكم والوراثة في الخلية هو:', options: ['السيتوبلازم', 'النواة', 'جهاز غولجي', 'الغشاء'], correctIndex: 1, explanation: 'النواة تحوي الكروموسومات وتدير نشاط الخلية.', points: 20 },
        { id: 'q4', question: 'الجسيمات الحالة (الليسوسومات) تشبه:', options: ['محطة الكهرباء', 'عمال التنظيف والهضم', 'البوابة الخارجية', 'المكتبة'], correctIndex: 1, explanation: 'تهضم الفضلات والعضيات الهرمة.', points: 20 },
        { id: 'q5', question: 'يميز الغشاء البلازمي بخاصية:', options: ['الصلابة التامة', 'النفاذية الاختيارية', 'إنتاج الضوء', 'عدم السماح بدخول الماء'], correctIndex: 1, explanation: 'يسمح بمرور مواد معينة ويمنع أخرى.', points: 20 },
      ],
    },
    initialComments: [
      {
        id: 'cm_b1',
        authorName: 'حيدر الكاظمي',
        authorInitials: 'حك',
        authorColor: 'from-cyan-500 to-blue-600',
        text: 'الرسمة واضحة كلش وأخيراً ميزت بين جهاز غولجي والشبكة الإندوبلازمية.',
        likes: 15,
        createdAt: 'منذ يوم واحد',
      },
    ],
  },
  {
    id: 'card_chem_bonds',
    title: 'الروابط الكيميائية (الأيونية والتساهمية والهيدروجينية)',
    subject: 'الكيمياء',
    shortDesc: 'كيف تترابط الذرات لتكوّن الماء والملح والمركبات العضوية برسومات توضيحية.',
    authorName: 'كريم المنصور',
    authorGrade: 'الرابع / الخامس العلمي',
    authorInitials: 'كم',
    authorColor: 'from-teal-500 to-cyan-600',
    coverImage: chemistryAtomsImg,
    likesCount: 173,
    savesCount: 118,
    followersCount: 840,
    noteData: {
      id: 'card_chem_bonds',
      title: 'الروابط الكيميائية بين الذرات',
      subject: 'الكيمياء',
      imageUrl: chemistryAtomsImg,
      overview:
        'تميل الذرات إلى الاستقرار بامتلاك 8 إلكترونات في مدارها الأخير (قاعدة الثمانية)، ولتحقيق ذلك تفقد أو تكتسب أو تشارك الإلكترونات عبر الروابط الكيميائية.',
      highlightedPoints: [
        'الرابطة الأيونية: انتقال إلكترون من فلز (يفقد) إلى لافلز (يكتسب) مثل NaCl.',
        'الرابطة التساهمية: مشاركة بالإلكترونات بين لافلزين مثل CH₄ و H₂O.',
        'الرابطة الهيدروجينية: تجاذب بين الهيدروجين وذرة عالية السالبية مثل الأكسجين في الماء.',
      ],
      sections: [
        {
          heading: '1. الفرق العملي بين الأيونية والتساهمية',
          bullets: [
            'الأيونية: تتكون بين أيون موجب (+) وأيون سالب (-)، وتوصل الكهرباء عند ذوبانها بالماء.',
            'التساهمية: تتكون بين ذرات متقاربة في السالبية دون تكوين أيونات حرة.',
          ],
        },
      ],
      keyTerms: [
        { term: 'الأيون الموجب (الكاتيون)', definition: 'ذرة فقدت إلكتروناً أو أكثر.' },
        { term: 'الأيون السالب (الأنيون)', definition: 'ذرة اكتسبت إلكتروناً أو أكثر.' },
      ],
      formulas: ['Na⁺ + Cl⁻ → NaCl', 'H₂O (104.5°)', 'CH₄ (109.5°)'],
      examTips: ['تذكر: فلز + لافلز = أيونية، أما لافلز + لافلز = تساهمية غالباً!'],
      createdAt: '2026-11-19',
    },
    missions: {
      id: 'missions_chem_bonds',
      subject: 'الكيمياء',
      lessonTitle: 'الروابط الكيميائية',
      mission1: {
        id: 'm1',
        title: 'المهمة 1: اختر الإجابة الصحيحة',
        prompt: 'ما نوع الرابطة التي تنشأ في ملح الطعام (كلوريد الصوديوم NaCl)؟',
        options: ['رابطة أيونية', 'رابطة تساهمية نقية', 'رابطة فلزية', 'رابطة هيدروجينية'],
        correctIndex: 0,
        explanation: 'الصوديوم فلز يفقد إلكتروناً والكلور لافلز يكتسبه، فتنشأ رابطة أيونية.',
      },
      mission2: {
        id: 'm2',
        title: 'المهمة 2: صح أم خطأ',
        prompt: 'في الرابطة التساهمية تتشارك الذرات بالإلكترونات بدلاً من فقدانها أو اكتسابها كلياً.',
        correctAnswer: true,
        explanation: 'صح! التساهمية تعني المساهمة والمشاركة بزوج أو أكثر من الإلكترونات.',
      },
      mission3: {
        id: 'm3',
        title: 'المهمة 3: املأ الفراغ',
        promptBefore: 'الذرة التي تفقد إلكتروناً أو أكثر تتحول إلى أيون',
        promptAfter: '.',
        acceptedAnswers: ['موجب', 'موجبة', 'كاتيون'],
        hint: 'عكس السالب',
        explanation: 'عند فقدان إلكترون سالب تزداد الشحنة الموجبة فتصبح الذرة أيوناً موجباً.',
      },
      mission4: {
        id: 'm4',
        title: 'المهمة 4: وصّل الرابطة بمثالها',
        prompt: 'وصّل كل نوع رابطة بالمثال الصحيح:',
        pairs: [
          { id: 'p1', word: 'رابطة أيونية', meaning: 'ملح الطعام NaCl' },
          { id: 'p2', word: 'رابطة تساهمية', meaning: 'غاز الميثان CH₄' },
          { id: 'p3', word: 'رابطة هيدروجينية', meaning: 'تجاذب جزيئات الماء H₂O' },
        ],
        explanation: 'ممتاز! ربط المثال بالقاعدة أسرع طريقة لفهم الكيمياء.',
      },
      mission5: {
        id: 'm5',
        title: 'المهمة 5: سؤال كتابي قصير',
        prompt: 'لماذا تسعى معظم الذرات للدخول في روابط كيميائية؟',
        sampleAnswer: 'للوصول إلى حالة الاستقرار الكيميائي بامتلاك 8 إلكترونات في مدارها الخارجي.',
        keywords: ['استقرار', 'تستقر', 'ثمانية', 'مدار', 'إلكترون', 'غلاف'],
        explanation: 'الذرات ترتبط ببعضها لتصل إلى ترتيب إلكتروني مستقر يشبه الغازات النبيلة.',
      },
    },
    deckData: {
      id: 'deck_chem_bonds',
      title: 'بطاقات الروابط الكيميائية',
      subject: 'الكيمياء',
      createdAt: '2026-11-19',
      cards: [
        { id: 'c1', front: 'ما هي الرابطة الأيونية؟', back: 'تجاذب كهربائي بين أيون موجب فقد إلكتروناً وأيون سالب اكتسبه.', mastery: 'new' },
        { id: 'c2', front: 'ما هي الرابطة التساهمية؟', back: 'رابطة تنشأ عن مشاركة الذرات بزوج أو أكثر من الإلكترونات.', mastery: 'new' },
        { id: 'c3', front: 'ما زاوية جزيء الماء H₂O تقريباً؟', back: 'حوالي 104.5 درجة بسبب أزواج الإلكترونات الحرة.', mastery: 'new' },
      ],
    },
    quizData: {
      id: 'quiz_chem_bonds',
      title: 'اختبار الروابط الكيميائية (5 أسئلة)',
      subject: 'الكيمياء',
      createdAt: '2026-11-19',
      questions: [
        { id: 'q1', question: 'تتكون الرابطة الأيونية غالباً بين:', options: ['فلز ولافلز', 'لافلز ولافلز', 'غازين نبيلين', 'فلز وفلز'], correctIndex: 0, explanation: 'الفلز يميل للفقد واللافلز للاكتساب.', points: 20 },
        { id: 'q2', question: 'في جزيء الميثان CH₄ نوع الروابط:', options: ['أيونية', 'تساهمية', 'فلزية', 'معدنية'], correctIndex: 1, explanation: 'الكربون والهيدروجين يتشاركان الإلكترونات.', points: 20 },
        { id: 'q3', question: 'الذرة التي تكتسب إلكتروناً تصبح:', options: ['أيون موجب', 'أيون سالب', 'متعادلة', 'غاز خامل'], correctIndex: 1, explanation: 'زيادة الإلكترونات تعني شحنة سالبة صافية.', points: 20 },
        { id: 'q4', question: 'سبب ارتفاع درجة غليان الماء نسبياً هو:', options: ['الروابط الهيدروجينية', 'الروابط الأيونية', 'لونه الشفاف', 'وزنه الثقيل'], correctIndex: 0, explanation: 'الروابط الهيدروجينية تربط جزيئات الماء بقوة إضافية.', points: 20 },
        { id: 'q5', question: 'عدد الإلكترونات اللازمة للاستقرار في المدار الأخير غالباً (قاعدة الثمانية):', options: ['2 دائماً', '4', '8', '12'], correctIndex: 2, explanation: 'تسعى الذرات لإكمال 8 إلكترونات تكافؤ.', points: 20 },
      ],
    },
    initialComments: [
      {
        id: 'cm_c1',
        authorName: 'أحمد العاني',
        authorInitials: 'أع',
        authorColor: 'from-violet-500 to-purple-600',
        text: 'ملاحظة: فلز + لافلز = أيونية، سهّلت عليّ نص أسئلة الفصل!',
        likes: 14,
        createdAt: 'منذ 5 ساعات',
      },
    ],
  },
];

export const STARTER_KNOWUNITY_LIBRARY: KnowunityLibraryItem[] = KNOWUNITY_SUMMARY_CARDS.map((c) => ({
  id: c.id,
  kind: 'note',
  title: c.title,
  subject: c.subject,
  folder: `ملخصات ${c.subject}`,
  previewText: c.shortDesc,
  authorLabel: c.authorName,
  createdAt: c.noteData.createdAt,
  noteData: c.noteData,
  deckData: c.deckData,
  quizData: c.quizData,
}));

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
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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
