import React, { useEffect, useState } from 'react';
import {
  BellOff,
  Briefcase,
  Check,
  Clock,
  Pause,
  Play,
  Plus,
  Sparkles,
  Timer,
} from 'lucide-react';
import { WorkScheduleSettings, WorkTask } from '../types/mehwar';
import { formatTimeArabic } from '../utils/behavioralEngine';
import { playGentleChime, sendAppNotification } from '../utils/notifications';

interface WorkFocusPanelProps {
  todayKey: string;
  workSchedule: WorkScheduleSettings;
  todayTasks: WorkTask[];
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  onStartTask: (title: string, estimatedMinutes: number) => void;
  onUpdateTask: (taskId: string, updates: Partial<WorkTask>) => void;
  onOpenQuietWorkStudy: (minutes: number) => void;
}

const ESTIMATION_PRESETS = [15, 25, 30, 45, 60, 90];

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export const WorkFocusPanel: React.FC<WorkFocusPanelProps> = ({
  workSchedule,
  todayTasks,
  soundEnabled,
  notificationsEnabled,
  onStartTask,
  onUpdateTask,
  onOpenQuietWorkStudy,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [forceWorkFocus, setForceWorkFocus] = useState(false);
  const [snoozeUntilMs, setSnoozeUntilMs] = useState<number | null>(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(30);
  const [customEst, setCustomEst] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const activeTask = todayTasks.find((t) => t.status === 'active' || t.status === 'paused') || null;
  const completedTasks = todayTasks.filter((t) => t.status === 'completed');

  // Tick real-time clock every second
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Sync elapsed seconds when an active task is running
  useEffect(() => {
    if (!activeTask) {
      setElapsedSeconds(0);
      return;
    }
    if (activeTask.status === 'paused') return;

    const startedMs = new Date(activeTask.startedAt).getTime();
    const baseSeconds = Math.max(
      activeTask.actualMinutes * 60,
      Number.isNaN(startedMs) ? 0 : Math.floor((Date.now() - startedMs) / 1000)
    );
    setElapsedSeconds(baseSeconds);

    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTask?.id, activeTask?.status]);

  // Check if current real clock falls inside work hours
  const currentMinutesOfDay = now.getHours() * 60 + now.getMinutes();
  const startMins = timeToMinutes(workSchedule.workStartTime || '09:00');
  const endMins = timeToMinutes(workSchedule.workEndTime || '17:00');
  const isWithinWorkHours = currentMinutesOfDay >= startMins && currentMinutesOfDay < endMins;
  const isWorkFocusActive = isWithinWorkHours || forceWorkFocus;

  const snoozeRemainingSec =
    snoozeUntilMs !== null ? Math.max(0, Math.ceil((snoozeUntilMs - now.getTime()) / 1000)) : 0;

  // Automatically re-prompt when the 10-minute snooze expires
  useEffect(() => {
    if (snoozeUntilMs !== null && now.getTime() >= snoozeUntilMs) {
      setSnoozeUntilMs(null);
      if (isWorkFocusActive && !activeTask) {
        if (notificationsEnabled) {
          sendAppNotification(
            'مِحور 90 · متابعة الشغل',
            'مرّت 10 دقائق — هل عندك تاسك شغال عليها دلوقتي؟',
            soundEnabled
          );
        } else if (soundEnabled) {
          playGentleChime('alert');
        }
      }
    }
  }, [now, snoozeUntilMs, isWorkFocusActive, activeTask, notificationsEnabled, soundEnabled]);

  const handleSnooze = () => {
    const mins = Math.max(1, workSchedule.checkInIntervalMinutes || 10);
    setSnoozeUntilMs(Date.now() + mins * 60 * 1000);
    setShowTaskForm(false);
  };

  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = taskTitle.trim();
    if (!trimmed) return;
    const est = customEst.trim()
      ? Math.min(480, Math.max(5, Number(customEst) || 30))
      : estimatedMinutes;
    onStartTask(trimmed, est);
    setTaskTitle('');
    setCustomEst('');
    setShowTaskForm(false);
    setSnoozeUntilMs(null);
    if (soundEnabled) playGentleChime('complete');
  };

  const handleCompleteActiveTask = () => {
    if (!activeTask) return;
    const actualMins = Math.max(1, Math.round(elapsedSeconds / 60));
    onUpdateTask(activeTask.id, {
      status: 'completed',
      actualMinutes: actualMins,
      completedAt: new Date().toISOString(),
    });
    if (soundEnabled) playGentleChime('complete');
  };

  const handleTogglePause = () => {
    if (!activeTask) return;
    const actualMins = Math.max(0, Math.round(elapsedSeconds / 60));
    if (activeTask.status === 'active') {
      onUpdateTask(activeTask.id, { status: 'paused', actualMinutes: actualMins });
    } else {
      onUpdateTask(activeTask.id, {
        status: 'active',
        startedAt: new Date(Date.now() - elapsedSeconds * 1000).toISOString(),
      });
    }
  };

  const formatDuration = (totalSec: number) => {
    const abs = Math.abs(totalSec);
    const h = Math.floor(abs / 3600);
    const m = Math.floor((abs % 3600) / 60);
    const s = abs % 60;
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentClockStr = now.toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const estTotalSeconds = activeTask ? activeTask.estimatedMinutes * 60 : 0;
  const remainingSec = estTotalSeconds - elapsedSeconds;
  const isOvertime = remainingSec < 0;
  const progressPct = activeTask
    ? Math.min(100, Math.round((elapsedSeconds / Math.max(1, estTotalSeconds)) * 100))
    : 0;

  return (
    <section
      aria-label="وضع التركيز في وقت الشغل"
      className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
        isWorkFocusActive
          ? 'bg-white dark:bg-[#111A2E] border-blue-500/50'
          : 'bg-white dark:bg-[#111A2E] border-slate-200 dark:border-[#1E2B45]'
      }`}
    >
      {/* Top Row: Live Clock + Work Window Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-[#1E2B45]">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isWorkFocusActive
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                الساعة الآن {currentClockStr}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                وقت الشغل: {formatTimeArabic(workSchedule.workStartTime)} –{' '}
                {formatTimeArabic(workSchedule.workEndTime)}
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {isWorkFocusActive
                ? 'وضع التركيز في الشغل مُفعّل الآن'
                : 'مساعد التركيز لوقت الشغل'}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setForceWorkFocus((v) => !v)}
          className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
            isWorkFocusActive
              ? 'bg-blue-600/12 border-blue-500/40 text-blue-700 dark:text-blue-300'
              : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-200 hover:border-blue-500'
          }`}
        >
          {isWithinWorkHours
            ? 'داخل ساعات العمل تلقائيًا'
            : forceWorkFocus
              ? 'إيقاف وضع الشغل اليدوي'
              : 'تفعيل وضع الشغل الآن'}
        </button>
      </div>

      {/* Body: Active Task OR Check-In Prompt OR Snoozed State */}
      <div className="mt-4">
        {activeTask ? (
          <div className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-blue-500/40 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                  تركيز نشط على التاسك الحالية · الاستميشن {activeTask.estimatedMinutes} دقيقة
                </p>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {activeTask.title}
                </h3>
              </div>

              <div className="text-right sm:text-left shrink-0">
                <p
                  className={`text-2xl font-bold font-mono-num ${
                    isOvertime
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {isOvertime ? `+${formatDuration(remainingSec)}` : formatDuration(remainingSec)}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isOvertime ? 'تجاوزت الاستميشن' : 'متبقي من الاستميشن'} · المنقضي{' '}
                  <span className="font-mono-num">{formatDuration(elapsedSeconds)}</span>
                </p>
              </div>
            </div>

            <div className="h-2 rounded-full bg-slate-200 dark:bg-[#1E2B45] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isOvertime ? 'bg-amber-500' : 'bg-blue-500'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCompleteActiveTask}
                className="flex-1 min-h-[44px] px-4 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                <span>أنهيت التاسك</span>
              </button>
              <button
                type="button"
                onClick={handleTogglePause}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2B45] bg-white dark:bg-[#111A2E] text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
              >
                {activeTask.status === 'active' ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>إيقاف مؤقت</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>استكمال</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : snoozeRemainingSec > 0 ? (
          <div className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
              <BellOff className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                تم تأجيل السؤال — سأسألك مجددًا بعد{' '}
                <strong className="font-mono-num text-slate-900 dark:text-slate-100">
                  {formatDuration(snoozeRemainingSec)}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSnoozeUntilMs(null);
                setShowTaskForm(true);
              }}
              className="min-h-[40px] px-3.5 rounded-xl bg-blue-600 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              أضف تاسك الآن
            </button>
          </div>
        ) : showTaskForm ? (
          <form
            onSubmit={handleSubmitTask}
            className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-blue-500/40 p-4 space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                عنوان التاسك فقط (لا تحتاج لتفاصيل طويلة)
              </label>
              <input
                type="text"
                autoFocus
                required
                maxLength={200}
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="مثال: مراجعة PR، إصلاح Bug تسجيل الدخول، تجهيز تقرير..."
                className="w-full min-h-[44px] rounded-xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                الاستميشن (كم دقيقة تتوقع أن تأخذ التاسك؟)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {ESTIMATION_PRESETS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setEstimatedMinutes(m);
                      setCustomEst('');
                    }}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-mono-num font-semibold border transition-colors ${
                      !customEst && estimatedMinutes === m
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white dark:bg-[#111A2E] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m} د
                  </button>
                ))}
                <input
                  type="number"
                  min={5}
                  max={480}
                  value={customEst}
                  onChange={(e) => setCustomEst(e.target.value)}
                  placeholder="مخصص (د)"
                  className="w-28 min-h-[40px] rounded-xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] px-3 text-xs font-mono-num text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 transition-colors flex items-center gap-2"
              >
                <Timer className="w-4 h-4" />
                <span>ابدأ التركيز معي</span>
              </button>
              <button
                type="button"
                onClick={handleSnooze}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2B45] text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                تجاهل لمدة {workSchedule.checkInIntervalMinutes || 10} دقائق
              </button>
            </div>
          </form>
        ) : (
          <div className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  {isWorkFocusActive
                    ? 'هل عندك تاسك شغال عليها دلوقتي؟'
                    : 'تجهيز تاسك شغل سريعة مع Estimation'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  اكتب عنوان التاسك وحدد الاستميشن لأركز معك عليها، أو أجّل السؤال {workSchedule.checkInIntervalMinutes || 10} دقائق، أو استغل هدوء الشغل في المذاكرة.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowTaskForm(true)}
                  className="min-h-[44px] px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>آه، عندي تاسك</span>
                </button>
                <button
                  type="button"
                  onClick={handleSnooze}
                  className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1E2B45] bg-white dark:bg-[#111A2E] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-amber-500/60 transition-colors whitespace-nowrap"
                >
                  تجاهل {workSchedule.checkInIntervalMinutes || 10} د
                </button>
                <button
                  type="button"
                  onClick={() => onOpenQuietWorkStudy(25)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-emerald-600/12 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-600/20 transition-colors flex items-center gap-1 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>الشغل هادي (ذاكر 25 د)</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Completed Work Tasks Log for Today */}
        {completedTasks.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-[#1E2B45]">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
              <span className="font-semibold">تاسكات الشغل المنجزة اليوم ({completedTasks.length})</span>
              <span className="font-mono-num">
                إجمالي التركيز: {completedTasks.reduce((s, t) => s + t.actualMinutes, 0)} دقيقة
              </span>
            </div>
            <div className="space-y-1.5">
              {completedTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-2 text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200/70 dark:border-[#1E2B45]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="text-slate-800 dark:text-slate-200 truncate">{t.title}</span>
                  </div>
                  <span className="font-mono-num text-slate-500 dark:text-slate-400 shrink-0 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {t.actualMinutes} د / استميشن {t.estimatedMinutes} د
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
