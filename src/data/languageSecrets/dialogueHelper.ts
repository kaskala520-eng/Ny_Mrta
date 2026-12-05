import { DialogueTurn, LanguageSentence } from '../../types/languageSecrets';

export type TurnTuple = [
  english: string,
  arabicMeaning: string,
  arabicPhonetic: string,
  pronunciationTip: string,
  spellingAndGrammar: string
];

export type DialogueCompanion = [counterpart: TurnTuple, altAnswer: TurnTuple];

function makeTurn(
  parentId: string,
  idx: number,
  role: DialogueTurn['role'],
  speakerLabelAr: string,
  speakerLabelEn: string,
  t: TurnTuple
): DialogueTurn {
  return {
    id: `${parentId}_t${idx + 1}`,
    role,
    speakerLabelAr,
    speakerLabelEn,
    english: t[0],
    arabicMeaning: t[1],
    arabicPhonetic: t[2],
    pronunciationTip: t[3],
    spellingAndGrammar: t[4],
  };
}

export function attachDialogues(
  sentences: LanguageSentence[],
  companionMap: Record<string, DialogueCompanion>,
  speakerLabels?: {
    qAr?: string;
    qEn?: string;
    aAr?: string;
    aEn?: string;
    altAr?: string;
    altEn?: string;
  }
): LanguageSentence[] {
  const qAr = speakerLabels?.qAr || 'السؤال / الموقف';
  const qEn = speakerLabels?.qEn || 'Question / Prompt';
  const aAr = speakerLabels?.aAr || 'الإجابة الأساسية';
  const aEn = speakerLabels?.aEn || 'Answer';
  const altAr = speakerLabels?.altAr || 'إجابة بديلة أخرى';
  const altEn = speakerLabels?.altEn || 'Alternative Reply';

  return sentences.map((s) => {
    if (s.dialogue && s.dialogue.length >= 2) return s;
    const pair = companionMap[s.id];
    if (!pair) return s;

    const baseTuple: TurnTuple = [
      s.english,
      s.arabicMeaning,
      s.arabicPhonetic,
      s.pronunciationTip,
      s.spellingAndGrammar,
    ];

    const isBaseQuestion = s.english.trim().endsWith('?');
    const qTuple = isBaseQuestion ? baseTuple : pair[0];
    const aTuple = isBaseQuestion ? pair[0] : baseTuple;
    const altTuple = pair[1];

    return {
      ...s,
      dialogue: [
        makeTurn(s.id, 0, 'question', qAr, qEn, qTuple),
        makeTurn(s.id, 1, 'answer', aAr, aEn, aTuple),
        makeTurn(s.id, 2, 'alt_answer', altAr, altEn, altTuple),
      ],
    };
  });
}
