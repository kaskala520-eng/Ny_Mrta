import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Edit3,
  Loader2,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { BUILTIN_LANGUAGE_CATEGORIES } from '../../data/languageSecrets';
import {
  LanguageCategory,
  LanguageSentence,
  LibrarySubmission,
} from '../../types/languageSecrets';
import { User } from '../../types';
import { auth, updatePeoplesTongueInFirestore } from '../../firebase';
import { useLanguage } from '../../i18n/LanguageContext';
import { getLevelMeta } from '../../utils/peoplesLevels';

interface AdminPeoplesTonguePanelProps {
  currentUser: User | null;
  onPendingCountChange?: (count: number) => void;
}

export const AdminPeoplesTonguePanel: React.FC<AdminPeoplesTonguePanelProps> = ({
  currentUser,
  onPendingCountChange,
}) => {
  const { isRTL } = useLanguage();
  const [loading, setLoading] = useState<boolean>(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<LibrarySubmission[]>([]);
  const [permanentList, setPermanentList] = useState<LanguageSentence[]>([]);
  const [dynamicCategories, setDynamicCategories] = useState<LanguageCategory[]>([]);
  const [filterView, setFilterView] = useState<'pending' | 'approved' | 'rejected' | 'permanent'>('pending');
  const [actingId, setActingId] = useState<string | null>(null);

  // Inline Edit & Approve Modal/Card state
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    english: string;
    arabicMeaning: string;
    arabicPhonetic: string;
    pronunciationTip: string;
    spellingAndGrammar: string;
    categoryId: string;
    sectionId: string;
    levelNumber: number;
    adminNote: string;
  }>({
    english: '',
    arabicMeaning: '',
    arabicPhonetic: '',
    pronunciationTip: '',
    spellingAndGrammar: '',
    categoryId: 'basics',
    sectionId: '',
    levelNumber: 1,
    adminNote: '',
  });

  const resolvedAdminEmail = auth.currentUser?.email || currentUser?.email || '';

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setErrorText(null);
    try {
      const res = await fetch('/api/language-secrets/admin/submissions', {
        headers: {
          'x-admin-email': resolvedAdminEmail,
        },
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Could not load moderation queue');
      }
      const subs: LibrarySubmission[] = Array.isArray(data.submissions) ? data.submissions : [];
      setSubmissions(subs);
      setPermanentList(Array.isArray(data.permanentSentences) ? data.permanentSentences : []);
      setDynamicCategories(Array.isArray(data.dynamicCategories) ? data.dynamicCategories : []);
      if (onPendingCountChange) {
        onPendingCountChange(subs.filter((s) => s.status === 'pending').length);
      }
    } catch (err: any) {
      setErrorText(err?.message || (isRTL ? 'تعذر تحميل مقترحات لسان الشعوب.' : 'Failed to load queue.'));
    } finally {
      setLoading(false);
    }
  }, [resolvedAdminEmail, isRTL, onPendingCountChange]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const allCategoryOptions = [...BUILTIN_LANGUAGE_CATEGORIES, ...dynamicCategories];

  const handleOpenEdit = (sub: LibrarySubmission) => {
    setEditingSubId(sub.id);
    setEditForm({
      english: sub.english || '',
      arabicMeaning: sub.arabicMeaning || '',
      arabicPhonetic: sub.arabicPhonetic || '',
      pronunciationTip: sub.pronunciationTip || '',
      spellingAndGrammar: sub.spellingAndGrammar || '',
      categoryId: sub.categoryId || 'basics',
      sectionId: sub.sectionId || '',
      levelNumber: Math.max(1, Math.floor(Number(sub.levelNumber) || 1)),
      adminNote: sub.adminNote || '',
    });
  };

  const handleApprove = async (sub: LibrarySubmission, useEdits = false) => {
    setActingId(sub.id);
    setErrorText(null);
    try {
      const payload = useEdits ? editForm : {};
      const res = await fetch(`/api/language-secrets/admin/submissions/${encodeURIComponent(sub.id)}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': resolvedAdminEmail,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Approval failed');
      }

      if (auth.currentUser?.emailVerified) {
        void updatePeoplesTongueInFirestore(sub.id, {
          status: 'approved',
          ...(useEdits ? editForm : {}),
        });
      }

      setEditingSubId(null);
      await loadQueue();
      window.dispatchEvent(new Event('metany:library-updated'));
    } catch (err: any) {
      setErrorText(err?.message || 'Approval error');
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (sub: LibrarySubmission) => {
    setActingId(sub.id);
    setErrorText(null);
    try {
      const res = await fetch(`/api/language-secrets/admin/submissions/${encodeURIComponent(sub.id)}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': resolvedAdminEmail,
        },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Reject failed');
      }
      if (auth.currentUser?.emailVerified) {
        void updatePeoplesTongueInFirestore(sub.id, { status: 'rejected' });
      }
      await loadQueue();
      window.dispatchEvent(new Event('metany:library-updated'));
    } catch (err: any) {
      setErrorText(err?.message || 'Reject error');
    } finally {
      setActingId(null);
    }
  };

  const handleDeletePermanent = async (id: string) => {
    setActingId(id);
    setErrorText(null);
    try {
      const res = await fetch(`/api/language-secrets/admin/permanent/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          'x-admin-email': resolvedAdminEmail,
        },
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Delete failed');
      }
      await loadQueue();
      window.dispatchEvent(new Event('metany:library-updated'));
    } catch (err: any) {
      setErrorText(err?.message || 'Delete failed');
    } finally {
      setActingId(null);
    }
  };

  const pendingCount = submissions.filter((s) => s.status === 'pending').length;
  const approvedCount = submissions.filter((s) => s.status === 'approved').length;
  const rejectedCount = submissions.filter((s) => s.status === 'rejected').length;
  const filteredSubs = submissions.filter((s) => s.status === filterView);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>{isRTL ? 'مراجعة مقترحات ومصادر لسان الشعوب' : "Tongues of Peoples Moderation Queue"}</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isRTL
              ? 'أي جملة يقترحها المستخدمون أو تنشأ عبر البحث الذكي تصل هنا لتعديلها أو تعديل مستواها والموافقة على تثبيتها للجميع.'
              : 'Review, edit level/domain, approve, or reject user-suggested and smart-searched sentences.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadQueue()}
          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{isRTL ? 'تحديث' : 'Refresh'}</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'pending', label: isRTL ? `بانتظار الموافقة (${pendingCount})` : `Pending (${pendingCount})` },
            { id: 'approved', label: isRTL ? `المعتمدة (${approvedCount})` : `Approved (${approvedCount})` },
            { id: 'rejected', label: isRTL ? `المرفوضة (${rejectedCount})` : `Rejected (${rejectedCount})` },
            { id: 'permanent', label: isRTL ? `المكتبة الدائمة (${permanentList.length})` : `Permanent Feed (${permanentList.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterView(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
              filterView === tab.id
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {errorText && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-4 py-2.5 text-xs font-bold text-rose-700 dark:text-rose-300">
          {errorText}
        </div>
      )}

      {loading ? (
        <div className="py-10 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>{isRTL ? 'جاري التحميل...' : 'Loading...'}</span>
        </div>
      ) : filterView === 'permanent' ? (
        <div className="space-y-2.5 max-h-[52vh] overflow-y-auto pe-1">
          {permanentList.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              {isRTL ? 'لا توجد جمل ديناميكية محفوظة بعد.' : 'No permanent dynamic sentences yet.'}
            </div>
          ) : (
            permanentList.slice(0, 80).map((item) => {
              const lvlMeta = getLevelMeta(item.levelNumber || 1);
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3 flex flex-wrap items-start justify-between gap-2"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <span className="text-indigo-600 dark:text-indigo-400">
                        {isRTL ? lvlMeta.titleAr : lvlMeta.titleEn}
                      </span>{' '}
                      · {item.categoryId} · {item.nativeLang || 'ar'} → {item.targetLang || 'en'} ·{' '}
                      {item.source || 'generated_more'}
                    </div>
                    <div className="text-sm font-black text-slate-900 dark:text-white">{item.english}</div>
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {item.arabicMeaning} — <span className="text-sky-600 dark:text-sky-400">{item.arabicPhonetic}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={actingId === item.id}
                    onClick={() => void handleDeletePermanent(item.id)}
                    className="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-200 cursor-pointer shrink-0"
                    title={isRTL ? 'حذف من الدائمة' : 'Delete'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      ) : filteredSubs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 py-10 text-center text-xs font-bold text-slate-500">
          {isRTL ? 'لا توجد عناصر في هذه القائمة حالياً.' : 'No submissions in this status.'}
        </div>
      ) : (
        <div className="space-y-3 max-h-[55vh] overflow-y-auto pe-1">
          {filteredSubs.map((sub) => {
            const isEditing = editingSubId === sub.id;
            const catMatch = allCategoryOptions.find((c) => c.id === sub.categoryId);
            const catLabel = isRTL
              ? catMatch?.titleAr || sub.categoryTitleAr || sub.categoryId
              : catMatch?.titleEn || sub.categoryTitleEn || sub.categoryId;
            const subLvlMeta = getLevelMeta(sub.levelNumber || 1);

            return (
              <div
                key={sub.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2 font-bold text-slate-600 dark:text-slate-300">
                    <span className="text-slate-900 dark:text-white">{sub.authorName || 'User'}</span>
                    <span>·</span>
                    <span className="text-indigo-600 dark:text-indigo-400">
                      {isRTL ? subLvlMeta.titleAr : subLvlMeta.titleEn}
                    </span>
                    <span>·</span>
                    <span className="text-blue-600 dark:text-blue-400">{catLabel}</span>
                    <span>·</span>
                    <span>
                      {sub.nativeLang} → {sub.targetLang}
                    </span>
                    <span>·</span>
                    <span>{sub.source === 'smart_search' ? (isRTL ? 'بحث ذكي' : 'Smart Search') : (isRTL ? 'مقترح مستخدم' : 'User Suggest')}</span>
                  </div>

                  <span
                    className={`text-xs font-black ${
                      sub.status === 'approved'
                        ? 'text-emerald-600'
                        : sub.status === 'rejected'
                        ? 'text-rose-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {sub.status === 'approved'
                      ? isRTL
                        ? 'معتمد'
                        : 'Approved'
                      : sub.status === 'rejected'
                      ? isRTL
                        ? 'مرفوض'
                        : 'Rejected'
                      : isRTL
                      ? 'بانتظار الموافقة'
                      : 'Pending'}
                  </span>
                </div>

                {isEditing ? (
                  <div className="space-y-2.5 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">
                          {isRTL ? 'الجملة باللغة المستهدفة' : 'Target Text'}
                        </label>
                        <input
                          type="text"
                          value={editForm.english}
                          onChange={(e) => setEditForm((f) => ({ ...f, english: e.target.value }))}
                          className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">
                          {isRTL ? 'المعنى' : 'Meaning'}
                        </label>
                        <input
                          type="text"
                          value={editForm.arabicMeaning}
                          onChange={(e) => setEditForm((f) => ({ ...f, arabicMeaning: e.target.value }))}
                          className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">
                          {isRTL ? 'النطق بحروف اللغة الأم' : 'Phonetic Spelling'}
                        </label>
                        <input
                          type="text"
                          value={editForm.arabicPhonetic}
                          onChange={(e) => setEditForm((f) => ({ ...f, arabicPhonetic: e.target.value }))}
                          className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold"
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">
                            {isRTL ? 'الخانة المخصصة' : 'Assigned Category'}
                          </label>
                          <select
                            value={editForm.categoryId}
                            onChange={(e) => setEditForm((f) => ({ ...f, categoryId: e.target.value }))}
                            className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold"
                          >
                            {allCategoryOptions.map((c) => (
                              <option key={c.id} value={c.id}>
                                {isRTL ? c.titleAr : c.titleEn}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">
                            {isRTL ? 'رقم المستوى' : 'Level #'}
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={9999}
                            value={editForm.levelNumber}
                            onChange={(e) =>
                              setEditForm((f) => ({
                                ...f,
                                levelNumber: Math.max(1, Math.floor(Number(e.target.value) || 1)),
                              }))
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-black text-center tabular-nums"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingSubId(null)}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-bold cursor-pointer"
                      >
                        {isRTL ? 'إلغاء' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        disabled={actingId === sub.id}
                        onClick={() => void handleApprove(sub, true)}
                        className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isRTL ? 'حفظ وموافقة دائمة' : 'Save & Approve'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="text-base font-black text-slate-900 dark:text-white">{sub.english}</div>
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300">{sub.arabicMeaning}</div>
                    {sub.arabicPhonetic && (
                      <div className="text-xs font-bold text-sky-700 dark:text-sky-300">
                        {sub.arabicPhonetic}
                      </div>
                    )}
                    {Array.isArray(sub.dialogue) && sub.dialogue.length > 0 && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                        {sub.dialogue.map((t, i) => (
                          <div key={i}>
                            <span className="font-bold">
                              {t.role === 'question' ? 'Q:' : t.role === 'alt_answer' ? 'Alt:' : 'A:'}
                            </span>{' '}
                            {t.english} ({t.arabicMeaning})
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {!isEditing && (
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(sub)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{isRTL ? 'تعديل وموافقة' : 'Edit & Approve'}</span>
                    </button>
                    {sub.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={actingId === sub.id}
                        onClick={() => void handleApprove(sub, false)}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isRTL ? 'موافقة دائمة' : 'Approve'}</span>
                      </button>
                    )}
                    {sub.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={actingId === sub.id}
                        onClick={() => void handleReject(sub)}
                        className="px-3 py-1.5 rounded-lg bg-rose-100 dark:bg-rose-950/60 hover:bg-rose-200 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{isRTL ? 'رفض' : 'Reject'}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
