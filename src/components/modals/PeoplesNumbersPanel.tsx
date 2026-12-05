import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  Hash,
  Loader2,
  Mic,
  Pause,
  Play,
  Plus,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import {
  LanguageSentence,
  NumberTranslationResult,
  PronunciationFeedback,
} from '../../types/languageSecrets';
import {
  SecretsUiText,
  formatUiTpl,
  getLocalizedLevelTitleFromUi,
  getSecretsUiText,
  getWorldLanguageOption,
} from '../../utils/languageSecretsI18n';

interface PeoplesNumbersPanelProps {
  nativeLang: string;
  targetLang: string;
  ui?: SecretsUiText;
  userId: string;
  activeLevelNumber: number;
  unlockedMaxLevel: number;
  onChangeLevelNumber?: (levelNumber: number) => void;
  numbersFeed: NumberTranslationResult[];
  onNumberSaved: (result: NumberTranslationResult) => void;
  onSpeakText: (id: string, text: string, slow?: boolean) => Promise<void>;
  speakingId: string | null;
  speakingMode: 'normal' | 'slow' | null;
  onStartRecording: (sentence: LanguageSentence) => Promise<void>;
  recordingId: string | null;
  evaluatingId: string | null;
  recordingSeconds: number;
  pronunciationFeedbackMap: Record<string, PronunciationFeedback>;
  pronunciationScores: Record<string, number>;
  renderSentenceCard: (sentence: LanguageSentence, badge?: string) => React.ReactNode;
}

const QUICK_NUMBERS = ['7', '42', '350', '1995', '250000', '1000000000', '3.1415'];

export const PeoplesNumbersPanel: React.FC<PeoplesNumbersPanelProps> = ({
  nativeLang,
  targetLang,
  ui: uiProp,
  userId,
  activeLevelNumber,
  unlockedMaxLevel,
  onChangeLevelNumber,
  numbersFeed,
  onNumberSaved,
  onSpeakText,
  speakingId,
  speakingMode,
  onStartRecording,
  recordingId,
  evaluatingId,
  recordingSeconds,
  pronunciationFeedbackMap,
  pronunciationScores,
  renderSentenceCard,
}) => {
  const ui = uiProp || getSecretsUiText(nativeLang, targetLang);
  const nativeSpec = getWorldLanguageOption(nativeLang);
  const targetSpec = getWorldLanguageOption(targetLang);
  const isTargetRtl = Boolean(targetSpec.rtl);

  const [selectedLevelNumber, setSelectedLevelNumber] = useState<number>(
    Math.max(1, activeLevelNumber || 1)
  );
  useEffect(() => {
    setSelectedLevelNumber(Math.max(1, activeLevelNumber || 1));
  }, [activeLevelNumber]);

  const activeLevelTitle = getLocalizedLevelTitleFromUi(ui, selectedLevelNumber);

  const [numberInput, setNumberInput] = useState<string>('2026');
  const [activeResult, setActiveResult] = useState<NumberTranslationResult | null>(
    () =>
      numbersFeed.find(
        (n) =>
          n.nativeLang === nativeLang &&
          n.targetLang === targetLang &&
          (n.levelNumber || 1) === Math.max(1, activeLevelNumber || 1)
      ) ||
      numbersFeed.find((n) => n.nativeLang === nativeLang && n.targetLang === targetLang) ||
      null
  );
  const [loadingConvert, setLoadingConvert] = useState<boolean>(false);
  const [loadingNext, setLoadingNext] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const lastPairSigRef = useRef<string>(`${nativeLang}::${targetLang}`);

  const handleConvertNumber = useCallback(
    async (rawVal?: string, overrideLangs?: { native: string; target: string }) => {
      const nLang = overrideLangs?.native || nativeLang;
      const tLang = overrideLangs?.target || targetLang;
      const clean = String(rawVal ?? numberInput)
        .replace(/[,_\s]+/g, '')
        .trim();
      if (!clean || !/^-?\d+(\.\d+)?$/.test(clean)) {
        setErrorText(ui.enterValidNumberErr);
        return;
      }

      setLoadingConvert(true);
      setErrorText(null);
      try {
        const res = await fetch('/api/language-secrets/number-translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            numberInput: clean,
            nativeLang: nLang,
            targetLang: tLang,
            levelNumber: selectedLevelNumber,
            userId,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.success || !data.result) {
          throw new Error(data?.error || ui.failedConvertNumberErr);
        }
        setActiveResult(data.result);
        onNumberSaved(data.result);
      } catch (err: any) {
        setErrorText(err?.message || ui.failedConvertNumberErr);
      } finally {
        setLoadingConvert(false);
      }
    },
    [
      nativeLang,
      targetLang,
      numberInput,
      selectedLevelNumber,
      userId,
      ui.enterValidNumberErr,
      ui.failedConvertNumberErr,
      onNumberSaved,
    ]
  );

  // Immediately adapt active number result whenever nativeLang or targetLang changes (no old-language leftover)
  useEffect(() => {
    const sig = `${nativeLang}::${targetLang}`;
    if (lastPairSigRef.current === sig && activeResult && activeResult.nativeLang === nativeLang && activeResult.targetLang === targetLang) {
      return;
    }
    lastPairSigRef.current = sig;
    setErrorText(null);

    const exactMatch =
      numbersFeed.find(
        (n) =>
          n.nativeLang === nativeLang &&
          n.targetLang === targetLang &&
          n.numberInput === numberInput.trim()
      ) ||
      numbersFeed.find((n) => n.nativeLang === nativeLang && n.targetLang === targetLang) ||
      null;

    if (exactMatch) {
      setActiveResult(exactMatch);
      return;
    }

    setActiveResult(null);
    if (/^-?\d+(\.\d+)?$/.test(numberInput.trim())) {
      void handleConvertNumber(numberInput.trim(), { native: nativeLang, target: targetLang });
    }
  }, [nativeLang, targetLang, numbersFeed, numberInput, activeResult, handleConvertNumber]);

  const handleGenerateNextNumber = async () => {
    setLoadingNext(true);
    setErrorText(null);
    try {
      const existingNumbers = numbersFeed
        .filter((n) => (n.levelNumber || 1) === selectedLevelNumber)
        .map((n) => n.numberInput);
      const res = await fetch('/api/language-secrets/number-next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nativeLang,
          targetLang,
          levelNumber: selectedLevelNumber,
          existingNumbers,
          userId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data.result) {
        throw new Error(data?.error || ui.failedNextNumberErr);
      }
      setNumberInput(data.result.numberInput);
      setActiveResult(data.result);
      onNumberSaved(data.result);
    } catch (err: any) {
      setErrorText(err?.message || ui.failedNextNumberErr);
    } finally {
      setLoadingNext(false);
    }
  };

  const validActiveResult =
    activeResult &&
    activeResult.nativeLang === nativeLang &&
    activeResult.targetLang === targetLang
      ? activeResult
      : null;

  const numAudioId = validActiveResult ? `num_word_${validActiveResult.id}` : '';
  const numBestScore = validActiveResult ? pronunciationScores[numAudioId] : undefined;
  const numFeedback = validActiveResult ? pronunciationFeedbackMap[numAudioId] : undefined;
  const isPlayingNormal = Boolean(validActiveResult && speakingId === numAudioId && speakingMode === 'normal');
  const isPlayingSlow = Boolean(validActiveResult && speakingId === numAudioId && speakingMode === 'slow');
  const isRecording = Boolean(validActiveResult && recordingId === numAudioId);
  const isEvaluating = Boolean(validActiveResult && evaluatingId === numAudioId);

  const visibleFeed = numbersFeed.filter(
    (n) =>
      n.nativeLang === nativeLang &&
      n.targetLang === targetLang &&
      (!validActiveResult || n.id !== validActiveResult.id)
  );
  const maxSelectableLevel = Math.max(1, unlockedMaxLevel || 1, selectedLevelNumber);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Numbers Input Header */}
      <div className="rounded-2xl bg-slate-900 text-white border border-slate-800 p-5 sm:p-6 shadow-lg space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 flex items-center justify-center shrink-0">
              <Hash className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black mb-1">
                {ui.numbersTab} · {activeLevelTitle} · {ui.unlimitedBadge}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {formatUiTpl(ui.numbersHeaderDescTpl, {
                  targetName: targetSpec.nativeName,
                  nativeName: nativeSpec.nativeName,
                  levelTitle: activeLevelTitle,
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={ui.targetLevelLabel}
              value={selectedLevelNumber}
              onChange={(e) => {
                const nextLvl = Math.max(1, Number(e.target.value) || 1);
                setSelectedLevelNumber(nextLvl);
                onChangeLevelNumber?.(nextLvl);
              }}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-800 border border-white/20 text-xs font-extrabold text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              {Array.from({ length: maxSelectableLevel }, (_, idx) => idx + 1).map((lvlNum) => (
                <option key={`num-lvl-${lvlNum}`} value={lvlNum}>
                  {getLocalizedLevelTitleFromUi(ui, lvlNum)}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={loadingNext}
              onClick={() => void handleGenerateNextNumber()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-black flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {loadingNext ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{ui.newNumberBtn}</span>
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleConvertNumber();
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            inputMode="decimal"
            dir="ltr"
            data-testid="peoples-number-input"
            value={numberInput}
            onChange={(e) => setNumberInput(e.target.value)}
            placeholder="0, 42, 1250000, 999999999999..."
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-base font-extrabold text-white placeholder:text-slate-400 tabular-nums focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={loadingConvert}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            {loadingConvert ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>{ui.convertNumberBtn}</span>
          </button>
        </form>

        {/* Quick-Pick Number Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_NUMBERS.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => {
                setNumberInput(num);
                void handleConvertNumber(num);
              }}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold tabular-nums text-slate-200 cursor-pointer transition-colors"
            >
              {num}
            </button>
          ))}
        </div>

        {errorText && (
          <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-4 py-2.5 text-xs font-bold text-rose-200">
            {errorText}
          </div>
        )}
      </div>

      {/* Active Number Lesson Card */}
      {validActiveResult && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-500 dark:text-slate-400">
                <span className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400 tabular-nums" dir="ltr">
                  {validActiveResult.numberInput}
                </span>
                <span>·</span>
                <span className="text-indigo-600 dark:text-indigo-400">
                  {getLocalizedLevelTitleFromUi(ui, validActiveResult.levelNumber || selectedLevelNumber)}
                </span>
                <span>·</span>
                <span>{targetSpec.nativeName}</span>
              </div>
              {typeof numBestScore === 'number' && (
                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {numBestScore} / 10
                </span>
              )}
            </div>

            <div
              dir={isTargetRtl ? 'rtl' : 'ltr'}
              className={`${
                isTargetRtl ? 'text-right' : 'text-left'
              } text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-snug`}
            >
              {validActiveResult.wordsTarget}
            </div>

            <div className="text-sm sm:text-base font-bold text-slate-700 dark:text-slate-200">
              {validActiveResult.meaningNative}
            </div>

            <div className="rounded-xl bg-sky-50/80 dark:bg-sky-950/35 border border-sky-200/80 dark:border-sky-800/60 px-3.5 py-2.5">
              <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300 mb-0.5">
                {ui.phoneticLabel}
              </div>
              <div className="text-sm sm:text-base font-extrabold text-sky-950 dark:text-sky-100 leading-relaxed">
                {validActiveResult.phoneticNative}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 px-3 py-2.5">
                <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 mb-0.5">
                  {ui.tipLabel}
                </div>
                <p className="text-xs font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
                  {validActiveResult.pronunciationTip}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 px-3 py-2.5">
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
                  {ui.grammarLabel}
                </div>
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {validActiveResult.grammarNote}
                </p>
              </div>
            </div>

            {/* Number Audio & Mic Controls */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => void onSpeakText(numAudioId, validActiveResult.wordsTarget, false)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isPlayingNormal
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                }`}
              >
                {isPlayingNormal ? <Pause className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isPlayingNormal ? ui.stop : ui.listenClear}</span>
              </button>

              <button
                type="button"
                onClick={() => void onSpeakText(numAudioId, validActiveResult.wordsTarget, true)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isPlayingSlow
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {isPlayingSlow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{ui.listenSlow}</span>
              </button>

              <button
                type="button"
                disabled={isEvaluating}
                onClick={() =>
                  void onStartRecording({
                    id: numAudioId,
                    categoryId: 'basics',
                    level: 'intermediate',
                    english: validActiveResult.wordsTarget,
                    arabicMeaning: validActiveResult.meaningNative,
                    arabicPhonetic: validActiveResult.phoneticNative,
                    pronunciationTip: validActiveResult.pronunciationTip,
                    spellingAndGrammar: validActiveResult.grammarNote,
                  })
                }
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ms-auto ${
                  isRecording
                    ? 'bg-rose-600 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-60'
                }`}
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{ui.evaluating}</span>
                  </>
                ) : isRecording ? (
                  <>
                    <Square className="w-3 h-3 fill-current" />
                    <span className="tabular-nums">
                      {ui.stop} ({recordingSeconds}s)
                    </span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    <span>{ui.recordScore}</span>
                  </>
                )}
              </button>
            </div>

            {numFeedback && (
              <div className="rounded-xl bg-emerald-50/85 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-black text-emerald-700 dark:text-emerald-300">
                  <span className="flex items-center gap-1.5">
                    <Award className="w-4 h-4" />
                    <span>{ui.numberPronScoreLabel}</span>
                  </span>
                  <span className="tabular-nums">{numFeedback.score} / 10</span>
                </div>
                <p className="text-slate-700 dark:text-slate-200">{numFeedback.overallFeedback}</p>
              </div>
            )}
          </div>

          {/* Everyday Life Q&A Dialogue Using This Number */}
          {validActiveResult.sentence &&
            renderSentenceCard(
              validActiveResult.sentence,
              `${ui.numbersTab} · ${getLocalizedLevelTitleFromUi(
                ui,
                validActiveResult.levelNumber || selectedLevelNumber
              )} · ${validActiveResult.numberInput}`
            )}
        </div>
      )}

      {/* Permanent Saved Numbers History for Active Language Pair */}
      {visibleFeed.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-sm font-black text-slate-800 dark:text-slate-200">
            {formatUiTpl(ui.savedNumbersHeadingTpl, { count: visibleFeed.length })}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleFeed.slice(0, 24).map((item) => {
              const itemLevelTitle = getLocalizedLevelTitleFromUi(ui, item.levelNumber || 1);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setNumberInput(item.numberInput);
                    setActiveResult(item);
                  }}
                  className="text-start rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 p-3.5 transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-blue-600 dark:text-blue-400 tabular-nums" dir="ltr">
                      {item.numberInput}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {itemLevelTitle} · {getWorldLanguageOption(item.targetLang).nativeName}
                    </span>
                  </div>
                  <div className="text-sm font-black text-slate-900 dark:text-white line-clamp-1">
                    {item.wordsTarget}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                    {item.phoneticNative}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
