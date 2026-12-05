import React, { useState } from 'react';
import { X, Share2, Copy, Check, FileText, Download, Calendar, Globe, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { SharedResultPayload } from '../../utils/shareResult';
import { buildTxtBlob, buildWordDocBlob } from '../../utils/clientTranslator';
import { triggerFileDownload } from '../../utils/exactDocumentTranslator';
import { ShareResultButton } from '../ShareResultButton';

interface SharedResultModalProps {
  payload: SharedResultPayload | null;
  onClose: () => void;
}

const SERVICE_LABELS: Record<string, { ar: string; en: string }> = {
  translate: { ar: 'الترجمة الذكية', en: 'Smart Translation' },
  questions: { ar: 'أسئلة وأجوبة', en: 'Questions & Answers' },
  research: { ar: 'بحث علمي', en: 'Scientific Research' },
  solve: { ar: 'محلل المعادلات والأسئلة', en: 'Problem Solver' },
  convert: { ar: 'تحويل الصيغ', en: 'Format Conversion' },
  voice: { ar: 'الأدوات الصوتية', en: 'Voice Tools' },
  image: { ar: 'معالجة وترجمة الصور', en: 'Image Tools' },
};

export const SharedResultModal: React.FC<SharedResultModalProps> = ({ payload, onClose }) => {
  const { isRTL, t } = useLanguage();
  const [copied, setCopied] = useState(false);

  if (!payload) return null;

  const serviceLabel =
    SERVICE_LABELS[payload.service]?.[isRTL ? 'ar' : 'en'] || payload.service;

  const safeFileBase =
    payload.title
      .replace(/[\\/:*?"<>|]/g, '_')
      .replace(/\s+/g, '_')
      .slice(0, 48) || 'MetaNy_Shared_Result';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payload.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const contentDir =
    typeof payload.isRTL === 'boolean' ? (payload.isRTL ? 'rtl' : 'ltr') : isRTL ? 'rtl' : 'ltr';

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[75] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        className={`bg-white dark:bg-slate-900 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden ${
          isRTL ? 'text-right' : 'text-left'
        }`}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-50 via-white to-violet-50/60 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20">
              <Share2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800">
                  {serviceLabel}
                </span>
                {payload.targetLang && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Globe className="w-3 h-3" />
                    <span>{payload.targetLang}</span>
                  </span>
                )}
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {payload.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-3">
          {payload.truncated && (
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {isRTL
                  ? 'تم اختصار الجزء المعروض لضمان توافق الرابط العام للمشاركة.'
                  : 'Content truncated to fit public share link size limits.'}
              </span>
            </div>
          )}

          <div
            dir={contentDir}
            className={`bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 sm:p-5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap select-text max-h-[55vh] overflow-y-auto ${
              contentDir === 'rtl' ? 'text-right' : 'text-left'
            }`}
          >
            {payload.content}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>{new Date(payload.createdAt).toLocaleString(isRTL ? 'ar-EG' : 'en-US')}</span>
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? t.copied : t.copy}</span>
            </button>

            <button
              type="button"
              onClick={() => triggerFileDownload(buildTxtBlob(payload.content), `${safeFileBase}.txt`)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>TXT</span>
            </button>

            <button
              type="button"
              onClick={() =>
                triggerFileDownload(
                  buildWordDocBlob({
                    title: payload.title,
                    content: payload.content,
                    targetLang: payload.targetLang,
                  }),
                  `${safeFileBase}.doc`
                )
              }
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Word</span>
            </button>

            <ShareResultButton
              title={payload.title}
              service={payload.service}
              content={payload.content}
              targetLang={payload.targetLang}
              contentIsRTL={payload.isRTL}
            />

            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
