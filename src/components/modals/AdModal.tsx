import React, { useState, useEffect, useRef } from 'react';
import { Crown, CheckCircle2, Clock, Lock, ExternalLink, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { trackLocalAdEvent } from '../AdPlatformManager';

export const AD_DURATION_SECONDS = 3;
const AD_DURATION_MS = AD_DURATION_SECONDS * 1000;
const GOOGLE_AD_PLACEHOLDER_COMMENT =
  '<!-- هنا إعلان كوكل - يظهر قبل كل مهمة لمدة 3 ثواني لجميع المستخدمين غير المعفيين -->';

interface AdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdCompleted: () => void;
  onOpenVIP: () => void;
  adPlatformEnabled?: boolean;
  providerLabel?: string;
  directLinkUrl?: string;
}

function formatSecondsMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const AdModal: React.FC<AdModalProps> = ({
  isOpen,
  onClose,
  onAdCompleted,
  onOpenVIP,
  adPlatformEnabled = false,
  providerLabel,
  directLinkUrl,
}) => {
  const { isRTL } = useLanguage();
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const hasTriggeredCompleteRef = useRef(false);
  const onAdCompletedRef = useRef(onAdCompleted);
  onAdCompletedRef.current = onAdCompleted;

  useEffect(() => {
    if (!isOpen) {
      setElapsedMs(0);
      setIsCompleted(false);
      hasTriggeredCompleteRef.current = false;
      return;
    }

    setElapsedMs(0);
    setIsCompleted(false);
    hasTriggeredCompleteRef.current = false;

    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const nextElapsed = Math.min(AD_DURATION_MS, Date.now() - startedAt);
      setElapsedMs(nextElapsed);
      if (nextElapsed >= AD_DURATION_MS) {
        window.clearInterval(interval);
        setIsCompleted(true);
      }
    }, 80);

    return () => window.clearInterval(interval);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isCompleted || hasTriggeredCompleteRef.current) return;
    hasTriggeredCompleteRef.current = true;
    const finishTimeout = window.setTimeout(() => {
      onAdCompletedRef.current();
    }, 150);
    return () => window.clearTimeout(finishTimeout);
  }, [isOpen, isCompleted]);

  if (!isOpen) return null;

  const remainingMs = Math.max(0, AD_DURATION_MS - elapsedMs);
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const elapsedSeconds = AD_DURATION_SECONDS - secondsLeft;
  const progressPct = Math.min(
    100,
    Math.max(0, Math.round((elapsedMs / AD_DURATION_MS) * 100))
  );

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[90] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        className={`bg-white dark:bg-slate-900 rounded-3xl w-full max-w-xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden ${
          isRTL ? 'text-right' : 'text-left'
        } transition-colors`}
      >
        {/* Top Bar */}
        <div className="px-5 py-4 bg-slate-900 dark:bg-slate-950 text-white flex items-center justify-between gap-3 border-b border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold truncate">
              {isRTL
                ? 'إعلان قبل تنفيذ المهمة (3 ثواني)'
                : 'Pre-Task Ad (3 Seconds)'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenVIP}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black transition-colors cursor-pointer whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5 fill-slate-950" />
              <span>{isRTL ? 'بدون إعلانات - اشترك' : 'Go Ad-Free'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              title={isRTL ? 'إلغاء المهمة' : 'Cancel Task'}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-6 space-y-5">
          {/* Explanation Header */}
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {isRTL
                ? 'إعلان سريع لمدة 3 ثواني قبل كل مهمة'
                : 'Quick 3-second ad before each task'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {isRTL
                ? 'لا يمكن تخطي الإعلان. فور انتهاء الـ 3 ثواني سيتم تنفيذ مهمتك تلقائياً.'
                : 'This ad cannot be skipped. Once the 3 seconds finish, your task will run automatically.'}
            </p>
          </div>

          {/* Dedicated Progress Bar Section */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-100">
                <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>
                  {isCompleted
                    ? isRTL
                      ? 'اكتمل الإعلان! جاري تنفيذ مهمتك الآن...'
                      : 'Ad finished! Executing your task...'
                    : isRTL
                    ? `باقي ${secondsLeft} ثانية حتى ينتهي ويتم تنفيذ مهمتك`
                    : `${secondsLeft}s remaining until your task runs`}
                </span>
              </span>

              <span className="font-mono tabular-nums text-blue-700 dark:text-blue-300">
                {formatSecondsMMSS(elapsedSeconds)} / {formatSecondsMMSS(AD_DURATION_SECONDS)} · {progressPct}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              className="w-full h-3.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden border border-slate-300/60 dark:border-slate-600"
            >
              <div
                className={`h-full rounded-full transition-all duration-100 ease-linear ${
                  isCompleted
                    ? 'bg-emerald-500'
                    : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>
                {isRTL
                  ? 'لا يمكن التخطي قبل انتهاء العد التنازلي'
                  : 'Skipping is disabled during the countdown'}
              </span>
              <span className="font-mono tabular-nums font-bold">
                {isRTL ? `المتبقي: ${formatSecondsMMSS(secondsLeft)}` : `Left: ${formatSecondsMMSS(secondsLeft)}`}
              </span>
            </div>
          </div>

          {/* Empty Google Ad Slot with Exact Comment */}
          <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/60 min-h-[210px] flex flex-col items-center justify-center p-5 text-center space-y-3">
            {/* هنا إعلان كوكل - يظهر قبل كل مهمة لمدة 3 ثواني لجميع المستخدمين غير المعفيين */}
            <div
              data-google-ad-slot="metany-per-task-3s"
              className="w-full"
              dangerouslySetInnerHTML={{ __html: GOOGLE_AD_PLACEHOLDER_COMMENT }}
            />

            {adPlatformEnabled && directLinkUrl ? (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {providerLabel || 'Google Ads'}
                </p>
                <a
                  href={directLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackLocalAdEvent('direct_link_click')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                >
                  <span>{isRTL ? 'زيارة الرابط الإعلاني' : 'Open Sponsored Link'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : null}
          </div>

          {/* Bottom Status / Cancel or Auto-Execute Action */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
            {isCompleted ? (
              <button
                type="button"
                onClick={onAdCompleted}
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isRTL ? 'اكتمل الإعلان! تنفيذ المهمة الآن' : 'Ad Complete! Execute Task'}</span>
              </button>
            ) : (
              <div className="flex-1 py-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700 tabular-nums">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  {isRTL
                    ? `بانتظار انتهاء الإعلان (${formatSecondsMMSS(secondsLeft)})...`
                    : `Waiting for ad to finish (${formatSecondsMMSS(secondsLeft)})...`}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {isRTL ? 'إلغاء المهمة' : 'Cancel Task'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
