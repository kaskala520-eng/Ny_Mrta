import React, { useState } from 'react';
import {
  Crown,
  X,
  Check,
  ShieldCheck,
  Sparkles,
  Calendar,
  Clock,
  Tv,
  AlertCircle,
} from 'lucide-react';

export const ROBOCON_AD_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes exactly
export const ROBOCON_AD_DURATION_SEC = 3; // 3 seconds strictly

export const STORAGE_KEY_IS_SUBSCRIBED = 'isSubscribed';
export const STORAGE_KEY_SUB_END_DATE = 'subscriptionEndDate';
export const STORAGE_KEY_SUB_TYPE = 'subscriptionType';
export const STORAGE_KEY_LAST_AD_TIME = 'robocon_last_ad_timestamp';

export interface RoboConSubPlan {
  id: 'daily' | 'weekly' | 'monthly' | 'yearly';
  typeName: string;
  priceText: string;
  priceUsd: number;
  durationLabel: string;
  durationMs: number;
  bestValue?: boolean;
}

export const ROBOCON_SUB_PLANS: RoboConSubPlan[] = [
  {
    id: 'daily',
    typeName: 'اشتراك يومي',
    priceText: '2 دولار',
    priceUsd: 2,
    durationLabel: 'لمدة 24 ساعة',
    durationMs: 24 * 60 * 60 * 1000,
  },
  {
    id: 'weekly',
    typeName: 'اشتراك أسبوعي',
    priceText: '7 دولار',
    priceUsd: 7,
    durationLabel: 'لمدة 7 أيام',
    durationMs: 7 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'monthly',
    typeName: 'اشتراك شهري',
    priceText: '30 دولار',
    priceUsd: 30,
    durationLabel: 'لمدة 30 يوم',
    durationMs: 30 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'yearly',
    typeName: 'اشتراك سنوي',
    priceText: '200 دولار',
    priceUsd: 200,
    durationLabel: 'لمدة 365 يوم',
    durationMs: 365 * 24 * 60 * 60 * 1000,
    bestValue: true,
  },
];

export interface RoboConSubscriptionState {
  isSubscribed: boolean;
  subscriptionEndDate: string;
  subscriptionType: string;
  didExpireJustNow: boolean;
}

export function formatRoboConEndDate(isoOrDate: string): string {
  if (!isoOrDate) return '';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getRemainingSubscriptionLabel(endDateIso: string): {
  daysLeft: number;
  hoursLeft: number;
  label: string;
} {
  if (!endDateIso) {
    return { daysLeft: 0, hoursLeft: 0, label: 'منتهي' };
  }
  const diffMs = Math.max(0, new Date(endDateIso).getTime() - Date.now());
  const totalHours = Math.ceil(diffMs / (1000 * 60 * 60));
  const daysLeft = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const remHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (diffMs <= 0) {
    return { daysLeft: 0, hoursLeft: 0, label: 'منتهي' };
  }
  if (daysLeft === 0) {
    return { daysLeft: 0, hoursLeft: totalHours, label: `${Math.max(1, totalHours)} ساعة متبقية` };
  }
  return {
    daysLeft,
    hoursLeft: remHours,
    label:
      remHours > 0
        ? `${daysLeft} يوم و ${remHours} ساعة متبقية`
        : `${daysLeft} يوم متبقي`,
  };
}

export function readRoboConSubscriptionState(): RoboConSubscriptionState {
  if (typeof window === 'undefined') {
    return {
      isSubscribed: false,
      subscriptionEndDate: '',
      subscriptionType: '',
      didExpireJustNow: false,
    };
  }

  const rawFlag = localStorage.getItem(STORAGE_KEY_IS_SUBSCRIBED) === 'true';
  const endDate = localStorage.getItem(STORAGE_KEY_SUB_END_DATE) || '';
  const subType = localStorage.getItem(STORAGE_KEY_SUB_TYPE) || '';

  if (rawFlag && endDate) {
    const endMs = new Date(endDate).getTime();
    if (Number.isFinite(endMs) && Date.now() >= endMs) {
      localStorage.setItem(STORAGE_KEY_IS_SUBSCRIBED, 'false');
      return {
        isSubscribed: false,
        subscriptionEndDate: endDate,
        subscriptionType: subType,
        didExpireJustNow: true,
      };
    }
    if (Number.isFinite(endMs) && Date.now() < endMs) {
      return {
        isSubscribed: true,
        subscriptionEndDate: endDate,
        subscriptionType: subType,
        didExpireJustNow: false,
      };
    }
  }

  return {
    isSubscribed: false,
    subscriptionEndDate: endDate,
    subscriptionType: subType,
    didExpireJustNow: false,
  };
}

export function activateRoboConSubscription(plan: RoboConSubPlan): RoboConSubscriptionState {
  const endDateIso = new Date(Date.now() + plan.durationMs).toISOString();
  localStorage.setItem(STORAGE_KEY_IS_SUBSCRIBED, 'true');
  localStorage.setItem(STORAGE_KEY_SUB_END_DATE, endDateIso);
  localStorage.setItem(STORAGE_KEY_SUB_TYPE, plan.typeName);
  return {
    isSubscribed: true,
    subscriptionEndDate: endDateIso,
    subscriptionType: plan.typeName,
    didExpireJustNow: false,
  };
}

/**
 * Lightweight 3-second overlay ad window floating cleanly above chat/whiteboard without navigation or reload
 */
export const RoboConMiniAdOverlay: React.FC<{
  countdown: number;
  onClickSubscribe: () => void;
}> = ({ countdown, onClickSubscribe }) => {
  const safeCount = Math.max(1, Math.min(3, countdown));
  const pct = ((ROBOCON_AD_DURATION_SEC - safeCount + 1) / ROBOCON_AD_DURATION_SEC) * 100;

  return (
    <div
      dir="rtl"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[80] w-[92vw] max-w-md rounded-2xl bg-slate-950 text-white border-2 border-cyan-400/70 shadow-2xl shadow-cyan-950/70 overflow-hidden pointer-events-auto"
    >
      {/* Top 3-second slim progress indicator */}
      <div className="h-1.5 w-full bg-slate-800">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 to-amber-400 transition-all duration-700"
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>

      <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center shrink-0 text-cyan-300">
            <Tv className="w-5 h-5" />
          </div>
          <div className="min-w-0 text-start">
            <div className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
              <span>إعلان قصير (3 ثواني)</span>
              <span className="text-slate-400">·</span>
              <span>سيكمل روبوكون فوراً</span>
            </div>
            <p className="text-xs sm:text-sm font-extrabold text-white truncate">
              ادرس مع روبوكون بدون إعلانات — اشترك في باقة VIP الآن
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClickSubscribe}
            className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black cursor-pointer whitespace-nowrap transition-colors"
          >
            إلغاء الإعلانات
          </button>

          <div
            className="w-9 h-9 rounded-xl bg-cyan-500 text-slate-950 font-black text-base flex items-center justify-center shadow-md tabular-nums"
            aria-label={`العد التنازلي ${safeCount}`}
          >
            {safeCount}
          </div>
        </div>
      </div>

      <div className="px-4 pb-2.5 text-[11px] text-slate-300 flex items-center justify-between">
        <span>العد التنازلي: 3... 2... 1... ({safeCount})</span>
        <span className="text-cyan-300 font-bold">المحادثة والسبورة محفوظة</span>
      </div>
    </div>
  );
};

/**
 * Subscription Plans & Active VIP Management Modal inside RoboCon
 */
export const RoboConSubscriptionModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  subState: RoboConSubscriptionState;
  expiredPrompt: boolean;
  onActivatePlan: (plan: RoboConSubPlan) => void;
}> = ({ isOpen, onClose, subState, expiredPrompt, onActivatePlan }) => {
  const [selectedPlan, setSelectedPlan] = useState<RoboConSubPlan>(ROBOCON_SUB_PLANS[3]);
  const [showManagePlans, setShowManagePlans] = useState<boolean>(false);

  if (!isOpen) return null;

  const remaining = getRemainingSubscriptionLabel(subState.subscriptionEndDate);
  const formattedEnd = formatRoboConEndDate(subState.subscriptionEndDate);

  const handleConfirmSubscribe = (plan: RoboConSubPlan) => {
    onActivatePlan(plan);
    setShowManagePlans(false);
    onClose();
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[85] bg-slate-950/75 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl border border-cyan-500/40 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#091c47] via-[#0f3175] to-[#1346a3] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/50 flex items-center justify-center">
              <Crown className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black">
                {subState.isSubscribed && !showManagePlans
                  ? 'إدارة اشتراكي VIP - روبوكون'
                  : 'اشترك مع روبوكون - بدون إعلانات'}
              </h3>
              <p className="text-xs text-blue-100">
                اختر الباقة المناسبة لإزالة جميع الإعلانات فوراً والحفاظ على جلستك التعليمية
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          {/* Expired Subscription Notice */}
          {expiredPrompt && !subState.isSubscribed && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-400 text-amber-950 dark:text-amber-100 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm font-extrabold">
                انتهى اشتراكك، هل تريد التجديد لإلغاء الإعلانات؟
              </div>
            </div>
          )}

          {/* Active VIP Subscription Management View */}
          {subState.isSubscribed && !showManagePlans ? (
            <div className="space-y-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-cyan-50 dark:from-emerald-950/40 dark:to-cyan-950/40 border-2 border-emerald-400/60 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black">
                    <ShieldCheck className="w-4 h-4" />
                    <span>مشترك VIP - بدون إعلانات</span>
                  </span>
                  <span className="text-xs font-extrabold text-emerald-800 dark:text-emerald-200">
                    {subState.subscriptionType || 'باقة فعالة'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2.5">
                    <Clock className="w-5 h-5 text-cyan-600 shrink-0" />
                    <div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                        الوقت المتبقي من اشتراكك
                      </div>
                      <div className="text-sm font-black text-slate-900 dark:text-white">
                        {remaining.label}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2.5">
                    <Calendar className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                        تاريخ انتهاء الاشتراك
                      </div>
                      <div className="text-sm font-black text-slate-900 dark:text-white">
                        ينتهي في {formattedEnd}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-emerald-900 dark:text-emerald-200 font-bold">
                  ✓ مؤقت الإعلانات متوقف نهائياً ولن يظهر لك أي إعلان حتى نهاية اشتراكك.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowManagePlans(true)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
                >
                  تغيير أو تمديد الباقة
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold cursor-pointer"
                >
                  متابعة الدراسة مع روبوكون
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 4 Exact Subscription Packages */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ROBOCON_SUB_PLANS.map((plan) => {
                  const isSelected = selectedPlan.id === plan.id;
                  return (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedPlan(plan)}
                      className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-cyan-500 bg-cyan-50/70 dark:bg-cyan-950/40 shadow-md'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-cyan-400'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                              {plan.typeName}
                            </h4>
                            {plan.bestValue && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black inline-flex items-center gap-1">
                                <Sparkles className="w-3 h-3" />
                                <span>الأفضل قيمة</span>
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-bold text-slate-500 dark:text-slate-300 mt-0.5">
                            {plan.durationLabel}
                          </div>
                        </div>

                        <div className="text-end">
                          <div className="text-lg font-black text-blue-700 dark:text-cyan-300">
                            {plan.priceText}
                          </div>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1 pt-2 border-t border-slate-200/80 dark:border-slate-700/70">
                        <div className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>بدون إعلانات نهائياً حتى نهاية الاشتراك</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>يحفظ المحادثة والسبورة ولا يقطع صوت روبوكون</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConfirmSubscribe(plan);
                        }}
                        className={`mt-3 w-full py-2 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                          plan.bestValue
                            ? 'bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        اشترك الآن ({plan.priceText})
                      </button>
                    </div>
                  );
                })}
              </div>

              {subState.isSubscribed && showManagePlans && (
                <button
                  type="button"
                  onClick={() => setShowManagePlans(false)}
                  className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                >
                  ← العودة إلى تفاصيل اشتراكي الحالي
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
