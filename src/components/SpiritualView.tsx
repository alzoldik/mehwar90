import React, { useState } from 'react';
import {
  BookOpen,
  Building2,
  Check,
  HeartHandshake,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { EVENING_ADHKAR, MORNING_ADHKAR, PRAYER_LABELS } from '../data/defaults';
import { CharacterRating, DailyLog, MehwarState, PrayerKey, PrayerRecord } from '../types/mehwar';
import { formatTimeArabic, getPhaseInfo } from '../utils/behavioralEngine';

interface SpiritualViewProps {
  state: MehwarState;
  todayLog: DailyLog;
  focusShutDown?: boolean;
  onOpenPrayerSheet: (prayerKey: PrayerKey) => void;
  onUpdatePrayer: (prayerKey: PrayerKey, updates: Partial<PrayerRecord>) => void;
  onLogQuranPages: (pages: number) => void;
  onToggleMorningAdhkar: () => void;
  onToggleEveningAdhkar: () => void;
  onSaveCharacterReview: (review: DailyLog['characterReview']) => void;
}

const PRAYER_ORDER: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

const RATING_OPTIONS: Array<{ value: CharacterRating; label: string }> = [
  { value: 'excellent', label: 'ممتاز' },
  { value: 'average', label: 'متوسط' },
  { value: 'needs_attention', label: 'أحتاج انتباه' },
];

export const SpiritualView: React.FC<SpiritualViewProps> = ({
  state,
  todayLog,
  onOpenPrayerSheet,
  onUpdatePrayer,
  onLogQuranPages,
  onToggleMorningAdhkar,
  onToggleEveningAdhkar,
  onSaveCharacterReview,
}) => {
  const phase = getPhaseInfo(state.profile.currentChallengeDay);
  const [adhkarTab, setAdhkarTab] = useState<'morning' | 'evening'>('morning');
  const [checkedAdhkar, setCheckedAdhkar] = useState<Record<string, boolean>>({});
  const [reviewDraft, setReviewDraft] = useState<DailyLog['characterReview']>(todayLog.characterReview);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const quranTarget = todayLog.minimumMode ? phase.quranPagesMin : phase.quranPagesFull;
  const currentPage = state.profile.quranCurrentPage;
  const currentJuz = Math.min(30, Math.max(1, Math.ceil(currentPage / 20)));
  const quranPercent = Math.min(100, Math.round((todayLog.quranPagesRead / quranTarget) * 100));

  const prayersCompleted = PRAYER_ORDER.filter((k) => todayLog.prayers[k].completed).length;
  const mosqueCount = PRAYER_ORDER.filter((k) => todayLog.prayers[k].inMosque).length;

  const activeAdhkarList = adhkarTab === 'morning' ? MORNING_ADHKAR : EVENING_ADHKAR;

  const toggleSingleDhikr = (id: string) => {
    setCheckedAdhkar((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCharacterReview({
      ...reviewDraft,
      completed: true,
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  // Recent reviews from past logs
  const recentReviews = Object.values(state.logs)
    .filter((l) => l.characterReview.completed && l.date !== todayLog.date)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              الروحانيات وحفظ اللسان والمعاملات · {phase.name}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              صفاء القلب وانضباط اللسان
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              الصلوات اليوم: <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">{prayersCompleted}/5</span>
              <span className="mx-2">·</span>
              في المسجد: <span className="font-mono-num font-semibold text-emerald-600 dark:text-emerald-400">{mosqueCount}</span>
              {phase.mosquePrayerTarget > 0 && ` (هدف المرحلة: ${phase.mosquePrayerTarget}+ يوميًا)`}
            </p>
          </div>
        </div>

        {/* 5 Daily Prayers Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-5">
          {PRAYER_ORDER.map((key) => {
            const rec = todayLog.prayers[key];
            const timeStr = state.profile.prayerTimes[key];
            return (
              <div
                key={key}
                className={`rounded-xl border p-3.5 transition-colors ${
                  rec.completed
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-500/50'
                    : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {PRAYER_LABELS[key]}
                  </span>
                  <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                    {formatTimeArabic(timeStr)}
                  </span>
                </div>

                <div className="flex flex-col gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => onOpenPrayerSheet(key)}
                    className={`w-full min-h-[40px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      rec.completed
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                        : 'bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] text-slate-800 dark:text-slate-100 hover:border-emerald-500'
                    }`}
                  >
                    {rec.completed ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>تمت · بطاقة الأذكار</span>
                      </>
                    ) : (
                      <span>تمت الصلاة (3 دقائق)</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdatePrayer(key, { inMosque: !rec.inMosque, completed: true })}
                    className={`w-full min-h-[36px] rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                      rec.inMosque
                        ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{rec.inMosque ? 'صُليت في المسجد' : 'شارة المسجد'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quran Tracker + Morning/Evening Adhkar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Quran Tracker */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                متتبع ورد القرآن اليومي
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
              ص {currentPage} / 604 · الجزء {currentJuz}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-4 mb-4">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                هدف اليوم ({todayLog.minimumMode ? 'حد أدنى ليوم ضغط' : phase.name})
              </span>
              <span className="text-lg font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
                {todayLog.quranPagesRead} / {quranTarget} صفحة
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#1E2B45] overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-200"
                style={{ width: `${quranPercent}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5">
              يتدرج الورد تلقائيًا: صفحتان (الشهر 1) ← 3 صفحات (الشهر 2) ← ربع حزب / 5 صفحات (الشهر 3).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onLogQuranPages(0.5)}
              className="min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-emerald-500 transition-colors"
            >
              + نصف صفحة
            </button>
            <button
              type="button"
              onClick={() => onLogQuranPages(1)}
              className="min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-emerald-500 transition-colors"
            >
              + صفحة
            </button>
            <button
              type="button"
              onClick={() => onLogQuranPages(quranTarget)}
              className="min-h-[44px] rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 transition-colors"
            >
              + ورد اليوم
            </button>
          </div>
        </section>

        {/* Morning & Evening Adhkar */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                أذكار الصباح والمساء المختصرة
              </h2>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45]">
              <button
                type="button"
                onClick={() => setAdhkarTab('morning')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  adhkarTab === 'morning'
                    ? 'bg-white dark:bg-[#111A2E] text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>الصباح</span>
              </button>
              <button
                type="button"
                onClick={() => setAdhkarTab('evening')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  adhkarTab === 'evening'
                    ? 'bg-white dark:bg-[#111A2E] text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>المساء</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5 mb-4">
            {activeAdhkarList.map((dhikr) => {
              const done = Boolean(checkedAdhkar[dhikr.id]);
              return (
                <button
                  key={dhikr.id}
                  type="button"
                  onClick={() => toggleSingleDhikr(dhikr.id)}
                  className={`w-full text-right rounded-xl border p-3.5 transition-colors flex items-start justify-between gap-3 ${
                    done
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/15 border-emerald-500/40'
                      : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] hover:border-emerald-500/40'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      <span>{dhikr.title}</span>
                      <span className="text-slate-400 font-normal font-mono-num">· {dhikr.count}×</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {dhikr.text}
                    </p>
                  </div>
                  <span
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${
                      done
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 dark:border-[#2B3B5C] text-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={adhkarTab === 'morning' ? onToggleMorningAdhkar : onToggleEveningAdhkar}
            className={`w-full min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
              (adhkarTab === 'morning' ? todayLog.morningAdhkar : todayLog.eveningAdhkar)
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 dark:bg-emerald-600 text-white hover:opacity-95'
            }`}
          >
            {adhkarTab === 'morning'
              ? todayLog.morningAdhkar
                ? 'تمت أذكار الصباح اليوم بحمد الله'
                : 'تسجيل إتمام أذكار الصباح بضغطة واحدة'
              : todayLog.eveningAdhkar
                ? 'تمت أذكار المساء اليوم بحمد الله'
                : 'تسجيل إتمام أذكار المساء بضغطة واحدة'}
          </button>
        </section>
      </div>

      {/* 9:45 PM Shut Down & Character Review */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-1">
          <HeartHandshake className="w-5 h-5 text-emerald-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            مراجعة إغلاق اليوم (9:45 م — المحاسبة والمعاملات)
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          3 دقائق هادئة قبل النوم لتقويم اللسان والخلق وإصلاح العلاقات وتجهيز الغد.
        </p>

        <form onSubmit={handleSaveReview} className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Question 1 */}
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-4">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                1. هل تحكمت في عصبيتي ولساني وكلامي اليوم؟
              </p>
              <div className="grid grid-cols-3 gap-2">
                {RATING_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setReviewDraft((prev) => ({ ...prev, tongueControl: opt.value }))
                    }
                    className={`min-h-[42px] rounded-xl text-xs font-semibold border transition-colors ${
                      reviewDraft.tongueControl === opt.value
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white dark:bg-[#111A2E] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Question 2 */}
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-4">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                2. هل هناك شخص يحتاج أن أسأل عليه أو أراضيه أو أصلح علاقتي به؟
              </p>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {RATING_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setReviewDraft((prev) => ({ ...prev, relationshipCheck: opt.value }))
                    }
                    className={`min-h-[42px] rounded-xl text-xs font-semibold border transition-colors ${
                      reviewDraft.relationshipCheck === opt.value
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white dark:bg-[#111A2E] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={reviewDraft.relationshipTarget}
                onChange={(e) =>
                  setReviewDraft((prev) => ({ ...prev, relationshipTarget: e.target.value }))
                }
                placeholder="اسم الشخص أو خطوة بسيطة للغد (اختياري)..."
                className="w-full min-h-[40px] rounded-lg bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] px-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Shut Down Ritual Checks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                setReviewDraft((prev) => ({ ...prev, phoneAway: !prev.phoneAway }))
              }
              className={`min-h-[48px] px-4 rounded-xl border flex items-center justify-between text-sm transition-colors ${
                reviewDraft.phoneAway
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500/50 text-emerald-700 dark:text-emerald-300 font-semibold'
                  : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>إبعاد الموبايل عن السرير قبل النوم</span>
              <Check className={`w-4 h-4 ${reviewDraft.phoneAway ? 'opacity-100' : 'opacity-25'}`} />
            </button>

            <button
              type="button"
              onClick={() =>
                setReviewDraft((prev) => ({ ...prev, gymBagPrepared: !prev.gymBagPrepared }))
              }
              className={`min-h-[48px] px-4 rounded-xl border flex items-center justify-between text-sm transition-colors ${
                reviewDraft.gymBagPrepared
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500/50 text-emerald-700 dark:text-emerald-300 font-semibold'
                  : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>تجهيز شنطة الجيم وملابس الغد</span>
              <Check className={`w-4 h-4 ${reviewDraft.gymBagPrepared ? 'opacity-100' : 'opacity-25'}`} />
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              ملاحظة سريعة ليومك (اختياري)
            </label>
            <textarea
              rows={2}
              value={reviewDraft.note}
              onChange={(e) => setReviewDraft((prev) => ({ ...prev, note: e.target.value }))}
              placeholder="درس اليوم، موقف فخور به، أو شيء ستحسنه غدًا..."
              className="w-full rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="min-h-[46px] px-6 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors"
            >
              حفظ مراجعة إغلاق اليوم
            </button>
            {savedFeedback && (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                تم حفظ مراجعة اليوم وإغلاق الطقس بنجاح
              </span>
            )}
          </div>
        </form>

        {/* Past reviews */}
        {recentReviews.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-[#1E2B45]">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
              مراجعات الأيام السابقة
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {recentReviews.map((l) => (
                <div
                  key={l.date}
                  className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-3 text-xs"
                >
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-mono-num mb-1.5">
                    <span>{l.date}</span>
                    <span>يوم {l.challengeDay}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    {l.characterReview.note || 'تمت المراجعة اليومية بنجاح.'}
                  </p>
                  {l.characterReview.relationshipTarget && (
                    <p className="text-emerald-600 dark:text-emerald-400 mt-1">
                      صلة: {l.characterReview.relationshipTarget}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
