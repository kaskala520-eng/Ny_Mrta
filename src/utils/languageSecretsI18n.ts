import { WORLD_LANGUAGES, WorldLanguageOption, isRtlLangCode } from './clientTranslator';
import { LanguageSentence } from '../types/languageSecrets';
import {
  BUILTIN_UI_TRANSLATIONS,
  StaticSecretsUiBundle,
} from './languageSecretsTranslations';

export function getWorldLanguageOption(code: string): WorldLanguageOption {
  const clean = String(code || '').trim();
  return (
    WORLD_LANGUAGES.find((l) => l.code.toLowerCase() === clean.toLowerCase()) || {
      code: clean || 'en',
      labelAr: clean || 'English',
      nativeName: clean || 'English',
      rtl: isRtlLangCode(clean),
    }
  );
}

const displayNamesCache = new Map<string, Intl.DisplayNames | null>();

function getIntlLanguageName(code: string, inLocale: string): string | null {
  try {
    const key = inLocale || 'en';
    let dn = displayNamesCache.get(key);
    if (dn === undefined) {
      if (typeof Intl !== 'undefined' && typeof (Intl as any).DisplayNames === 'function') {
        dn = new Intl.DisplayNames([key], { type: 'language' });
      } else {
        dn = null;
      }
      displayNamesCache.set(key, dn);
    }
    if (!dn) return null;
    const out = dn.of(code);
    return out && out.toLowerCase() !== code.toLowerCase() ? out : null;
  } catch {
    return null;
  }
}

export function formatWorldLanguageOptionLabel(
  lang: WorldLanguageOption,
  displayLangCode: string
): string {
  const cleanDisplay = String(displayLangCode || 'ar').trim();
  if (cleanDisplay === 'ar') {
    return lang.nativeName === lang.labelAr
      ? lang.nativeName
      : `${lang.nativeName} — ${lang.labelAr}`;
  }
  const localized = getIntlLanguageName(lang.code, cleanDisplay);
  if (localized && localized.toLowerCase() !== lang.nativeName.toLowerCase()) {
    return `${lang.nativeName} — ${localized}`;
  }
  return lang.nativeName;
}

const BCP47_MAP: Record<string, string> = {
  ar: 'ar-SA',
  en: 'en-US',
  fr: 'fr-FR',
  it: 'it-IT',
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-TW',
  de: 'de-DE',
  ru: 'ru-RU',
  ja: 'ja-JP',
  ko: 'ko-KR',
  hi: 'hi-IN',
  el: 'el-GR',
  es: 'es-ES',
  pt: 'pt-PT',
  tr: 'tr-TR',
  fa: 'fa-IR',
  ku: 'ku-IQ',
  ur: 'ur-PK',
  nl: 'nl-NL',
  pl: 'pl-PL',
  sv: 'sv-SE',
  no: 'nb-NO',
  da: 'da-DK',
  fi: 'fi-FI',
  uk: 'uk-UA',
  cs: 'cs-CZ',
  ro: 'ro-RO',
  hu: 'hu-HU',
  id: 'id-ID',
  ms: 'ms-MY',
  th: 'th-TH',
  vi: 'vi-VN',
  bn: 'bn-BD',
  ta: 'ta-IN',
  he: 'he-IL',
  sw: 'sw-KE',
  az: 'az-AZ',
  bg: 'bg-BG',
  sr: 'sr-RS',
  hr: 'hr-HR',
  sk: 'sk-SK',
  tl: 'fil-PH',
};

export function getSpeechSynthesisLangTag(langCode: string): string {
  const clean = String(langCode || 'en').trim();
  return BCP47_MAP[clean] || `${clean}-${clean.toUpperCase()}`;
}

export interface SecretsUiText {
  isNativeRtl: boolean;
  title: string;
  nativeLangTpl: string;
  targetLangTpl: string;
  nativeLangLabel: string;
  targetLangLabel: string;
  swapLangsTip: string;
  domainsTab: string;
  numbersTab: string;
  suggestTab: string;
  voiceLabTab: string;
  favoritesTab: string;
  meaningTpl: string;
  phoneticTpl: string;
  meaningLabel: string;
  phoneticLabel: string;
  tipLabel: string;
  grammarLabel: string;
  listenClear: string;
  listenSlow: string;
  replay: string;
  stop: string;
  recordScore: string;
  evaluating: string;
  markDone: string;
  doneLabel: string;
  sentenceOfDay: string;
  allLevels: string;
  savedLevelLabel: string;
  adaptingBannerTpl: string;
  adaptingBanner: string;
  addDomainBtn: string;
  searchHeading: string;
  searchPlaceholderTpl: string;
  searchPlaceholder: string;
  aiPracticeBtn: string;
  startQuizBtn: string;
  backToDomains: string;
  backToPhrases: string;
  quizTitle: string;
  nextQuestion: string;
  checkAnswer: string;
  finishQuiz: string;
  playFullDialogue: string;
  stopDialogue: string;
  allSections: string;
  questionBadge: string;
  answerBadge: string;
  altAnswerBadge: string;
  showMoreBtn: string;
  loadingMoreText: string;
  unlimitedBadge: string;
  translateNowBtn: string;
  suggestThisBtn: string;
  newNumberBtn: string;
  convertNumberBtn: string;
  levelsLabel: string;
  lockedLevelHint: string;
  certificatesBtn: string;
  levelProgressLabel: string;
  unlockedBanner: string;
  targetLevelLabel: string;
  phrasesWord: string;
  domainsWord: string;
  totalWord: string;
  shownWord: string;
  inDomainWord: string;
  inLevelShort: string;
  heroHeadingTpl: string;
  heroDesc: string;
  translatingSavingText: string;
  searchResultsAllLevelsTpl: string;
  translatingQueryWaitTpl: string;
  searchTapGenerateTpl: string;
  smartSearchSuccessTpl: string;
  smartSearchError: string;
  noFavoritesYet: string;
  aiSearchResultsTitle: string;
  aiSearchResultsSubtitle: string;
  voiceLabDescTpl: string;
  stopAnalyzeBtn: string;
  startRecordingBtn: string;
  uploadAudioBtn: string;
  detectedInAudioLabel: string;
  naturalEverydayLabel: string;
  formalAltLabel: string;
  micNotSupported: string;
  micRecordingNotSupported: string;
  micAllowAccess: string;
  recordingTooShort: string;
  audioTooLarge: string;
  failedAnalyzeAudio: string;
  pronunciationScoreLabel: string;
  detectedSpeechLabel: string;
  failedPronEval: string;
  cancelBtn: string;
  createDomainPlaceholder: string;
  generatingDomainBtn: string;
  createDomainBtn: string;
  removeDomainTitle: string;
  failedCreateDomain: string;
  goToNextLevelTpl: string;
  lockedLevelMsgTpl: string;
  onlyThisLevelTpl: string;
  allLevelsCountTpl: string;
  domainsGridHeadingTpl: string;
  numbersCardDescTpl: string;
  savedInThisLevelWord: string;
  savedNumbersHeadingTpl: string;
  enterValidNumberErr: string;
  failedConvertNumberErr: string;
  failedNextNumberErr: string;
  numberPronScoreLabel: string;
  numbersHeaderDescTpl: string;
  suggestHeaderDescTpl: string;
  yourSentenceTpl: string;
  suggestPlaceholder: string;
  failedTranslateSentenceErr: string;
  failedSubmitSuggestionErr: string;
  suggestSuccessTitleTpl: string;
  suggestSuccessDesc: string;
  classifiedDomainLabel: string;
  newDomainAutoCreated: string;
  anyLevelTooltip: string;
  certsSubtitle: string;
  awardedToTpl: string;
  masteredPhrasesWord: string;
  backToAllBadgesBtn: string;
  printCertBtn: string;
  viewCertBtn: string;
  defaultLearnerName: string;
  quizTapWordsHint: string;
  quizWordOrderPromptTpl: string;
  quizMultiChoicePromptTpl: string;
  tierAll: string;
  tierAllInside: string;
  tierZero: string;
  tierBeginner: string;
  tierIntermediate: string;
  tierAdvanced: string;
  speakerQuestion: string;
  speakerAnswer: string;
  speakerAltAnswer: string;
  adaptingDailyText: string;
  adaptingCategoryErrDefault: string;
  loadMoreErrDefault: string;
  adaptingInterfaceText: string;
  levelPrefix: string;
  levelOrdinals: string[];
  levelNumberTpl: string;
  completionBadgeTpl: string;
  certificateTitleTpl: string;
  levelSubtitles: Record<number, string>;
  infiniteLevelSubtitleTpl: string;
}

export function formatUiTpl(
  template: string,
  vars: Record<string, string | number>
): string {
  let out = String(template || '');
  for (const [k, v] of Object.entries(vars)) {
    out = out.split(`{${k}}`).join(String(v));
  }
  return out;
}

export function getLocalizedLevelTitleFromUi(
  ui: SecretsUiText,
  levelNumber: number
): string {
  const n = Math.max(1, Math.floor(Number(levelNumber) || 1));
  if (Array.isArray(ui.levelOrdinals) && ui.levelOrdinals[n]) {
    return ui.levelOrdinals[n];
  }
  return formatUiTpl(ui.levelNumberTpl || 'Level {n}', { n });
}

export function getLocalizedLevelSubtitleFromUi(
  ui: SecretsUiText,
  levelNumber: number
): string {
  const n = Math.max(1, Math.floor(Number(levelNumber) || 1));
  if (ui.levelSubtitles && ui.levelSubtitles[n]) {
    return ui.levelSubtitles[n];
  }
  return formatUiTpl(ui.infiniteLevelSubtitleTpl || 'Stage {n}', { n });
}

export function getLocalizedTierLabel(
  ui: SecretsUiText,
  tier: string
): string {
  switch (tier) {
    case 'zero':
      return ui.tierZero;
    case 'beginner':
      return ui.tierBeginner;
    case 'intermediate':
      return ui.tierIntermediate;
    case 'advanced':
      return ui.tierAdvanced;
    default:
      return ui.tierAll;
  }
}

export function hasBuiltinSecretsUiTranslation(nativeLang: string): boolean {
  const clean = String(nativeLang || '').trim();
  return Boolean(BUILTIN_UI_TRANSLATIONS[clean]);
}

export function getEnglishUiTemplateForTranslation(): Record<string, string> {
  const en = BUILTIN_UI_TRANSLATIONS.en;
  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(en)) {
    if (typeof v === 'string') {
      flat[k] = v;
    }
  }
  for (let i = 1; i <= 10; i++) {
    if (en.levelSubtitles[i]) {
      flat[`levelSub_${i}`] = en.levelSubtitles[i];
    }
  }
  return flat;
}

export function getSecretsUiText(
  nativeLang: string,
  targetLang: string,
  dynamicOverride?: Record<string, string> | null
): SecretsUiText {
  const nLang = getWorldLanguageOption(nativeLang);
  const tLang = getWorldLanguageOption(targetLang);
  const isNativeRtl = isRtlLangCode(nativeLang);
  const nativeLocalizedName =
    nativeLang === 'ar'
      ? nLang.nativeName
      : getIntlLanguageName(nativeLang, nativeLang) || nLang.nativeName;
  const targetLocalizedName =
    nativeLang === 'ar'
      ? tLang.labelAr || tLang.nativeName
      : getIntlLanguageName(targetLang, nativeLang) || tLang.nativeName;

  const baseBundle: StaticSecretsUiBundle =
    BUILTIN_UI_TRANSLATIONS[nativeLang] ||
    (BUILTIN_UI_TRANSLATIONS[nativeLang.split('-')[0]] && nativeLang !== 'zh-TW'
      ? BUILTIN_UI_TRANSLATIONS[nativeLang.split('-')[0]]
      : BUILTIN_UI_TRANSLATIONS.en);

  const mergedBundle: StaticSecretsUiBundle = {
    ...baseBundle,
    levelSubtitles: { ...baseBundle.levelSubtitles },
  };

  if (dynamicOverride && typeof dynamicOverride === 'object' && !BUILTIN_UI_TRANSLATIONS[nativeLang]) {
    for (const [k, val] of Object.entries(dynamicOverride)) {
      if (typeof val !== 'string' || !val.trim()) continue;
      if (k.startsWith('levelSub_')) {
        const lvl = Number(k.replace('levelSub_', ''));
        if (lvl >= 1 && lvl <= 10) {
          mergedBundle.levelSubtitles[lvl] = val;
        }
      } else if (k in mergedBundle && typeof (mergedBundle as any)[k] === 'string') {
        (mergedBundle as any)[k] = val;
      }
    }
  }

  const vars = {
    nativeName: nativeLocalizedName,
    targetName: targetLocalizedName,
  };

  return {
    isNativeRtl,
    ...mergedBundle,
    nativeLangLabel: formatUiTpl(mergedBundle.nativeLangTpl, vars),
    targetLangLabel: formatUiTpl(mergedBundle.targetLangTpl, vars),
    meaningLabel: formatUiTpl(mergedBundle.meaningTpl, vars),
    phoneticLabel: formatUiTpl(mergedBundle.phoneticTpl, vars),
    adaptingBanner: formatUiTpl(mergedBundle.adaptingBannerTpl, vars),
    searchPlaceholder: formatUiTpl(mergedBundle.searchPlaceholderTpl, vars),
  };
}

const ADAPTED_PACK_PREFIX = 'metany_lang_pack_v2_';
const ADAPTED_UI_PREFIX = 'metany_lang_ui_v1_';

export function readAdaptedPackCache(
  nativeLang: string,
  targetLang: string,
  categoryId: string
): LanguageSentence[] | null {
  try {
    const raw = localStorage.getItem(`${ADAPTED_PACK_PREFIX}${nativeLang}_${targetLang}_${categoryId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function writeAdaptedPackCache(
  nativeLang: string,
  targetLang: string,
  categoryId: string,
  sentences: LanguageSentence[]
): void {
  try {
    localStorage.setItem(
      `${ADAPTED_PACK_PREFIX}${nativeLang}_${targetLang}_${categoryId}`,
      JSON.stringify(sentences)
    );
  } catch {
    // ignore storage quota limit
  }
}

export function readAdaptedMetaCache(
  nativeLang: string
): Record<string, { title: string; subtitle: string }> | null {
  try {
    const raw = localStorage.getItem(`${ADAPTED_PACK_PREFIX}meta_${nativeLang}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function writeAdaptedMetaCache(
  nativeLang: string,
  meta: Record<string, { title: string; subtitle: string }>
): void {
  try {
    localStorage.setItem(`${ADAPTED_PACK_PREFIX}meta_${nativeLang}`, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

export function readAdaptedUiCache(nativeLang: string): Record<string, string> | null {
  try {
    const raw = localStorage.getItem(`${ADAPTED_UI_PREFIX}${nativeLang}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function writeAdaptedUiCache(nativeLang: string, uiMap: Record<string, string>): void {
  try {
    localStorage.setItem(`${ADAPTED_UI_PREFIX}${nativeLang}`, JSON.stringify(uiMap));
  } catch {
    // ignore
  }
}
