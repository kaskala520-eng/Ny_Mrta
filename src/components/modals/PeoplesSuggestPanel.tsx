import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { WORLD_LANGUAGES } from '../../utils/clientTranslator';
import {
  SecretsUiText,
  formatUiTpl,
  formatWorldLanguageOptionLabel,
  getLocalizedLevelTitleFromUi,
  getSecretsUiText,
  getWorldLanguageOption,
} from '../../utils/languageSecretsI18n';
import { LanguageSentence, LibrarySubmission } from '../../types/languageSecrets';
import { auth, submitPeoplesTongueToFirestore } from '../../firebase';
import { pushAdminNotification } from '../../utils/adminTracking';

interface PeoplesSuggestPanelProps {
  nativeLang: string;
  targetLang: string;
  ui?: SecretsUiText;
  activeLevelNumber?: number;
  userId: string;
  authorName: string;
  getLocalizedCategoryTitle?: (catId: string, fallbackAr?: string, fallbackEn?: string) => string;
  onSubmissionCreated: (sub: LibrarySubmission, assignedCategory: any) => void;
  renderSentenceCard: (sentence: LanguageSentence, badge?: string) => React.ReactNode;
}

export const PeoplesSuggestPanel: React.FC<PeoplesSuggestPanelProps> = ({
  nativeLang,
  targetLang: defaultTargetLang,
  ui: uiProp,
  activeLevelNumber = 1,
  userId,
  authorName,
  getLocalizedCategoryTitle,
  onSubmissionCreated,
  renderSentenceCard,
}) => {
  const [chosenTargetLang, setChosenTargetLang] = useState<string>(defaultTargetLang);
  const [targetLevelNumber, setTargetLevelNumber] = useState<number>(Math.max(1, activeLevelNumber || 1));

  useEffect(() => {
    setChosenTargetLang(defaultTargetLang);
  }, [defaultTargetLang]);

  useEffect(() => {
    setTargetLevelNumber(Math.max(1, activeLevelNumber || 1));
  }, [activeLevelNumber]);

  const ui = uiProp || getSecretsUiText(nativeLang, chosenTargetLang);
  const nativeSpec = getWorldLanguageOption(nativeLang);
  const targetSpec = getWorldLanguageOption(chosenTargetLang);
  const targetLevelTitle = getLocalizedLevelTitleFromUi(ui, targetLevelNumber);

  const [nativeText, setNativeText] = useState<string>('');
  const [translating, setTranslating] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [draftResult, setDraftResult] = useState<{
    draft: LanguageSentence;
    assignedCategory: any;
  } | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<{
    categoryTitle: string;
    levelTitle: string;
    english: string;
  } | null>(null);

  // Clear old-language draft or status notice immediately when language pair changes
  useEffect(() => {
    setDraftResult(null);
    setSubmittedNotice(null);
    setErrorText(null);
  }, [nativeLang, defaultTargetLang]);

  const resolveAssignedCategoryTitle = (assignedCategory: any): string => {
    if (!assignedCategory) return '';
    if (getLocalizedCategoryTitle && assignedCategory.id) {
      return getLocalizedCategoryTitle(
        assignedCategory.id,
        assignedCategory.titleAr,
        assignedCategory.titleEn
      );
    }
    if (nativeLang === 'ar') return assignedCategory.titleAr || assignedCategory.titleEn || '';
    return assignedCategory.titleEn || assignedCategory.titleAr || '';
  };

  const handleTranslateDraft = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = nativeText.trim();
    if (!clean) return;
    setTranslating(true);
    setErrorText(null);
    setSubmittedNotice(null);
    try {
      const res = await fetch('/api/language-secrets/translate-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nativeText: clean,
          nativeLang,
          targetLang: chosenTargetLang,
          levelNumber: targetLevelNumber,
          userId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data.draft) {
        throw new Error(data?.error || ui.failedTranslateSentenceErr);
      }
      setDraftResult({
        draft: data.draft,
        assignedCategory: data.assignedCategory,
      });
    } catch (err: any) {
      setErrorText(err?.message || ui.failedTranslateSentenceErr);
    } finally {
      setTranslating(false);
    }
  };

  const handleSuggestSubmit = async () => {
    const clean = nativeText.trim();
    if (!clean && !draftResult?.draft) return;
    setSubmitting(true);
    setErrorText(null);
    try {
      const res = await fetch('/api/language-secrets/suggest-sentence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nativeText: clean,
          draft: draftResult?.draft,
          assignedCategory: draftResult?.assignedCategory,
          nativeLang,
          targetLang: chosenTargetLang,
          levelNumber: targetLevelNumber,
          userId,
          authorName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data.submission) {
        throw new Error(data?.error || ui.failedSubmitSuggestionErr);
      }

      const submission: LibrarySubmission = data.submission;
      const assignedCat = data.assignedCategory;
      const finalLevelNumber = submission.levelNumber || targetLevelNumber;
      const finalLevelTitle = getLocalizedLevelTitleFromUi(ui, finalLevelNumber);

      // Mirror into Firestore if user is verified & signed in
      if (auth.currentUser?.emailVerified) {
        void submitPeoplesTongueToFirestore({
          id: submission.id,
          authorName: submission.authorName,
          categoryId: submission.categoryId,
          sectionId: submission.sectionId,
          level: submission.level,
          levelNumber: finalLevelNumber,
          nativeLang: submission.nativeLang,
          targetLang: submission.targetLang,
          english: submission.english,
          arabicMeaning: submission.arabicMeaning,
          arabicPhonetic: submission.arabicPhonetic,
          pronunciationTip: submission.pronunciationTip,
          spellingAndGrammar: submission.spellingAndGrammar,
          dialogueJson: submission.dialogue ? JSON.stringify(submission.dialogue) : undefined,
          categoryTitleAr: submission.categoryTitleAr,
          categoryTitleEn: submission.categoryTitleEn,
          status: 'pending',
          source: 'suggest',
        });
      }

      // Trigger Admin alert notification badge
      pushAdminNotification({
        id: `notif_sug_${submission.id}`,
        type: 'new_order',
        title: `اقتراح جملة (${finalLevelTitle} · ${assignedCat?.titleAr || submission.categoryId})`,
        message: `${authorName}: "${submission.arabicMeaning}" -> "${submission.english}"`,
        userName: authorName,
        command: 'peoples_tongue_suggest',
        timestamp: new Date().toISOString(),
      });

      onSubmissionCreated(submission, assignedCat);

      const catTitle = resolveAssignedCategoryTitle(assignedCat) || submission.categoryId;
      setSubmittedNotice({
        categoryTitle: catTitle,
        levelTitle: finalLevelTitle,
        english: submission.english,
      });
      setNativeText('');
      setDraftResult(null);
    } catch (err: any) {
      setErrorText(err?.message || ui.failedSubmitSuggestionErr);
    } finally {
      setSubmitting(false);
    }
  };

  const suggestTargetLabel = formatUiTpl(ui.targetLangTpl, {
    targetName: targetSpec.nativeName,
    nativeName: nativeSpec.nativeName,
  });

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <form
        onSubmit={(e) => void handleTranslateDraft(e)}
        className="rounded-2xl bg-slate-900 text-white border border-slate-800 p-5 sm:p-6 shadow-lg space-y-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-black mb-1">{ui.suggestTab}</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {formatUiTpl(ui.suggestHeaderDescTpl, { nativeName: nativeSpec.nativeName })}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              {formatUiTpl(ui.yourSentenceTpl, { nativeName: nativeSpec.nativeName })}
            </label>
            <textarea
              rows={2}
              data-testid="peoples-suggest-input"
              value={nativeText}
              onChange={(e) => setNativeText(e.target.value)}
              placeholder={ui.suggestPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              {suggestTargetLabel}
            </label>
            <select
              value={chosenTargetLang}
              onChange={(e) => {
                setChosenTargetLang(e.target.value);
                setDraftResult(null);
              }}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-800 border border-white/20 text-xs sm:text-sm font-bold text-white focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              {WORLD_LANGUAGES.map((lang) => (
                <option key={`sug-tgt-${lang.code}`} value={lang.code}>
                  {formatWorldLanguageOptionLabel(lang, nativeLang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              {ui.targetLevelLabel}
            </label>
            <div className="flex gap-1.5">
              <select
                data-testid="peoples-suggest-level-select"
                value={targetLevelNumber <= 15 ? targetLevelNumber : 15}
                onChange={(e) => {
                  setTargetLevelNumber(Math.max(1, Number(e.target.value) || 1));
                  setDraftResult(null);
                }}
                className="flex-1 min-h-[44px] px-2.5 py-2 rounded-xl bg-slate-800 border border-white/20 text-xs font-bold text-white focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {Array.from({ length: 15 }, (_, idx) => idx + 1).map((lvl) => (
                  <option key={`sug-lvl-${lvl}`} value={lvl}>
                    {getLocalizedLevelTitleFromUi(ui, lvl)}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={9999}
                data-testid="peoples-suggest-level-input"
                value={targetLevelNumber}
                onChange={(e) => {
                  const val = Math.max(1, Math.floor(Number(e.target.value) || 1));
                  setTargetLevelNumber(val);
                  setDraftResult(null);
                }}
                title={ui.anyLevelTooltip}
                className="w-16 min-h-[44px] px-2 py-2 rounded-xl bg-slate-800 border border-amber-400/50 text-xs font-black text-amber-300 text-center tabular-nums focus:outline-none focus:border-amber-300"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="submit"
            disabled={translating || !nativeText.trim()}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs sm:text-sm font-black flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            {translating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            <span>{ui.translateNowBtn}</span>
          </button>

          {draftResult && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSuggestSubmit()}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-black flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>{ui.suggestThisBtn}</span>
            </button>
          )}
        </div>

        {errorText && (
          <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-4 py-2.5 text-xs font-bold text-rose-200">
            {errorText}
          </div>
        )}
      </form>

      {submittedNotice && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 p-4 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm">
            <div className="font-black text-emerald-900 dark:text-emerald-200">
              {formatUiTpl(ui.suggestSuccessTitleTpl, {
                levelTitle: submittedNotice.levelTitle,
                categoryTitle: submittedNotice.categoryTitle,
              })}
            </div>
            <p className="text-emerald-800 dark:text-emerald-300 font-medium">
              {ui.suggestSuccessDesc}
            </p>
          </div>
        </div>
      )}

      {draftResult && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 text-xs sm:text-sm font-bold">
            <span className="text-slate-700 dark:text-slate-200">
              {ui.classifiedDomainLabel}{' '}
              <span className="text-indigo-600 dark:text-indigo-400 font-black">
                {targetLevelTitle}
              </span>{' '}
              ·{' '}
              <span className="text-blue-600 dark:text-blue-400 font-black">
                {resolveAssignedCategoryTitle(draftResult.assignedCategory)}
              </span>
              {draftResult.assignedCategory?.isNew && (
                <span className="text-amber-600 dark:text-amber-400">
                  {' '}
                  · {ui.newDomainAutoCreated}
                </span>
              )}
            </span>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSuggestSubmit()}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{ui.suggestThisBtn}</span>
            </button>
          </div>

          {renderSentenceCard(
            draftResult.draft,
            `${targetLevelTitle} · ${targetSpec.nativeName} · ${resolveAssignedCategoryTitle(
              draftResult.assignedCategory
            )}`
          )}
        </div>
      )}
    </div>
  );
};
