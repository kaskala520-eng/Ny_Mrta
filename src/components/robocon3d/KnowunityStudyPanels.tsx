import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  FolderOpen,
  Heart,
  Layers,
  ListChecks,
  Loader2,
  MessageCircle,
  Plus,
  RefreshCw,
  RotateCw,
  Send,
  Share2,
  Sparkles,
  ThumbsUp,
  Trash2,
  Trophy,
  Wand2,
  XCircle,
} from 'lucide-react';
import {
  KNOWUNITY_SUBJECTS,
  KnowunityComment,
  KnowunityFlashcard,
  KnowunityFlashcardDeck,
  KnowunityLibraryItem,
  KnowunityMissionSet,
  KnowunityQuiz,
  KnowunityStudyNote,
  KnowunityStudyPlan,
  buildFallbackMissionsFromNote,
} from '../../utils/roboconKnowunityTypes';
import { detectRoboConTextDirection } from '../../utils/roboconClient';
import { buildTxtBlob, buildWordDocBlob } from '../../utils/clientTranslator';
import { triggerBlobDownload } from '../../utils/roboconMediaExtractor';

const FONT_STACK =
  "'Cairo', 'Noto Sans Arabic', 'Plus Jakarta Sans', 'Noto Sans', system-ui, -apple-system, sans-serif";

/* ============================================================================
 * 1. KNOWUNITY NOTES TAB (Full Summary + Highlights + Images + Actions + Custom Gen)
 * ========================================================================== */
interface NotesPanelProps {
  note: KnowunityStudyNote | null;
  isRTL: boolean;
  sourceText: string;
  selectedLanguage: string;
  onGenerateNote: (subject: string, topicHint: string) => Promise<void>;
  isGenerating?: boolean;
  onSaveToLibrary?: () => void;
  isLiked?: boolean;
  isSaved?: boolean;
  likesTotal?: number;
  savesTotal?: number;
  onToggleLike?: () => void;
  onToggleSave?: () => void;
  onShare?: () => void;
  shareCopied?: boolean;
}

export const KnowunityNotesPanel: React.FC<NotesPanelProps> = ({
  note,
  isRTL,
  sourceText,
  onGenerateNote,
  isGenerating = false,
  onSaveToLibrary,
  isLiked = false,
  isSaved = false,
  likesTotal = 0,
  savesTotal = 0,
  onToggleLike,
  onToggleSave,
  onShare,
  shareCopied = false,
}) => {
  const [subject, setSubject] = useState(note?.subject || KNOWUNITY_SUBJECTS[0]);
  const [topicHint, setTopicHint] = useState('');
  const [copiedNote, setCopiedNote] = useState(false);

  const notePlainText = useMemo(() => {
    if (!note) return '';
    return [
      `# ${note.title} (${note.subject})`,
      '',
      `## الفكرة الأساسية`,
      note.overview,
      ...(note.highlightedPoints?.length ? ['', '## النقاط المهمة المظللة', ...note.highlightedPoints.map((p) => `★ ${p}`)] : []),
      ...note.sections.flatMap((s) => ['', `## ${s.heading}`, ...s.bullets.map((b) => `- ${b}`)]),
      ...(note.keyTerms.length ? ['', '## المصطلحات الأساسية', ...note.keyTerms.map((k) => `• ${k.term}: ${k.definition}`)] : []),
      ...(note.formulas.length ? ['', '## القوانين والمعادلات', ...note.formulas] : []),
      ...(note.examTips.length ? ['', '## نصائح الامتحان', ...note.examTips.map((t) => `• ${t}`)] : []),
    ].join('\n');
  }, [note]);

  const handleCopyNote = async () => {
    if (!notePlainText) return;
    try {
      await navigator.clipboard.writeText(notePlainText);
      setCopiedNote(true);
      setTimeout(() => setCopiedNote(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4" style={{ fontFamily: FONT_STACK }}>
      {/* Generate Custom Knowunity Summary Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-2.5 shadow-xs">
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
        >
          {KNOWUNITY_SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          type="text"
          dir="auto"
          value={topicHint}
          onChange={(e) => setTopicHint(e.target.value)}
          placeholder="اكتب عنوان موضوع أو اتركه فارغاً لتلخيص الملف/الدرس الحالي..."
          className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
        />

        <button
          type="button"
          disabled={isGenerating || (!topicHint.trim() && !sourceText.trim())}
          onClick={() => void onGenerateNote(subject, topicHint)}
          className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 shrink-0 transition-colors"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
          <span>توليد ملخص ذكي</span>
        </button>
      </div>

      {!note ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          اختر كارت ملخص أو ارفع ملفاً أو اكتب موضوعاً لتوليد ملخص Knowunity كامل.
        </div>
      ) : (
        <div
          dir={detectRoboConTextDirection(note.overview + note.title, isRTL)}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-6 text-start shadow-xs"
        >
          {/* Optional Image inside summary */}
          {note.imageUrl && (
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <img
                src={note.imageUrl}
                alt={note.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-72 object-contain mx-auto"
              />
            </div>
          )}

          {/* Like / Save / Share + Export strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              {onToggleLike && (
                <button
                  type="button"
                  onClick={onToggleLike}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                    isLiked
                      ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current text-rose-600' : ''}`} />
                  <span>إعجاب ({likesTotal})</span>
                </button>
              )}

              {onToggleSave && (
                <button
                  type="button"
                  onClick={onToggleSave}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                    isSaved
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current text-amber-600' : ''}`} />
                  <span>{isSaved ? 'محفوظ' : 'حفظ'} ({savesTotal})</span>
                </button>
              )}

              {onShare && (
                <button
                  type="button"
                  onClick={onShare}
                  className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
                >
                  {shareCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 text-cyan-600" />}
                  <span>{shareCopied ? 'تم نسخ الرابط!' : 'مشاركة'}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleCopyNote()}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                {copiedNote ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedNote ? 'تم النسخ' : 'نسخ الملخص'}</span>
              </button>

              <button
                type="button"
                onClick={() => triggerBlobDownload(buildWordDocBlob({ title: note.title, content: notePlainText }), `${note.title.slice(0, 32)}.doc`)}
                className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Word</span>
              </button>

              <button
                type="button"
                onClick={() => triggerBlobDownload(buildTxtBlob(notePlainText), `${note.title.slice(0, 32)}.txt`)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>TXT</span>
              </button>

              {onSaveToLibrary && (
                <button
                  type="button"
                  onClick={onSaveToLibrary}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>حفظ بالمكتبة</span>
                </button>
              )}
            </div>
          </div>

          {/* Overview */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-cyan-700 dark:text-cyan-400">الفكرة الأساسية للملخص</h3>
            <p
              dir="auto"
              style={{ unicodeBidi: 'plaintext' }}
              className="text-[15.5px] leading-[1.9] text-slate-800 dark:text-slate-100 font-medium"
            >
              {note.overview}
            </p>
          </div>

          {/* Highlighted Key Points */}
          {note.highlightedPoints && note.highlightedPoints.length > 0 && (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-4 sm:p-5 space-y-2.5">
              <div className="text-xs sm:text-sm font-black text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>نقاط مهمة مظللة للحفظ السريع</span>
              </div>
              <div className="space-y-2">
                {note.highlightedPoints.map((pt, idx) => (
                  <div
                    key={idx}
                    dir="auto"
                    style={{ unicodeBidi: 'plaintext' }}
                    className="px-3.5 py-2.5 rounded-xl bg-amber-100/80 dark:bg-amber-900/40 text-slate-900 dark:text-amber-50 text-sm font-bold leading-relaxed"
                  >
                    ★ {pt}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Structured Sections */}
          {note.sections.length > 0 && (
            <div className="space-y-4">
              {note.sections.map((sec, idx) => (
                <div key={idx} className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <h4
                    dir="auto"
                    style={{ unicodeBidi: 'plaintext' }}
                    className="text-base font-black text-slate-900 dark:text-white"
                  >
                    {sec.heading}
                  </h4>
                  <ul className="space-y-1.5">
                    {sec.bullets.map((b, bIdx) => (
                      <li
                        key={bIdx}
                        dir="auto"
                        style={{ unicodeBidi: 'plaintext' }}
                        className="text-sm leading-[1.85] text-slate-700 dark:text-slate-300"
                      >
                        • {b}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* Key Terms */}
          {note.keyTerms.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-black text-slate-900 dark:text-white">المصطلحات المهمة</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {note.keyTerms.map((kt, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
                  >
                    <div dir="auto" className="text-xs font-black text-cyan-700 dark:text-cyan-400">
                      {kt.term}
                    </div>
                    <div dir="auto" className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                      {kt.definition}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Formulas */}
          {note.formulas.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <h4 className="text-sm font-black text-slate-900 dark:text-white">القوانين والمعادلات</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {note.formulas.map((f, idx) => (
                  <div
                    key={idx}
                    dir="ltr"
                    style={{ unicodeBidi: 'isolate' }}
                    className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-cyan-200 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                  >
                    {f}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Exam Tips */}
          {note.examTips.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <h4 className="text-sm font-black text-emerald-700 dark:text-emerald-400">نصائح مهمة للامتحان</h4>
              {note.examTips.map((tip, idx) => (
                <div key={idx} dir="auto" className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  • {tip}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. KNOWUNITY MISSIONS TAB (5 Interactive Missions from the Summary)
 * ========================================================================== */
interface MissionsPanelProps {
  activeNote: KnowunityStudyNote | null;
  missions: KnowunityMissionSet | null;
  onMissionFeedback: (isCorrect: boolean, detailText: string) => void;
  onAwardXp: (xp: number) => void;
  onGenerateMissions?: () => Promise<void>;
  isGenerating?: boolean;
}

export const KnowunityMissionsPanel: React.FC<MissionsPanelProps> = ({
  activeNote,
  missions,
  onMissionFeedback,
  onAwardXp,
  onGenerateMissions,
  isGenerating = false,
}) => {
  const [mcqChoice, setMcqChoice] = useState<number | null>(null);
  const [tfChoice, setTfChoice] = useState<boolean | null>(null);
  const [fillChoice, setFillChoice] = useState<string>('');
  const [selectedMatchWordId, setSelectedMatchWordId] = useState<string | null>(null);
  const [matchSelections, setMatchSelections] = useState<Record<string, string>>({});
  const [shortChoice, setShortChoice] = useState<string>('');
  const [shortCustomText, setShortCustomText] = useState<string>('');
  const [results, setResults] = useState<Record<number, 'correct' | 'wrong'>>({});
  const [feedbackMsg, setFeedbackMsg] = useState<Record<number, string>>({});

  useEffect(() => {
    setMcqChoice(null);
    setTfChoice(null);
    setFillChoice('');
    setSelectedMatchWordId(null);
    setMatchSelections({});
    setShortChoice('');
    setShortCustomText('');
    setResults({});
    setFeedbackMsg({});
  }, [missions?.id, activeNote?.id]);

  const effectiveMissions: KnowunityMissionSet | null = useMemo(() => {
    if (missions) return missions;
    if (activeNote) return buildFallbackMissionsFromNote(activeNote);
    return null;
  }, [missions, activeNote]);

  const fillWordChoices = useMemo(() => {
    if (!effectiveMissions) return [];
    const correctWord = effectiveMissions.mission3.acceptedAnswers[0] || 'المفهوم';
    const distractors = ['الكتلة', 'الزمن', 'السرعة', 'الضغط', 'الحجم'].filter(
      (w) => w.toLowerCase() !== correctWord.toLowerCase()
    );
    return [correctWord, ...distractors.slice(0, 3)].sort((a, b) => a.localeCompare(b));
  }, [effectiveMissions]);

  const shuffledMeanings = useMemo(() => {
    const pairs = effectiveMissions?.mission4?.pairs || [];
    if (pairs.length <= 1) return pairs.map((p) => p.meaning);
    const arr = pairs.map((p) => p.meaning);
    return [...arr.slice(1), arr[0]];
  }, [effectiveMissions]);

  const shortAnswerChoices = useMemo(() => {
    if (!effectiveMissions) return [];
    return [
      effectiveMissions.mission5.sampleAnswer,
      'لأن هذا القانون لا يطبق في الواقع العملي ولا يؤثر على النتيجة',
      'لأن جميع القيم تتغير عشوائياً بدون أي علاقة ثابتة',
    ];
  }, [effectiveMissions]);

  if (!effectiveMissions) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
        لا توجد مهام متاحة لهذا الدرس حالياً.
      </div>
    );
  }

  const completedCount = [0, 1, 2, 3, 4].filter((i) => results[i] === 'correct').length;
  const progressPercent = Math.round((completedCount / 5) * 100);

  const recordOutcome = (idx: number, isCorrect: boolean, explanation: string) => {
    const prevCorrect = results[idx] === 'correct';
    setResults((prev) => ({ ...prev, [idx]: isCorrect ? 'correct' : 'wrong' }));
    setFeedbackMsg((prev) => ({
      ...prev,
      [idx]: isCorrect
        ? `عفيه! انت بطل — ${explanation}`
        : `لا تخاف، خليني اشرحلك اياها بطريقة اسهل: ${explanation}`,
    }));
    if (isCorrect && !prevCorrect) {
      onAwardXp(20);
    }
    onMissionFeedback(isCorrect, explanation);
  };

  return (
    <div className="space-y-4" style={{ fontFamily: FONT_STACK }}>
      {/* Overall Missions Progress Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
          <span>تقدم المهام الـ 5 ({completedCount} من 5)</span>
          <div className="flex items-center gap-3">
            {onGenerateMissions && (
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => void onGenerateMissions()}
                className="px-3 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-950/50 border border-cyan-200 dark:border-cyan-800 text-cyan-700 dark:text-cyan-300 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>توليد مهام جديدة</span>
              </button>
            )}
            <span className="text-cyan-700 dark:text-cyan-400 tabular-nums">{progressPercent}%</span>
          </div>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* MISSION 1: 4-Choice MCQ */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-start shadow-xs">
        <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-400">المهمة 1 · اختيار من متعدد</div>
        <h4 dir="auto" className="text-base font-black text-slate-900 dark:text-white leading-relaxed">
          {effectiveMissions.mission1.prompt}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {effectiveMissions.mission1.options.map((opt, idx) => {
            const selected = mcqChoice === idx;
            const status = results[0];
            const isRight = idx === effectiveMissions.mission1.correctIndex;
            let cls =
              'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-cyan-400 text-slate-800 dark:text-slate-100';
            if (status) {
              if (isRight) cls = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200';
              else if (selected) cls = 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
            } else if (selected) {
              cls = 'bg-cyan-50 dark:bg-cyan-950/50 border-cyan-600 text-cyan-900 dark:text-cyan-200';
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setMcqChoice(idx)}
                className={`p-3.5 rounded-xl border text-sm font-bold text-start flex items-center justify-between gap-2 cursor-pointer transition-colors ${cls}`}
              >
                <span dir="auto">{opt}</span>
                {status && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                {status && selected && !isRight && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
              </button>
            );
          })}
        </div>
        {feedbackMsg[0] && (
          <div
            className={`p-3 rounded-xl text-xs font-extrabold flex items-center gap-2 ${
              results[0] === 'correct'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
            }`}
          >
            {results[0] === 'correct' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
            <span>{feedbackMsg[0]}</span>
          </div>
        )}
        <div className="flex justify-end">
          <button
            type="button"
            disabled={mcqChoice === null}
            onClick={() =>
              mcqChoice !== null &&
              recordOutcome(0, mcqChoice === effectiveMissions.mission1.correctIndex, effectiveMissions.mission1.explanation)
            }
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-40"
          >
            تحقق
          </button>
        </div>
      </div>

      {/* MISSION 2: True / False */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-start shadow-xs">
        <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-400">المهمة 2 · صح أم خطأ</div>
        <h4 dir="auto" className="text-base font-black text-slate-900 dark:text-white leading-relaxed">
          {effectiveMissions.mission2.prompt}
        </h4>
        <div className="grid grid-cols-2 gap-3">
          {[
            { val: true, label: 'صح ✓' },
            { val: false, label: 'خطأ ✕' },
          ].map((btn) => {
            const selected = tfChoice === btn.val;
            const status = results[1];
            const isRight = btn.val === effectiveMissions.mission2.correctAnswer;
            let cls =
              'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-cyan-400 text-slate-800 dark:text-slate-100';
            if (status) {
              if (isRight) cls = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200';
              else if (selected) cls = 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
            } else if (selected) {
              cls = 'bg-cyan-50 dark:bg-cyan-950/50 border-cyan-600 text-cyan-900 dark:text-cyan-200';
            }
            return (
              <button
                key={String(btn.val)}
                type="button"
                onClick={() => setTfChoice(btn.val)}
                className={`py-3.5 px-4 rounded-xl border text-sm font-black cursor-pointer transition-colors ${cls}`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
        {feedbackMsg[1] && (
          <div
            className={`p-3 rounded-xl text-xs font-extrabold flex items-center gap-2 ${
              results[1] === 'correct'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
            }`}
          >
            {results[1] === 'correct' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
            <span>{feedbackMsg[1]}</span>
          </div>
        )}
        <div className="flex justify-end">
          <button
            type="button"
            disabled={tfChoice === null}
            onClick={() =>
              tfChoice !== null &&
              recordOutcome(1, tfChoice === effectiveMissions.mission2.correctAnswer, effectiveMissions.mission2.explanation)
            }
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-40"
          >
            تحقق
          </button>
        </div>
      </div>

      {/* MISSION 3: Fill Blank */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-start shadow-xs">
        <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-400">المهمة 3 · أكمل الفراغ من الاختيارات</div>
        <div className="text-base font-black text-slate-900 dark:text-white leading-[2]">
          <span>{effectiveMissions.mission3.promptBefore} </span>
          <span className="inline-block min-w-24 px-3 py-0.5 mx-1 rounded-lg bg-cyan-50 dark:bg-cyan-950 border border-cyan-400 text-cyan-800 dark:text-cyan-200 text-center">
            {fillChoice || '......'}
          </span>
          <span> {effectiveMissions.mission3.promptAfter}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {fillWordChoices.map((word) => {
            const selected = fillChoice === word;
            const norm = (s: string) => s.trim().toLowerCase().replace(/^ال/, '');
            const isRight = effectiveMissions.mission3.acceptedAnswers.some((a) => norm(a) === norm(word));
            const status = results[2];
            let cls =
              'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-cyan-400 text-slate-800 dark:text-slate-100';
            if (status) {
              if (isRight) cls = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200';
              else if (selected) cls = 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
            } else if (selected) {
              cls = 'bg-cyan-50 dark:bg-cyan-950/50 border-cyan-600 text-cyan-900 dark:text-cyan-200';
            }
            return (
              <button
                key={word}
                type="button"
                onClick={() => setFillChoice(word)}
                className={`p-3 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition-colors ${cls}`}
              >
                {word}
              </button>
            );
          })}
        </div>
        {feedbackMsg[2] && (
          <div
            className={`p-3 rounded-xl text-xs font-extrabold flex items-center gap-2 ${
              results[2] === 'correct'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
            }`}
          >
            {results[2] === 'correct' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
            <span>{feedbackMsg[2]}</span>
          </div>
        )}
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!fillChoice}
            onClick={() => {
              const norm = (s: string) => s.trim().toLowerCase().replace(/^ال/, '');
              const ok = effectiveMissions.mission3.acceptedAnswers.some((a) => norm(a) === norm(fillChoice));
              recordOutcome(2, ok, effectiveMissions.mission3.explanation);
            }}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-40"
          >
            تحقق
          </button>
        </div>
      </div>

      {/* MISSION 4: Match Pairs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-start shadow-xs">
        <div className="flex items-center justify-between">
          <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-400">المهمة 4 · توصيل الكلمة بمعناها</div>
          <button
            type="button"
            onClick={() => {
              setSelectedMatchWordId(null);
              setMatchSelections({});
            }}
            className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            إعادة التوصيل
          </button>
        </div>
        <h4 className="text-base font-black text-slate-900 dark:text-white">{effectiveMissions.mission4.prompt}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-2">
            {effectiveMissions.mission4.pairs.map((pair) => {
              const chosen = matchSelections[pair.id];
              const active = selectedMatchWordId === pair.id;
              const status = results[3];
              const rightMatch = chosen === pair.meaning;
              return (
                <button
                  key={pair.id}
                  type="button"
                  onClick={() => setSelectedMatchWordId(pair.id)}
                  className={`w-full p-3 rounded-xl border text-xs sm:text-sm font-extrabold text-start cursor-pointer transition-colors ${
                    status
                      ? rightMatch
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200'
                        : 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200'
                      : active
                      ? 'bg-cyan-600 border-cyan-600 text-white'
                      : chosen
                      ? 'bg-cyan-50 dark:bg-cyan-950/50 border-cyan-400 text-cyan-900 dark:text-cyan-200'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <div>{pair.word}</div>
                  {chosen && <div className="text-[11px] font-medium mt-1 opacity-90">← {chosen}</div>}
                </button>
              );
            })}
          </div>
          <div className="space-y-2">
            {shuffledMeanings.map((meaning, idx) => (
              <button
                key={idx}
                type="button"
                disabled={!selectedMatchWordId}
                onClick={() => {
                  if (!selectedMatchWordId) return;
                  setMatchSelections((prev) => ({ ...prev, [selectedMatchWordId]: meaning }));
                  setSelectedMatchWordId(null);
                }}
                className={`w-full p-3 rounded-xl border text-xs sm:text-sm font-bold text-start cursor-pointer transition-colors ${
                  selectedMatchWordId
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 hover:bg-amber-100 text-slate-900 dark:text-amber-100'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {meaning}
              </button>
            ))}
          </div>
        </div>
        {feedbackMsg[3] && (
          <div
            className={`p-3 rounded-xl text-xs font-extrabold flex items-center gap-2 ${
              results[3] === 'correct'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
            }`}
          >
            {results[3] === 'correct' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
            <span>{feedbackMsg[3]}</span>
          </div>
        )}
        <div className="flex justify-end">
          <button
            type="button"
            disabled={Object.keys(matchSelections).length < effectiveMissions.mission4.pairs.length}
            onClick={() => {
              const ok = effectiveMissions.mission4.pairs.every((p) => matchSelections[p.id] === p.meaning);
              recordOutcome(3, ok, effectiveMissions.mission4.explanation);
            }}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-40"
          >
            تحقق
          </button>
        </div>
      </div>

      {/* MISSION 5: Short Answer / Understanding */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-start shadow-xs">
        <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-400">المهمة 5 · سؤال فهم وتفسير</div>
        <h4 dir="auto" className="text-base font-black text-slate-900 dark:text-white leading-relaxed">
          {effectiveMissions.mission5.prompt}
        </h4>
        <div className="space-y-2">
          {shortAnswerChoices.map((opt, idx) => {
            const selected = shortChoice === opt;
            const status = results[4];
            const isRight = idx === 0;
            let cls =
              'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-cyan-400 text-slate-800 dark:text-slate-100';
            if (status) {
              if (isRight) cls = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200';
              else if (selected) cls = 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
            } else if (selected) {
              cls = 'bg-cyan-50 dark:bg-cyan-950/50 border-cyan-600 text-cyan-900 dark:text-cyan-200';
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setShortChoice(opt)}
                className={`w-full p-3.5 rounded-xl border text-xs sm:text-sm font-bold text-start cursor-pointer transition-colors ${cls}`}
              >
                <span dir="auto">{opt}</span>
              </button>
            );
          })}
        </div>
        <input
          type="text"
          dir="auto"
          value={shortCustomText}
          onChange={(e) => setShortCustomText(e.target.value)}
          placeholder="أو اكتب إجابتك القصيرة هنا..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
        />
        {feedbackMsg[4] && (
          <div
            className={`p-3 rounded-xl text-xs font-extrabold flex items-center gap-2 ${
              results[4] === 'correct'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
            }`}
          >
            {results[4] === 'correct' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
            <span>{feedbackMsg[4]}</span>
          </div>
        )}
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!shortChoice && shortCustomText.trim().length < 4}
            onClick={() => {
              let ok = false;
              if (shortCustomText.trim().length >= 4) {
                const lower = shortCustomText.trim().toLowerCase();
                const hits = effectiveMissions.mission5.keywords.filter((kw) =>
                  lower.includes(kw.toLowerCase())
                ).length;
                ok = hits >= 1 || shortCustomText.trim().split(/\s+/).length >= 4;
              } else {
                ok = shortChoice === effectiveMissions.mission5.sampleAnswer;
              }
              recordOutcome(4, ok, effectiveMissions.mission5.explanation);
            }}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-40"
          >
            تحقق
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. KNOWUNITY FLASHCARDS TAB (3D Flip Card + Mastery + Add Card + AI Generate)
 * ========================================================================== */
interface FlashcardsPanelProps {
  deck: KnowunityFlashcardDeck | null;
  onUpdateDeck?: (deck: KnowunityFlashcardDeck) => void;
  onGenerateFlashcards?: () => Promise<void>;
  isGenerating?: boolean;
  onAwardXp?: (xp: number, masteredInc?: number) => void;
}

export const KnowunityFlashcardsPanel: React.FC<FlashcardsPanelProps> = ({
  deck,
  onUpdateDeck,
  onGenerateFlashcards,
  isGenerating = false,
  onAwardXp,
}) => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [flipped, setFlipped] = useState<boolean>(false);
  const [addingCustom, setAddingCustom] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  useEffect(() => {
    setCurrentIdx(0);
    setFlipped(false);
  }, [deck?.id]);

  const totalCards = deck?.cards.length || 0;
  const activeCard: KnowunityFlashcard | undefined = deck?.cards?.[currentIdx];

  const handleMarkMastery = (mastery: 'solid' | 'shaky') => {
    if (!deck || !activeCard) return;
    const updatedCards = deck.cards.map((c, idx) =>
      idx === currentIdx ? { ...c, mastery } : c
    );
    onUpdateDeck?.({ ...deck, cards: updatedCards });
    if (mastery === 'solid') onAwardXp?.(10, 1);
    setFlipped(false);
    setCurrentIdx((p) => (p + 1) % totalCards);
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deck || !newFront.trim() || !newBack.trim()) return;
    const nextCard: KnowunityFlashcard = {
      id: `fc_${Date.now()}`,
      front: newFront.trim(),
      back: newBack.trim(),
      mastery: 'new',
    };
    const nextDeck = { ...deck, cards: [...deck.cards, nextCard] };
    onUpdateDeck?.(nextDeck);
    setNewFront('');
    setNewBack('');
    setAddingCustom(false);
    setCurrentIdx(nextDeck.cards.length - 1);
    setFlipped(false);
  };

  if (!deck || !activeCard) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
        لا توجد بطاقات مراجعة لهذا الدرس.
      </div>
    );
  }

  return (
    <div className="py-3 flex flex-col items-center justify-center space-y-5" style={{ fontFamily: FONT_STACK }}>
      <div className="w-full max-w-xl flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-slate-500 dark:text-slate-400 tabular-nums">
        <span>
          البطاقة {currentIdx + 1} من {totalCards} · المتقن:{' '}
          {deck.cards.filter((c) => c.mastery === 'solid').length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAddingCustom((v) => !v)}
            className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>بطاقة جديدة</span>
          </button>
          {onGenerateFlashcards && (
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void onGenerateFlashcards()}
              className="px-3 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-950/50 border border-cyan-200 dark:border-cyan-800 text-cyan-700 dark:text-cyan-300 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>توليد بالذكاء</span>
            </button>
          )}
        </div>
      </div>

      {addingCustom && (
        <form
          onSubmit={handleAddCard}
          className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5 text-start"
        >
          <input
            type="text"
            dir="auto"
            value={newFront}
            onChange={(e) => setNewFront(e.target.value)}
            placeholder="وجه البطاقة (السؤال أو المصطلح)..."
            className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
          />
          <input
            type="text"
            dir="auto"
            value={newBack}
            onChange={(e) => setNewBack(e.target.value)}
            placeholder="ظهر البطاقة (الإجابة النموذجية)..."
            className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddingCustom(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-500 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={!newFront.trim() || !newBack.trim()}
              className="px-4 py-1.5 rounded-lg bg-cyan-600 text-white text-xs font-extrabold cursor-pointer disabled:opacity-40"
            >
              إضافة البطاقة
            </button>
          </div>
        </form>
      )}

      {/* Big Centered 3D Flip Card */}
      <div
        className="w-full max-w-xl robocon-perspective cursor-pointer select-none"
        onClick={() => setFlipped((f) => !f)}
      >
        <div className={`robocon-card-inner min-h-[280px] sm:min-h-[310px] ${flipped ? 'is-flipped' : ''}`}>
          {/* FRONT: Question */}
          <div className="robocon-card-face absolute inset-0 rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 hover:border-cyan-400 p-7 sm:p-10 flex flex-col justify-between shadow-sm transition-colors">
            <div className="flex items-center justify-between text-xs font-extrabold text-cyan-700 dark:text-cyan-400">
              <span>السؤال</span>
              <span className="flex items-center gap-1 text-slate-400">
                <RotateCw className="w-4 h-4" />
                <span>اضغط للقلب</span>
              </span>
            </div>

            <div
              dir="auto"
              style={{ unicodeBidi: 'plaintext' }}
              className="my-4 text-center text-lg sm:text-2xl font-black text-slate-900 dark:text-white leading-[1.7]"
            >
              {activeCard.front}
            </div>

            <div className="text-center text-xs text-slate-400">
              {activeCard.hint ? `تلميح: ${activeCard.hint}` : 'اضغط على البطاقة لرؤية الجواب'}
            </div>
          </div>

          {/* BACK: Answer */}
          <div className="robocon-card-face robocon-card-face-back absolute inset-0 rounded-3xl bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-400 dark:border-emerald-600 p-7 sm:p-10 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              <span>الجواب</span>
              <span className="flex items-center gap-1">
                <RotateCw className="w-4 h-4" />
                <span>اضغط للرجوع</span>
              </span>
            </div>

            <div
              dir="auto"
              style={{ unicodeBidi: 'plaintext' }}
              className="my-4 text-center text-lg sm:text-2xl font-black text-emerald-950 dark:text-emerald-100 leading-[1.7]"
            >
              {activeCard.back}
            </div>

            <div className="text-center text-xs font-bold text-emerald-700 dark:text-emerald-300">
              أحسنت! قيّم تذكرك للبطاقة
            </div>
          </div>
        </div>
      </div>

      {/* Mastery + Navigation Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            setFlipped(false);
            setCurrentIdx((p) => (p - 1 + totalCards) % totalCards);
          }}
          className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>السابق</span>
        </button>

        {flipped && (
          <>
            <button
              type="button"
              onClick={() => handleMarkMastery('shaky')}
              className="px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 text-amber-800 dark:text-amber-300 text-xs font-extrabold cursor-pointer"
            >
              تحتاج مراجعة
            </button>
            <button
              type="button"
              onClick={() => handleMarkMastery('solid')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
            >
              أتقنتها (+10 XP) ✓
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => {
            setFlipped(false);
            setCurrentIdx((p) => (p + 1) % totalCards);
          }}
          className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
        >
          <span>التالي</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. KNOWUNITY QUIZ TAB (Timed Quiz + Celebration + AI Generator)
 * ========================================================================== */
interface QuizPanelProps {
  quiz: KnowunityQuiz | null;
  onAwardXp: (amount: number, masteredInc?: number, quizCompleted?: boolean) => void;
  onGenerateQuiz?: (difficulty: 'easy' | 'medium' | 'hard') => Promise<void>;
  isGenerating?: boolean;
}

const QUIZ_TOTAL_SECONDS = 5 * 60;

export const KnowunityQuizPanel: React.FC<QuizPanelProps> = ({
  quiz,
  onAwardXp,
  onGenerateQuiz,
  isGenerating = false,
}) => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(QUIZ_TOTAL_SECONDS);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  useEffect(() => {
    setCurrentIdx(0);
    setAnswers({});
    setFinished(false);
    setSecondsLeft(QUIZ_TOTAL_SECONDS);
  }, [quiz?.id]);

  useEffect(() => {
    if (!quiz || quiz.questions.length === 0 || finished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quiz, finished]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (!quiz || quiz.questions.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
        لا يوجد اختبار متاح لهذا الملخص حالياً.
      </div>
    );
  }

  const totalQs = quiz.questions.length;
  const activeQ = quiz.questions[currentIdx];
  const chosenOpt = activeQ ? answers[activeQ.id] : undefined;
  const isAnswered = chosenOpt !== undefined;

  const correctTotal = quiz.questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const scorePercent = totalQs > 0 ? Math.round((correctTotal / totalQs) * 100) : 0;
  const isHighScore = scorePercent >= 70;

  const handleChooseOption = (qId: string, optIdx: number, correctIdx: number) => {
    if (answers[qId] !== undefined || finished) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
    if (optIdx === correctIdx) {
      onAwardXp(20);
    }
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < totalQs) {
      setCurrentIdx((i) => i + 1);
    } else {
      setFinished(true);
      onAwardXp(30, 0, true);
    }
  };

  if (finished) {
    return (
      <div
        style={{ fontFamily: FONT_STACK }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-center space-y-5 shadow-xs max-w-xl mx-auto"
      >
        <div
          className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
            isHighScore ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
          }`}
        >
          <Trophy className="w-9 h-9" />
        </div>

        <div className="space-y-1.5">
          {isHighScore && <div className="text-xl font-black text-emerald-600">عمل رائع! من روبوكون</div>}
          <div className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">{scorePercent}%</div>
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300 tabular-nums">
            أجبت على {correctTotal} من {totalQs} أسئلة بشكل صحيح · الوقت المستغرق: {formatTimer(QUIZ_TOTAL_SECONDS - secondsLeft)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCurrentIdx(0);
            setAnswers({});
            setFinished(false);
            setSecondsLeft(QUIZ_TOTAL_SECONDS);
          }}
          className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>إعادة الاختبار</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4" style={{ fontFamily: FONT_STACK }}>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-extrabold tabular-nums">
        <span className="text-slate-900 dark:text-white">
          السؤال {currentIdx + 1} من {totalQs}
        </span>

        <div className="flex items-center gap-2.5">
          {onGenerateQuiz && (
            <div className="flex items-center gap-1.5">
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100"
              >
                <option value="easy">سهل</option>
                <option value="medium">متوسط</option>
                <option value="hard">وزاري / صعب</option>
              </select>
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => void onGenerateQuiz(difficulty)}
                className="px-2.5 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-950/50 border border-cyan-200 dark:border-cyan-800 text-cyan-700 dark:text-cyan-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>اختبار جديد</span>
              </button>
            </div>
          )}

          <span
            className={`flex items-center gap-1.5 ${
              secondsLeft <= 45 ? 'text-rose-600' : 'text-cyan-700 dark:text-cyan-400'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTimer(secondsLeft)}</span>
          </span>
        </div>
      </div>

      {activeQ && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 text-start shadow-xs">
          <h4
            dir="auto"
            style={{ unicodeBidi: 'plaintext' }}
            className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-relaxed"
          >
            {activeQ.question}
          </h4>

          <div className="space-y-2.5">
            {activeQ.options.map((opt, oIdx) => {
              const isCorrectOpt = oIdx === activeQ.correctIndex;
              const isPicked = chosenOpt === oIdx;
              let cls =
                'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-cyan-400 text-slate-900 dark:text-slate-100';
              if (isAnswered) {
                if (isCorrectOpt) {
                  cls = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                } else if (isPicked) {
                  cls = 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
                } else {
                  cls = 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-55 text-slate-500';
                }
              }
              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleChooseOption(activeQ.id, oIdx, activeQ.correctIndex)}
                  className={`w-full p-3.5 rounded-xl border text-sm font-bold text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${cls}`}
                >
                  <span dir="auto" style={{ unicodeBidi: 'plaintext' }}>
                    {opt}
                  </span>
                  {isAnswered && isCorrectOpt && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  {isAnswered && isPicked && !isCorrectOpt && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="space-y-3 pt-1">
              <div
                dir="auto"
                style={{ unicodeBidi: 'plaintext' }}
                className="p-3.5 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800 text-xs sm:text-sm font-bold text-cyan-950 dark:text-cyan-200 leading-relaxed"
              >
                {activeQ.explanation}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{currentIdx + 1 < totalQs ? 'السؤال التالي' : 'عرض النتيجة النهائية'}</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 5. KNOWUNITY COMMENTS TAB (Stacked Student Comments + Likes)
 * ========================================================================== */
interface CommentsPanelProps {
  comments: KnowunityComment[];
  studentName: string;
  onAddComment: (text: string) => void;
  onToggleCommentLike: (commentId: string) => void;
}

export const KnowunityCommentsPanel: React.FC<CommentsPanelProps> = ({
  comments,
  studentName,
  onAddComment,
  onToggleCommentLike,
}) => {
  const [draft, setDraft] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAddComment(draft.trim());
    setDraft('');
  };

  return (
    <div className="space-y-4" style={{ fontFamily: FONT_STACK }}>
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3"
      >
        <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
          <MessageCircle className="w-4 h-4 text-cyan-600" />
          <span>أضف تعليقك باسم {studentName}</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            dir="auto"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="اكتب تعليقك أو سؤالك للطلاب..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>نشر</span>
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {comments.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
            لا توجد تعليقات بعد. كن أول طالب يضيف تعليقاً!
          </div>
        ) : (
          comments.map((cm) => (
            <div
              key={cm.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-start justify-between gap-3 text-start"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-full bg-gradient-to-br ${cm.authorColor} text-white text-xs font-black flex items-center justify-center shrink-0`}
                >
                  {cm.authorInitials}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-extrabold text-slate-900 dark:text-white">{cm.authorName}</span>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="text-slate-500 dark:text-slate-400">{cm.createdAt}</span>
                  </div>
                  <p
                    dir="auto"
                    style={{ unicodeBidi: 'plaintext' }}
                    className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed"
                  >
                    {cm.text}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleCommentLike(cm.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer border shrink-0 transition-colors ${
                  cm.likedByMe
                    ? 'bg-cyan-600 text-white border-cyan-600'
                    : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>إعجاب</span>
                <span className="tabular-nums">({cm.likes})</span>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. KNOWUNITY STUDY PLANNER TAB
 * ========================================================================== */
interface PlannerPanelProps {
  plan: KnowunityStudyPlan | null;
  subjectHint: string;
  sourceText: string;
  language: string;
  onUpdatePlan: (plan: KnowunityStudyPlan) => void;
  onAwardXp?: (xp: number) => void;
}

export const KnowunityPlannerPanel: React.FC<PlannerPanelProps> = ({
  plan,
  subjectHint,
  sourceText,
  language,
  onUpdatePlan,
  onAwardXp,
}) => {
  const [examName, setExamName] = useState(subjectHint || 'امتحان نهاية الفصل');
  const [daysUntilExam, setDaysUntilExam] = useState(7);
  const [dailyMinutes, setDailyMinutes] = useState(45);
  const [loading, setLoading] = useState(false);

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const resp = await fetch('/api/robocon/knowunity-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'study_plan',
          examName,
          subject: subjectHint,
          daysUntilExam,
          dailyMinutes,
          sourceText: sourceText.slice(0, 6000),
          language,
        }),
      });
      const json = await resp.json();
      if (json?.data?.days) {
        onUpdatePlan({
          id: `plan_${Date.now()}`,
          planTitle: json.data.planTitle || `خطة مراجعة: ${examName}`,
          examName: json.data.examName || examName,
          examDate: new Date(Date.now() + daysUntilExam * 86400000).toISOString().split('T')[0],
          dailyMinutes: Number(json.data.dailyMinutes) || dailyMinutes,
          days: json.data.days,
          createdAt: new Date().toISOString(),
        });
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskDone = (dayNum: number, taskId: string) => {
    if (!plan) return;
    let gainedXp = false;
    const updatedDays = plan.days.map((d) => {
      if (d.dayNumber !== dayNum) return d;
      return {
        ...d,
        tasks: d.tasks.map((t) => {
          if (t.id !== taskId) return t;
          if (!t.done) gainedXp = true;
          return { ...t, done: !t.done };
        }),
      };
    });
    onUpdatePlan({ ...plan, days: updatedDays });
    if (gainedXp) onAwardXp?.(10);
  };

  return (
    <div className="space-y-4 text-start" style={{ fontFamily: FONT_STACK }}>
      <form
        onSubmit={handleGeneratePlan}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3"
      >
        <div className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Calendar className="w-4 h-4 text-cyan-600" />
          <span>إنشاء جدول وخطة مذاكرة ذكية للامتحان</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input
            type="text"
            value={examName}
            onChange={(e) => setExamName(e.target.value)}
            placeholder="اسم الامتحان أو المادة"
            className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white"
          />
          <select
            value={daysUntilExam}
            onChange={(e) => setDaysUntilExam(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
          >
            {[3, 5, 7, 10, 14].map((d) => (
              <option key={d} value={d}>
                خلال {d} أيام
              </option>
            ))}
          </select>
          <select
            value={dailyMinutes}
            onChange={(e) => setDailyMinutes(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
          >
            {[30, 45, 60, 90, 120].map((m) => (
              <option key={m} value={m}>
                {m} دقيقة / يوم
              </option>
            ))}
          </select>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>توليد الخطة اليومية</span>
          </button>
        </div>
      </form>

      {plan ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h4 className="text-base font-black text-slate-900 dark:text-white">{plan.planTitle}</h4>
            <span className="text-xs font-bold text-cyan-700 dark:text-cyan-400">
              {plan.dailyMinutes} دقيقة يومياً · {plan.days.length} أيام
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {plan.days.map((day) => (
              <div
                key={day.dayNumber}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-cyan-700 dark:text-cyan-400">{day.dateLabel}</span>
                  <span className="text-[11px] font-bold text-slate-500">{day.focusTopic}</span>
                </div>
                <div className="space-y-1.5">
                  {day.tasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleTaskDone(day.dayNumber, task.id)}
                      className={`w-full p-2.5 rounded-xl border text-xs font-bold text-start flex items-center gap-2 cursor-pointer transition-colors ${
                        task.done
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-800 dark:text-emerald-200 line-through'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${task.done ? 'text-emerald-600' : 'text-slate-400'}`} />
                      <span>{task.label}</span>
                    </button>
                  ))}
                </div>
                {day.tip && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 font-bold pt-1">💡 {day.tip}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
          اضغط "توليد الخطة اليومية" لتجهيز جدول مذاكرة شخصي حسب أيام الامتحان المتبقية.
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 7. KNOWUNITY LIBRARY TAB (Folders, Notes, Flashcards, Quizzes, Media)
 * ========================================================================== */
interface LibraryPanelProps {
  items: KnowunityLibraryItem[];
  onOpenItem: (item: KnowunityLibraryItem) => void;
  onDeleteItem: (itemId: string) => void;
}

export const KnowunityLibraryPanel: React.FC<LibraryPanelProps> = ({
  items,
  onOpenItem,
  onDeleteItem,
}) => {
  const [filterKind, setFilterKind] = useState<string>('all');

  const filtered = useMemo(() => {
    if (filterKind === 'all') return items;
    return items.filter((i) => i.kind === filterKind);
  }, [items, filterKind]);

  return (
    <div className="space-y-4 text-start" style={{ fontFamily: FONT_STACK }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: `الكل (${items.length})` },
            { id: 'note', label: 'الملخصات' },
            { id: 'flashcards', label: 'البطاقات' },
            { id: 'quiz', label: 'الاختبارات' },
            { id: 'extracted_media', label: 'فيديو وصوت مستخرج' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterKind(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                filterKind === f.id
                  ? 'bg-cyan-600 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
          لا توجد عناصر محفوظة ضمن هذا التصنيف بعد.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-cyan-700 dark:text-cyan-400">
                  <span>{item.subject}</span>
                  <span className="text-slate-400">{item.folder}</span>
                </div>
                <h5 className="text-sm font-black text-slate-900 dark:text-white line-clamp-1">{item.title}</h5>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{item.previewText}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onOpenItem(item)}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-extrabold cursor-pointer"
                >
                  فتح للدراسة
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 8. INTEGRATED META.NY STUDY TOOLS PANEL INSIDE ROBOCON
 * ========================================================================== */
interface SiteToolsPanelProps {
  sourceText: string;
  selectedLanguage: string;
  onSendToTutor?: (text: string) => void;
}

export const KnowunitySiteToolsPanel: React.FC<SiteToolsPanelProps> = ({
  sourceText,
  selectedLanguage,
  onSendToTutor,
}) => {
  const [toolAction, setToolAction] = useState<'solve' | 'translate' | 'research' | 'questions'>('solve');
  const [input, setInput] = useState(sourceText || '');
  const [targetLang, setTargetLang] = useState('العربية');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (sourceText && !input.trim()) {
      setInput(sourceText);
    }
  }, [sourceText]);

  const handleRunTool = async () => {
    const content = input.trim();
    if (!content) return;
    setLoading(true);
    setOutput('');
    try {
      const resp = await fetch('/api/robocon/knowunity-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'site_tool',
          toolAction,
          sourceText: content,
          targetLang,
          language: selectedLanguage,
          count: 10,
        }),
      });
      const json = await resp.json();
      setOutput(String(json?.data?.output || 'لم يتم إنتاج مخرجات.'));
    } catch {
      setOutput('تعذر الاتصال بالخدمة حالياً.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 text-start" style={{ fontFamily: FONT_STACK }}>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'solve', label: 'حل المسائل خطوة بخطوة' },
            { id: 'translate', label: 'ترجمة أكاديمية دقيقة' },
            { id: 'research', label: 'بحث وتقرير منظم' },
            { id: 'questions', label: 'توليد أسئلة وأجوبة' },
          ].map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => setToolAction(tool.id as typeof toolAction)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                toolAction === tool.id
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
              }`}
            >
              {tool.label}
            </button>
          ))}
        </div>

        {toolAction === 'translate' && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">اللغة المستهدفة:</span>
            <input
              type="text"
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            />
          </div>
        )}

        <textarea
          dir="auto"
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="ألصق نص السؤال أو الفقرة أو المسألة هنا..."
          className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
        />

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            disabled={loading || !input.trim()}
            onClick={() => void handleRunTool()}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>تشغيل الأداة الآن</span>
          </button>
        </div>
      </div>

      {output && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">النتيجة الجاهزة</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(output);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>
              <button
                type="button"
                onClick={() => triggerBlobDownload(buildWordDocBlob({ title: 'Meta.Ny RoboCon', content: output }), 'robocon-result.doc')}
                className="px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs font-bold cursor-pointer"
              >
                Word
              </button>
              {onSendToTutor && (
                <button
                  type="button"
                  onClick={() => onSendToTutor(`اشرح لي هذه النتيجة على السبورة خطوة بخطوة:\n${output.slice(0, 1800)}`)}
                  className="px-3 py-1 rounded-lg bg-cyan-600 text-white text-xs font-bold cursor-pointer"
                >
                  اشرحها بالسبورة 3D
                </button>
              )}
            </div>
          </div>
          <div
            dir="auto"
            style={{ unicodeBidi: 'plaintext' }}
            className="text-sm leading-[1.85] text-slate-800 dark:text-slate-100 whitespace-pre-wrap"
          >
            {output}
          </div>
        </div>
      )}
    </div>
  );
};
