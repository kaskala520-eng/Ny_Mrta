import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Crown,
  Check,
  AlertTriangle,
  Tv,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CreditCard,
  RefreshCw,
} from 'lucide-react';
import { SubscriptionPlanId, User } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';

export interface SubscriptionPlanSpec {
  id: SubscriptionPlanId;
  titleAr: string;
  priceUsd: number;
  priceLabelAr: string;
  durationDays: number;
  durationLabelAr: string;
  featuresAr: string[];
  badgeAr?: string;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlanSpec[] = [
  {
    id: 'daily',
    titleAr: 'الباقة اليومية',
    priceUsd: 2,
    priceLabelAr: '2 دولار',
    durationDays: 1,
    durationLabelAr: 'يوم واحد',
    featuresAr: [
      'استخدام كامل لمدة 24 ساعة',
      'بدون إعلانات',
      'طلبات بدون حدود',
    ],
  },
  {
    id: 'monthly',
    titleAr: 'الباقة الشهرية',
    priceUsd: 30,
    priceLabelAr: '30 دولار',
    durationDays: 30,
    durationLabelAr: '30 يوم',
    featuresAr: [
      'استخدام كامل لمدة شهر',
      'بدون إعلانات',
      'طلبات بدون حدود',
    ],
  },
  {
    id: 'yearly',
    titleAr: 'الباقة السنوية',
    priceUsd: 150,
    priceLabelAr: '150 دولار',
    durationDays: 365,
    durationLabelAr: '365 يوم',
    badgeAr: 'الأفضل قيمة',
    featuresAr: [
      'استخدام كامل لمدة سنة',
      'بدون إعلانات',
      'طلبات بدون حدود',
      'أفضل قيمة',
    ],
  },
  {
    id: 'lifetime',
    titleAr: 'باقة مدى الحياة',
    priceUsd: 299,
    priceLabelAr: '299 دولار',
    durationDays: 36500,
    durationLabelAr: 'مدى الحياة',
    badgeAr: 'الأكثر توفيراً',
    featuresAr: [
      'اشتراك دائم بدون انتهاء',
      'إلغاء الإعلانات للأبد في خانة التفاعل والموقع',
      'طلبات وأوامر غير محدودة',
      'دفعة واحدة فقط مدى الحياة',
    ],
  },
];

interface SubscriptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onUpgradeVIP: (plan: SubscriptionPlanSpec) => void;
  onUseFreeWithAds: () => void;
  initialOpenCheckoutForRenew?: boolean;
}

const NO_AUTO_RENEW_NOTICE_LINES = [
  'تنبيه مهم قبل الاشتراك:',
  'اشتراكك لا يتجدد تلقائياً.',
  'عند انتهاء مدة اشتراكك (يومي / شهري / سنوي)، سيتوقف الاشتراك تلقائياً ولن يتم سحب أي مبلغ من بطاقتك.',
  'إذا أردت الاستمرار، يمكنك تجديد اشتراكك يدوياً من هنا في أي وقت.',
];

const NoAutoRenewWarningBox: React.FC = () => (
  <div
    dir="rtl"
    className="p-4 sm:p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-400 dark:border-amber-600/80 text-amber-950 dark:text-amber-100 text-right space-y-1.5"
  >
    <div className="flex items-start gap-2.5">
      <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
      <div className="text-xs sm:text-sm leading-relaxed space-y-1">
        <p className="font-black text-amber-950 dark:text-amber-100">
          {NO_AUTO_RENEW_NOTICE_LINES[0]}
        </p>
        <p className="font-bold">{NO_AUTO_RENEW_NOTICE_LINES[1]}</p>
        <p className="font-medium">{NO_AUTO_RENEW_NOTICE_LINES[2]}</p>
        <p className="font-medium">{NO_AUTO_RENEW_NOTICE_LINES[3]}</p>
      </div>
    </div>
  </div>
);

export const SubscriptionsModal: React.FC<SubscriptionsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpgradeVIP,
  onUseFreeWithAds,
  initialOpenCheckoutForRenew = false,
}) => {
  const { isRTL } = useLanguage();
  const [step, setStep] = useState<'plans' | 'checkout'>('plans');
  const [selectedPlanId, setSelectedPlanId] = useState<SubscriptionPlanId>('yearly');
  const [isManualRenewal, setIsManualRenewal] = useState(false);
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [formError, setFormError] = useState('');
  const [processing, setProcessing] = useState(false);
  const plansSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setStep('plans');
      setFormError('');
      setProcessing(false);
      setIsManualRenewal(false);
      return;
    }

    if (initialOpenCheckoutForRenew) {
      const targetPlan =
        currentUser?.lastExpiredPlan || currentUser?.vipPlan || 'monthly';
      setSelectedPlanId(targetPlan);
      setIsManualRenewal(true);
      setStep('checkout');
    } else {
      setStep('plans');
      setIsManualRenewal(false);
    }
  }, [isOpen, initialOpenCheckoutForRenew, currentUser?.lastExpiredPlan, currentUser?.vipPlan]);

  if (!isOpen) return null;

  const activePlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) || SUBSCRIPTION_PLANS[2];

  const isSubscriptionActive = Boolean(
    currentUser?.isVIP && !currentUser?.subscriptionExpired
  );
  const isSubscriptionExpired = Boolean(
    currentUser?.subscriptionExpired && !currentUser?.isVIP
  );

  const openCheckoutForPlan = (planId: SubscriptionPlanId, renewal: boolean = false) => {
    setSelectedPlanId(planId);
    setIsManualRenewal(renewal);
    setFormError('');
    setStep('checkout');
  };

  const handleConfirmOneTimePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanDigits = cardNumber.replace(/\s+/g, '');
    if (cardHolder.trim().length < 2) {
      setFormError('يرجى إدخال اسم حامل البطاقة للمتابعة.');
      return;
    }
    if (!/^\d{12,19}$/.test(cleanDigits)) {
      setFormError('يرجى إدخال رقم بطاقة صحيح مكون من 12 إلى 19 رقماً.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
      setFormError('يرجى إدخال تاريخ انتهاء البطاقة بصيغة MM/YY.');
      return;
    }
    if (!/^\d{3,4}$/.test(cardCvv.trim())) {
      setFormError('يرجى إدخال رمز الأمان CVV المكون من 3 أو 4 أرقام.');
      return;
    }

    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      onUpgradeVIP(activePlan);
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setStep('plans');
      onClose();
    }, 900);
  };

  const formatExpiryReadable = (iso?: string): string => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('ar-IQ', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const computedNewExpiry = new Date(
    Date.now() + activePlan.durationDays * 24 * 60 * 60 * 1000
  );

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[80] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden text-right">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 fill-slate-950" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100 font-['Cairo',sans-serif]">
                {step === 'checkout'
                  ? isManualRenewal
                    ? 'تجديد الاشتراك يدوياً - الدفع لمرة واحدة'
                    : 'صفحة الدفع وتأكيد الاشتراك'
                  : 'الاشتراكات وطريقة الاستخدام في Meta.Ny'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {step === 'checkout'
                  ? 'دفعة واحدة فقط — يتوقف الاشتراك تلقائياً عند انتهاء المدة ولا يتجدد تلقائياً'
                  : 'اختر بين الاستخدام المجاني (إعلان دقيقة لكل طلب) أو الاشتراك بدون إعلانات'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {step === 'plans' ? (
            <>
              {/* Expired Subscription Notice */}
              {isSubscriptionExpired && (
                <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border-2 border-rose-300 dark:border-rose-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-black text-rose-900 dark:text-rose-100">
                      انتهى اشتراكك، جدد الآن للاستمرار
                    </p>
                    <p className="text-xs text-rose-700 dark:text-rose-300">
                      توقّف الاشتراك تلقائياً عند انتهاء المدة ولم يتم سحب أي مبلغ من بطاقتك.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        openCheckoutForPlan(
                          currentUser?.lastExpiredPlan || 'monthly',
                          true
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>تجديد الاشتراك</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUseFreeWithAds();
                        onClose();
                      }}
                      className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      أو استخدم مجاناً - على كل طلب إعلان
                    </button>
                  </div>
                </div>
              )}

              {/* Active Subscription Banner (No auto-renew) */}
              {isSubscriptionActive && (
                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-black text-emerald-900 dark:text-emerald-100 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        اشتراكك مفعل حالياً:{' '}
                        {SUBSCRIPTION_PLANS.find((p) => p.id === currentUser?.vipPlan)
                          ?.titleAr || 'باقة بدون إعلانات'}
                      </span>
                    </div>
                    <p className="text-xs text-emerald-800 dark:text-emerald-300 font-mono tabular-nums">
                      {currentUser?.vipPlan === 'lifetime'
                        ? 'اشتراك مفعل مدى الحياة · بدون إعلانات نهائياً'
                        : `ينتهي تلقائياً في: ${formatExpiryReadable(currentUser?.vipExpiresAt)} · بدون تجديد تلقائي`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openCheckoutForPlan(currentUser?.vipPlan || 'monthly', true)
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>تجديد الاشتراك</span>
                  </button>
                </div>
              )}

              {/* Top Two Big Cards Side-by-Side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                {/* Card 1: Free - Ad per request */}
                <div className="p-5 sm:p-6 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center">
                      <Tv className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100">
                      مجاني - على كل طلب إعلان
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      استخدم جميع أدوات الموقع مجاناً بدون دفع. قبل كل مهمة تشاهد إعلاناً مدته 3 ثواني فقط، وبعد انتهائه يتم تنفيذ مهمتك فوراً (ما عدا الأدمن والمشتركين ومن يتم إلغاء الإعلانات لهم).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onUseFreeWithAds();
                      onClose();
                    }}
                    className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    ابدأ مجاناً - شاهد إعلان
                  </button>
                </div>

                {/* Card 2: Ad-Free - Subscribe */}
                <div className="p-5 sm:p-6 rounded-2xl border-2 border-amber-400 dark:border-amber-600/80 bg-amber-50/40 dark:bg-amber-950/30 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="w-11 h-11 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center">
                      <Crown className="w-5 h-5 fill-slate-950" />
                    </div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100">
                      بدون إعلانات - اشترك
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      استخدام فوري بدون انتظار وبدون أي إعلانات نهائياً مع طلبات غير محدودة طوال مدة الباقة المختارة، وبدون أي تجديد تلقائي.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      plansSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black transition-colors cursor-pointer"
                  >
                    اختر باقتك بالأسفل الآن
                  </button>
                </div>
              </div>

              {/* 3 Paid Pricing Cards */}
              <div ref={plansSectionRef} className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-slate-100">
                    باقات الاشتراك المدفوع (دفعة واحدة بدون تجديد تلقائي)
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                  {SUBSCRIPTION_PLANS.map((plan) => {
                    const isHighlighted = plan.id === 'yearly' || plan.id === 'lifetime';
                    const isLifetime = plan.id === 'lifetime';
                    return (
                      <div
                        key={plan.id}
                        className={`p-5 rounded-2xl border-2 flex flex-col justify-between transition-colors ${
                          isLifetime
                            ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30'
                            : isHighlighted
                            ? 'border-amber-500 bg-amber-50/30 dark:bg-amber-950/25'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2 min-h-[24px]">
                            <h4 className="text-base font-black text-slate-900 dark:text-slate-100">
                              {plan.titleAr}
                            </h4>
                            {plan.badgeAr && (
                              <span
                                className={`text-[11px] font-black px-2.5 py-0.5 rounded-lg whitespace-nowrap ${
                                  isLifetime
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-amber-500 text-slate-950'
                                }`}
                              >
                                {plan.badgeAr}
                              </span>
                            )}
                          </div>

                          <div className="flex items-baseline gap-2 mb-1">
                            <span
                              className={`text-3xl font-black font-mono tabular-nums ${
                                isLifetime
                                  ? 'text-indigo-600 dark:text-indigo-400'
                                  : isHighlighted
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              ${plan.priceUsd}
                            </span>
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                              ({plan.priceLabelAr})
                            </span>
                          </div>

                          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-4 pb-3 border-b border-slate-200/80 dark:border-slate-700/80">
                            {isLifetime
                              ? 'المدة: مدى الحياة · بدون تجديد أو إعلانات'
                              : `المدة: ${plan.durationLabelAr} · بدون تجديد تلقائي`}
                          </p>

                          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 mb-5">
                            {plan.featuresAr.map((feat, idx) => (
                              <li key={idx} className="flex items-center gap-2">
                                <Check
                                  className={`w-4 h-4 shrink-0 ${
                                    isLifetime
                                      ? 'text-indigo-600 dark:text-indigo-400'
                                      : isHighlighted
                                      ? 'text-amber-600 dark:text-amber-400'
                                      : 'text-blue-600 dark:text-blue-400'
                                  }`}
                                />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button
                          type="button"
                          onClick={() => openCheckoutForPlan(plan.id, false)}
                          className={`w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition-colors cursor-pointer ${
                            isLifetime
                              ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                              : isHighlighted
                              ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                              : 'bg-blue-600 hover:bg-blue-700 text-white'
                          }`}
                        >
                          اشترك الآن
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Required Yellow Warning Box Below Pricing Cards */}
              <NoAutoRenewWarningBox />
            </>
          ) : (
            /* Payment Screen BEFORE Paying */
            <form onSubmit={handleConfirmOneTimePayment} className="space-y-5 max-w-2xl mx-auto">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setStep('plans');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  {isRTL ? (
                    <ArrowRight className="w-4 h-4" />
                  ) : (
                    <ArrowLeft className="w-4 h-4" />
                  )}
                  <span>العودة إلى اختيار الباقة</span>
                </button>

                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  دفعة واحدة فقط · بدون اشتراك متكرر
                </span>
              </div>

              {/* Selected Plan Summary */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-bold">
                      {isManualRenewal ? 'تجديد يدوي للباقة' : 'الباقة المختارة'}
                    </div>
                    <h3 className="text-base font-black text-slate-900 dark:text-slate-100">
                      {activePlan.titleAr} ({activePlan.durationLabelAr})
                    </h3>
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-black font-mono tabular-nums text-blue-600 dark:text-blue-400">
                      ${activePlan.priceUsd}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {activePlan.priceLabelAr} (مرة واحدة)
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span>{activePlan.id === 'lifetime' ? 'صلاحية الاشتراك:' : 'تاريخ الانتهاء التلقائي:'}</span>
                  <span className="font-mono tabular-nums font-bold">
                    {activePlan.id === 'lifetime'
                      ? 'مدى الحياة (دائم بدون انتهاء)'
                      : formatExpiryReadable(computedNewExpiry.toISOString())}
                  </span>
                </div>
              </div>

              {/* Card Inputs (One-time checkout, never stored for auto-billing) */}
              <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4 bg-white dark:bg-slate-900">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                  <CreditCard className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>بيانات الدفع لمرة واحدة</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      الاسم على البطاقة
                    </label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="الاسم الكامل لحامل البطاقة"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      رقم البطاقة
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
                        const grouped = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
                        setCardNumber(grouped);
                      }}
                      placeholder="4242 4242 4242 4242"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 text-left focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        تاريخ الانتهاء (MM/YY)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        inputMode="numeric"
                        value={cardExpiry}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
                          setCardExpiry(raw.length > 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw);
                        }}
                        placeholder="12/28"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 text-left focus:outline-hidden focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        رمز الأمان (CVV)
                      </label>
                      <input
                        type="password"
                        dir="ltr"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) =>
                          setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                        }
                        placeholder="123"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 text-left focus:outline-hidden focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Required Yellow Warning Box Displayed AGAIN Before Paying */}
              <NoAutoRenewWarningBox />

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={processing}
                className="w-full py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {processing ? (
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Crown className="w-4 h-4 fill-slate-950" />
                )}
                <span>
                  {processing
                    ? 'جارٍ تأكيد الدفع وتفعيل الاشتراك...'
                    : isManualRenewal
                    ? `تأكيد الدفع وتجديد الاشتراك ($${activePlan.priceUsd})`
                    : `ادفع الآن $${activePlan.priceUsd} وتفعيل ${activePlan.titleAr}`}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
