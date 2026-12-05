import React, { useState, useMemo } from 'react';
import {
  Share2,
  X,
  Copy,
  Check,
  Link2,
  ExternalLink,
  MessageCircle,
  Send,
  Globe,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { buildPublicShareUrl, buildSocialShareLinks } from '../utils/shareResult';

interface ShareResultButtonProps {
  title: string;
  service: string;
  content: string;
  targetLang?: string;
  contentIsRTL?: boolean;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}

export const ShareResultButton: React.FC<ShareResultButtonProps> = ({
  title,
  service,
  content,
  targetLang,
  contentIsRTL,
  disabled = false,
  compact = false,
  className = '',
}) => {
  const { isRTL } = useLanguage();
  const [open, setOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [nativeShared, setNativeShared] = useState(false);

  const canShareNative =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const shareUrl = useMemo(() => {
    if (!open) return '';
    return buildPublicShareUrl({
      title,
      service,
      content,
      targetLang,
      isRTL: typeof contentIsRTL === 'boolean' ? contentIsRTL : isRTL,
    });
  }, [open, title, service, content, targetLang, contentIsRTL, isRTL]);

  const socialLinks = useMemo(() => {
    if (!shareUrl) return null;
    return buildSocialShareLinks(shareUrl, title, content);
  }, [shareUrl, title, content]);

  const handleCopyPublicLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Clipboard fallback via temporary textarea
      const el = document.createElement('textarea');
      el.value = shareUrl;
      el.setAttribute('readonly', '');
      el.className = 'fixed -top-96 opacity-0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (!canShareNative || !shareUrl) return;
    try {
      await navigator.share({
        title,
        text: content.slice(0, 160),
        url: shareUrl,
      });
      setNativeShared(true);
      setTimeout(() => setNativeShared(false), 2500);
    } catch {
      // User cancelled native share sheet
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled || !content.trim()}
        className={`flex items-center gap-1.5 ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        } rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        title={isRTL ? 'مشاركة النتيجة' : 'Share Result'}
      >
        <Share2 className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
        <span>{isRTL ? 'مشاركة النتيجة' : 'Share Result'}</span>
      </button>

      {open && (
        <div
          dir={isRTL ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[80] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className={`bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden ${
              isRTL ? 'text-right' : 'text-left'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-50 via-white to-violet-50/70 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-600/25">
                  <Share2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {isRTL ? 'مشاركة النتيجة' : 'Share Result'}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              {/* Public Link Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span className="flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>{isRTL ? 'الرابط العام للنتيجة:' : 'Public Result Link:'}</span>
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                    {isRTL ? 'يعمل مباشرة للجميع' : 'Public Access'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    dir="ltr"
                    value={shareUrl}
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                    className="flex-1 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-[11px] font-mono text-slate-700 dark:text-slate-200 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={handleCopyPublicLink}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                      copiedLink
                        ? 'bg-emerald-600 text-white'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                    }`}
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>
                      {copiedLink
                        ? isRTL
                          ? 'تم النسخ!'
                          : 'Copied!'
                        : isRTL
                        ? 'نسخ الرابط'
                        : 'Copy Link'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Direct Social Media Share Grid */}
              {socialLinks && (
                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {isRTL ? 'مشاركة مباشرة عبر منصات التواصل:' : 'Share Directly via Social Media:'}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <a
                      href={socialLinks.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>واتساب</span>
                    </a>

                    <a
                      href={socialLinks.telegram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/50 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-300 text-xs font-bold transition-colors"
                    >
                      <Send className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                      <span>تيليجرام</span>
                    </a>

                    <a
                      href={socialLinks.x}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>X / تويتر</span>
                    </a>

                    <a
                      href={socialLinks.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 text-xs font-bold transition-colors"
                    >
                      <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>فيسبوك</span>
                    </a>

                    <a
                      href={socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300 text-xs font-bold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <span>لينكدإن</span>
                    </a>

                    {canShareNative && (
                      <button
                        type="button"
                        onClick={handleNativeShare}
                        className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-violet-50 dark:bg-violet-950/40 hover:bg-violet-100 dark:hover:bg-violet-900/50 border border-violet-200 dark:border-violet-800 text-violet-800 dark:text-violet-300 text-xs font-bold transition-colors cursor-pointer"
                      >
                        {nativeShared ? (
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Share2 className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                        )}
                        <span>{isRTL ? 'مشاركة الجهاز' : 'Device Share'}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
