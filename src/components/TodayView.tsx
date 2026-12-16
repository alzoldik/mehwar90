import React from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Moon,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Video,
} from 'lucide-react';
import { ARABIC_DAYS } from '../data/defaults';
import {
  CalendarMeeting,
  DailyLog,
  DayOfWeek,
  MehwarState,
  PrayerKey,
  WorkTask,
} from '../types/mehwar';
import {
  buildDailyTimeline,
  calculateDayScore,
  calculatePillarStreaks,
  formatTimeArabic,
  getNeverMissTwiceAlerts,
  getPhaseInfo,
  isGymDayForDate,
  TimelineBlock,
} from '../utils/behavioralEngine';
import { sanitizeMeetingUrl } from '../utils/calendarUtils';
import { MeetingsPanel } from './MeetingsPanel';
import { WorkFocusPanel } from './WorkFocusPanel';

interface TodayViewProps {
  state: MehwarState;
  todayKey: string;
  todayLog: DailyLog;
  onToggleMinimumMode: () => void;
  onToggleGymDayOverride: () => void;
  onToggleTimelineBlock: (block: TimelineBlock) => void;
  onOpenPrayerSheet: (prayerKey: PrayerKey) => void;
  onOpenQuietWorkStudy: (minutes: number) => void;
  onNavigateGym: () => void;
  onNavigateShutDown: () => void;
  onAddWater: (delta: number) => void;
  onOpenOnboarding: () => void;
  onStartWorkTask: (title: string, estimatedMinutes: number) => void;
  onUpdateWorkTask: (taskId: string, updates: Partial<WorkTask>) => void;
  onSaveCalendarUrl: (url: string) => void;
  onAddMeeting: (meeting: Omit<CalendarMeeting, 'id'>) => void;
  onToggleMeetingDone: (id: string) => void;
  onDeleteMeeting: (id: string) => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  state,
  todayKey,
  todayLog,
  onToggleMinimumMode,
  onToggleGymDayOverride,
  onToggleTimelineBlock,
  onOpenPrayerSheet,
  onOpenQuietWorkStudy,
  onNavigateGym,
  onNavigateShutDown,
  onAddWater,
  onOpenOnboarding,
  onStartWorkTask,
  onUpdateWorkTask,
  onSaveCalendarUrl,
  onAddMeeting,
  onToggleMeetingDone,
  onDeleteMeeting,
}) => {
  const phase = getPhaseInfo(state.profile.currentChallengeDay);
  const isGymDay = isGymDayForDate(state, todayKey, todayLog);
  const recoveryAlerts = getNeverMissTwiceAlerts(state, todayKey);
  const recoveryIds = recoveryAlerts.map((a) => a.id);
  const baseTimeline = buildDailyTimeline(state, todayLog, isGymDay, phase, recoveryIds);

  // Merge today's scheduled meetings into the chronological timeline
  const todayMeetings = state.meetings.filter((m) => m.date === todayKey);
  const meetingTimelineItems: Array<TimelineBlock & { meetingUrl?: string; meetingId?: string }> =
    todayMeetings.map((m) => ({
      id: `meeting_${m.id}`,
      meetingId: m.id,
      meetingUrl: sanitizeMeetingUrl(m.meetingUrl),
      time: m.startTime,
      title: `اجتماع: ${m.title}`,
      description: `${m.durationMinutes} دقيقة${m.note ? ` · ${m.note}` : ''}`,
      category: 'work',
      completed: m.completed,
    }));

  const timeline: Array<TimelineBlock & { meetingUrl?: string; meetingId?: string }> = [
    ...baseTimeline,
    ...meetingTimelineItems,
  ].sort((a, b) => a.time.localeCompare(b.time));

  const streaks = calculatePillarStreaks(state);
  const dayScore = calculateDayScore(todayLog, phase, isGymDay);
  const completedCount = timeline.filter((b) => b.completed).length;

  const todayDow = new Date(`${todayKey}T12:00:00`).getDay() as DayOfWeek;
  const arabicDayName = ARABIC_DAYS[todayDow];

  const todayTasks = state.workTasks.filter((t) => t.date === todayKey);

  // Progress ring math
  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (dayScore / 100) * ringCircumference;

  const handleBlockAction = (block: TimelineBlock) => {
    if (block.actionType === 'prayer' && block.prayerKey) {
      onOpenPrayerSheet(block.prayerKey);
      return;
    }
    if (block.actionType === 'gym') {
      onNavigateGym();
      return;
    }
    if (block.actionType === 'quiet_work_study') {
      onOpenQuietWorkStudy(30);
      return;
    }
    if (block.actionType === 'study') {
      const target = todayLog.minimumMode ? phase.studyMinutesMin : phase.studyMinutesFull;
      onOpenQuietWorkStudy(target);
      return;
    }
    if (block.actionType === 'shutdown') {
      onNavigateShutDown();
      return;
    }
    onToggleTimelineBlock(block);
  };

  return (
    <div className="space-y-6">
      {/* Demo Notice / Quick Onboarding Strip */}
      {state.profile.isDemoData && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-slate-100/80 dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] px-4 py-3.5">
          <div className="text-sm text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-slate-100">بيانات تجريبية جاهزة للتجربة</span>
            <span className="mx-1.5 text-slate-400">·</span>
            <span>يمكنك اختبار كل الشاشات فورًا أو تخصيص رصيدك السابق (75 يومًا) ومسارك الآن.</span>
          </div>
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="min-h-[40px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
          >
            إعداد تحديّ الخاص
          </button>
        </div>
      )}

      {/* Primary Hero Anchor: Day Summary + Controls */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  className="stroke-slate-200 dark:stroke-[#1E2B45]"
                  strokeWidth="5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  className={todayLog.minimumMode ? 'stroke-amber-500' : 'stroke-emerald-500'}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  style={{ transition: 'stroke-dashoffset 200ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
              </svg>
              <span className="absolute text-sm font-bold font-mono-num text-slate-900 dark:text-slate-100">
                {dayScore}%
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                <span>{arabicDayName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">اليوم {state.profile.currentChallengeDay} من 90</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">{phase.name}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                جدولك اليومي، يا {state.profile.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                أنجزت <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">{completedCount}</span> من{' '}
                <span className="font-mono-num">{timeline.length}</span> محطات اليوم
                {todayLog.minimumMode && ' · وضع الحد الأدنى لليوم الصعب مُفعّل'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleMinimumMode}
              className={`flex items-center gap-2 min-h-[44px] px-4 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                todayLog.minimumMode
                  ? 'bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-300'
                  : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-200 hover:border-amber-500/60'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span>{todayLog.minimumMode ? 'يوم ضغط مُفعّل (الحد الأدنى)' : 'يوم ضغط / الحد الأدنى'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleGymDayOverride}
              className={`flex items-center gap-2 min-h-[44px] px-4 rounded-xl text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                isGymDay
                  ? 'bg-blue-600/10 border-blue-500/50 text-blue-700 dark:text-blue-300'
                  : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-200'
              }`}
            >
              {isGymDay ? <Dumbbell className="w-4 h-4 shrink-0" /> : <Sun className="w-4 h-4 shrink-0" />}
              <span>{isGymDay ? 'يوم جيم' : 'يوم راحة'}</span>
            </button>
          </div>
        </div>

        {/* 4 Base Pillars Streak Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-200 dark:border-[#1E2B45]">
          {[
            { label: 'الصلوات الخمس', value: streaks.prayers, icon: Moon, accent: 'text-emerald-600 dark:text-emerald-400' },
            { label: 'الجيم الصباحي', value: streaks.gym, icon: Dumbbell, accent: 'text-blue-600 dark:text-blue-400' },
            { label: 'الدش البارد', value: streaks.coldShower, icon: Flame, accent: 'text-sky-600 dark:text-sky-400' },
            { label: 'درع العادات', value: streaks.noSmoking, icon: ShieldCheck, accent: 'text-emerald-600 dark:text-emerald-400' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200/80 dark:border-[#1E2B45]"
              >
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
                  <p className="text-lg font-bold font-mono-num text-slate-900 dark:text-slate-100 mt-0.5">
                    {stat.value} <span className="text-xs font-normal text-slate-500">يوم</span>
                  </p>
                </div>
                <Icon className={`w-5 h-5 shrink-0 ${stat.accent}`} />
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Real-Time Work Focus Engine (Clock + Task Title + Estimation + 10-min Snooze) */}
      <WorkFocusPanel
        todayKey={todayKey}
        workSchedule={state.profile.workSchedule}
        todayTasks={todayTasks}
        soundEnabled={state.profile.notifications.soundEnabled}
        notificationsEnabled={state.profile.notifications.enabled}
        onStartTask={onStartWorkTask}
        onUpdateTask={onUpdateWorkTask}
        onOpenQuietWorkStudy={onOpenQuietWorkStudy}
      />

      {/* Rule 3: Never Miss Twice Recovery Banner */}
      {recoveryAlerts.length > 0 && (
        <section
          aria-label="وضع الاستعادة"
          className="rounded-2xl bg-amber-50 dark:bg-amber-950/25 border border-amber-300/80 dark:border-amber-700/50 p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-2">
              <div>
                <h2 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  وضع الاستعادة — قاعدة «ممنوع يومين ورا بعض»
                </h2>
                <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                  لم يُصفَّر تحديك؛ هدفك اليوم فقط هو كسر السلسلة السلبية في المحور الذي فاتك بالأمس:
                </p>
              </div>
              <div className="space-y-1.5">
                {recoveryAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-100 py-1.5 border-t border-amber-200/70 dark:border-amber-800/40"
                  >
                    <span>
                      <strong>{alert.pillar}:</strong> {alert.message}
                    </span>
                    <span className="text-amber-700 dark:text-amber-300 font-medium">
                      {alert.actionHint}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main 2-Column Workspace on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daily Chronological Timeline */}
        <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-[#1E2B45]">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                خط اليوم الزمني الذكي
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                مواقيت {state.profile.prayerTimes.city}
                {state.profile.prayerTimes.autoDynamic ? ' (تحديث يومي ديناميكي)' : ''} ·{' '}
                {isGymDay ? 'يوم جيم' : 'يوم راحة'}
              </p>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
              {completedCount} / {timeline.length} مكتمل
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-[#1E2B45]">
            {timeline.map((block) => {
              const displayDesc =
                todayLog.minimumMode && block.minDescription
                  ? block.minDescription
                  : block.description;

              return (
                <div
                  key={block.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-4 transition-colors ${
                    block.completed
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/10'
                      : 'hover:bg-slate-50/80 dark:hover:bg-[#162138]/60'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (block.meetingId) {
                          onToggleMeetingDone(block.meetingId);
                        } else {
                          onToggleTimelineBlock(block);
                        }
                      }}
                      aria-label={block.completed ? `إلغاء إتمام ${block.title}` : `إتمام ${block.title}`}
                      className={`mt-0.5 w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl border flex items-center justify-center transition-all shrink-0 ${
                        block.completed
                          ? 'bg-emerald-600 border-emerald-600 text-white animate-subtle-pop'
                          : 'bg-slate-50 dark:bg-[#0B1120] border-slate-300 dark:border-[#2B3B5C] text-transparent hover:border-emerald-500'
                      }`}
                    >
                      <Check className="w-5 h-5" />
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono-num font-medium text-slate-700 dark:text-slate-300">
                          {formatTimeArabic(block.time)}
                        </span>
                        {block.inMosque && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                              <Building2 className="w-3 h-3" />
                              في المسجد
                            </span>
                          </>
                        )}
                        {block.isRecoveryTarget && !block.completed && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-600 dark:text-amber-400 font-semibold">
                              وضع الاستعادة اليوم
                            </span>
                          </>
                        )}
                      </div>

                      <h3
                        className={`text-sm sm:text-[15px] font-semibold mt-0.5 ${
                          block.completed
                            ? 'text-slate-500 dark:text-slate-400 line-through'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {block.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {displayDesc}
                      </p>
                    </div>
                  </div>

                  {block.meetingUrl ? (
                    <a
                      href={block.meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="self-end sm:self-center min-h-[40px] px-3.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>دخول الميتنج</span>
                    </a>
                  ) : block.actionLabel ? (
                    <button
                      type="button"
                      onClick={() => handleBlockAction(block)}
                      className={`self-end sm:self-center min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        block.actionType === 'quiet_work_study'
                          ? 'bg-blue-600 text-white hover:bg-blue-500'
                          : 'bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-200 hover:border-emerald-500/60'
                      }`}
                    >
                      {block.actionLabel}
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Side Tools: Meetings/Calendar, Quiet Work Study, Water, Phase */}
        <aside className="lg:col-span-4 space-y-5">
          <MeetingsPanel
            todayKey={todayKey}
            calendarUrl={state.profile.calendarUrl}
            meetings={state.meetings}
            onSaveCalendarUrl={onSaveCalendarUrl}
            onAddMeeting={onAddMeeting}
            onToggleMeetingDone={onToggleMeetingDone}
            onDeleteMeeting={onDeleteMeeting}
          />

          {/* Quick Quiet-Work Study Trigger */}
          <div className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                استغلال الوقت الهادئ في الشغل
              </h3>
              <Clock className="w-4 h-4 text-blue-500" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
              لو الشغل هادي دلوقتي، افتح جلسة مركزة 25–30 دقيقة في مسارك المهني واختصر ضغط المساء.
            </p>
            <button
              type="button"
              onClick={() => onOpenQuietWorkStudy(25)}
              className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 active:scale-[0.98] transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>الشغل هادي دلوقتي (25 دقيقة)</span>
            </button>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-3 pt-3 border-t border-slate-100 dark:border-[#1E2B45]">
              <span>مذاكرة اليوم</span>
              <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                {todayLog.studyMinutes} / {todayLog.minimumMode ? phase.studyMinutesMin : phase.studyMinutesFull} دقيقة
              </span>
            </div>
          </div>

          {/* Water Tracker */}
          <div className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4 text-sky-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  متتبع شرب الماء
                </h3>
              </div>
              <span className="text-sm font-bold font-mono-num text-sky-600 dark:text-sky-400">
                {todayLog.nutrition.waterCups} / 8 أكواب
              </span>
            </div>

            <div className="grid grid-cols-8 gap-1.5 mb-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-2.5 rounded-sm transition-colors ${
                    i < todayLog.nutrition.waterCups
                      ? 'bg-sky-500'
                      : 'bg-slate-200 dark:bg-[#1E2B45]'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAddWater(1)}
                className="flex-1 min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-sm font-semibold text-slate-900 dark:text-slate-100 hover:border-sky-500/60 transition-colors"
              >
                + كوب ماء
              </button>
              <button
                type="button"
                onClick={() => onAddWater(-1)}
                disabled={todayLog.nutrition.waterCups <= 0}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2B45] text-sm text-slate-500 dark:text-slate-400 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-[#17233D] transition-colors"
              >
                −
              </button>
            </div>
          </div>

          {/* Current Phase Targets */}
          <div className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {phase.name}
              </h3>
              <Sparkles className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              {phase.dayRange} · {phase.subtitle}
            </p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              {phase.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
