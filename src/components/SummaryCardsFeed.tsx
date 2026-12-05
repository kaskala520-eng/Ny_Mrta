import React, { useMemo, useState } from 'react';
import { BookOpen, Bot, Heart, Layers, ListChecks } from 'lucide-react';
import {
  KNOWUNITY_SUMMARY_CARDS,
  KnowunitySummaryCardFeedItem,
} from '../utils/roboconKnowunityTypes';
import { useLanguage } from '../i18n/LanguageContext';

interface SummaryCardsFeedProps {
  onOpenSummaryCard: (card: KnowunitySummaryCardFeedItem) => void;
  likedIds?: string[];
  completedIds?: string[];
}

export const SummaryCardsFeed: React.FC<SummaryCardsFeedProps> = ({
  onOpenSummaryCard,
  likedIds = [],
  completedIds = [],
}) => {
  const { isRTL } = useLanguage();
  const [selectedSubject, setSelectedSubject] = useState<string>('__ALL__');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const subjects = useMemo(() => {
    const uniq = Array.from(new Set(KNOWUNITY_SUMMARY_CARDS.map((c) => c.subject)));
    return ['__ALL__', ...uniq];
  }, []);

  const visibleCards = useMemo(() => {
    if (selectedSubject === '__ALL__') return KNOWUNITY_SUMMARY_CARDS;
    return KNOWUNITY_SUMMARY_CARDS.filter((c) => c.subject === selectedSubject);
  }, [selectedSubject]);

  return (
    <section
      aria-label={isRTL ? 'ملخصات الطلاب والمهام داخل روبوكون' : 'Study Summary Cards'}
      className="my-7 space-y-4"
    >
      {/* Header + Functional Subject Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span>
              {isRTL
                ? 'كارتات الملخصات الدراسية — اضغط لفتحها داخل روبوكون'
                : 'Study Summaries — Open inside RoboCon'}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {isRTL
              ? 'ملخص كامل، 5 مهام تفاعلية، بطاقات تقليب، اختبار مؤقت، وتعليقات في نافذة واحدة'
              : 'Full notes, 5 interactive missions, flip cards, timed quiz & comments in one window'}
          </p>
        </div>

        {/* Functional Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl overflow-x-auto shrink-0">
          {subjects.map((sub) => {
            const active = selectedSubject === sub;
            const label = sub === '__ALL__' ? (isRTL ? 'الكل' : 'All') : sub;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubject(sub)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-cyan-700 dark:text-cyan-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary Cards Grid (or clean preserved section state when no starter cards remain) */}
      {visibleCards.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleCards.map((card) => {
            const isLiked = likedIds.includes(card.id);
            const isDone = completedIds.includes(card.id);
            const likesTotal = card.likesCount + (isLiked ? 1 : 0);

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onOpenSummaryCard(card)}
                className="group text-start rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-500 dark:hover:border-cyan-500 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  {/* Card Cover Image */}
                  <div className="relative aspect-video bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    {!brokenImages[card.id] ? (
                      <img
                        src={card.coverImage}
                        alt={card.title}
                        referrerPolicy="no-referrer"
                        onError={() => setBrokenImages((prev) => ({ ...prev, [card.id]: true }))}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-cyan-600/20 to-blue-600/20 flex items-center justify-center text-cyan-700 dark:text-cyan-300">
                        <BookOpen className="w-8 h-8" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute bottom-2 start-3 end-3 flex items-center justify-between text-[11px] font-bold text-white">
                      <span>{card.subject}</span>
                      {isDone && (
                        <span className="text-emerald-300">
                          {isRTL ? 'تم الإتمام ✓' : 'Completed ✓'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="flex items-center gap-1">
                        <ListChecks className="w-3.5 h-3.5 text-cyan-600" />
                        {isRTL ? '5 مهام' : '5 Missions'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-violet-600" />
                        {card.deckData.cards.length} {isRTL ? 'بطاقات' : 'Cards'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1">
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'text-rose-500 fill-current' : ''}`} />
                        {likesTotal}
                      </span>
                    </div>

                    <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition-colors">
                      {card.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {card.shortDesc}
                    </p>
                  </div>
                </div>

                {/* Card Author & Open CTA Footer */}
                <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-full bg-gradient-to-br ${card.authorColor} text-white text-[10px] font-black flex items-center justify-center shrink-0`}
                    >
                      {card.authorInitials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                        {card.authorName}
                      </div>
                    </div>
                  </div>

                  <span className="text-xs font-black text-cyan-700 dark:text-cyan-400 flex items-center gap-1 shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                    <span>{isRTL ? 'فتح بروبوكون' : 'Open in RoboCon'}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-start">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                {isRTL
                  ? 'قسم خارطات الملخصات الدراسية جاهز لملخصاتك الخاصة'
                  : 'Study Summaries section is ready for your own summaries'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isRTL
                  ? 'يمكنك إنشاء خارطة ملخصات وبطاقات واختبارات مخصصة لأي مادة عبر المعلم روبوكون.'
                  : 'Create custom study maps, flashcards, and quizzes for any subject via RoboCon.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
