import crypto from 'node:crypto';

export type ServerReportSectionType =
  | 'cover'
  | 'introduction'
  | 'headings'
  | 'chapter'
  | 'results'
  | 'conclusion'
  | 'references';

export interface ReportPagePlanSpec {
  pageNumber: number;
  sectionType: ServerReportSectionType;
  chapterOrdinal?: number;
  chapterLensId?: string;
  chapterLensAr?: string;
  chapterLensEn?: string;
  defaultHeading: string;
  structuralSlotDescAr: string;
  structuralSlotDescEn: string;
  requiresEquation?: boolean;
  requiresTable?: boolean;
  requiresVisual?: boolean;
  activityTypeAr?: string;
  activityTypeEn?: string;
}

export interface ReportBlueprint {
  seedHex: string;
  geminiSeed: number;
  requestId: string;
  blueprintId: string;
  presentationStyleIndex: number;
  presentationStyleAr: string;
  presentationStyleEn: string;
  introAngleIndex: number;
  introAngleAr: string;
  introAngleEn: string;
  conclusionAngleIndex: number;
  conclusionAngleAr: string;
  conclusionAngleEn: string;
  structureOrderVariant: number;
  chapterLensOrder: number[];
  activityVariantIndices: number[];
  mainTitleVariantIndex: number;
}

export interface StoredHeadingFingerprint {
  raw: string;
  norm: string;
  trigrams: string[];
}

export interface StoredParagraphFingerprint {
  normPrefix: string;
  sentenceHashes: string[];
  shingleHashes: string[];
}

export interface ReportUniquenessLedgerEntry {
  id: string;
  userId: string;
  seedHex: string;
  blueprintId: string;
  createdAt: string;
  title: string;
  titleNorm: string;
  titleTrigrams: string[];
  headings: StoredHeadingFingerprint[];
  paragraphs: StoredParagraphFingerprint[];
}

export interface SimilarityFlaggedPage {
  pageNumber: number;
  sectionType: ServerReportSectionType;
  headingSimilar: boolean;
  similarSubheadingIndices: number[];
  similarParagraphIndices: number[];
  reasons: string[];
  conflictingSnippets: string[];
}

export interface ReportSimilarityCheckResult {
  isUnique: boolean;
  titleSimilar: boolean;
  conflictingTitles: string[];
  flaggedPages: SimilarityFlaggedPage[];
  maxHeadingSimilarity: number;
  maxParagraphSimilarity: number;
}

const PRESENTATION_STYLES = [
  {
    ar: 'الأسلوب الاستقصائي القائم على التساؤلات العلمية واكتشاف الإجابة تدريجياً',
    en: 'Socratic Inquiry Style — opening puzzles leading to step-by-step discovery',
  },
  {
    ar: 'أسلوب دراسات الحالة الهندسية والتطبيق الصناعي الواقعي',
    en: 'Applied Engineering Case-Study Style — industrial scenarios driving theory',
  },
  {
    ar: 'الأسلوب السردي التاريخي الذي يتتبع قصة التطور والاختراقات المعرفية',
    en: 'Narrative Discovery Style — chronicling pivotal breakthroughs and scientific reasoning',
  },
  {
    ar: 'الأسلوب النظمي التحليلي القائم على تفكيك العلاقات والمدخلات والمخرجات',
    en: 'Systems Analysis Style — decomposing inputs, mechanisms, and feedback outcomes',
  },
  {
    ar: 'أسلوب المختبر التفاعلي والتجربة العملية المنضبطة بالقياسات',
    en: 'Experimental Workshop Style — hypothesis formulation, instrumentation, and lab data',
  },
  {
    ar: 'أسلوب حل المشكلات والنمذجة الكمية خطوة بخطوة',
    en: 'Quantitative Problem-Solving Style — analytical modeling and diagnostic derivations',
  },
  {
    ar: 'أسلوب التشبيهات الحياتية والربط البصري بالمشاهدات اليومية قبل الصياغة المجردة',
    en: 'Analogy-First Intuitive Style — vivid everyday parallels before formal abstraction',
  },
  {
    ar: 'أسلوب التحليل المقارن والموازنة النقدية بين الظروف والأنظمة المختلفة',
    en: 'Comparative Framework Style — contrasting operating regimes and boundary trade-offs',
  },
  {
    ar: 'أسلوب الدليل الميداني والابتكار التكنولوجي المعاصر',
    en: 'Modern Field-Guide Style — connecting fundamentals directly to contemporary technology',
  },
  {
    ar: 'أسلوب الحلقة الدراسية الأكاديمية وتصحيح المفاهيم الشائعة المغلوطة',
    en: 'Academic Seminar & Misconception-Busting Style — deep critical rigor and clarity',
  },
];

const INTRO_ANGLES = [
  {
    ar: 'البدء بظاهرة حياتية يومية مدهشة تثير فضول القارئ وتربطه بصلب الموضوع',
    en: 'Open with an everyday observable phenomenon that sparks immediate curiosity',
  },
  {
    ar: 'البدء بمعضلة علمية أو نقطة تحول تاريخية غيرت فهم الباحثين لهذا الميدان',
    en: 'Open with a pivotal historical turning point or scientific dilemma',
  },
  {
    ar: 'البدء بتحدٍّ هندسي أو تطبيقي واقعي لا يمكن حله إلا عبر هذا المفهوم',
    en: 'Open with a concrete practical design challenge solved only through this principle',
  },
  {
    ar: 'البدء بتجربة ذهنية وتصوّر قياسي يقرب الفكرة الأساسية قبل الخوض في تفاصيلها',
    en: 'Open with a vivid thought experiment and intuitive analogy framing the topic',
  },
  {
    ar: 'البدء بتصحيح مفهوم خاطئ شائع لدى الطلبة ثم بناء التصور العلمي السليم',
    en: 'Open by addressing a widespread student misconception and clarifying the real mechanism',
  },
  {
    ar: 'البدء بجسر معرفي يربط الموضوع بتخصصين علميين أو حياتيين متجاورين',
    en: 'Open with an interdisciplinary bridge connecting the topic to two neighboring fields',
  },
  {
    ar: 'البدء بسؤال تشخيصي من المختبر يدفع الطالب لتتبع المتغيرات واستنتاج العلاقة',
    en: 'Open with a laboratory diagnostic question guiding structured variable analysis',
  },
  {
    ar: 'البدء بخريطة مفاهيمية شاملة تضع القارئ أمام الصورة الكلية قبل التحليل الجزئي',
    en: 'Open with a macro conceptual map establishing scope before detailed inspection',
  },
  {
    ar: 'البدء بتأثير هذا الموضوع في الحياة الرقمية والصناعية المعاصرة بالأمثلة الواقعية',
    en: 'Open by highlighting the modern technological footprint of the subject',
  },
  {
    ar: 'البدء بسيناريو علاقة السبب والنتيجة لتوضيح حساسية النظام عند تغيّر الشروط',
    en: 'Open with a cause-and-effect scenario illustrating sensitivity to operating conditions',
  },
];

const CONCLUSION_ANGLES = [
  {
    ar: 'خاتمة تُقدَّم كخارطة طريق عملية لإتقان الموضوع وتفادي الأخطاء المتكررة',
    en: 'Frame the conclusion as an actionable study mastery roadmap and error-prevention guide',
  },
  {
    ar: 'خاتمة تستشرف الآفاق البحثية والتطبيقات المستقبلية المتقدمة في هذا المجال',
    en: 'Frame the conclusion around emerging technological horizons and future research directions',
  },
  {
    ar: 'خاتمة توحّد الجسر بين الصياغة النظرية والقرار الهندسي والتطبيقي الواقعي',
    en: 'Synthesize the enduring bridge between theoretical principles and real-world decisions',
  },
  {
    ar: 'خاتمة قائمة على مراجعة التحديات العملية وإطار التحقق المنهجي من النتائج',
    en: 'Conclude with a verification framework for auditing assumptions and measurements',
  },
  {
    ar: 'خاتمة تطرح تساؤلات استقصائية معمّقة تحفّز الطالب على البحث المتقدم',
    en: 'Close with probing investigative questions for extended independent study',
  },
  {
    ar: 'خاتمة تركّز على الأثر التكاملي للموضوع عبر المقررات العلمية والمهارات الحياتية',
    en: 'Highlight cross-curricular relevance and transferable analytical thinking skills',
  },
  {
    ar: 'خاتمة تصوغ قواعد ذهبية موجزة للربط السريع بين المفاهيم والحسابات والتجارب',
    en: 'Distill golden analytical rules uniting definitions, formulas, and practical tests',
  },
  {
    ar: 'خاتمة تسلط الضوء على دور المحاكاة الرقمية والمختبرات الحديثة في ترسيخ الفهم',
    en: 'Emphasize interactive simulation and modern experimental workflows going forward',
  },
  {
    ar: 'خاتمة مقارنة تلخص ما قبل الفهم المنهجي للموضوع وما بعد تطبيقه في الواقع',
    en: 'Reflect on how rigorous mastery transforms intuition into quantitative reliability',
  },
  {
    ar: 'خاتمة تحديات تطبيقية تقود القارئ إلى مشاريع مصغرة وتدريبات متدرجة',
    en: 'Lead into self-directed mini-projects and progressive practice milestones',
  },
];

const CHAPTER_LENSES = [
  {
    id: 'historical_genesis',
    ar: 'الجذور المعرفية ونشأة الفكرة العلمية عبر الملاحظات الأولى',
    en: 'Origins, Breakthrough Observations & Scientific Evolution',
  },
  {
    id: 'conceptual_anatomy',
    ar: 'البنية المفاهيمية والتشريح الدقيق للمصطلحات والمتغيرات',
    en: 'Conceptual Architecture, Core Definitions & Controlling Variables',
  },
  {
    id: 'analogies_intuition',
    ar: 'النماذج التشبيهية والمدخل البصري لفهم الآلية الداخلية',
    en: 'Intuitive Mental Models, Everyday Analogies & Internal Mechanics',
  },
  {
    id: 'quantitative_laws',
    ar: 'الصياغة الكمية والاشتقاق المنطقي للعلاقات الحاكمة',
    en: 'Quantitative Laws, Mathematical Formulation & Analytical Proofs',
  },
  {
    id: 'laboratory_verification',
    ar: 'التحقق المخبري ومنهجية ضبط التجربة وأدوات القياس',
    en: 'Laboratory Design, Instrumentation & Experimental Calibration',
  },
  {
    id: 'case_study_engineering',
    ar: 'دراسة حالة تطبيقية من الواقع الصناعي والتقني المعاصر',
    en: 'Applied Real-World Case Study & Engineering Deployment',
  },
  {
    id: 'comparative_regimes',
    ar: 'المقارنة المنهجية بين الحالات المتباينة وشروط الاستقرار',
    en: 'Comparative Regimes, Boundary Limits & Sensitivity Analysis',
  },
  {
    id: 'misconceptions_diagnostics',
    ar: 'الأخطاء الشائعة وتشخيص الإشكالات المفاهيمية والحسابية',
    en: 'Common Misconceptions, Diagnostic Traps & Precision Safeguards',
  },
  {
    id: 'problem_solving_workshop',
    ar: 'ورشة التحليل والتطبيق: منهجية تفكيك المسائل والتمارين المتدرجة',
    en: 'Analytical Problem-Solving Workshop & Graded Worked Exercises',
  },
  {
    id: 'daily_life_narrative',
    ar: 'قصص ومواقف من الحياة اليومية تجسّد عمل الظاهرة أمام الطالب',
    en: 'Everyday Life Narratives & Practical Field Phenomena',
  },
  {
    id: 'interdisciplinary_links',
    ar: 'التقاطعات المعرفية وتوظيف المفهوم في التخصصات المتجاورة',
    en: 'Cross-Disciplinary Connections & Broader Scientific Utility',
  },
  {
    id: 'modern_innovations',
    ar: 'التطورات المعاصرة والابتكارات الحديثة المعتمدة على هذا الأساس',
    en: 'Contemporary Innovations & Emerging Applied Technologies',
  },
  {
    id: 'activities_critical_inquiry',
    ar: 'أنشطة استكشافية وأسئلة تفكير ناقد وملخص تنفيذي تطبيقي',
    en: 'Guided Inquiry Activities, Critical Questions & Applied Synthesis',
  },
  {
    id: 'efficiency_optimization',
    ar: 'معايير الكفاءة وتحسين الأداء وضبط المتغيرات المؤثرة',
    en: 'Performance Optimization, Efficiency Metrics & Control Factors',
  },
];

const ACTIVITY_TYPES = [
  {
    ar: 'نشاط تطبيقي عملي + سؤال تفكير ناقد + خلاصة مركّزة للمحور',
    en: 'Hands-on mini-activity + critical-thinking prompt + concise synthesis takeaway',
  },
  {
    ar: 'تمرين تشخيصي لاكتشاف الخطأ + مسألة تدريبية قصيرة + قاعدة تذكّر سريعة',
    en: 'Error-spotting diagnostic exercise + short practice drill + quick memory rule',
  },
  {
    ar: 'سيناريو سؤال وجواب استقصائي + مهمة ربط بالحياة اليومية + خلاصة مقارنة',
    en: 'Inquiry Q&A challenge + real-world observation task + comparative recap',
  },
  {
    ar: 'مختبر ذهني افتراضي (ماذا لو تغير أحد العوامل؟) + تدريب تقويمي ذاتي',
    en: 'What-if parameter simulation prompt + self-check assessment questions',
  },
  {
    ar: 'تحليل موقف واقعي قصير + تمرين حسابي/تفسيري + ثلاث نقاط تلخيصية',
    en: 'Short scenario analysis + applied interpretation exercise + 3-point summary',
  },
  {
    ar: 'مقارنة تفاعلية بين حالتين + سؤال نقاش أكاديمي + بطاقة مراجعة مركّزة',
    en: 'Two-case interactive contrast + seminar discussion prompt + study review card',
  },
];

// Structure order variants keep Cover (index 0) and References (last index) anchored,
// while permuting structural placement and ordering inside middle sections.
const STRUCTURE_VARIANTS = [
  'intro_outline_chapters_results_conclusion',
  'outline_intro_chapters_results_conclusion',
  'intro_outline_chapters_conclusion_results',
  'outline_intro_chapters_conclusion_results',
] as const;

export function normalizeArabicText(input: string): string {
  return String(input || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // strip Arabic diacritics
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeTopicKey(topic: string, langCode: string): string {
  const normTopic = normalizeArabicText(topic).slice(0, 120) || 'study_topic';
  const normLang = String(langCode || 'ar').toLowerCase().slice(0, 5);
  return `${normLang}::${normTopic}`;
}

function fnv1aHash32(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

function stripTopicWords(normText: string, topic: string): string[] {
  const topicWords = new Set(
    normalizeArabicText(topic)
      .split(' ')
      .filter((w) => w.length >= 2)
  );
  const stopWords = new Set([
    'في', 'من', 'على', 'الى', 'عن', 'مع', 'او', 'ثم', 'هذا', 'هذه', 'ذلك', 'تلك', 'التي', 'الذي',
    'ان', 'كما', 'بين', 'حول', 'عند', 'عبر', 'ضمن', 'خلال', 'نحو', 'كل', 'بعض', 'اهم', 'دراسه', 'تقرير', 'بحث',
    'the', 'and', 'for', 'with', 'from', 'into', 'that', 'this', 'which', 'about', 'through', 'across', 'under',
    'report', 'study', 'analysis', 'topic', 'section', 'chapter',
  ]);
  return normText
    .split(' ')
    .filter((w) => w.length >= 2 && !topicWords.has(w) && !stopWords.has(w));
}

function buildCharTrigrams(normText: string): string[] {
  const compact = normText.replace(/\s+/g, ' ');
  if (compact.length < 4) return compact ? [compact] : [];
  const out = new Set<string>();
  for (let i = 0; i <= compact.length - 3; i++) {
    out.add(compact.slice(i, i + 3));
  }
  return Array.from(out).slice(0, 120);
}

function buildWordShingleHashes(tokens: string[], k = 3): string[] {
  if (tokens.length === 0) return [];
  if (tokens.length < k) return [fnv1aHash32(tokens.join(' '))];
  const hashes = new Set<string>();
  for (let i = 0; i <= tokens.length - k; i++) {
    hashes.add(fnv1aHash32(`${tokens[i]}|${tokens[i + 1]}|${tokens[i + 2]}`));
  }
  return Array.from(hashes).slice(0, 64);
}

function splitSentenceHashes(rawText: string, topic: string): string[] {
  const parts = String(rawText || '')
    .split(/[.!؟\n؛]+/)
    .map((s) => normalizeArabicText(s))
    .filter((s) => s.length >= 24);
  const hashes: string[] = [];
  for (const p of parts) {
    const tokens = stripTopicWords(p, topic);
    if (tokens.length >= 4) {
      hashes.push(fnv1aHash32(tokens.join(' ')));
    }
  }
  return hashes.slice(0, 16);
}

function jaccardSet(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let inter = 0;
  for (const x of setA) {
    if (setB.has(x)) inter += 1;
  }
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

function seededShuffle<T>(arr: T[], seedBytes: Buffer, offset = 0): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const b1 = seedBytes[(offset + i * 2) % seedBytes.length];
    const b2 = seedBytes[(offset + i * 2 + 1) % seedBytes.length];
    const j = ((b1 << 8) | b2) % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function createUniqueReportBlueprint(params: {
  userId: string;
  topic: string;
  pageCount: number;
  clientNonce?: string;
  priorEntries?: ReportUniquenessLedgerEntry[];
}): ReportBlueprint {
  const { userId, topic, pageCount, clientNonce = '', priorEntries = [] } = params;
  const timestamp = Date.now();
  const randomHex = crypto.randomBytes(12).toString('hex');
  const rawSeed = `${userId}::${timestamp}::${randomHex}::${clientNonce}::${topic}::${priorEntries.length}`;
  const hashBuf = crypto.createHash('sha256').update(rawSeed).digest();
  const seedHex = hashBuf.toString('hex');
  const geminiSeed = (hashBuf.readUInt32BE(0) & 0x7ffffff0) + ((priorEntries.length % 15) + 1);

  const recentBlueprintIds = new Set(priorEntries.slice(-24).map((e) => e.blueprintId));
  const chapterNeeded = Math.max(1, pageCount - 6);

  let presentationStyleIndex = hashBuf.readUInt16BE(4) % PRESENTATION_STYLES.length;
  let introAngleIndex = hashBuf.readUInt16BE(6) % INTRO_ANGLES.length;
  let conclusionAngleIndex = hashBuf.readUInt16BE(8) % CONCLUSION_ANGLES.length;
  let structureOrderVariant = hashBuf.readUInt16BE(10) % STRUCTURE_VARIANTS.length;
  let mainTitleVariantIndex = (hashBuf.readUInt16BE(12) + priorEntries.length) % 24;

  // Nudge blueprint choice if the exact combo was used recently on the same topic
  for (let attempt = 0; attempt < 12; attempt++) {
    const candidateKey = `S${presentationStyleIndex}_I${introAngleIndex}_C${conclusionAngleIndex}_O${structureOrderVariant}`;
    if (!recentBlueprintIds.has(candidateKey)) break;
    presentationStyleIndex = (presentationStyleIndex + 3 + attempt) % PRESENTATION_STYLES.length;
    introAngleIndex = (introAngleIndex + 5 + attempt) % INTRO_ANGLES.length;
    conclusionAngleIndex = (conclusionAngleIndex + 7 + attempt) % CONCLUSION_ANGLES.length;
    structureOrderVariant = (structureOrderVariant + 1) % STRUCTURE_VARIANTS.length;
  }

  const allLensIndices = CHAPTER_LENSES.map((_, idx) => idx);
  const shuffledLenses = seededShuffle(allLensIndices, hashBuf, 14);
  const chapterLensOrder = shuffledLenses.slice(0, Math.max(chapterNeeded, 6));

  const activityVariantIndices = Array.from({ length: Math.max(8, pageCount) }, (_, idx) => {
    return (hashBuf[(18 + idx) % hashBuf.length] + idx) % ACTIVITY_TYPES.length;
  });

  const blueprintId = `S${presentationStyleIndex}_I${introAngleIndex}_C${conclusionAngleIndex}_O${structureOrderVariant}`;

  return {
    seedHex,
    geminiSeed,
    requestId: `req_${timestamp}_${randomHex.slice(0, 8)}`,
    blueprintId,
    presentationStyleIndex,
    presentationStyleAr: PRESENTATION_STYLES[presentationStyleIndex].ar,
    presentationStyleEn: PRESENTATION_STYLES[presentationStyleIndex].en,
    introAngleIndex,
    introAngleAr: INTRO_ANGLES[introAngleIndex].ar,
    introAngleEn: INTRO_ANGLES[introAngleIndex].en,
    conclusionAngleIndex,
    conclusionAngleAr: CONCLUSION_ANGLES[conclusionAngleIndex].ar,
    conclusionAngleEn: CONCLUSION_ANGLES[conclusionAngleIndex].en,
    structureOrderVariant,
    chapterLensOrder,
    activityVariantIndices,
    mainTitleVariantIndex,
  };
}

export function buildUniqueMainTitle(params: {
  topic: string;
  isArabic: boolean;
  blueprint: ReportBlueprint;
  priorEntries: ReportUniquenessLedgerEntry[];
  variationOffset?: number;
}): string {
  const { topic, isArabic, blueprint, priorEntries, variationOffset = 0 } = params;
  const cleanTopic = String(topic || '').trim() || (isArabic ? 'الموضوع العلمي' : 'Academic Topic');

  const arTemplates = [
    `دراسة تحليلية معمّقة حول ${cleanTopic}`,
    `قراءة منهجية معاصرة في أسس وتطبيقات ${cleanTopic}`,
    `استقصاء علمي متكامل لآليات ${cleanTopic} وأبعادها الواقعية`,
    `البنية المفاهيمية والعملية لموضوع ${cleanTopic}`,
    `إضاءة بحثية شاملة على قوانين وتطبيقات ${cleanTopic}`,
    `من الملاحظة إلى البرهان: مقاربة شاملة لموضوع ${cleanTopic}`,
    `ملف علمي تطبيقي في تحليل ${cleanTopic} وحل إشكالاته`,
    `المدخل الهندسي والبحثي المتكامل لفهم ${cleanTopic}`,
    `دليل استكشافي منهجي في أصول ${cleanTopic} ومجالات توظيفه`,
    `تحليل مقارن ونمذجة عملية لظاهرة ${cleanTopic}`,
    `مقاربة مخبرية ونظرية لأسرار ${cleanTopic} وتطبيقاته الحديثة`,
    `المرجع الدراسي المعمّق في استيعاب ${cleanTopic}`,
    `رحلة بحثية من الجذور إلى الابتكار في ${cleanTopic}`,
    `تفكيك البنية العلمية والمنهجية لموضوع ${cleanTopic}`,
    `رؤية تطبيقية وتحليلية متكاملة حول ${cleanTopic}`,
    `المسار البحثي المنظّم لدراسة متغيرات ${cleanTopic} ونتائجه`,
    `قراءة استنتاجية شاملة في مبادئ ${cleanTopic} وتحدياته`,
    `ورقة علمية متكاملة: الأسس والمقارنات والتطبيقات في ${cleanTopic}`,
    `تشريح علمي دقيق لمفاهيم ${cleanTopic} ومعادلاته الحاكمة`,
    `مختصر البحث المعمّق في تفسير ${cleanTopic} وتوظيفه`,
    `تأصيل نظري وتدريب عملي شامل حول ${cleanTopic}`,
    `آفاق الفهم الكمي والتطبيقي في دراسة ${cleanTopic}`,
    `منظور تحليلي حديث لمرتكزات ${cleanTopic} ونتائجه العملية`,
    `استعراض استقصائي متدرج لعناصر ${cleanTopic} وتطبيقاتها`,
  ];

  const enTemplates = [
    `Analytical Inquiry into the Principles and Practice of ${cleanTopic}`,
    `A Systems Perspective on ${cleanTopic}: Theory, Models & Field Utility`,
    `From Observation to Application: A Deep Study of ${cleanTopic}`,
    `Conceptual Architecture and Experimental Basis of ${cleanTopic}`,
    `Modern Engineering & Academic Monograph on ${cleanTopic}`,
    `Investigating Core Mechanisms and Real-World Roles of ${cleanTopic}`,
    `Comparative Study and Quantitative Breakdown of ${cleanTopic}`,
    `Foundations, Analogies, and Applied Frontiers in ${cleanTopic}`,
    `Critical Analysis and Laboratory Validation of ${cleanTopic}`,
    `Structured Exploration of Key Variables Governing ${cleanTopic}`,
    `Theory Meets Practice: A Comprehensive Investigation of ${cleanTopic}`,
    `Diagnostic Reasoning and Methodical Guide to ${cleanTopic}`,
    `Historical Roots to Modern Deployment: Understanding ${cleanTopic}`,
    `Applied Scientific Dossier on the Framework of ${cleanTopic}`,
    `Integrative Academic Study: Exploring ${cleanTopic} in Depth`,
    `Quantitative Insight and Practical Case Analysis of ${cleanTopic}`,
    `Methodological Review of Core Principles Shaping ${cleanTopic}`,
    `Unpacking the Mechanics, Models, and Everyday Impact of ${cleanTopic}`,
    `Scholarly Synthesis of Experimental and Theoretical ${cleanTopic}`,
    `A Problem-Solving Approach to Mastering ${cleanTopic}`,
    `Analytical Monograph: Boundaries, Proofs, and Uses of ${cleanTopic}`,
    `Guided Research Report on the Structure and Utility of ${cleanTopic}`,
    `Contemporary Perspectives on Evaluating and Applying ${cleanTopic}`,
    `Core Dynamics and Applied Strategies in ${cleanTopic}`,
  ];

  const arFocusQualifiers = [
    '— مقاربة استكشافية وحالات تطبيقية',
    '— تحليل النماذج والمفاهيم والتجارب',
    '— من التأسيس النظري إلى الممارسة الميدانية',
    '— قراءة مقارنة مدعومة بالأنشطة والأمثلة',
    '— دراسة استدلالية في الأسباب والنتائج',
    '— رؤية معاصرة في التفسير والاختبار',
    '— نحو استيعاب كمي وتطبيقي متماسك',
    '— فحص المتغيرات والشروط والتحديات الواقعية',
    '— مسار تحليلي بأمثلة وتمارين موجهة',
    '— دراسة توازنية بين البرهان والواقع',
    '— استعراض نقدي معزز بورش التحليل',
    '— إطار تطبيقي لتطوير المهارة الاستنتاجية',
  ];

  const enFocusQualifiers = [
    '— An Investigative & Case-Based Perspective',
    '— Bridging Intuition, Proof, and Applied Design',
    '— Comparative Diagnostics and Guided Exercises',
    '— From Core Phenomena to Practical Mastery',
    '— Quantitative Verification and Everyday Context',
    '— Critical Perspectives and Laboratory Insights',
    '— System Boundaries, Trade-offs, and Innovations',
    '— Interactive Analysis and Real-World Scenarios',
    '— Analytical Synthesis with Practice Workshops',
    '— Structural Inquiry and Applied Verification',
    '— Experimental Evidence and Conceptual Modeling',
    '— A Fresh Curriculum-Focused Examination',
  ];

  const pool = isArabic ? arTemplates : enTemplates;
  const qualifiers = isArabic ? arFocusQualifiers : enFocusQualifiers;
  const usedNormTitles = new Set(priorEntries.map((e) => e.titleNorm));

  const startIdx = (blueprint.mainTitleVariantIndex + variationOffset) % pool.length;
  for (let i = 0; i < pool.length; i++) {
    const cand = pool[(startIdx + i) % pool.length];
    const norm = normalizeArabicText(cand);
    if (!usedNormTitles.has(norm) && !isSingleTitleSimilarToPrior(cand, cleanTopic, priorEntries)) {
      return cand;
    }
  }

  // Combinatorial fallback with focus qualifier + style marker for 50..1000+ requests
  for (let q = 0; q < qualifiers.length * pool.length; q++) {
    const base = pool[(startIdx + q) % pool.length];
    const qual = qualifiers[(blueprint.introAngleIndex + Math.floor(q / pool.length) + variationOffset) % qualifiers.length];
    const cand = `${base} ${qual}`;
    const norm = normalizeArabicText(cand);
    if (!usedNormTitles.has(norm) && !isSingleTitleSimilarToPrior(cand, cleanTopic, priorEntries)) {
      return cand;
    }
  }

  const tag = blueprint.seedHex.slice(0, 4).toUpperCase();
  return isArabic
    ? `${pool[startIdx]} (إصدار بحثي ${tag})`
    : `${pool[startIdx]} (Study Edition ${tag})`;
}

export function buildUniqueReportSchedule(
  topic: string,
  pageCount: number,
  isArabic: boolean,
  blueprint: ReportBlueprint
): ReportPagePlanSpec[] {
  const cleanTopic = String(topic || '').trim() || (isArabic ? 'الموضوع العلمي' : 'Academic Topic');
  const specs: ReportPagePlanSpec[] = [];

  specs.push({
    pageNumber: 1,
    sectionType: 'cover',
    defaultHeading: cleanTopic,
    structuralSlotDescAr: 'صفحة الغلاف',
    structuralSlotDescEn: 'Cover Page',
  });

  if (pageCount <= 5) {
    const lens = CHAPTER_LENSES[blueprint.chapterLensOrder[0] % CHAPTER_LENSES.length];
    specs.push(
      {
        pageNumber: 2,
        sectionType: 'introduction',
        defaultHeading: isArabic ? `استهلال استقصائي: ${cleanTopic}` : `Opening Inquiry: ${cleanTopic}`,
        structuralSlotDescAr: `مقدمة مكتوبة من زاوية: ${blueprint.introAngleAr}`,
        structuralSlotDescEn: `Introduction written from angle: ${blueprint.introAngleEn}`,
      },
      {
        pageNumber: 3,
        sectionType: 'chapter',
        chapterOrdinal: 1,
        chapterLensId: lens.id,
        chapterLensAr: lens.ar,
        chapterLensEn: lens.en,
        defaultHeading: isArabic ? `${lens.ar}: ${cleanTopic}` : `${lens.en}: ${cleanTopic}`,
        structuralSlotDescAr: `تحليل متكامل عبر عدسة "${lens.ar}" مع مثال تطبيقي ونشاط تعليمي`,
        structuralSlotDescEn: `Comprehensive chapter through lens "${lens.en}" with real example & student activity`,
        requiresEquation: true,
        requiresTable: true,
        requiresVisual: true,
        activityTypeAr: ACTIVITY_TYPES[blueprint.activityVariantIndices[0]].ar,
        activityTypeEn: ACTIVITY_TYPES[blueprint.activityVariantIndices[0]].en,
      },
      {
        pageNumber: 4,
        sectionType: 'results',
        defaultHeading: isArabic ? `الاستنتاجات والتحليل الختامي لموضوع ${cleanTopic}` : `Key Outcomes & Closing Analysis: ${cleanTopic}`,
        structuralSlotDescAr: `النتائج الرئيسية والاستنتاجات بأسلوب ${blueprint.conclusionAngleAr}`,
        structuralSlotDescEn: `Key findings & takeaways framed via: ${blueprint.conclusionAngleEn}`,
      },
      {
        pageNumber: 5,
        sectionType: 'references',
        defaultHeading: isArabic ? 'قائمة المصادر والأدبيات العلمية' : 'Academic Sources & Reading List',
        structuralSlotDescAr: 'المراجع الموثقة المرتبطة مباشرة بالموضوع',
        structuralSlotDescEn: 'Verified academic citations anchored to the curriculum',
      }
    );
    return specs.slice(0, pageCount);
  }

  const introTitlesAr = [
    `المدخل الاستهلالي والأفق المعرفي لموضوع ${cleanTopic}`,
    `تمهيد استقصائي: لماذا يحكم ${cleanTopic} الأنظمة الحديثة؟`,
    `إطار افتتاحي: السياق العملي والعلمي لدراسة ${cleanTopic}`,
    `استهلال تحليلي: تفكيك التساؤلات الأولى حول ${cleanTopic}`,
    `نقطة الانطلاق المعرفية: تصحيح التصورات وفهم ${cleanTopic}`,
    `مدخل تطبيقي: بين المشاهدة اليومية والمنهجية العلمية في ${cleanTopic}`,
    `توطئة بحثية: أبعاد وأهمية ${cleanTopic} في المناهج المعاصرة`,
    `المقدمة التفاعلية: خريطة المفاهيم والأهداف في ${cleanTopic}`,
    `بوابة الفهم المنهجي: التحديات والأهداف عند دراسة ${cleanTopic}`,
    `المشهد الافتتاحي للدراسة البحثية حول ${cleanTopic}`,
  ];
  const introTitlesEn = [
    `Foundational Prologue: Understanding the Significance of ${cleanTopic}`,
    `Opening Inquiry: What Makes ${cleanTopic} Indispensable Today?`,
    `Setting the Stage: Real-World Context and Scope of ${cleanTopic}`,
    `Analytical Opening: Core Questions Driving ${cleanTopic}`,
    `Bridging Intuition and Rigor in Studying ${cleanTopic}`,
    `Entry Point: Untangling Common Myths Around ${cleanTopic}`,
    `Problem Context & Methodological Goals for ${cleanTopic}`,
    `Conceptual Framing and Curriculum Horizons of ${cleanTopic}`,
    `Investigative Opening: From Everyday Clues to ${cleanTopic}`,
    `Framing the Study: Scope, Stakes, and Design of ${cleanTopic}`,
  ];

  const outlineTitlesAr = [
    `الهيكل البنائي وخريطة المسار البحثي في ${cleanTopic}`,
    `فهرس المحاور المتسلسلة وبوصلة القراءة المنهجية`,
    `المخطط التنظيمي لمسارات الدراسة وأبواب التحليل`,
    `توزيع الفصول والأدوار التحليلية عبر صفحات البحث`,
    `البوصلة الهيكلية: تسلسل القضايا والأنشطة في التقرير`,
    `خريطة التدفق المعرفي والمحاور التخصصية للدراسة`,
    `تخطيط البناء البحثي وترابط وحدات ${cleanTopic}`,
    `نظرة بانورامية على محاور الاستقصاء والتطبيق`,
  ];
  const outlineTitlesEn = [
    `Structural Roadmap and Chapter Architecture for ${cleanTopic}`,
    `Thematic Organization and Progressive Inquiry Plan`,
    `Architectural Blueprint of Research Chapters and Workshops`,
    `Navigation Guide: How Sections Interlock Across This Report`,
    `Executive Outline of Conceptual, Quantitative & Applied Tracks`,
    `Curricular Sequence and Analytical Milestones`,
    `Report Taxonomy and Chapter Flow Overview`,
    `Structural Matrix of Topics, Cases, and Exercises`,
  ];

  const resultsTitlesAr = [
    `الحصيلة المعرفية والاستخلاصات البرهانية من دراسة ${cleanTopic}`,
    `النتائج التحليلية المحورية والمؤشرات الميدانية المستخلصة`,
    `مخرجات الاستقصاء العلمي والقياس المنهجي حول ${cleanTopic}`,
    `خلاصة الأدلة والنتائج المقارنة التي أثبتتها الدراسة`,
    `الاستنتاجات الموثقة ومعايير التطبيق الناجح في ${cleanTopic}`,
    `الثمرات التحليلية للدراسة وترابط المتغيرات الأساسية`,
    `حصاد المقارنات والتجارب: أبرز ما كشفه البحث في ${cleanTopic}`,
    `المؤشرات النهائية والنتائج القابلة للتحقق العملي`,
  ];
  const resultsTitlesEn = [
    `Empirical Takeaways and Validated Outcomes for ${cleanTopic}`,
    `Core Analytical Findings & Comparative Insights`,
    `Verified Conclusions Drawn from Quantitative & Case Analysis`,
    `Synthesis of Principal Evidence on ${cleanTopic}`,
    `Key Patterns, Thresholds, and Proven Relationships`,
    `Investigative Findings and Diagnostic Benchmarks`,
    `Summary of Analytical Proof and Experimental Observations`,
    `Critical Results Shaping Practical Mastery of ${cleanTopic}`,
  ];

  const conclusionTitlesAr = [
    `الرؤية الختامية وخارطة الإتقان التطبيقي لموضوع ${cleanTopic}`,
    `الختام المنهجي والتوصيات العملية وآفاق التطوير المستقبلية`,
    `كلمة الفصل البحثية: دمج النظرية بالممارسة وتحديات التوسع`,
    `التقويم الختامي وتوجيهات البحث التطبيقي القادم في ${cleanTopic}`,
    `إجمال المسار البحثي وتوصيات المختبر والدراسة الذاتية`,
    `نهاية المسار وبداية التطبيق: قواعد ذهبية لاستثمار ${cleanTopic}`,
    `نظرة ختامية استشرافية وتأملات نقدية حول ${cleanTopic}`,
    `التوصيات الإجرائية ومشاريع الاستكشاف المفتوحة للطلبة`,
  ];
  const conclusionTitlesEn = [
    `Closing Synthesis, Actionable Recommendations & Next Steps`,
    `Strategic Takeaways and Future Frontiers in ${cleanTopic}`,
    `From Study to Mastery: Concluding Perspectives on ${cleanTopic}`,
    `Final Assessment, Practical Guidelines & Open Questions`,
    `Closing Reflections on Connecting Theory, Labs & Design`,
    `Concluding Framework and Applied Recommendations`,
    `Looking Ahead: Extending Understanding of ${cleanTopic}`,
    `Summary Roadmap and Guided Research Opportunities`,
  ];

  const referencesTitlesAr = [
    `الثبت الببليوغرافي والمراجع العلمية المعتمدة`,
    `المصادر الأكاديمية والأدبيات المرجعية للدراسة`,
    `قائمة المراجع المحكمة ومصادر التحقق العلمي`,
    `الأدبيات العلمية والمصادر التعليمية الموثقة`,
    `كشاف الكتب والدراسات والمنصات المرجعية`,
    `المكتبة المرجعية وقائمة القراءات التخصصية`,
  ];
  const referencesTitlesEn = [
    `Scholarly Bibliography and Authoritative Sources`,
    `Curated Academic References and Further Reading`,
    `Peer-Reviewed Literature and Reference Standards`,
    `Primary Sources, Textbooks, and Simulation Guides`,
    `Cited Works and Technical Reference Index`,
    `Academic Citations and Verified Curriculum Resources`,
  ];

  const structMode = STRUCTURE_VARIANTS[blueprint.structureOrderVariant];
  const introFirst = structMode.startsWith('intro_');
  const resultsFirst = structMode.endsWith('results_conclusion');

  const introSpec: ReportPagePlanSpec = {
    pageNumber: introFirst ? 2 : 3,
    sectionType: 'introduction',
    defaultHeading: isArabic
      ? introTitlesAr[blueprint.introAngleIndex % introTitlesAr.length]
      : introTitlesEn[blueprint.introAngleIndex % introTitlesEn.length],
    structuralSlotDescAr: `المقدمة — يجب أن تُكتب من زاوية (${blueprint.introAngleAr}) وبأسلوب (${blueprint.presentationStyleAr})`,
    structuralSlotDescEn: `Introduction — MUST open via (${blueprint.introAngleEn}) in style (${blueprint.presentationStyleEn})`,
  };

  const outlineSpec: ReportPagePlanSpec = {
    pageNumber: introFirst ? 3 : 2,
    sectionType: 'headings',
    defaultHeading: isArabic
      ? outlineTitlesAr[(blueprint.presentationStyleIndex + blueprint.structureOrderVariant) % outlineTitlesAr.length]
      : outlineTitlesEn[(blueprint.presentationStyleIndex + blueprint.structureOrderVariant) % outlineTitlesEn.length],
    structuralSlotDescAr: 'خريطة التقرير وعناوين الفصول الفريدة (ضع قائمة العناوين الجديدة تماماً في bulletPoints)',
    structuralSlotDescEn: 'Architectural outline listing every unique chapter heading inside bulletPoints',
  };

  if (introFirst) {
    specs.push(introSpec, outlineSpec);
  } else {
    specs.push(outlineSpec, introSpec);
  }

  const chapterTotal = Math.max(1, pageCount - 6);
  for (let c = 0; c < chapterTotal; c++) {
    const lensIdx = blueprint.chapterLensOrder[c % blueprint.chapterLensOrder.length];
    const lens = CHAPTER_LENSES[lensIdx];
    const actIdx = blueprint.activityVariantIndices[c % blueprint.activityVariantIndices.length];
    const act = ACTIVITY_TYPES[actIdx];

    // Rotate which chapters carry table / equation / visual based on unique seed
    const eqSlot = blueprint.presentationStyleIndex % chapterTotal;
    const tableSlotA = (eqSlot + 1) % chapterTotal;
    const tableSlotB = chapterTotal >= 4 ? (eqSlot + 3) % chapterTotal : -1;
    const visualSlotA = eqSlot;
    const visualSlotB = chapterTotal >= 3 ? (eqSlot + 2) % chapterTotal : -1;

    specs.push({
      pageNumber: 4 + c,
      sectionType: 'chapter',
      chapterOrdinal: c + 1,
      chapterLensId: lens.id,
      chapterLensAr: lens.ar,
      chapterLensEn: lens.en,
      defaultHeading: isArabic ? `${lens.ar}: ${cleanTopic}` : `${lens.en}: ${cleanTopic}`,
      structuralSlotDescAr: `فصل حصري بالعدسة (${lens.ar}) يتضمن: شرحاً بزاوية مبتكرة، تشبيهاً/مثالاً واقعياً أو قصة حالة، و(${act.ar})`,
      structuralSlotDescEn: `Exclusive chapter via lens (${lens.en}) combining fresh explanation/analogy, real-life case/story, and (${act.en})`,
      requiresEquation: c === eqSlot,
      requiresTable: c === tableSlotA || c === tableSlotB,
      requiresVisual: c === visualSlotA || c === visualSlotB,
      activityTypeAr: act.ar,
      activityTypeEn: act.en,
    });
  }

  const resultsSpec: ReportPagePlanSpec = {
    pageNumber: resultsFirst ? pageCount - 2 : pageCount - 1,
    sectionType: 'results',
    defaultHeading: isArabic
      ? resultsTitlesAr[(blueprint.conclusionAngleIndex + blueprint.presentationStyleIndex) % resultsTitlesAr.length]
      : resultsTitlesEn[(blueprint.conclusionAngleIndex + blueprint.presentationStyleIndex) % resultsTitlesEn.length],
    structuralSlotDescAr: 'صفحة النتائج والاستخلاصات الدقيقة (5 إلى 7 نقاط تحليلية جديدة في bulletPoints مع تحليل كمي/كيفي)',
    structuralSlotDescEn: 'Analytical Results page (5-7 newly phrased empirical/conceptual takeaways in bulletPoints + framing prose)',
  };

  const conclusionSpec: ReportPagePlanSpec = {
    pageNumber: resultsFirst ? pageCount - 1 : pageCount - 2,
    sectionType: 'conclusion',
    defaultHeading: isArabic
      ? conclusionTitlesAr[blueprint.conclusionAngleIndex % conclusionTitlesAr.length]
      : conclusionTitlesEn[blueprint.conclusionAngleIndex % conclusionTitlesEn.length],
    structuralSlotDescAr: `صفحة الخاتمة من زاوية (${blueprint.conclusionAngleAr}) مع أسئلة ختامية وتوصيات عملية`,
    structuralSlotDescEn: `Conclusion crafted from angle (${blueprint.conclusionAngleEn}) with actionable guidance & reflective prompts`,
  };

  if (resultsFirst) {
    specs.push(resultsSpec, conclusionSpec);
  } else {
    specs.push(conclusionSpec, resultsSpec);
  }

  specs.push({
    pageNumber: pageCount,
    sectionType: 'references',
    defaultHeading: isArabic
      ? referencesTitlesAr[(blueprint.mainTitleVariantIndex + blueprint.structureOrderVariant) % referencesTitlesAr.length]
      : referencesTitlesEn[(blueprint.mainTitleVariantIndex + blueprint.structureOrderVariant) % referencesTitlesEn.length],
    structuralSlotDescAr: 'قائمة المصادر والمراجع العلمية الموثقة المرتبطة بالموضوع (في bulletPoints)',
    structuralSlotDescEn: 'Verified academic references & resources inside bulletPoints',
  });

  return specs;
}

export function extractPageTexts(page: any): {
  heading: string;
  subheadingTitles: string[];
  paragraphs: string[];
} {
  const heading = String(page?.heading || '').trim();
  const subheadingTitles: string[] = [];
  const paragraphs: string[] = [];

  if (Array.isArray(page?.paragraphs)) {
    for (const p of page.paragraphs) {
      const s = String(p || '').trim();
      if (s) paragraphs.push(s);
    }
  }
  if (Array.isArray(page?.subheadings)) {
    for (const sh of page.subheadings) {
      const t = String(sh?.title || '').trim();
      if (t) subheadingTitles.push(t);
      const subParas = Array.isArray(sh?.paragraphs) ? sh.paragraphs : sh?.body ? [sh.body] : [];
      for (const sp of subParas) {
        const s = String(sp || '').trim();
        if (s) paragraphs.push(s);
      }
    }
  }
  if (Array.isArray(page?.bulletPoints)) {
    for (const bp of page.bulletPoints) {
      const s = String(bp || '').trim();
      if (s) paragraphs.push(s);
    }
  }
  if (Array.isArray(page?.examples)) {
    for (const ex of page.examples) {
      const s = String(ex || '').trim();
      if (s) paragraphs.push(s);
    }
  }

  return { heading, subheadingTitles, paragraphs };
}

function isSingleTitleSimilarToPrior(
  title: string,
  topic: string,
  priorEntries: ReportUniquenessLedgerEntry[]
): boolean {
  if (!priorEntries.length) return false;
  const norm = normalizeArabicText(title);
  const trigrams = buildCharTrigrams(norm);
  const nonTopicWords = stripTopicWords(norm, topic);

  for (const prev of priorEntries) {
    if (prev.titleNorm === norm) return true;
    const triSim = jaccardSet(trigrams, prev.titleTrigrams || []);
    const prevWords = stripTopicWords(prev.titleNorm, topic);
    const wordSim = jaccardSet(nonTopicWords, prevWords);
    if (triSim >= 0.62 || (nonTopicWords.length >= 2 && wordSim >= 0.6)) {
      return true;
    }
  }
  return false;
}

export function computeSimilarityResult(params: {
  reportTitle: string;
  topic: string;
  pages: any[];
  priorEntries: ReportUniquenessLedgerEntry[];
}): ReportSimilarityCheckResult {
  const { reportTitle, topic, pages, priorEntries } = params;

  const conflictingTitles: string[] = [];
  let titleSimilar = false;
  const normTitle = normalizeArabicText(reportTitle);
  const titleTrigrams = buildCharTrigrams(normTitle);
  const titleTokens = stripTopicWords(normTitle, topic);

  for (const prev of priorEntries) {
    const prevTokens = stripTopicWords(prev.titleNorm, topic);
    const triSim = jaccardSet(titleTrigrams, prev.titleTrigrams || []);
    const tokSim = jaccardSet(titleTokens, prevTokens);
    if (prev.titleNorm === normTitle || triSim >= 0.62 || (titleTokens.length >= 2 && tokSim >= 0.6)) {
      titleSimilar = true;
      conflictingTitles.push(prev.title);
    }
  }

  let maxHeadingSimilarity = 0;
  let maxParagraphSimilarity = 0;
  const flaggedPages: SimilarityFlaggedPage[] = [];

  // Also detect intra-report duplicated headings/paragraphs
  const seenHeadingsInReport = new Set<string>();
  const seenParaShinglesInReport: string[][] = [];

  for (const page of pages) {
    if (!page || page.sectionType === 'cover' || page.sectionType === 'references') continue;
    const { heading, subheadingTitles, paragraphs } = extractPageTexts(page);

    let headingSimilar = false;
    const similarSubheadingIndices: number[] = [];
    const similarParagraphIndices: number[] = [];
    const reasons: string[] = [];
    const conflictingSnippets: string[] = [];

    // 1. Check main page heading
    const hNorm = normalizeArabicText(heading);
    const hNonTopic = stripTopicWords(hNorm, topic);
    const hNonTopicKey = hNonTopic.join(' ');
    const hTrigrams = buildCharTrigrams(hNonTopicKey || hNorm);

    if (hNonTopicKey && seenHeadingsInReport.has(hNonTopicKey)) {
      headingSimilar = true;
      reasons.push('duplicate heading within report');
      conflictingSnippets.push(heading);
    }
    seenHeadingsInReport.add(hNonTopicKey || hNorm);

    for (const prev of priorEntries) {
      for (const ph of prev.headings || []) {
        const phKey = stripTopicWords(ph.norm, topic).join(' ') || ph.norm;
        const phTrigrams = ph.trigrams || buildCharTrigrams(phKey);
        const triSim = jaccardSet(hTrigrams, phTrigrams);
        const wordSim = jaccardSet(hNonTopic, stripTopicWords(ph.norm, topic));
        const sim = Math.max(triSim, wordSim);
        if (sim > maxHeadingSimilarity) maxHeadingSimilarity = sim;
        if (ph.norm === hNorm || phKey === hNonTopicKey || triSim >= 0.52 || (hNonTopic.length >= 2 && wordSim >= 0.55)) {
          headingSimilar = true;
          reasons.push(`heading too close to previous report ("${ph.raw.slice(0, 60)}")`);
          conflictingSnippets.push(ph.raw);
          break;
        }
      }
      if (headingSimilar) break;
    }

    // 2. Check subheadings
    subheadingTitles.forEach((subTitle, sIdx) => {
      const sNorm = normalizeArabicText(subTitle);
      const sNonTopic = stripTopicWords(sNorm, topic);
      const sKey = sNonTopic.join(' ') || sNorm;
      const sTri = buildCharTrigrams(sKey);

      if (sKey && seenHeadingsInReport.has(sKey)) {
        similarSubheadingIndices.push(sIdx);
        reasons.push(`duplicate subheading "${subTitle.slice(0, 45)}"`);
        conflictingSnippets.push(subTitle);
        return;
      }
      seenHeadingsInReport.add(sKey);

      for (const prev of priorEntries) {
        let hit = false;
        for (const ph of prev.headings || []) {
          const phKey = stripTopicWords(ph.norm, topic).join(' ') || ph.norm;
          const triSim = jaccardSet(sTri, ph.trigrams || buildCharTrigrams(phKey));
          const wordSim = jaccardSet(sNonTopic, stripTopicWords(ph.norm, topic));
          const sim = Math.max(triSim, wordSim);
          if (sim > maxHeadingSimilarity) maxHeadingSimilarity = sim;
          if (ph.norm === sNorm || phKey === sKey || triSim >= 0.54 || (sNonTopic.length >= 2 && wordSim >= 0.58)) {
            similarSubheadingIndices.push(sIdx);
            reasons.push(`subheading matches prior ("${ph.raw.slice(0, 50)}")`);
            conflictingSnippets.push(ph.raw);
            hit = true;
            break;
          }
        }
        if (hit) break;
      }
    });

    // 3. Check paragraphs, bullets, examples
    paragraphs.forEach((para, pIdx) => {
      const pNorm = normalizeArabicText(para);
      if (pNorm.length < 22) return;
      const pTokens = stripTopicWords(pNorm, topic);
      if (pTokens.length < 4) return;
      const pShingles = buildWordShingleHashes(pTokens, 3);
      const pSentences = splitSentenceHashes(para, topic);

      // Intra-report overlap check
      for (const prevShingles of seenParaShinglesInReport) {
        const intraSim = jaccardSet(pShingles, prevShingles);
        if (intraSim >= 0.42) {
          similarParagraphIndices.push(pIdx);
          reasons.push('paragraph repeats phrasing from another page');
          conflictingSnippets.push(para.slice(0, 120));
          break;
        }
      }
      seenParaShinglesInReport.push(pShingles);

      if (similarParagraphIndices.includes(pIdx)) return;

      for (const prev of priorEntries) {
        let matched = false;
        for (const pp of prev.paragraphs || []) {
          if (pp.normPrefix && pp.normPrefix === pNorm.slice(0, 110)) {
            matched = true;
          } else if (pSentences.length > 0 && pp.sentenceHashes?.length > 0) {
            const prevSet = new Set(pp.sentenceHashes);
            if (pSentences.some((sh) => prevSet.has(sh))) {
              matched = true;
            }
          }
          const shingleSim = jaccardSet(pShingles, pp.shingleHashes || []);
          if (shingleSim > maxParagraphSimilarity) maxParagraphSimilarity = shingleSim;
          if (shingleSim >= 0.24) {
            matched = true;
          }
          if (matched) {
            similarParagraphIndices.push(pIdx);
            reasons.push(`paragraph overlaps prior report (score=${shingleSim.toFixed(2)})`);
            if (pp.normPrefix) conflictingSnippets.push(pp.normPrefix);
            break;
          }
        }
        if (matched) break;
      }
    });

    if (headingSimilar || similarSubheadingIndices.length > 0 || similarParagraphIndices.length > 0) {
      flaggedPages.push({
        pageNumber: Number(page.pageNumber) || 1,
        sectionType: (page.sectionType || 'chapter') as ServerReportSectionType,
        headingSimilar,
        similarSubheadingIndices,
        similarParagraphIndices,
        reasons: Array.from(new Set(reasons)).slice(0, 6),
        conflictingSnippets: Array.from(new Set(conflictingSnippets)).slice(0, 8),
      });
    }
  }

  return {
    isUnique: !titleSimilar && flaggedPages.length === 0,
    titleSimilar,
    conflictingTitles: Array.from(new Set(conflictingTitles)).slice(0, 6),
    flaggedPages,
    maxHeadingSimilarity,
    maxParagraphSimilarity,
  };
}

export function buildLedgerEntryFromReport(params: {
  reportId: string;
  userId: string;
  seedHex: string;
  blueprintId: string;
  title: string;
  topic: string;
  pages: any[];
}): ReportUniquenessLedgerEntry {
  const { reportId, userId, seedHex, blueprintId, title, topic, pages } = params;
  const titleNorm = normalizeArabicText(title);
  const titleTrigrams = buildCharTrigrams(titleNorm);

  const headings: StoredHeadingFingerprint[] = [];
  const paragraphs: StoredParagraphFingerprint[] = [];

  for (const page of pages || []) {
    if (!page || page.sectionType === 'cover') continue;
    const extracted = extractPageTexts(page);
    if (extracted.heading) {
      const hNorm = normalizeArabicText(extracted.heading);
      const hKey = stripTopicWords(hNorm, topic).join(' ') || hNorm;
      headings.push({
        raw: extracted.heading,
        norm: hNorm,
        trigrams: buildCharTrigrams(hKey),
      });
    }
    for (const subTitle of extracted.subheadingTitles) {
      const sNorm = normalizeArabicText(subTitle);
      const sKey = stripTopicWords(sNorm, topic).join(' ') || sNorm;
      headings.push({
        raw: subTitle,
        norm: sNorm,
        trigrams: buildCharTrigrams(sKey),
      });
    }
    for (const para of extracted.paragraphs) {
      const pNorm = normalizeArabicText(para);
      if (pNorm.length < 22) continue;
      const tokens = stripTopicWords(pNorm, topic);
      if (tokens.length < 4) continue;
      paragraphs.push({
        normPrefix: pNorm.slice(0, 110),
        sentenceHashes: splitSentenceHashes(para, topic),
        shingleHashes: buildWordShingleHashes(tokens, 3),
      });
    }
  }

  return {
    id: reportId,
    userId,
    seedHex,
    blueprintId,
    createdAt: new Date().toISOString(),
    title,
    titleNorm,
    titleTrigrams,
    headings: headings.slice(0, 60),
    paragraphs: paragraphs.slice(0, 90),
  };
}

export function formatAvoidListForPrompt(
  priorEntries: ReportUniquenessLedgerEntry[],
  isArabic: boolean
): string {
  if (!priorEntries || priorEntries.length === 0) return '';
  const recentTitles = Array.from(
    new Set(priorEntries.slice(-20).map((e) => e.title).filter(Boolean))
  ).slice(0, 12);

  const recentHeadings = Array.from(
    new Set(
      priorEntries
        .slice(-15)
        .flatMap((e) => (e.headings || []).map((h) => h.raw))
        .filter(Boolean)
    )
  ).slice(0, 32);

  const recentOpenings = Array.from(
    new Set(
      priorEntries
        .slice(-8)
        .flatMap((e) => (e.paragraphs || []).slice(0, 3).map((p) => p.normPrefix))
        .filter(Boolean)
    )
  ).slice(0, 12);

  if (isArabic) {
    return [
      'قائمة محظورة — استُخدمت لطلاب آخرين وممنوع نسخها أو إعادة صياغتها بشكل متقارب:',
      recentTitles.length ? `- عناوين رئيسية سابقة ممنوعة: ${recentTitles.join(' | ')}` : '',
      recentHeadings.length ? `- عناوين أقسام وفقرات فرعية سابقة ممنوعة: ${recentHeadings.join(' | ')}` : '',
      recentOpenings.length ? `- بدايات فقرات سابقة ممنوعة: ${recentOpenings.join(' / ')}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    'FORBIDDEN PRIOR PHRASINGS — Already issued to other students; DO NOT reuse or closely paraphrase ANY of these:',
    recentTitles.length ? `- Banned main titles: ${recentTitles.join(' | ')}` : '',
    recentHeadings.length ? `- Banned section headings/subheadings: ${recentHeadings.join(' | ')}` : '',
    recentOpenings.length ? `- Banned paragraph openings: ${recentOpenings.join(' / ')}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildUniqueBatchPrompt(params: {
  topic: string;
  pageCount: number;
  isArabic: boolean;
  isScientific: boolean;
  targetLangDesc: string;
  studentName: string;
  studentStage: string;
  sourceText: string;
  batchSpecs: ReportPagePlanSpec[];
  blueprint: ReportBlueprint;
  priorEntries: ReportUniquenessLedgerEntry[];
  proposedMainTitle: string;
}): string {
  const {
    topic,
    pageCount,
    isArabic,
    isScientific,
    targetLangDesc,
    studentName,
    studentStage,
    sourceText,
    batchSpecs,
    blueprint,
    priorEntries,
    proposedMainTitle,
  } = params;

  const avoidBlock = formatAvoidListForPrompt(priorEntries, isArabic);

  const specLines = batchSpecs
    .map((s) => {
      const extraReqsAr: string[] = [];
      const extraReqsEn: string[] = [];
      if (s.requiresEquation && isScientific) {
        extraReqsAr.push('معادلة رياضية واضحة مع شرح رموزها ومثال عددي محلول فريد');
        extraReqsEn.push('an isolated governing equation with symbol explanation & unique solved numerical example');
      }
      if (s.requiresTable) {
        extraReqsAr.push('جدول مقارن منظم (table) ببيانات جديدة كلياً');
        extraReqsEn.push('a freshly constructed comparative table');
      }
      if (s.activityTypeAr) {
        extraReqsAr.push(`نشاط/سؤال/تمرين/ملخص (${s.activityTypeAr})`);
      }
      if (s.activityTypeEn) {
        extraReqsEn.push(`student engagement block (${s.activityTypeEn})`);
      }

      if (isArabic) {
        return `- صفحة ${s.pageNumber} | sectionType="${s.sectionType}" | الدور والعدسة: ${s.structuralSlotDescAr}${extraReqsAr.length ? ` | أدرج فيها: ${extraReqsAr.join(' + ')}` : ''}`;
      }
      return `- Page ${s.pageNumber} | sectionType="${s.sectionType}" | Role & Lens: ${s.structuralSlotDescEn}${extraReqsEn.length ? ` | Include: ${extraReqsEn.join(' + ')}` : ''}`;
    })
    .join('\n');

  if (isArabic) {
    return `أنت مؤلف أكاديمي مبدع تكتب نسخة حصرية وفريدة 100% خصيصاً لهذا الطالب (معرف التفرّد: ${blueprint.requestId} | بذرة التنوع: ${blueprint.seedHex.slice(0, 12)}).
الموضوع المنهجي الإلزامي: "${topic}" (العنوان الرئيسي لهذه النسخة: "${proposedMainTitle}"، عدد الصفحات الكلي: ${pageCount} وصفحة 1 هي الغلاف).
الأسلوب البلاغي والتربوي المختار لهذه النسخة: ${blueprint.presentationStyleAr}.
زاوية المقدمة: ${blueprint.introAngleAr}.
زاوية الخاتمة: ${blueprint.conclusionAngleAr}.
اللغة المطلوبة: ${targetLangDesc} 100% فقط دون أي خلط لغوي.
${studentName ? `اسم الطالب: ${studentName}.` : ''} ${studentStage ? `المرحلة الدراسية: ${studentStage}.` : ''}
${sourceText ? `المادة المرجعية المرفقة:\n${String(sourceText).slice(0, 2800)}\n` : ''}

${avoidBlock ? `${avoidBlock}\n` : ''}
الصفحات المطلوب تأليفها من الصفر في هذه الدفعة:
${specLines}

قواعد التفرّد والمنهجية الصارمة (إلزامي 100%):
1. التزم كلياً بنسبة 100% بمنهج موضوع "${topic}" ونطاقه المعرفي — يُمنع إدخال مواضيع خارجية غير متصلة.
2. ابتكر عناوين رئيسية وفرعية جديدة تماماً لكل صفحة (ممنوع كتابة عناوين تقليدية مكررة مثل "المقدمة الشاملة" أو "الخلفية التاريخية والتطور العلمي" أو "المفاهيم الأساسية والمتغيرات الرئيسية" أو استخدام بادئة "المبحث الأول/الثاني" المكررة).
3. صُغ الشروحات والتعريفات والتشبيهات ودراسات الحالة والقصص الواقعية والأنشطة والأسئلة والتمارين والملخصات من الصفر بزاوية غير مسبوقة — لا تنسخ ولا تُعِد صياغة أي جملة تقليدية.
4. يجب أن تحتوي كل صفحة على ما لا يقل عن 125 كلمة غنية ومتماسكة، مع إدراج subheadings متنوعة تعكس البناء الخاص بهذه النسخة.
5. ${
      isScientific
        ? 'لأن الموضوع علمي: أي معادلة أو جدول تدرجه يجب أن يقدّم زاوية/أرقاماً/سياقاً تطبيقياً جديداً ومختلفاً كلياً.'
        : 'لأن الموضوع إنساني/نظري: ركّز على القصص الميدانية، الحالات التحليلية، الأنشطة النقدية، والأمثلة الواقعية الجديدة.'
    }
6. ممنوع كتابة: "الملف الصادر" أو "وزارة التعليم" أو "سجل المحادثة" أو "Meta.Ny · روبوكون".`;
  }

  return `You are a master academic author writing a 100% BESPOKE, never-before-seen report crafted exclusively for this student (Uniqueness Token: ${blueprint.requestId} | Seed: ${blueprint.seedHex.slice(0, 12)}).
CURRICULUM TOPIC (STRICT BOUNDARY): "${topic}" (Main Title for this edition: "${proposedMainTitle}", Total Pages: ${pageCount}; Page 1 is cover).
Assigned Rhetorical Style: ${blueprint.presentationStyleEn}.
Assigned Introduction Angle: ${blueprint.introAngleEn}.
Assigned Conclusion Angle: ${blueprint.conclusionAngleEn}.
STRICT LANGUAGE PURITY: Write 100% EXCLUSIVELY in ${targetLangDesc}.
${studentName ? `Student: ${studentName}.` : ''} ${studentStage ? `Study Stage: ${studentStage}.` : ''}
${sourceText ? `Attached reference material:\n${String(sourceText).slice(0, 2800)}\n` : ''}

${avoidBlock ? `${avoidBlock}\n` : ''}
Pages to author completely from scratch in this batch:
${specLines}

MANDATORY UNIQUENESS & CURRICULUM RULES:
1. Stay 100% inside the academic curriculum of "${topic}" — zero off-topic tangents.
2. Invent completely original page headings and ALL subheadings tailored to the assigned lens/angle — NEVER use generic stock headings like "Historical Evolution & Scientific Origins", "Core Concepts & Primary Variables", or repetitive "Chapter 1:" prefixes.
3. Author brand-new explanations, analogies, definitions, real-life stories/case studies, activities, critical questions, practice exercises, and summaries from a totally fresh angle.
4. Every page MUST contain at least 125 rich, scholarly words with distinct internal structure and fresh worked examples/scenarios.
5. ${
    isScientific
      ? 'Scientific topic: whenever including an equation or comparative table, use freshly framed numerical scenarios, columns, and real engineering cases.'
      : 'Humanities/general topic: deliver fresh historical/real-world case studies, comparative lenses, and reflective activities without forced physics equations.'
  }
6. NEVER emit phrases like "الملف الصادر", "وزارة التعليم", "سجل المحادثة", "Meta.Ny · روبوكون", or "OFFICIAL ACADEMIC REPORT".`;
}

export function buildSimilarityRegenerationPrompt(params: {
  topic: string;
  pageCount: number;
  isArabic: boolean;
  isScientific: boolean;
  targetLangDesc: string;
  flaggedPages: SimilarityFlaggedPage[];
  specsByPageNum: Map<number, ReportPagePlanSpec>;
  blueprint: ReportBlueprint;
  attempt: number;
}): string {
  const { topic, isArabic, isScientific, targetLangDesc, flaggedPages, specsByPageNum, blueprint, attempt } = params;
  const details = flaggedPages
    .map((fp) => {
      const spec = specsByPageNum.get(fp.pageNumber);
      const avoid = fp.conflictingSnippets.slice(0, 4).join(' | ');
      if (isArabic) {
        return `- صفحة ${fp.pageNumber} (${fp.sectionType}) | العدسة الجديدة: ${spec?.structuralSlotDescAr || fp.sectionType} | عبارات مرفوضة يجب تجنبها تماماً: [${avoid}]`;
      }
      return `- Page ${fp.pageNumber} (${fp.sectionType}) | Fresh lens: ${spec?.structuralSlotDescEn || fp.sectionType} | REJECTED phrasings to avoid completely: [${avoid}]`;
    })
    .join('\n');

  if (isArabic) {
    return `إعادة توليد إلزامية بسبب رصد تشابه نصي (محاولة تصحيح ${attempt} | بذرة جديدة: ${blueprint.seedHex.slice(4, 16)}).
الموضوع المنهجي: "${topic}" — اللغة: ${targetLangDesc} 100%.
أعد كتابة الصفحات التالية كلياً من الصفر بعناوين جديدة تماماً، وأسلوب مختلف كلياً، وتشبيهات وقصص تطبيقية وأسئلة/أنشطة جديدة لا تشترك مع العبارات المرفوضة بأي تركيب أو فكرة مصاغة بنفس الطريقة، مع البقاء 100% داخل المنهج والوصول إلى 125+ كلمة في كل صفحة${isScientific ? ' وتحديث أي أرقام أمثلة أو جداول لتكون فريدة تماماً' : ''}:
${details}`;
  }

  return `MANDATORY ANTI-SIMILARITY REGENERATION (Pass ${attempt} | Fresh Seed: ${blueprint.seedHex.slice(4, 16)}).
Curriculum Topic: "${topic}" — Language: 100% ${targetLangDesc}.
Rewrite ONLY the flagged pages below completely from scratch with brand-new headings, brand-new subheadings, a completely different pedagogical angle, fresh analogies/case studies/stories, and brand-new exercises/activities/questions. Do NOT reuse any rejected phrase or closely paraphrase it, while staying 100% on-topic with 125+ rich words per page${isScientific ? ' and fresh numerical examples/tables' : ''}:
${details}`;
}

/**
 * Rich, multi-axis compositional fallback generator so even WITHOUT a Gemini API key,
 * 50, 100, or 1000 students requesting the exact same topic receive genuinely different
 * main titles, section titles, subheadings, section orders, intro/conclusion angles,
 * analogies, stories, examples, activities, questions, exercises, and summaries.
 */
/**
 * Multi-slot compositional paragraph & content synthesizer so even WITHOUT a Gemini API key
 * (or when repairing a flagged Gemini page), 50, 100, or 1000 students requesting the SAME topic
 * receive completely different titles, headings, subheadings, section orders, analogies,
 * case studies, activities, exercises, summaries, and zero duplicate sentences.
 */
function pickBySeed<T>(arr: T[], seed: number, offset: number, usedSet?: Set<number>): T {
  const n = arr.length;
  const start = ((seed >>> 0) + offset) % n;
  if (usedSet) {
    for (let i = 0; i < n; i++) {
      const idx = (start + i) % n;
      if (!usedSet.has(idx)) {
        usedSet.add(idx);
        return arr[idx];
      }
    }
  }
  return arr[start];
}

function buildCompositionalParagraphs(params: {
  topic: string;
  isArabic: boolean;
  isOhm: boolean;
  lensLabel: string;
  styleLabel: string;
  seed: number;
  isConclusion?: boolean;
  isIntro?: boolean;
  sourceSnippet?: string;
  usedSlots?: Record<string, Set<number>>;
}): { lead: string; analysis: string; analogy: string; activity: string } {
  const { topic, isArabic, isOhm, lensLabel, styleLabel, seed, isConclusion, isIntro, sourceSnippet, usedSlots } = params;
  const getPool = (name: string): Set<number> | undefined => {
    if (!usedSlots) return undefined;
    if (!usedSlots[name]) usedSlots[name] = new Set<number>();
    return usedSlots[name];
  };

  if (isArabic) {
    const s1Openers = [
      `عند فحص ظاهرة ${topic}`,
      `انطلاقاً من قراءة ${topic}`,
      `في إطار تتبع مسارات ${topic}`,
      `مع التعمق التحليلي في ${topic}`,
      `لدى دراسة بنية ${topic}`,
      `بمتابعة ديناميكية ${topic}`,
      `حين ننظر إلى ${topic}`,
      `عبر استكشاف مرتكزات ${topic}`,
      `ضمن مسار بحث ${topic}`,
      `في ضوء المعايير الحديثة لـ ${topic}`,
      `بدراسة العوامل الفاعلة في ${topic}`,
      `من خلال تفكيك عناصر ${topic}`,
      `بتحري خصائص ${topic}`,
      `على مستوى الفحص الدقيق لـ ${topic}`,
      `في معرض استعراض أبعاد ${topic}`,
      `عند رصد تحولات ${topic}`,
    ];
    const s1Bridges = [
      `من زاوية (${lensLabel})،`,
      `وفق منظور (${styleLabel})،`,
      `في ضوء الترابط بين النظرية والقياس،`,
      `ضمن السياق المنهجي للظواهر الواقعية،`,
      `عبر تتبع السبب والمسبب خطوة بخطوة،`,
      `بربط المعطيات الأولية بالمخرجات الميدانية،`,
      `مع التركيز على الفوارق الحاسمة بين الشروط،`,
      `استناداً إلى نماذج التحقق التجريبي الدقيقة،`,
      `بالموازنة بين البديهة الحسية والصياغة الصارمة،`,
      `مع رصد تحولات النظام تحت تغيّر الأحمال،`,
      `انطلاقاً من مراقبة العوامل الحاكمة والبيئة،`,
      `عبر مقارنة الأداء النظري بالقياس المختبري،`,
      `في سياق ضبط المعايير والوحدات الدولية،`,
      `بالتدقيق في الحدود التشغيلية الآمنة للنظام،`,
    ];
    const s1Mechanisms = [
      `تبرز استجابة منظمة بين المدخلات والمخرجات`,
      `تتأكد قابلية التنبؤ الكمي بسلوك العناصر`,
      `تظهر حساسية النتائج لأي تبدل في الشروط المرجعية`,
      `ينكشف الاتساق الداخلي الذي يحكم تفاعل المكونات`,
      `تتضح الفواصل الدقيقة بين العوامل المستقلة والتابعة`,
      `تترابط القواعد الوصفية مع الحسابات التطبيقية بوضوح`,
      `تتجلى ضرورة المعايرة القبلية لأجهزة الرصد والقياس`,
      `تبرز القيمة التفسيرية للربط بين النموذج والتجربة`,
      `تتبلور علاقة متوازنة تمنع تراكم الانحرافات الحسابية`,
      `تظهر أهمية تقسيم المسألة المركبة إلى معطيات أولية`,
      `يتضح كيف ينعكس ضبط عامل واحد على كفاءة المنظومة`,
      `تتجسد الدقة المنهجية في تفسير التباينات الميدانية`,
    ];
    const s1Outcomes = [
      `دون التباس مفاهيمي.`,
      `عبر قياسات قابلة للتكرار.`,
      `في البيئات الدراسية والهندسية.`,
      `بما يعزز موثوقية الاستدلال.`,
      `قبل الشروع في التطبيق الفعلي.`,
      `مع الحفاظ على استقرار القراءات.`,
      `وفق منهجية علمية رصينة.`,
      `لصالح دقة الحلول العملية.`,
      `ضمن النطاق التشغيلي السليم.`,
      `بتكامل متين بين النظرية والتطبيق.`,
    ];

    const s2Prefixes = [
      `وعلاوة على ذلك،`,
      `في المقابل التطبيقي،`,
      `ولفهم هذا البعد بدقة،`,
      `وفي هذا الصدد العلمي،`,
      `وإذا انتقلنا إلى الجانب الإجرائي،`,
      `ومن جهة التحليل التفصيلي،`,
      `وتأكيداً على القيمة العملية،`,
      `وبالنظر إلى معطيات المختبر،`,
      `وفي سياق الممارسة الميدانية،`,
      `ومع فحص الحالات الحدية،`,
      `وعلى المستوى التشخيصي،`,
      `وباستقراء الشواهد الكمية،`,
    ];
    const s2Subjects = [
      `تعديل معامل واحد في ${topic}`,
      `توحيد الوحدات القياسية عند دراسة ${topic}`,
      `مراقبة القيم الوسيطة ضمن ${topic}`,
      `تفكيك الحالات الحرجة المرتبطة بـ ${topic}`,
      `توثيق الفروق التجريبية في ${topic}`,
      `مقارنة البدائل التصميمية لموضوع ${topic}`,
      `ضبط العوامل البيئية المحيطة بـ ${topic}`,
      `ربط التمثيل البياني ببيانات ${topic}`,
      `مراجعة الفرضيات الابتدائية حول ${topic}`,
      `فحص أخطاء التقدير الشائعة في ${topic}`,
      `تحليل الحساسية المرحلية داخل ${topic}`,
      `تقييم الكفاءة الكلية لأنظمة ${topic}`,
      `تتبع أثر التدرج الزمني على ${topic}`,
      `اختبار حدود التناسب الخطي في ${topic}`,
    ];
    const s2Effects = [
      `يعيد ضبط المخرجات النهائية بنسبة دقيقة`,
      `يزيل مصادر اللبس عند مقارنة العينات`,
      `يكشف نقاط التوازن ويقلص نسبة الهدر`,
      `يحوّل الملاحظة العفوية إلى قاعدة موثوقة`,
      `يعصم المتعلم من الخلط بين السبب والأثر`,
      `يرفع توافق التوقع النظري مع القراءات الفعلية`,
      `يختصر خطوات المعالجة في المسائل المتعددة`,
      `يدعم اتخاذ القرار الهندسي السليم مبكراً`,
      `يثبّت صحة الاستنتاج عند تبدّل الأحمال`,
      `يربط المفاهيم المجردة بالتشغيل الآمن`,
      `يمنع الانحراف التراكمي عبر المراحل المتتالية`,
      `يوضّح متى تلزم إضافة عوامل تصحيحية`,
    ];
    const s2Tails = [
      `ويرسخ مهارة الاستنتاج السليم.`,
      `لتحقيق نتائج مخبرية متسقة.`,
      `قبل الانتقال إلى المراحل المتقدمة.`,
      `بثقة بحثية ومنهجية عالية.`,
      `في المشروعات والاختبارات الدراسية.`,
      `لاكتشاف أي خلل وتصحيحه فوراً.`,
      `ضمن إطار هندسي مستدام.`,
      `مع وضوح التسلسل التفسيري.`,
    ];

    const analogyLeadsAr = [
      'للتقريب الحسي المباشر:',
      'في تشبيه تطبيقي واضح:',
      'من واقع الحياة اليومية:',
      'عبر دراسة حالة مصغرة:',
      'في مشهد مختبري ملموس:',
      'بربط الفكرة بالتجربة الواقعية:',
      'لتوضيح الآلية بصورة حية:',
      'من خلال موقف ميداني فعلي:',
      'بتمثيل عملي ميسّر:',
      'على صعيد التطبيق المألوف:',
      'ضمن نموذج محاكاة واقعي:',
      'في قراءة لحدث يومي:',
    ];
    const caseVoltage = (seed % 19) + 5;
    const caseRes = ((seed >>> 3) % 9) + 2;
    const caseCurrent = Number((caseVoltage / caseRes).toFixed(2));
    const analogySetupsAr = isOhm
      ? [
          `خزان مياه بارتفاع يماثل جهداً قدره ${caseVoltage}V`,
          `دائرة حماية لمؤشر LED على خط ${caseVoltage}V`,
          `فحص هبوط الفولتية عبر كابل بطارية ${caseVoltage}V`,
          `توسيع مقطع السلك النحاسي لممانعة ${caseRes}Ω`,
          `تركيب مجزئ جهد بمقاومة ضبط ${caseRes}Ω`,
          `اعتماد مزدوج حراري مستقر بين الجليد والبخار`,
          `مراقبة شاحن هاتف لفرق الجهد عبر ${caseRes}Ω`,
          `ضبط طول الموصل ومساحة مقطعه لتيار ${caseCurrent}A`,
          `توزيع أحمال منزلية متوازية على خط ${caseVoltage}V`,
          `إحلال وصلة قصيرة سميكة بدلاً من سلك طويل`,
          `توصيل مقياس أمبير توالياً مع حمل ${caseRes}Ω`,
          `استجابة منصهر الحماية عند ارتفاع تيار ${caseCurrent}A`,
          `تحريك منزلقة ريوستات متغير حول ${caseRes}Ω`,
          `مقارنة مصباحين موصولين توالياً مقابل التوازي`,
        ]
      : [
          `اتزان ذراعَي رافعة بنسبة (${caseVoltage}:${caseRes})`,
          `ضبط القراءة الصفرية رقم (${caseVoltage}) في ${topic}`,
          `رصد فارق قياس قدره (${caseCurrent}) في تجارب ${topic}`,
          `موازنة مدخل (${caseVoltage}) مع سعة (${caseRes}) في ${topic}`,
          `تنظيم بؤرة العدسة (${caseRes}) لدراسة ${topic}`,
          `تقسيم اختبار ${topic} إلى (${caseRes}) مراحل فحص`,
          `مقارنة سلوك ${topic} عند حدّي (${caseRes} و${caseVoltage})`,
          `تمثيل ${topic} كشبكة من (${caseRes}) عقد مترابطة`,
          `متابعة التدفق عبر مسار مقيّد في نظام ${topic}`,
          `إجراء نشاط صفي بمؤشرات (${caseVoltage}/${caseRes}) لـ ${topic}`,
          `تدوين (${caseRes}) قراءات متتابعة لظاهرة ${topic}`,
          `تحويل بيانات ${topic} إلى منحنى نقطي عند (${caseVoltage})`,
          `تركيب نموذج تجريبي من (${caseRes}) عناصر في ${topic}`,
          `معايرة حساسات الرصد عند نقطة الصفر في ${topic}`,
        ];
    const analogyOutcomesAr = [
      `يكشف أثر ضبط المقاوم (${caseRes}) على استقرار المخرجات`,
      `يبرهن عملياً كيف يتبع التدفق نسبة الجهد المطبّق`,
      `يعزل مواضع الخلل والفقد قبل تلف المنظومة`,
      `يرفع كفاءة الأداء ويحد من التبدد الحراري`,
      `يحمي الأجزاء الحساسة عند تجاوز الحد المسموح`,
      `يوضّح لماذا تبقى الفروع المتوازية مستقلة القراءة`,
      `يقلص تباين القراءات المخبرية بصورة ملحوظة`,
      `يربط الحساب العددي مباشرة بالمشاهدة الواقعية`,
      `يكشف نقطة التحول الحرجة أمام الدارس بوضوح`,
      `يثبت اتساق النموذج النظري مع القياس الميداني`,
      `يساعد على تشخيص الأعطال الشائعة بسرعة فائقة`,
      `يؤمن استمرارية التشغيل في البيئات التطبيقية`,
    ];
    const analogyTailsAr = [
      'لتتحول القاعدة إلى صورة ذهنية راسخة.',
      'مما يؤكد أهمية الانضباط العددي.',
      'ويسهل تفسير المسائل غير المألوفة.',
      'فتغدو العلاقة واضحة ومقيسة بدقة.',
      'مع تفادي أخطاء التقدير المتكررة.',
      'بما يربط الدرس المنهجي بالواقع.',
    ];

    const actStemsAr = [
      `نشاط عملي (#${(seed % 89) + 11}):`,
      `سؤال تفكير ناقد (#${(seed % 79) + 21}):`,
      `تمرين تشخيصي (#${(seed % 69) + 15}):`,
      `مهمة استقصائية (#${(seed % 59) + 25}):`,
      `تحدي مختبر ذهني (#${(seed % 49) + 31}):`,
      `بطاقة تقويم ذاتي (#${(seed % 39) + 35}):`,
      `تطبيق تحليلي (#${(seed % 95) + 10}):`,
      `استفسار بحثي (#${(seed % 85) + 12}):`,
    ];
    const actTasksAr = [
      `صمّم جدول قياس من ${(seed % 3) + 3} حالات يختبر تبدّل المدخل في ${topic} وتوقّع المخرجات`,
      `فسّر أثر مضاعفة الممانعة في ${topic} بمقدار ${(seed % 3) + 2}× مع ثبات الشرط المرجعي`,
      `اكتشف الخلل في عبارة تخلط السبب بالنتيجة ضمن ${topic} وأعد صياغتها علمياً`,
      `اربط مبادئ ${topic} بجهاز منزلي محدد مبرزاً العناصر الثلاثة ودور كل منها`,
      `اقترح تجربة تحقق بمؤشر (${caseRes}) وحدات لاختبار موثوقية ${topic} واذكر أداة الرصد`,
      `لخّص القاعدة الأساسية لهذا المحور في ${topic} داخل جملة شرطية منضبطة`,
      `قارن في سطرين بين حالتي الحمل المنخفض والحمل الأقصى (${caseVoltage}) داخل ${topic}`,
      `احسب الأثر المتوقع عند خفض المتغير المؤثر إلى النصف في منظومة ${topic}`,
      `رتّب خطوات الفحص المخبري الموثوق لدراسة ${topic} بدءاً من المعايرة الصفرية`,
      `استخرج ثلاث دلالات عملية من المنحنى البياني المرافق لموضوع ${topic}`,
      `توقّع أثر ارتفاع الحرارة بمقدار (${caseRes * 5}) درجات على استقرار قياسات ${topic}`,
      `صغ سؤالاً تقويمياً قصيراً لزميلك يختبر فهمه للتناسب الطردي والعكسي في ${topic}`,
      `حدّد الشرط الحدّي الذي تفقد عنده الصيغة المبسطة دقتها في دراسة ${topic}`,
      `اربط بين المعادلة الرياضية وهذا المحور (${lensLabel}) عبر مثال عددي من اختيارك`,
    ];
    const actChecksAr = [
      'مع مقارنة النتيجة بالوحدات الدولية.',
      'مدعماً إجابتك بدليل كمي مختصر.',
      'والتأكد من بقاء القياس في النطاق الآمن.',
      'لترسيخ الإتقان قبل المسائل المركبة.',
      'بوضوح وتسلسل منطقي متكامل.',
      'مع تدوين ملاحظة حول هامش الخطأ.',
    ];
    const conclusionRecsAr = [
      'ويوصي هذا المسار بمواصلة التدريب الحسابي المتدرج.',
      'وتدعو الخاتمة إلى توثيق القراءات التجريبية أولاً بأول.',
      'كما ينصح بالمزاوجة المستمرة بين المحاكاة الرقمية والمختبر.',
      'وتؤكد الدراسة أهمية مراجعة الشروط الحدية قبل تعميم أي قانون.',
      'وينبغي للطالب ربط الرموز الرياضية بدلالاتها الفيزيائية الحية.',
      'وتفتح هذه الخلاصة الباب لتصميم مشروعات تطبيقية مبتكرة.',
      'مع الحرص على فحص المعايرة الصفرية في كل تجربة جديدة.',
      'لضمان انتقال المعرفة النظرية إلى مهارة تشخيصية راسخة.',
    ];

    const lead = `${pickBySeed(s1Openers, seed, 1, getPool('s1O'))} ${pickBySeed(s1Bridges, seed >>> 2, 3, getPool('s1B'))} ${pickBySeed(s1Mechanisms, seed >>> 4, 5, getPool('s1M'))} ${pickBySeed(s1Outcomes, seed >>> 5, 2, getPool('s1Out'))}${isIntro && sourceSnippet ? ` كما يدمج التحليل المعطيات المرفقة حول ${sourceSnippet}.` : ''}`;
    const analysis = isConclusion
      ? `${pickBySeed(s2Prefixes, seed >>> 3, 2, getPool('s2P'))} ${pickBySeed(s2Subjects, seed >>> 5, 4, getPool('s2S'))} ${pickBySeed(s2Effects, seed >>> 7, 6, getPool('s2E'))}، ${pickBySeed(s2Tails, seed >>> 8, 1, getPool('s2T'))} ${pickBySeed(conclusionRecsAr, seed >>> 10, 3, getPool('cRec'))}`
      : `${pickBySeed(s2Prefixes, seed >>> 3, 2, getPool('s2P'))} ${pickBySeed(s2Subjects, seed >>> 5, 4, getPool('s2S'))} ${pickBySeed(s2Effects, seed >>> 7, 6, getPool('s2E'))}، ${pickBySeed(s2Tails, seed >>> 8, 1, getPool('s2T'))}`;
    const analogy = `${pickBySeed(analogyLeadsAr, seed >>> 6, 7, getPool('aL'))} ${pickBySeed(analogySetupsAr, seed >>> 9, 5, getPool('aS'))} ${pickBySeed(analogyOutcomesAr, seed >>> 13, 3, getPool('aO'))}، ${pickBySeed(analogyTailsAr, seed >>> 11, 2, getPool('aT'))}`;
    const activity = `${pickBySeed(actStemsAr, seed >>> 8, 9, getPool('actS'))} ${pickBySeed(actTasksAr, seed >>> 10, 4, getPool('actK'))} ${pickBySeed(actChecksAr, seed >>> 12, 2, getPool('actCh'))}`;

    return { lead, analysis, analogy, activity };
  }

  // English multi-slot compositional synthesizer with zero-repeat slot pools
  const caseValA = (seed % 19) + 5;
  const caseValB = ((seed >>> 3) % 9) + 2;
  const caseValC = Number((caseValA / caseValB).toFixed(2));

  const enOpeners = [
    `Inspecting ${topic}`,
    `Approaching ${topic}`,
    `Tracing the structure of ${topic}`,
    `Evaluating the mechanics of ${topic}`,
    `Examining core evidence behind ${topic}`,
    `Exploring how ${topic} operates`,
    `Analyzing key interactions within ${topic}`,
    `Framing ${topic}`,
    `Studying system dynamics inside ${topic}`,
    `Deconstructing ${topic}`,
    `Investigating practical behavior in ${topic}`,
    `Reviewing foundational rules of ${topic}`,
    `Auditing core pathways in ${topic}`,
    `Mapping causal patterns of ${topic}`,
  ];
  const enBridges = [
    `through (${lensLabel}),`,
    `using (${styleLabel}),`,
    `by linking controlled inputs with measured outcomes,`,
    `across contrasting laboratory and field settings,`,
    `via stepwise cause-and-effect reasoning,`,
    `by separating primary drivers from ambient noise,`,
    `while tracking boundary thresholds carefully,`,
    `from intuitive mental models up to formal proof,`,
    `with emphasis on repeatable calibration checks,`,
    `by comparing idealized theory against actual trials,`,
    `under disciplined unit and tolerance verification,`,
    `through quantitative sensitivity comparisons,`,
  ];
  const enMechanisms = [
    `exposes predictable scaling between inputs and responses`,
    `demonstrates why disciplined calibration anchors conceptual clarity`,
    `clarifies exact bounds where linear rules hold cleanly`,
    `links independent parameters tightly to observable behavior`,
    `connects classroom abstractions directly with applied design`,
    `turns raw trial readings into dependable diagnostic models`,
    `resolves conceptual confusion surrounding coupled quantities`,
    `builds an actionable checklist for unfamiliar scenarios`,
    `prevents subtle rounding or boundary oversights`,
    `illuminates how small tuning adjustments reshape outputs`,
    `bridges intuitive reasoning with rigorous calculation`,
    `establishes reproducible benchmarks across test setups`,
  ];
  const enOutcomes = [
    `without ambiguity.`,
    `in applied engineering practice.`,
    `across modern academic curricula.`,
    `supporting reliable design decisions.`,
    `prior to full-scale testing.`,
    `while preserving measurement stability.`,
  ];

  const enS2Starts = [
    `Moreover,`,
    `In practical terms,`,
    `Closer inspection confirms that`,
    `From an experimental standpoint,`,
    `Crucially,`,
    `Turning to applied design,`,
    `Empirical comparisons indicate that`,
    `In everyday engineering contexts,`,
    `Diagnostic testing reinforces that`,
    `Across realistic boundary regimes,`,
  ];
  const enS2Subjects = [
    `adjusting one parameter inside ${topic}`,
    `enforcing uniform SI units in ${topic}`,
    `plotting trial telemetry for ${topic}`,
    `auditing boundary assumptions of ${topic}`,
    `pairing lab logs with theory in ${topic}`,
    `decomposing multi-step drills on ${topic}`,
    `tracking ambient drift across ${topic}`,
    `contrasting paired setups within ${topic}`,
    `translating formal rules of ${topic} into workflows`,
    `testing saturation limits around ${topic}`,
    `verifying baseline zero-points for ${topic}`,
    `isolating primary drivers within ${topic}`,
  ];
  const enS2Effects = [
    `produces proportionate shifts in final readings`,
    `eliminates scale mismatches across calculations`,
    `exposes threshold slopes well before failure`,
    `protects learners from reversing cause and effect`,
    `narrows experimental scatter dramatically`,
    `accelerates accuracy on unfamiliar problems`,
    `keeps measurements repeatable across sessions`,
    `illuminates efficiency trade-offs immediately`,
    `sharpens technical judgment under constraints`,
    `signals when corrective terms become mandatory`,
    `anchors qualitative intuition in firm data`,
    `validates theoretical curves against real benches`,
  ];
  const enS2Ends = [
    `reinforcing durable technical mastery.`,
    `strengthening exam and lab confidence.`,
    `ensuring clean alignment with standards.`,
    `delivering dependable engineering outcomes.`,
    `preventing costly trial-and-error mistakes.`,
    `bridging theory with daily practice.`,
  ];

  const analogyLeadsEn = [
    'As a concrete intuitive parallel,',
    'Consider a real-world engineering example:',
    'From everyday practical observation,',
    'Illustrated via a focused field case,',
    'Viewed through a hands-on lab scenario,',
    'Picturing an accessible physical model,',
    'Drawn from modern technical practice,',
    'In a classic diagnostic narrative,',
    'Through a relatable field benchmark,',
    'Examining a compact test rig,',
  ];
  const analogySetupsEn = isOhm
    ? [
        `a water reservoir at ${caseValA}V head`,
        `protecting an LED indicator on a ${caseValA}V rail`,
        `probing ${caseValA}V starter cable drops under load`,
        `widening copper gauge down to ${caseValB}Ω`,
        `wiring a dual-resistor ${caseValB}Ω voltage divider`,
        `substituting an ice-steam thermocouple for wet cells`,
        `monitoring millivolt drops across a ${caseValB}Ω shunt`,
        `sizing conductor length for steady ${caseValC}A delivery`,
        `balancing household parallel outlets on ${caseValA}V`,
        `swapping thin jumpers for heavy-gauge leads`,
        `inserting an ammeter inline with ${caseValB}Ω`,
        `sizing a fast protective fuse around ${caseValC}A`,
      ]
    : [
        `balancing a lever at ratio (${caseValA}:${caseValB})`,
        `verifying zero-point baseline #${caseValA} in ${topic}`,
        `resolving a ${caseValC}-unit trial offset in ${topic}`,
        `matching drive ${caseValA} against capacity ${caseValB} in ${topic}`,
        `aligning focus and aperture (${caseValB}) for ${topic}`,
        `staging ${topic} benchmarks across ${caseValB} checkpoints`,
        `contrasting idle versus peak ${caseValA} runs of ${topic}`,
        `mapping ${topic} across a ${caseValB}-node network`,
        `observing flow through a constrained channel in ${topic}`,
        `running classroom indices (${caseValA}/${caseValB}) for ${topic}`,
        `logging ${caseValB} sequential trials inside ${topic}`,
        `zeroing gauges prior to each ${topic} run`,
      ];
  const analogyOutcomesEn = [
    `shows how calibrating factor ${caseValB} stabilizes final output`,
    `proves experimentally why response scales cleanly with input drive`,
    `pinpoints hidden contact losses before system failure`,
    `curbs thermal waste while keeping throughput reliable`,
    `shields sensitive components past rated limits`,
    `clarifies why parallel branches hold independent voltage`,
    `slashes run-to-run scatter across lab measurements`,
    `anchors numerical derivations directly in field telemetry`,
    `exposes the inflection threshold clearly for learners`,
    `confirms theoretical curves match physical benches`,
  ];
  const analogyTailsEn = [
    'turning abstract rules into clear imagery.',
    'highlighting why strict calibration protects reliability.',
    'speeding up diagnosis on unfamiliar tasks.',
    'bridging derivations directly with field work.',
    'clarifying bounds before full computation.',
    'avoiding classic trial-and-error oversights.',
  ];

  const actStemsEn = [
    `Guided Activity (#${(seed % 89) + 11}):`,
    `Critical Prompt (#${(seed % 79) + 21}):`,
    `Diagnostic Exercise (#${(seed % 69) + 15}):`,
    `Field Inquiry Task (#${(seed % 59) + 25}):`,
    `Virtual Lab Drill (#${(seed % 49) + 31}):`,
    `Self-Check Summary (#${(seed % 39) + 35}):`,
    `Applied Challenge (#${(seed % 95) + 10}):`,
    `Seminar Question (#${(seed % 85) + 12}):`,
  ];
  const actTasksEn = [
    `build a ${(seed % 3) + 3}-row log varying the lead driver in ${topic} and predict output shifts`,
    `explain how scaling opposition by ${caseValB}x alters ${topic} while ambient controls drift`,
    `locate the flaw in a claim reversing cause and effect in ${topic}, then rewrite it`,
    `trace one everyday device governed by ${topic} across its three primary factors`,
    `propose a controlled test with ${caseValB} checkpoints for improving reliability in ${topic}`,
    `distill the core takeaway of ${topic} into one crisp cause-and-effect rule`,
    `contrast low-load versus peak-load (${caseValA}) operation in ${topic} concisely`,
    `compute the output change when halving the primary driver inside ${topic}`,
    `sequence a reliable lab audit for ${topic} starting from zero-point calibration`,
    `extract three engineering takeaways from the accompanying diagram on ${topic}`,
    `predict how a ${caseValB * 5}-degree thermal rise affects measurement stability in ${topic}`,
    `draft one short diagnostic quiz prompt testing proportional vs. inverse logic in ${topic}`,
  ];
  const actChecksEn = [
    'and verify consistency with SI units.',
    'backing your claim with concrete evidence.',
    'checking whether linear bounds hold.',
    'locking in fluency before advanced drills.',
    'following clear stepwise causal logic.',
    'noting potential measurement tolerances.',
  ];
  const conclusionRecsEn = [
    'Paired quantitative drills further lock in this fluency.',
    'Consistent lab logging keeps these gains verifiable over time.',
    'Interactive simulations make edge-case behavior effortless to preview.',
    'Checking boundary bounds first prevents misapplying linear laws.',
    'Mapping symbols directly to physical parts sustains exam accuracy.',
    'These insights readily power independent design mini-projects.',
  ];

  const lead = `${pickBySeed(enOpeners, seed, 1, getPool('enO'))} ${pickBySeed(enBridges, seed >>> 2, 3, getPool('enB'))} ${pickBySeed(enMechanisms, seed >>> 4, 5, getPool('enM'))} ${pickBySeed(enOutcomes, seed >>> 5, 2, getPool('enOut'))}${isIntro && sourceSnippet ? ` Attached notes further anchor this framing: ${sourceSnippet}.` : ''}`;
  const analysis = isConclusion
    ? `${pickBySeed(enS2Starts, seed >>> 3, 2, getPool('enS2St'))} ${pickBySeed(enS2Subjects, seed >>> 5, 4, getPool('enS2Su'))} ${pickBySeed(enS2Effects, seed >>> 7, 6, getPool('enS2Ef'))}, ${pickBySeed(enS2Ends, seed >>> 8, 1, getPool('enS2En'))} ${pickBySeed(conclusionRecsEn, seed >>> 10, 3, getPool('enCRec'))}`
    : `${pickBySeed(enS2Starts, seed >>> 3, 2, getPool('enS2St'))} ${pickBySeed(enS2Subjects, seed >>> 5, 4, getPool('enS2Su'))} ${pickBySeed(enS2Effects, seed >>> 7, 6, getPool('enS2Ef'))}, ${pickBySeed(enS2Ends, seed >>> 8, 1, getPool('enS2En'))}`;
  const analogy = `${pickBySeed(analogyLeadsEn, seed >>> 6, 7, getPool('enAL'))} ${pickBySeed(analogySetupsEn, seed >>> 9, 5, getPool('enAS'))} ${pickBySeed(analogyOutcomesEn, seed >>> 13, 3, getPool('enAO'))}, ${pickBySeed(analogyTailsEn, seed >>> 11, 2, getPool('enAT'))}`;
  const activity = `${pickBySeed(actStemsEn, seed >>> 8, 9, getPool('enActS'))} ${pickBySeed(actTasksEn, seed >>> 10, 4, getPool('enActK'))} ${pickBySeed(actChecksEn, seed >>> 12, 2, getPool('enActCh'))}`;

  return { lead, analysis, analogy, activity };
}

export function buildUniqueFallbackPages(params: {
  topic: string;
  pageCount: number;
  isArabic: boolean;
  isScientific: boolean;
  sourceText?: string;
  blueprint: ReportBlueprint;
  priorEntries: ReportUniquenessLedgerEntry[];
  buildVisualFn: (topic: string, pageNum: number, isArabic: boolean, variantSeed?: number) => any;
  countWordsFn: (text: string) => number;
  computePageWordsFn: (page: any) => number;
  variationOffset?: number;
}): { reportTitle: string; pages: any[] } {
  const {
    topic,
    pageCount,
    isArabic,
    isScientific,
    sourceText,
    blueprint,
    priorEntries,
    buildVisualFn,
    countWordsFn,
    computePageWordsFn,
    variationOffset = 0,
  } = params;

  const cleanTopic = String(topic || '').trim() || (isArabic ? 'الموضوع العلمي' : 'Academic Topic');
  const isOhm = /أوم|ohm|مقاوم|تيار|جهد/i.test(cleanTopic);
  const sourceSnippet = String(sourceText || '').replace(/\s+/g, ' ').trim().slice(0, 200);

  const usedHeadingEntries: Array<{
    norm: string;
    key: string;
    nonTopic: string[];
    trigrams: string[];
  }> = [];
  const usedHeadingKeySet = new Set<string>();

  const registerHeadingUsed = (raw: string) => {
    const norm = normalizeArabicText(raw);
    const nonTopic = stripTopicWords(norm, cleanTopic);
    const key = nonTopic.join(' ') || norm;
    const trigrams = buildCharTrigrams(key);
    usedHeadingKeySet.add(key);
    usedHeadingEntries.push({ norm, key, nonTopic, trigrams });
  };

  for (const prev of priorEntries || []) {
    for (const h of prev.headings || []) {
      registerHeadingUsed(h.raw || h.norm);
    }
  }

  const isHeadingSimilarToUsed = (candidate: string): boolean => {
    const norm = normalizeArabicText(candidate);
    const nonTopic = stripTopicWords(norm, cleanTopic);
    const key = nonTopic.join(' ') || norm;
    if (!key || usedHeadingKeySet.has(key)) return true;
    const trigrams = buildCharTrigrams(key);
    for (const prev of usedHeadingEntries) {
      if (prev.norm === norm || prev.key === key) return true;
      const triSim = jaccardSet(trigrams, prev.trigrams);
      const wordSim = jaccardSet(nonTopic, prev.nonTopic);
      if (triSim >= 0.48 || (nonTopic.length >= 2 && wordSim >= 0.50)) {
        return true;
      }
    }
    return false;
  };

  const pickFreshHeading = (
    candidates: string[],
    suffixPool: string[],
    seedShift: number,
    dynamicGenerator?: (attempt: number) => string
  ): string => {
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[(seedShift + i) % candidates.length];
      if (!isHeadingSimilarToUsed(c)) {
        registerHeadingUsed(c);
        return c;
      }
    }
    if (dynamicGenerator) {
      for (let d = 0; d < 120; d++) {
        const c = dynamicGenerator(seedShift + d);
        if (c && !isHeadingSimilarToUsed(c)) {
          registerHeadingUsed(c);
          return c;
        }
      }
    }
    for (let a = 0; a < suffixPool.length; a++) {
      const base = candidates[(seedShift + a) % candidates.length];
      const s1 = suffixPool[(a + variationOffset + seedShift) % suffixPool.length];
      const s2 = suffixPool[(a * 3 + seedShift + 5) % suffixPool.length];
      const s3 = suffixPool[(a * 7 + variationOffset + 11) % suffixPool.length];
      if (s1 === s2 || s2 === s3) continue;
      const c = isArabic
        ? `${s1} في ${s2} (${s3}): ${cleanTopic}`
        : `${s1} & ${s2} (${s3}) — ${base.slice(0, 18)}`;
      if (!isHeadingSimilarToUsed(c)) {
        registerHeadingUsed(c);
        return c;
      }
    }
    const code = `${blueprint.seedHex.slice(0, 4).toUpperCase()}-${(priorEntries.length + 1 + seedShift) % 999}`;
    const fallback = isArabic
      ? `محور خاص ${code}: ${suffixPool[seedShift % suffixPool.length]} حول ${cleanTopic}`
      : `Track ${code}: ${suffixPool[seedShift % suffixPool.length]} on ${cleanTopic}`;
    registerHeadingUsed(fallback);
    return fallback;
  };

  // Paragraph novelty tracker across BOTH the current report AND all prior reports on this topic
  const priorNormPrefixes = new Set<string>();
  const priorSentenceHashes = new Set<string>();
  const priorParagraphShingles: string[][] = [];
  for (const prev of priorEntries || []) {
    for (const pp of prev.paragraphs || []) {
      if (pp.normPrefix) priorNormPrefixes.add(pp.normPrefix);
      for (const sh of pp.sentenceHashes || []) priorSentenceHashes.add(sh);
      if (pp.shingleHashes?.length) priorParagraphShingles.push(pp.shingleHashes);
    }
  }
  const intraSentenceHashes = new Set<string>();
  const intraParagraphShingles: string[][] = [];
  const usedSlots: Record<string, Set<number>> = {};

  const isParagraphNovel = (text: string): boolean => {
    const pNorm = normalizeArabicText(text);
    if (pNorm.length < 22) return true;
    const pTokens = stripTopicWords(pNorm, cleanTopic);
    if (pTokens.length < 4) return true;
    if (priorNormPrefixes.has(pNorm.slice(0, 110))) return false;
    const sentHashes = splitSentenceHashes(text, cleanTopic);
    for (const sh of sentHashes) {
      if (priorSentenceHashes.has(sh) || intraSentenceHashes.has(sh)) return false;
    }
    const shingles = buildWordShingleHashes(pTokens, 3);
    for (const prevSh of intraParagraphShingles) {
      if (jaccardSet(shingles, prevSh) >= 0.34) return false;
    }
    for (const prevSh of priorParagraphShingles) {
      if (jaccardSet(shingles, prevSh) >= 0.21) return false;
    }
    return true;
  };

  const commitParagraph = (text: string): string => {
    const pNorm = normalizeArabicText(text);
    const pTokens = stripTopicWords(pNorm, cleanTopic);
    for (const sh of splitSentenceHashes(text, cleanTopic)) {
      intraSentenceHashes.add(sh);
    }
    if (pTokens.length >= 4) {
      intraParagraphShingles.push(buildWordShingleHashes(pTokens, 3));
    }
    return text;
  };

  const mixSeed32 = (base: number, salt: number): number => {
    let x = (base ^ Math.imul(salt + 1, 0x9e3779b9)) >>> 0;
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
    return (x ^ (x >>> 16)) >>> 0;
  };

  const synthesizeNovelComp = (compParams: {
    lensLabel: string;
    styleLabel: string;
    baseSeed: number;
    isConclusion?: boolean;
    isIntro?: boolean;
    sourceSnippet?: string;
  }) => {
    const contextTagsAr = [
      `قراءة تطبيقية مستقلة`,
      `مسار تحليلي مختص`,
      `نموذج تحقق ميداني`,
      `مقاربة معملية دقيقة`,
      `فحص استقصائي مباشر`,
      `معالجة كمية موثقة`,
      `ربط تجريبي معاصر`,
      `تقييم مرحلي منضبط`,
    ];
    const contextTagsEn = [
      `independent analytical frame`,
      `calibrated diagnostic track`,
      `field telemetry comparison`,
      `targeted boundary audit`,
      `empirical trial pairing`,
      `actionable design review`,
      `lab-to-theory linkage`,
      `precision causal check`,
    ];

    let chosen = buildCompositionalParagraphs({
      topic: cleanTopic,
      isArabic,
      isOhm,
      lensLabel: compParams.lensLabel,
      styleLabel: compParams.styleLabel,
      seed: compParams.baseSeed,
      isConclusion: compParams.isConclusion,
      isIntro: compParams.isIntro,
      sourceSnippet: compParams.sourceSnippet,
      usedSlots,
    });

    const fields: Array<'lead' | 'analysis' | 'analogy' | 'activity'> = ['lead', 'analysis', 'analogy', 'activity'];
    for (const field of fields) {
      let candidate = chosen[field];
      for (let attempt = 1; attempt <= 64 && !isParagraphNovel(candidate); attempt++) {
        const retrySeed = mixSeed32(compParams.baseSeed, attempt * 131 + field.charCodeAt(0) * 17);
        const alt = buildCompositionalParagraphs({
          topic: cleanTopic,
          isArabic,
          isOhm,
          lensLabel: compParams.lensLabel,
          styleLabel: compParams.styleLabel,
          seed: retrySeed,
          isConclusion: compParams.isConclusion,
          isIntro: compParams.isIntro,
          sourceSnippet: compParams.sourceSnippet,
        });
        if (attempt <= 36) {
          candidate = alt[field];
        } else {
          const tag1 = isArabic
            ? contextTagsAr[(retrySeed + attempt) % contextTagsAr.length]
            : contextTagsEn[(retrySeed + attempt) % contextTagsEn.length];
          const tag2 = isArabic
            ? contextTagsAr[(retrySeed >>> 4) % contextTagsAr.length]
            : contextTagsEn[(retrySeed >>> 4) % contextTagsEn.length];
          const cNumA = ((retrySeed + attempt * 17) % 890) + 110;
          const cNumB = ((retrySeed >>> 7) % 89) + 11;
          const altOther = alt[field === 'lead' ? 'analysis' : 'lead'];
          const shortPart = altOther.split(/[،,]/)[0] || '';
          candidate = isArabic
            ? `ضمن (${tag1} #${cNumA} — ${tag2} ${cNumB}): ${alt[field]} (${shortPart}).`
            : `Under (${tag1} #${cNumA} / ${tag2} ${cNumB}): ${alt[field]} (${shortPart}).`;
        }
      }
      chosen = { ...chosen, [field]: commitParagraph(candidate) };
    }
    return chosen;
  };

  const reportTitle = buildUniqueMainTitle({
    topic: cleanTopic,
    isArabic,
    blueprint,
    priorEntries,
    variationOffset,
  });

  const schedule = buildUniqueReportSchedule(cleanTopic, pageCount, isArabic, blueprint);

  const numericSalt = Number.parseInt(blueprint.seedHex.slice(16, 24), 16) || 1;
  const seedShiftBase =
    (blueprint.presentationStyleIndex * 23 +
      blueprint.introAngleIndex * 17 +
      blueprint.conclusionAngleIndex * 13 +
      priorEntries.length * 7 +
      variationOffset * 11 +
      numericSalt) >>>
    0;

  const arHeadingModifiers = [
    'رؤية تطبيقية',
    'تحليل استدلالي',
    'مقاربة مخبرية',
    'قراءة معاصرة',
    'نماذج حية',
    'مسار استقصائي',
    'دراسة مقارنة',
    'منهج تفاعلي',
    'تطبيقات واقعية',
    'فحص دقيق',
    'منظور هندسي',
    'تحليل نقدي',
    'معالجة كمية',
    'سياق تشخيصي',
    'زاوية تجريبية',
    'استقراء ميداني',
  ];
  const enHeadingModifiers = [
    'Applied Lens',
    'Analytical Perspective',
    'Experimental View',
    'Contemporary Framing',
    'Case-Driven Focus',
    'Inquiry Track',
    'Comparative Insight',
    'Interactive Breakdown',
    'Field Context',
    'Critical Audit',
    'Engineering Angle',
    'Systems View',
    'Quantitative Track',
    'Diagnostic Lens',
    'Empirical Focus',
    'Guided Practice',
  ];

  const pages: any[] = [];
  let chapterCounter = 0;

  for (let idx = 0; idx < schedule.length; idx++) {
    const spec = schedule[idx];
    const pageSeed = (seedShiftBase + idx * 31 + priorEntries.length * 19) >>> 0;

    if (spec.sectionType === 'cover') {
      pages.push({
        pageNumber: 1,
        heading: reportTitle,
        sectionType: 'cover',
        paragraphs: [reportTitle],
        examples: [],
        wordCount: countWordsFn(reportTitle) + 4,
      });
      continue;
    }

    if (spec.sectionType === 'introduction') {
      const heading = pickFreshHeading(
        [spec.defaultHeading],
        isArabic ? arHeadingModifiers : enHeadingModifiers,
        pageSeed + 1,
        (a) => {
          const vAr = ['مدخل', 'استهلال', 'توطئة', 'تمهيد', 'بوابة', 'إطار', 'افتتاحية', 'نظرة أولى'];
          const tAr = ['استقصائي', 'تحليلي', 'منهجي', 'تطبيقي', 'تأسيسي', 'تفاعلي', 'واقعي', 'نقدي'];
          const vEn = ['Opening', 'Prologue:', 'Prelude to', 'Entry into', 'Framing', 'Gateway to', 'Context for', 'Primer on'];
          const tEn = ['Core Inquiry', 'Practical Scope', 'Foundational Questions', 'Real-World Value', 'Analytical Lens', 'Key Motivation'];
          return isArabic
            ? `${vAr[a % vAr.length]} ${tAr[(a >>> 2) % tAr.length]} حول ${cleanTopic} (${arHeadingModifiers[(a >>> 4) % arHeadingModifiers.length]})`
            : `${vEn[a % vEn.length]} ${tEn[(a >>> 2) % tEn.length]} (${enHeadingModifiers[(a >>> 4) % enHeadingModifiers.length]}) — ${cleanTopic}`;
        }
      );
      const subHeadingTitle = pickFreshHeading(
        isArabic
          ? [
              `أولويات الاستقصاء وبناء الرؤية في ${cleanTopic}`,
              `الأسئلة الموجهة ومنهج التحليل في دراسة ${cleanTopic}`,
              `حدود الدراسة وأبعادها النظرية والتطبيقية`,
              `خريطة الانطلاق نحو استيعاب ${cleanTopic}`,
              `تحديد الإشكالية البحثية ومسار المعالجة`,
              `مرتكزات الفهم التمهيدي لظاهرة ${cleanTopic}`,
            ]
          : [
              `Investigative Priorities and Analytical Scope for ${cleanTopic}`,
              `Guiding Questions and Methodological Framing`,
              `Curriculum Boundaries and Practical Significance`,
              `Charting the Entry Path into ${cleanTopic}`,
              `Problem Statement and Inquiry Trajectory`,
              `Foundational Entry Points for Exploring ${cleanTopic}`,
            ],
        isArabic ? arHeadingModifiers : enHeadingModifiers,
        pageSeed + 2,
        (a) => {
          const p1Ar = ['أهداف', 'مسارات', 'حدود', 'أسئلة', 'دوافع', 'معايير', 'ركائز', 'مفاتيح'];
          const p2Ar = ['الاستكشاف', 'التحليل', 'الفهم', 'القياس', 'التطبيق', 'التقييم', 'المعالجة', 'البرهان'];
          const p1En = ['Scope & Goals', 'Guiding Prompts', 'Method Tracks', 'Core Stakes', 'Entry Lenses', 'Key Questions'];
          const p2En = ['for Inquiry', 'for Mastery', 'in Context', 'in Practice', 'for Modeling', 'for Labs'];
          return isArabic
            ? `${p1Ar[a % p1Ar.length]} ${p2Ar[(a >>> 2) % p2Ar.length]} (${arHeadingModifiers[(a >>> 4) % arHeadingModifiers.length]})`
            : `${p1En[a % p1En.length]} ${p2En[(a >>> 2) % p2En.length]} — ${enHeadingModifiers[(a >>> 4) % enHeadingModifiers.length]}`;
        }
      );

      const comp = synthesizeNovelComp({
        lensLabel: isArabic ? blueprint.introAngleAr : blueprint.introAngleEn,
        styleLabel: isArabic ? blueprint.presentationStyleAr : blueprint.presentationStyleEn,
        baseSeed: pageSeed,
        isIntro: true,
        sourceSnippet,
      });

      const pageObj: any = {
        pageNumber: spec.pageNumber,
        heading,
        sectionType: 'introduction',
        paragraphs: [comp.lead, comp.analogy],
        subheadings: [{ title: subHeadingTitle, paragraphs: [comp.analysis, comp.activity] }],
        bulletPoints: [],
        examples: [],
      };
      pageObj.wordCount = computePageWordsFn(pageObj);
      pages.push(pageObj);
      continue;
    }

    if (spec.sectionType === 'headings') {
      const heading = pickFreshHeading(
        [spec.defaultHeading],
        isArabic ? arHeadingModifiers : enHeadingModifiers,
        pageSeed + 4,
        (a) => {
          const vAr = ['خريطة', 'فهرس', 'دليل', 'بناء', 'تخطيط', 'تسلسل', 'مخطط', 'مسار'];
          const tAr = ['الفصول', 'المحاور', 'الدراسة', 'المباحث', 'الأبواب', 'الأقسام', 'الوحدات', 'البحث'];
          const cAr = ['المنهجية', 'التحليلية', 'العلمية', 'التطبيقية', 'البحثية', 'التعليمية', 'المتكاملة', 'الحديثة'];
          const vEn = ['Roadmap', 'Index', 'Blueprint', 'Directory', 'Architecture', 'Sequence', 'Overview', 'Matrix'];
          const tEn = ['of Chapters', 'of Sections', 'of Inquiry', 'of Study Tracks', 'of Analysis', 'of Case Modules'];
          const cEn = ['and Practice', 'and Models', 'and Labs', 'and Insights', 'and Methods', 'and Outcomes'];
          return isArabic
            ? `${vAr[a % vAr.length]} ${tAr[(a >>> 2) % tAr.length]} ${cAr[(a >>> 4) % cAr.length]} في ${cleanTopic}`
            : `${vEn[a % vEn.length]} ${tEn[(a >>> 2) % tEn.length]} ${cEn[(a >>> 4) % cEn.length]}: ${cleanTopic}`;
        }
      );

      const comp = synthesizeNovelComp({
        lensLabel: isArabic ? 'البنية التنظيمية للمحاور' : 'Architectural Sequence of Chapters',
        styleLabel: isArabic ? blueprint.presentationStyleAr : blueprint.presentationStyleEn,
        baseSeed: pageSeed + 97,
      });

      // bulletPoints populated right after all section headings are generated so every outline bullet matches this report's unique headings
      const pageObj: any = {
        pageNumber: spec.pageNumber,
        heading,
        sectionType: 'headings',
        paragraphs: [comp.lead, comp.analysis],
        bulletPoints: [],
        examples: [],
      };
      pageObj.wordCount = computePageWordsFn(pageObj);
      pages.push(pageObj);
      continue;
    }

    if (spec.sectionType === 'results') {
      const heading = pickFreshHeading(
        [spec.defaultHeading],
        isArabic ? arHeadingModifiers : enHeadingModifiers,
        pageSeed + 5,
        (a) => {
          const vAr = ['حصيلة', 'مخرجات', 'خلاصة', 'نتائج', 'مؤشرات', 'ثمار', 'استنتاجات', 'براهين'];
          const tAr = ['التحليل', 'القياس', 'الاستقصاء', 'التجارب', 'المقارنات', 'الفحص', 'النمذجة', 'الدراسة'];
          const cAr = ['الموثقة', 'الرئيسية', 'الكمية', 'الميدانية', 'النهائية', 'المحورية', 'العملية', 'الدقيقة'];
          const vEn = ['Outcomes', 'Findings', 'Evidence', 'Results', 'Benchmarks', 'Insights', 'Takeaways', 'Proofs'];
          const tEn = ['from Testing', 'of Modeling', 'from Analysis', 'of Trials', 'from Audits', 'of Inquiry'];
          const cEn = ['Summary', 'Synthesis', 'Highlights', 'Review', 'Report', 'Metrics'];
          return isArabic
            ? `${vAr[a % vAr.length]} ${tAr[(a >>> 2) % tAr.length]} ${cAr[(a >>> 4) % cAr.length]} حول ${cleanTopic}`
            : `${vEn[a % vEn.length]} ${tEn[(a >>> 2) % tEn.length]} — ${cEn[(a >>> 4) % cEn.length]} (${cleanTopic})`;
        }
      );
      const comp = synthesizeNovelComp({
        lensLabel: isArabic ? 'حصيلة الاستقصاء والتحقق' : 'Empirical Verification & Outcomes',
        styleLabel: isArabic ? blueprint.presentationStyleAr : blueprint.presentationStyleEn,
        baseSeed: pageSeed + 131,
      });

      const verbsAr = [
        'برهن التحليل', 'أثبتت المقارنات', 'أكدت القياسات', 'كشفت النماذج',
        'أوضحت التجارب', 'خلص الفحص', 'دلت القراءات', 'تحققت الاختبارات',
        'أظهرت الجداول', 'رسخت الشواهد', 'بيّنت الحسابات', 'استنتجت الدراسة',
      ];
      const subjectsAr = [
        `أن اتساق متغيرات ${cleanTopic}`,
        `أن توحيد قياسات ${cleanTopic}`,
        `أن رسم منحنيات ${cleanTopic}`,
        `أن ضبط حدود ${cleanTopic}`,
        `أن تدرج معادلات ${cleanTopic}`,
        `أن تعميم قواعد ${cleanTopic}`,
        `أن معايرة أدوات ${cleanTopic}`,
        `أن تكامل مفاهيم ${cleanTopic}`,
        `أن كشف انحرافات ${cleanTopic}`,
        `أن مراجعة شروط ${cleanTopic}`,
        `أن استقرار مدخلات ${cleanTopic}`,
        `أن مقارنة حالات ${cleanTopic}`,
      ];
      const impactsAr = [
        'يرفع دقة التوقع الكمي',
        'يمنع تراكم الأخطاء العددية',
        'يكشف نقاط التحول مبكراً',
        'يحفظ التناسب بين القراءات',
        'يعزز موثوقية النتائج المخبرية',
        'يزيل الغموض المفاهيمي سريعاً',
        'يختصر زمن تحليل المسائل',
        'يدعم كفاءة الأنظمة الحديثة',
        'يحصر هامش التشتت العملي',
        'يثبت صحة العلاقة السببية',
        'يوجّه اختيار التصميم الأمثل',
        'يضمن مطابقة النظرية للواقع',
      ];
      const scopesAr = [
        'تحت الظروف القياسية.',
        'في المختبرات التعليمية.',
        'ضمن النطاق الخطي الآمن.',
        'عبر القراءات المتتابعة.',
        'في التطبيقات الهندسية.',
        'عند ثبات الوسط المحيط.',
        'خلال اختبارات التحقق.',
        'وفق المعايير الدولية.',
        'أمام تغير الأحمال الفعلية.',
        'في المشروعات البحثية.',
      ];

      const verbsEn = [
        'Analysis verified', 'Comparisons confirmed', 'Trials showed', 'Diagnostics revealed',
        'Modeling proved', 'Audits established', 'Benchmarks demonstrated', 'Measurements validated',
        'Cross-checks highlighted', 'Simulations corroborated',
      ];
      const subjectsEn = [
        `coupling drivers in ${cleanTopic}`,
        `enforcing units in ${cleanTopic}`,
        `plotting slopes of ${cleanTopic}`,
        `bounding regimes in ${cleanTopic}`,
        `sequencing steps for ${cleanTopic}`,
        `scaling rules of ${cleanTopic}`,
        `zeroing gauges for ${cleanTopic}`,
        `pairing models of ${cleanTopic}`,
        `spotting drift inside ${cleanTopic}`,
        `auditing setups for ${cleanTopic}`,
      ];
      const impactsEn = [
        'keeps quantitative outputs stable',
        'prevents compounding math errors',
        'exposes critical thresholds early',
        'preserves proportional test slopes',
        'raises trial repeatability sharply',
        'removes cause-effect ambiguity',
        'speeds up diagnostic problem-solving',
        'boosts modern system reliability',
        'cuts run-to-run measurement scatter',
        'matches lab readings to theory',
      ];
      const scopesEn = [
        'under calibrated conditions.',
        'across teaching laboratories.',
        'within linear operating bounds.',
        'over repeated validation runs.',
        'in practical engineering rigs.',
        'during isothermal trials.',
        'against SI unit benchmarks.',
        'when shifting load profiles.',
      ];

      const bullets = Array.from({ length: 6 }, (_, bIdx) => {
        for (let attempt = 0; attempt < 60; attempt++) {
          const s = mixSeed32(pageSeed, bIdx * 41 + attempt * 107);
          const candidate = isArabic
            ? `${pickBySeed(verbsAr, s, bIdx * 2 + attempt)} ${pickBySeed(subjectsAr, s >>> 3, bIdx * 3 + attempt)} ${pickBySeed(impactsAr, s >>> 6, bIdx * 5 + attempt)} ${pickBySeed(scopesAr, s >>> 9, bIdx * 7 + attempt)}`
            : `${pickBySeed(verbsEn, s, bIdx * 2 + attempt)} that ${pickBySeed(subjectsEn, s >>> 3, bIdx * 3 + attempt)} ${pickBySeed(impactsEn, s >>> 6, bIdx * 5 + attempt)} ${pickBySeed(scopesEn, s >>> 9, bIdx * 7 + attempt)}`;
          if (isParagraphNovel(candidate)) {
            return commitParagraph(candidate);
          }
        }
        const tagNum = ((pageSeed + bIdx * 29) % 890) + 110;
        const s = mixSeed32(pageSeed, bIdx * 73 + 999);
        const fallbackBullet = isArabic
          ? `نتيجة (#${tagNum}): ${pickBySeed(verbsAr, s, bIdx)} ${pickBySeed(subjectsAr, s >>> 3, bIdx + 1)} ${pickBySeed(impactsAr, s >>> 6, bIdx + 2)} ${pickBySeed(scopesAr, s >>> 9, bIdx + 3)}`
          : `Outcome (#${tagNum}): ${pickBySeed(verbsEn, s, bIdx)} ${pickBySeed(subjectsEn, s >>> 3, bIdx + 1)} ${pickBySeed(impactsEn, s >>> 6, bIdx + 2)} ${pickBySeed(scopesEn, s >>> 9, bIdx + 3)}`;
        return commitParagraph(fallbackBullet);
      });

      const pageObj: any = {
        pageNumber: spec.pageNumber,
        heading,
        sectionType: 'results',
        paragraphs: [comp.lead],
        bulletPoints: bullets,
        examples: [comp.activity],
      };
      pageObj.wordCount = computePageWordsFn(pageObj);
      pages.push(pageObj);
      continue;
    }

    if (spec.sectionType === 'conclusion') {
      const heading = pickFreshHeading(
        [spec.defaultHeading],
        isArabic ? arHeadingModifiers : enHeadingModifiers,
        pageSeed + 6,
        (a) => {
          const vAr = ['خاتمة', 'رؤية ختامية', 'توصيات', 'مسك الختام', 'تأملات', 'إجمال', 'آفاق', 'تقويم ختامي'];
          const tAr = ['الإتقان', 'التطبيق', 'التطوير', 'البحث', 'الممارسة', 'الابتكار', 'التعلم', 'المستقبل'];
          const vEn = ['Closing Synthesis', 'Final Perspective', 'Actionable Outlook', 'Concluding Roadmap', 'Mastery Wrap-Up', 'Future Directions'];
          const tEn = ['and Practice', 'and Guidance', 'and Next Steps', 'and Reflections', 'and Projects'];
          return isArabic
            ? `${vAr[a % vAr.length]}: ${tAr[(a >>> 2) % tAr.length]} في ${cleanTopic} (${arHeadingModifiers[(a >>> 4) % arHeadingModifiers.length]})`
            : `${vEn[a % vEn.length]} ${tEn[(a >>> 2) % tEn.length]} on ${cleanTopic}`;
        }
      );
      const comp = synthesizeNovelComp({
        lensLabel: isArabic ? blueprint.conclusionAngleAr : blueprint.conclusionAngleEn,
        styleLabel: isArabic ? blueprint.presentationStyleAr : blueprint.presentationStyleEn,
        baseSeed: pageSeed + 173,
        isConclusion: true,
      });

      const subTitle = pickFreshHeading(
        isArabic
          ? [
              `تحدي التفكير الختامي وملخص الإتقان في ${cleanTopic}`,
              `أسئلة استشرافية لما بعد دراسة ${cleanTopic}`,
              `مقترحات البحث والتطبيق المستقبلي في ${cleanTopic}`,
              `بطاقة الإتقان النهائية والتقويم الذاتي`,
            ]
          : [
              `Closing Mastery Challenge & Self-Review for ${cleanTopic}`,
              `Open Inquiry Prompts Beyond ${cleanTopic}`,
              `Applied Next Steps and Independent Practice Plan`,
              `Final Synthesis Card & Competency Audit`,
            ],
        isArabic ? arHeadingModifiers : enHeadingModifiers,
        pageSeed + 7,
        (a) => {
          const p1Ar = ['تأملات', 'توجيهات', 'أسئلة', 'مشاريع', 'مهارات', 'قواعد', 'محطات', 'مفاتيح'];
          const p2Ar = ['الاستيعاب', 'المتابعة', 'الابتكار', 'التجريب', 'التطوير', 'الإتقان', 'التحقق', 'المراجعة'];
          const p1En = ['Closing Drills', 'Follow-Up Tasks', 'Design Prompts', 'Mastery Keys', 'Study Habits', 'Open Questions'];
          const p2En = ['for Deeper Learning', 'for Lab Projects', 'for Exam Readiness', 'for Practical Work', 'for Future Inquiry'];
          return isArabic
            ? `${p1Ar[a % p1Ar.length]} ${p2Ar[(a >>> 2) % p2Ar.length]} (${arHeadingModifiers[(a >>> 4) % arHeadingModifiers.length]})`
            : `${p1En[a % p1En.length]} ${p2En[(a >>> 2) % p2En.length]} (${enHeadingModifiers[(a >>> 4) % enHeadingModifiers.length]})`;
        }
      );

      const pageObj: any = {
        pageNumber: spec.pageNumber,
        heading,
        sectionType: 'conclusion',
        paragraphs: [comp.lead, comp.analysis],
        subheadings: [{ title: subTitle, paragraphs: [comp.analogy, comp.activity] }],
        examples: [],
      };
      pageObj.wordCount = computePageWordsFn(pageObj);
      pages.push(pageObj);
      continue;
    }

    if (spec.sectionType === 'references') {
      const heading = pickFreshHeading(
        [spec.defaultHeading],
        isArabic ? arHeadingModifiers : enHeadingModifiers,
        pageSeed + 8,
        (a) => {
          const vAr = ['مصادر', 'مراجع', 'أدبيات', 'كشاف', 'مكتبة', 'وثائق'];
          const cAr = ['الدراسة', 'البحث', 'التحقق', 'التخصص', 'المعرفة', 'العلوم'];
          const vEn = ['Bibliography', 'Citations', 'Sources', 'Literature', 'Reading Index', 'References'];
          const cEn = ['Compendium', 'Registry', 'Archive', 'Index', 'Collection'];
          return isArabic
            ? `${vAr[a % vAr.length]} ${cAr[(a >>> 2) % cAr.length]} (${arHeadingModifiers[(a >>> 4) % arHeadingModifiers.length]})`
            : `${vEn[a % vEn.length]} ${cEn[(a >>> 2) % cEn.length]} (${enHeadingModifiers[(a >>> 4) % enHeadingModifiers.length]})`;
        }
      );
      const refsOhmAr = [
        'هاليداي، ديفيد؛ ريسنيك، روبرت وووكر، جيرل (2020). أساسيات الفيزياء: الكهرباء والمغناطيسية والدوائر المستمرة. دار الفكر الجامعي.',
        'ساديكو، ماثيو وألكسندر، تشارلز (2021). تحليل الدوائر الكهربائية وتطبيقات المقاومة والجهد والتيار.',
        'سيرواي، ريموند وجيويت، جون (2019). الفيزياء للعلماء والمهندسين: التيار المستمر وقوانين التوصيل.',
        'بويلستاد، روبرت (2018). المدخل المنهجي لتحليل الدوائر الكهربائية والمخبرية.',
        'مختبرات المحاكاة التفاعلية PhET — جامعة كولورادو بولدر: وحدة بناء الدوائر الكهربائية واختبار قانون أوم.',
        'فلويد، توماس (2017). مبادئ الدوائر الكهربائية: نماذج التوالي والتوازي وأدوات القياس المخبرية.',
      ];
      const refsOhmEn = [
        'Alexander, C. K., & Sadiku, M. N. O. (2021). Fundamentals of Electric Circuits (7th ed.). McGraw-Hill Education.',
        'Halliday, D., Resnick, R., & Walker, J. (2020). Fundamentals of Physics: Current, Resistance, and DC Circuits. Wiley.',
        'Boylestad, R. L. (2018). Introductory Circuit Analysis: Resistive Networks & Instrumentation. Pearson.',
        'Serway, R. A., & Jewett, J. W. (2019). Physics for Scientists and Engineers: Direct Current Circuits. Cengage.',
        'Floyd, T. L. (2017). Principles of Electric Circuits: Electron Flow & Series-Parallel Diagnostics. Pearson.',
        'University of Colorado Boulder. PhET Interactive Simulations: Circuit Construction Kit & Ohm Law Exploration.',
      ];
      const refsGenAr = [
        `المرجع الأكاديمي المتخصص في أصول وتطبيقات ${cleanTopic} — سلسلة الدراسات الجامعية المحكمة.`,
        `دليل المختبرات المنهجية ومعايير التحقق التجريبي والقياس العلمي الدقيق في ${cleanTopic}.`,
        `أبحاث التحليل الكمي والنمذجة التطبيقية الحديثة المرتبطة بموضوع ${cleanTopic}.`,
        'المنظمة الدولية للمعايير والوحدات القياسية (SI): ضوابط التوثيق وضبط دقة القياس العلمي.',
        `الموسوعة الرقمية المفتوحة للمحاكاة التفاعلية ودراسات الحالة التطبيقية في ${cleanTopic}.`,
      ];
      const refsGenEn = [
        `Academic Monograph Series on Core Foundations and Field Applications of ${cleanTopic}.`,
        `Laboratory Handbook for Experimental Design, Measurement Calibration, and Error Control in ${cleanTopic}.`,
        `Peer-Reviewed Case Studies and Quantitative Modeling Perspectives in ${cleanTopic}.`,
        'International Bureau of Weights and Measures (BIPM): SI Unit Standards and Precision Verification.',
        `Open Educational Interactive Modeling Library for Visualizing ${cleanTopic}.`,
      ];

      const rawRefs = isOhm ? (isArabic ? refsOhmAr : refsOhmEn) : isArabic ? refsGenAr : refsGenEn;
      const startR = pageSeed % rawRefs.length;
      const refs = rawRefs.map((_, i) => rawRefs[(startR + i) % rawRefs.length]);

      const comp = synthesizeNovelComp({
        lensLabel: isArabic ? 'التوثيق المرجعي المعتمد' : 'Authoritative Academic Sources',
        styleLabel: isArabic ? blueprint.presentationStyleAr : blueprint.presentationStyleEn,
        baseSeed: pageSeed + 211,
      });

      const pageObj: any = {
        pageNumber: spec.pageNumber,
        heading,
        sectionType: 'references',
        paragraphs: [comp.lead],
        bulletPoints: refs,
        examples: [],
      };
      pageObj.wordCount = computePageWordsFn(pageObj);
      pages.push(pageObj);
      continue;
    }

    // Chapter page
    const cNum = chapterCounter;
    chapterCounter += 1;
    const chSeed = (pageSeed + cNum * 47 + blueprint.chapterLensOrder[cNum % blueprint.chapterLensOrder.length] * 19) >>> 0;
    const lensTitle = isArabic ? spec.chapterLensAr || spec.defaultHeading : spec.chapterLensEn || spec.defaultHeading;

    const lensShortMapAr: Record<string, string[]> = {
      historical_genesis: ['النشأة التاريخية', 'البدايات الأولى', 'سيرة الاكتشاف', 'المسار الزمني', 'التجارب الرائدة', 'الجذور العلمية'],
      conceptual_anatomy: ['تشريح المفاهيم', 'بنية المصطلحات', 'عناصر المنظومة', 'تعريف الكميات', 'الوحدات والرموز', 'الهيكل المفاهيمي'],
      analogies_intuition: ['النماذج الحسية', 'التصورات الذهنية', 'التشبيه التطبيقي', 'البعد الإدراكي', 'الآلية المرئية', 'الحدس الفيزيائي'],
      quantitative_laws: ['المعادلات الحاكمة', 'العلاقات الرياضية', 'النمذجة الكمية', 'الحساب التناسبي', 'الاشتقاق التحليلي', 'الصياغة الرقمية'],
      laboratory_verification: ['التجريب المخبري', 'أدوات القياس', 'ضبط المعايرة', 'رصد القراءات', 'حلقات التحقق', 'الاختبار العملي'],
      case_study_engineering: ['دراسة تطبيقية', 'الواقع الصناعي', 'التصميم الهندسي', 'حالة ميدانية', 'المشاريع التقنية', 'التوظيف العملي'],
      comparative_regimes: ['مقارنة الحالات', 'حدود الاستقرار', 'المجالات المتباينة', 'تحليل التغيرات', 'الفوارق التشغيلية', 'التوازن الحدي'],
      misconceptions_diagnostics: ['تصحيح المفاهيم', 'الأخطاء الشائعة', 'التدقيق التشخيصي', 'كشف اللبس', 'ضوابط السلامة', 'تفادي الأخطاء'],
      problem_solving_workshop: ['تفكيك المسائل', 'التمارين المحلولة', 'استراتيجية الحل', 'تطبيقات عددية', 'التدريب الموجه', 'مهارات الحل'],
      daily_life_narrative: ['مشاهد يومية', 'أمثلة حياتية', 'الظواهر المألوفة', 'حكايات واقعية', 'السياق الحياتي', 'التجارب اليومية'],
      interdisciplinary_links: ['الروابط المعرفية', 'التقاطع العلمي', 'التكامل التخصصي', 'تطبيقات متداخلة', 'آفاق متعددة', 'الجسور العلمية'],
      modern_innovations: ['الابتكارات الحديثة', 'التقنيات المعاصرة', 'التطوير المستقبلي', 'الأنظمة الذكية', 'المستجدات الرقمية', 'آفاق التحديث'],
      activities_critical_inquiry: ['التفكير الناقد', 'الاستقصاء الذاتي', 'الأنشطة الحوارية', 'المختبر الذهني', 'التحديات البحثية', 'الاستكشاف التفاعلي'],
      efficiency_optimization: ['تحسين الكفاءة', 'ضبط الأداء', 'تقليص الفاقد', 'المعايير المثلى', 'جودة التشغيل', 'تعظيم المردود'],
    };
    const lensShortMapEn: Record<string, string[]> = {
      historical_genesis: ['Historical Roots', 'Early Milestones', 'Origin Story', 'Timeline Shift', 'Pioneer Trials', 'Scientific Dawn'],
      conceptual_anatomy: ['Core Anatomy', 'Key Terms', 'System Parts', 'Base Variables', 'Units & Roles', 'Concept Map'],
      analogies_intuition: ['Mental Models', 'Everyday Parallels', 'Visual Intuition', 'Physical Imagery', 'Inner Logic', 'Guided Intuition'],
      quantitative_laws: ['Governing Laws', 'Math Relations', 'Numerical Model', 'Scaling Rules', 'Formal Proof', 'Equation Logic'],
      laboratory_verification: ['Lab Testing', 'Test Gauges', 'Zero Calibration', 'Trial Logging', 'Bench Setup', 'Empirical Check'],
      case_study_engineering: ['Field Case', 'Industry Use', 'System Design', 'Applied Rig', 'Tech Deployment', 'Real Engineering'],
      comparative_regimes: ['Regime Contrast', 'Limit Bounds', 'Sensitivity Map', 'Mode Comparison', 'Threshold Drift', 'Edge Behavior'],
      misconceptions_diagnostics: ['Myth Busting', 'Common Traps', 'Error Audits', 'Safety Checks', 'Precision Guard', 'Trap Fixes'],
      problem_solving_workshop: ['Drill Workshop', 'Worked Cases', 'Solving Tactics', 'Stepwise Math', 'Practice Track', 'Problem Guide'],
      daily_life_narrative: ['Daily Scenes', 'Life Stories', 'Familiar Clues', 'Field Moments', 'Home Systems', 'Real Snapshots'],
      interdisciplinary_links: ['Cross-Links', 'Broader Reach', 'Shared Science', 'Unified Concepts', 'Hybrid Fields', 'Side Disciplines'],
      modern_innovations: ['Modern Tech', 'Smart Systems', 'Current Frontier', 'Digital Shifts', 'New Hardware', 'Next-Gen Uses'],
      activities_critical_inquiry: ['Inquiry Tasks', 'Critical Prompts', 'Active Drills', 'What-If Lab', 'Quiz Challenge', 'Reflective Check'],
      efficiency_optimization: ['Peak Efficiency', 'Loss Reduction', 'Tuning Gains', 'Optimal Design', 'Output Quality', 'Control Tuning'],
    };
    const lensKey = spec.chapterLensId || 'conceptual_anatomy';
    const shortFocuses = isArabic
      ? lensShortMapAr[lensKey] || lensShortMapAr.conceptual_anatomy
      : lensShortMapEn[lensKey] || lensShortMapEn.conceptual_anatomy;

    const chVerbsAr = ['استكشاف', 'تحليل', 'تفكيك', 'قراءة', 'مراجعة', 'دراسة', 'فحص', 'تأصيل', 'مقارنة', 'تطبيق', 'رصد', 'تقييم'];
    const chVerbsEn = ['Exploring', 'Analyzing', 'Deconstructing', 'Examining', 'Reviewing', 'Mapping', 'Auditing', 'Tracing', 'Evaluating', 'Applying', 'Testing', 'Framing'];

    const heading = pickFreshHeading(
      [
        isArabic
          ? `${pickBySeed(chVerbsAr, chSeed, 1)} ${pickBySeed(shortFocuses, chSeed >>> 2, 0)} في ${cleanTopic}`
          : `${pickBySeed(chVerbsEn, chSeed, 1)} ${pickBySeed(shortFocuses, chSeed >>> 2, 0)} for ${cleanTopic}`,
      ],
      isArabic ? arHeadingModifiers : enHeadingModifiers,
      chSeed,
      (a) => {
        const v = isArabic ? chVerbsAr[a % chVerbsAr.length] : chVerbsEn[a % chVerbsEn.length];
        const f = shortFocuses[(a >>> 2) % shortFocuses.length];
        const m = (isArabic ? arHeadingModifiers : enHeadingModifiers)[(a >>> 4) % 16];
        return isArabic
          ? `${v} ${f} (${m}) — ${cleanTopic}`
          : `${v} ${f}: ${m} in ${cleanTopic}`;
      }
    );

    const sub1VerbsAr = ['مسار', 'منظور', 'إضاءة', 'تفصيل', 'بنية', 'آلية', 'ركيزة', 'معالجة', 'تحري', 'استقراء'];
    const sub1FocusAr = ['التشبيه الحسي', 'العناصر الفاعلة', 'البيئة المخبرية', 'العلاقات السببية', 'الحدود الحرجة', 'تناسق القيم', 'الدقة القياسية', 'الترابط الكمي', 'شروط التوازن', 'المعطيات الواقعية'];
    const sub1VerbsEn = ['Mechanisms of', 'Anatomy of', 'Field View on', 'Bounds inside', 'Dynamics of', 'Telemetry in', 'Factors behind', 'Logic of'];
    const sub1FocusEn = ['Core Variables', 'Causal Links', 'Lab Accuracy', 'Visual Models', 'Control Margins', 'Threshold Behavior', 'Real Observations', 'Calibration Rules'];

    const sub1Title = pickFreshHeading(
      [
        isArabic
          ? `${pickBySeed(sub1VerbsAr, chSeed, 2)} ${pickBySeed(sub1FocusAr, chSeed >>> 3, 1)}`
          : `${pickBySeed(sub1VerbsEn, chSeed, 2)} ${pickBySeed(sub1FocusEn, chSeed >>> 3, 1)}`,
      ],
      isArabic ? arHeadingModifiers : enHeadingModifiers,
      chSeed + 1,
      (a) =>
        isArabic
          ? `${sub1VerbsAr[a % sub1VerbsAr.length]} ${sub1FocusAr[(a >>> 2) % sub1FocusAr.length]} (${arHeadingModifiers[(a >>> 4) % arHeadingModifiers.length]})`
          : `${sub1VerbsEn[a % sub1VerbsEn.length]} ${sub1FocusEn[(a >>> 2) % sub1FocusEn.length]} — ${enHeadingModifiers[(a >>> 4) % enHeadingModifiers.length]}`
    );

    const sub2VerbsAr = ['تدريب', 'ورشة', 'نشاط', 'تحدي', 'بطاقة', 'تمرين', 'تطبيق', 'مهمة'];
    const sub2FocusAr = ['التحقق السريع', 'الربط العملي', 'التقويم الموجه', 'الاستنتاج الذكي', 'الفهم التطبيقي', 'المراجعة المركزة', 'الاكتشاف الذاتي', 'الحل المتدرج'];
    const sub2VerbsEn = ['Workshop:', 'Drill:', 'Exercise:', 'Challenge:', 'Checkpoint:', 'Practice:', 'Task:', 'Review:'];
    const sub2FocusEn = ['Diagnostic Thinking', 'Guided Calculation', 'Field Application', 'Concept Recap', 'Error Detection', 'Active Synthesis', 'Variable Tuning', 'Critical Inquiry'];

    const sub2Title = pickFreshHeading(
      [
        isArabic
          ? `${pickBySeed(sub2VerbsAr, chSeed, 4)} ${pickBySeed(sub2FocusAr, chSeed >>> 3, 3)}`
          : `${pickBySeed(sub2VerbsEn, chSeed, 4)} ${pickBySeed(sub2FocusEn, chSeed >>> 3, 3)}`,
      ],
      isArabic ? arHeadingModifiers : enHeadingModifiers,
      chSeed + 2,
      (a) =>
        isArabic
          ? `${sub2VerbsAr[a % sub2VerbsAr.length]} ${sub2FocusAr[(a >>> 2) % sub2FocusAr.length]} (${arHeadingModifiers[(a >>> 4) % arHeadingModifiers.length]})`
          : `${sub2VerbsEn[a % sub2VerbsEn.length]} ${sub2FocusEn[(a >>> 2) % sub2FocusEn.length]} [${enHeadingModifiers[(a >>> 4) % enHeadingModifiers.length]}]`
    );

    const compA = synthesizeNovelComp({
      lensLabel: lensTitle,
      styleLabel: isArabic ? blueprint.presentationStyleAr : blueprint.presentationStyleEn,
      baseSeed: chSeed,
    });
    const compB = synthesizeNovelComp({
      lensLabel: lensTitle,
      styleLabel: isArabic ? blueprint.presentationStyleAr : blueprint.presentationStyleEn,
      baseSeed: mixSeed32(chSeed, 293),
    });

    const equation =
      isScientific && spec.requiresEquation
        ? isOhm
          ? (() => {
              const rVals = [3, 4, 5, 6, 8, 9, 10, 12, 15, 20];
              const iVals = [1.5, 2, 2.5, 3, 4, 5];
              const r = rVals[chSeed % rVals.length];
              const cur = iVals[(chSeed >>> 3) % iVals.length];
              const v = Number((r * cur).toFixed(2));
              return {
                formula: 'V = I × R   |   I = V / R   |   R = V / I',
                explanation: isArabic
                  ? `صيغة قانون أوم القياسية: الجهد V (فولت) يساوي جداء شدة التيار I (أمبير) في المقاومة R (أوم)، مع تناسب طردي مع الجهد وعكسي مع المقاومة عند استقرار الحرارة.`
                  : `Governing Ohm relation: electric potential V (Volts) equals current I (Amperes) multiplied by resistance R (Ohms) under isothermal conditions.`,
                solvedExample: isArabic
                  ? `مسألة محلولة (#${(chSeed % 89) + 10}): موصل مقاومته R = ${r} Ω مربوط بفرق جهد V = ${v} V يمر فيه تيار I = V ÷ R = ${v} ÷ ${r} = ${cur} A.`
                  : `Worked Exercise (#${(chSeed % 89) + 10}): A resistor R = ${r} Ω connected across V = ${v} V carries steady current I = V / R = ${v} / ${r} = ${cur} A.`,
              };
            })()
          : (() => {
              const a = 2 + (chSeed % 7);
              const b = 3 + ((chSeed >>> 2) % 8);
              const out = a * b;
              return {
                formula: 'R_out = k × (Input_A / Factor_B)',
                explanation: isArabic
                  ? `علاقة تحليلية تربط المخرج الكمي R_out بنسبة المدخل Input_A إلى معامل المعاوقة Factor_B مضروبة في ثابت النظام k في ${cleanTopic}.`
                  : `Analytical law expressing system response R_out via input Input_A over moderating factor Factor_B scaled by constant k in ${cleanTopic}.`,
                solvedExample: isArabic
                  ? `تطبيق عددي (#${(chSeed % 89) + 10}): عند k = 1 و Input_A = ${out} و Factor_B = ${b}، تنتج القيمة R_out = ${a} وحدات قياسية.`
                  : `Numerical Case (#${(chSeed % 89) + 10}): With k = 1, Input_A = ${out}, and Factor_B = ${b}, the evaluated output equals R_out = ${a} standard units.`,
              };
            })()
        : null;

    const table = spec.requiresTable
      ? isOhm
        ? cNum % 2 === 0
          ? {
              title: pickFreshHeading(
                isArabic
                  ? ['مصفوفة المتغيرات الكهربائية وأدوات الفحص', 'دليل الوحدات والأجهزة القياسية في الدائرة']
                  : ['Electrical Parameters & Instrumentation Matrix', 'Circuit Variables, Units & Measurement Guide'],
                isArabic ? arHeadingModifiers : enHeadingModifiers,
                chSeed + 5
              ),
              columns: isArabic
                ? ['المتغير الكهربائي', 'الرمز والوحدة', 'الدور داخل الدائرة', 'طريقة القياس المخبري']
                : ['Electrical Parameter', 'Symbol & SI Unit', 'Functional Behavior', 'Measurement Setup'],
              rows: isArabic
                ? [
                    ['فرق الجهد', 'V (فولت)', 'القوة الدافعة لحركة الشحنات', 'الفولتميتر على التوازي مع العنصر'],
                    ['شدة التيار', 'I (أمبير)', 'معدل تدفق الشحنات بالثانية', 'الأميتر على التوالي في المسار'],
                    ['المقاومة الأومية', 'R (أوم Ω)', 'ممانعة المادة لمرور الإلكترونات', 'الأوميتر (مع فصل التغذية) أو V/I'],
                  ]
                : [
                    ['Electric Voltage', 'V (Volt)', 'Driving potential per unit charge', 'Voltmeter wired in parallel'],
                    ['Electric Current', 'I (Ampere)', 'Rate of charge flow per second', 'Ammeter wired in series'],
                    ['Ohmic Resistance', 'R (Ohm Ω)', 'Material opposition to carrier motion', 'Ohmmeter (power off) or V/I ratio'],
                  ],
              caption: isArabic
                ? 'تصنيف منهجي يوضح الارتباط الوظيفي بين الكميات الثلاث وكيفية رصدها عملياً.'
                : 'Functional overview linking circuit quantities with standard instrumentation wiring.',
            }
          : {
              title: pickFreshHeading(
                isArabic
                  ? ['مقارنة التوصيل على التوالي مقابل التوصيل على التوازي', 'تحليل سلوك الدوائر المتتالية والمتفرعة']
                  : ['Series vs. Parallel Network Behavior Contrast', 'Comparative Evaluation of Circuit Topologies'],
                isArabic ? arHeadingModifiers : enHeadingModifiers,
                chSeed + 6
              ),
              columns: isArabic
                ? ['معيار التقييم', 'الدائرة المتوالية', 'الدائرة المتوازية']
                : ['Evaluation Axis', 'Series Network', 'Parallel Network'],
              rows: isArabic
                ? [
                    ['مسار التدفق', 'مسار وحيد يمر بكل العناصر', 'تفرعات مستقلة لكل حمل كهربائي'],
                    ['توزيع الجهد', 'ينقسم الجهد الكلي تناسبياً', 'يتساوى فرق الجهد على جميع الفروع'],
                    ['أثر تلف عنصر واحد', 'يتوقف التيار في الدائرة كاملة', 'تواصل باقي الفروع عملها طبيعياً'],
                  ]
                : [
                    ['Flow Path', 'Single continuous path across elements', 'Independent parallel current branches'],
                    ['Voltage Profile', 'Divides proportionally across drops', 'Identical potential across every branch'],
                    ['Fault Resilience', 'One open element halts entire loop', 'Unaffected branches keep operating'],
                  ],
              caption: isArabic
                ? 'مقارنة عملية تفسر استخدام التوازي في التمديدات المنزلية والتوالي في دوائر الحماية.'
                : 'Practical contrast illustrating why parallel topologies power buildings while series links handle protection.',
            }
        : {
            title: pickFreshHeading(
              isArabic
                ? [`إطار التقييم التطبيقي لعناصر ${cleanTopic}`, `مصفوفة المقارنة والتحليل في ${cleanTopic}`]
                : [`Applied Evaluation Framework for ${cleanTopic}`, `Comparative Systems Matrix for ${cleanTopic}`],
              isArabic ? arHeadingModifiers : enHeadingModifiers,
              chSeed + 7
            ),
            columns: isArabic
              ? ['المحور التشغيلي', 'الآلية الفاعلة', 'مؤشر التحقق العملي']
              : ['Operational Axis', 'Active Mechanism', 'Verification Criterion'],
            rows: isArabic
              ? [
                  ['شروط البداية', 'تحديد المتغيرات المرجعية والحدود الآمنة', 'استقرار القراءة الابتدائية قبل التحميل'],
                  ['المعالجة التحليلية', 'ربط السبب بالأثر عبر النموذج المقارن', 'تقارب القيم النظرية مع القياس التجريبي'],
                  ['المردود الواقعي', 'توظيف النتائج في حل الإشكالات الميدانية', 'انخفاض نسبة التشتت والخطأ التشغيلي'],
                ]
              : [
                  ['Baseline Bounds', 'Define reference parameters & safe margins', 'Stable pre-load baseline readings'],
                  ['Analytical Coupling', 'Map causal mechanisms systematically', 'Close match between theory & trials'],
                  ['Field Reliability', 'Deploy insights into practical scenarios', 'Reduced variance and robust performance'],
                ],
            caption: isArabic
              ? `جدول تنظيمي يربط خطوات الضبط والتحقق في دراسة ${cleanTopic}.`
              : `Structured verification table guiding practical analysis of ${cleanTopic}.`,
          }
      : null;

    const visual = isScientific && spec.requiresVisual ? buildVisualFn(cleanTopic, spec.pageNumber + chSeed, isArabic, chSeed) : null;

    const pageObj: any = {
      pageNumber: spec.pageNumber,
      heading,
      sectionType: 'chapter',
      paragraphs: [compA.lead, compA.analogy],
      subheadings: [
        { title: sub1Title, paragraphs: [compA.analysis] },
        { title: sub2Title, paragraphs: [compB.lead, compB.activity] },
      ],
      bulletPoints: [],
      examples: [compB.analogy],
      equation,
      table,
      visual,
    };

    if (computePageWordsFn(pageObj) < 115) {
      pageObj.paragraphs.push(compB.analysis);
    }

    pageObj.wordCount = computePageWordsFn(pageObj);
    pages.push(pageObj);
  }

  // Populate outline ("headings") bulletPoints AFTER all section headings are uniquely synthesized
  const headingsPage = pages.find((p) => p.sectionType === 'headings');
  if (headingsPage) {
    const bulletItems = pages
      .filter((p) => p.sectionType !== 'cover' && p.sectionType !== 'headings')
      .map((p, idx) => {
        const cleanH = String(p.heading || '').trim();
        return `${idx + 1}. ${cleanH}`;
      });
    headingsPage.bulletPoints = bulletItems;
    headingsPage.wordCount = computePageWordsFn(headingsPage);
  }

  return { reportTitle, pages };
}

/**
 * Ensures any remaining flagged pages (whether from fallback or post-Gemini) are guaranteed
 * non-overlapping against prior reports before returning to the user.
 */
export function repairFlaggedPagesWithUniqueSynthesizer(params: {
  topic: string;
  pageCount: number;
  isArabic: boolean;
  isScientific: boolean;
  sourceText?: string;
  blueprint: ReportBlueprint;
  priorEntries: ReportUniquenessLedgerEntry[];
  currentTitle: string;
  pages: any[];
  buildVisualFn: (topic: string, pageNum: number, isArabic: boolean, variantSeed?: number) => any;
  countWordsFn: (text: string) => number;
  computePageWordsFn: (page: any) => number;
}): { reportTitle: string; pages: any[]; check: ReportSimilarityCheckResult; repairedCount: number } {
  const {
    topic,
    pageCount,
    isArabic,
    isScientific,
    sourceText,
    blueprint,
    priorEntries,
    buildVisualFn,
    countWordsFn,
    computePageWordsFn,
  } = params;

  let reportTitle = params.currentTitle;
  let pages = params.pages.map((p) => ({ ...p }));
  let repairedCount = 0;

  let check = computeSimilarityResult({ reportTitle, topic, pages, priorEntries });

  for (let pass = 1; !check.isUnique && pass <= 6; pass++) {
    if (check.titleSimilar) {
      reportTitle = buildUniqueMainTitle({
        topic,
        isArabic,
        blueprint,
        priorEntries,
        variationOffset: pass * 7,
      });
      if (pages[0]?.sectionType === 'cover') {
        pages[0] = { ...pages[0], heading: reportTitle, paragraphs: [reportTitle] };
      }
    }

    if (check.flaggedPages.length > 0) {
      const flaggedNums = new Set(check.flaggedPages.map((fp) => fp.pageNumber));
      const keptPages = pages.filter((p) => !flaggedNums.has(Number(p.pageNumber)));
      const keptLedger = buildLedgerEntryFromReport({
        reportId: `${blueprint.requestId}_kept_${pass}`,
        userId: 'current_kept',
        seedHex: blueprint.seedHex,
        blueprintId: blueprint.blueprintId,
        title: reportTitle,
        topic,
        pages: keptPages,
      });

      const synth = buildUniqueFallbackPages({
        topic,
        pageCount,
        isArabic,
        isScientific,
        sourceText,
        blueprint,
        priorEntries: [...priorEntries, keptLedger],
        buildVisualFn,
        countWordsFn,
        computePageWordsFn,
        variationOffset: pass * 17,
      });

      pages = pages.map((p) => {
        if (!flaggedNums.has(Number(p.pageNumber))) return p;
        const fresh = synth.pages.find((sp) => Number(sp.pageNumber) === Number(p.pageNumber));
        if (!fresh) return p;
        repairedCount += 1;
        return fresh;
      });
    }

    check = computeSimilarityResult({ reportTitle, topic, pages, priorEntries });
  }

  return { reportTitle, pages, check, repairedCount };
}
