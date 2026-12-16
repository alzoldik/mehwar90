import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Edit3,
  GraduationCap,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Target,
} from 'lucide-react';
import { CareerTrack, DailyLog, MehwarState } from '../types/mehwar';
import { getPhaseInfo } from '../utils/behavioralEngine';
import { playGentleChime } from '../utils/notifications';

interface StudyHubViewProps {
  state: MehwarState;
  todayLog: DailyLog;
  presetMinutes: number | null;
  onClearPresetMinutes: () => void;
  onLogStudySession: (minutes: number) => void;
  onUpdateCareerTrack: (track: CareerTrack) => void;
}

const TIMER_MODES = [
  { minutes: 20, label: '20 دقيقة', sub: 'حد أدنى (يوم ضغط)' },
  { minutes: 30, label: '30 دقيقة', sub: 'وقت راحة الشغل' },
  { minutes: 45, label: '45 دقيقة', sub: 'مذاكرة مركزة' },
];

export const StudyHubView: React.FC<StudyHubViewProps> = ({
  state,
  todayLog,
  presetMinutes,
  onClearPresetMinutes,
  onLogStudySession,
  onUpdateCareerTrack,
}) => {
  const phase = getPhaseInfo(state.profile.currentChallengeDay);
  const [selectedMinutes, setSelectedMinutes] = useState<number>(presetMinutes || 30);
  const [secondsLeft, setSecondsLeft] = useState<number>((presetMinutes || 30) * 60);
  const [isRunning, setIsRunning] = useState<boolean>(Boolean(presetMinutes));
  const [editingTrack, setEditingTrack] = useState(false);
  const [trackTitle, setTrackTitle] = useState(state.careerTrack.title);
  const [trackGoal, setTrackGoal] = useState(state.careerTrack.goalDescription);
  const [newTaskInputs, setNewTaskInputs] = useState<Record<string, string>>({});
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [sessionLoggedBanner, setSessionLoggedBanner] = useState<string | null>(null);

  useEffect(() => {
    if (presetMinutes) {
      setSelectedMinutes(presetMinutes);
      setSecondsLeft(presetMinutes * 60);
      setIsRunning(true);
      onClearPresetMinutes();
    }
  }, [presetMinutes, onClearPresetMinutes]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setIsRunning(false);
          onLogStudySession(selectedMinutes);
          if (state.profile.notifications.soundEnabled) {
            playGentleChime('complete');
          }
          setSessionLoggedBanner(`أحسنت! تم تسجيل ${selectedMinutes} دقيقة مذاكرة في سجل اليوم.`);
          setTimeout(() => setSessionLoggedBanner(null), 4000);
          return selectedMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, selectedMinutes, onLogStudySession, state.profile.notifications.soundEnabled]);

  const handleSelectMode = (mins: number) => {
    setIsRunning(false);
    setSelectedMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleManualLog = () => {
    setIsRunning(false);
    setSecondsLeft(selectedMinutes * 60);
    onLogStudySession(selectedMinutes);
    if (state.profile.notifications.soundEnabled) {
      playGentleChime('complete');
    }
    setSessionLoggedBanner(`تم تسجيل جلسة ${selectedMinutes} دقيقة بنجاح.`);
    setTimeout(() => setSessionLoggedBanner(null), 3000);
  };

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const totalTasks = state.careerTrack.milestones.reduce((s, m) => s + m.tasks.length, 0);
  const doneTasks = state.careerTrack.milestones.reduce(
    (s, m) => s + m.tasks.filter((t) => t.done).length,
    0
  );
  const completionPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  // Weekly study hours across recent 7 logs
  const recent7Logs = Object.values(state.logs)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);
  const weeklyMinutes = recent7Logs.reduce((sum, l) => sum + l.studyMinutes, 0);
  const weeklyHours = (weeklyMinutes / 60).toFixed(1);

  const toggleTask = (milestoneId: string, taskId: string) => {
    const updated: CareerTrack = {
      ...state.careerTrack,
      milestones: state.careerTrack.milestones.map((m) =>
        m.id === milestoneId
          ? {
              ...m,
              tasks: m.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            }
          : m
      ),
    };
    onUpdateCareerTrack(updated);
  };

  const addTask = (milestoneId: string) => {
    const text = (newTaskInputs[milestoneId] || '').trim();
    if (!text) return;
    const updated: CareerTrack = {
      ...state.careerTrack,
      milestones: state.careerTrack.milestones.map((m) =>
        m.id === milestoneId
          ? {
              ...m,
              tasks: [...m.tasks, { id: `task-${Date.now()}`, title: text, done: false }],
            }
          : m
      ),
    };
    onUpdateCareerTrack(updated);
    setNewTaskInputs((prev) => ({ ...prev, [milestoneId]: '' }));
  };

  const addMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newMilestoneTitle.trim();
    if (!title) return;
    const nextWeek = state.careerTrack.milestones.length + 1;
    onUpdateCareerTrack({
      ...state.careerTrack,
      milestones: [
        ...state.careerTrack.milestones,
        {
          id: `ms-${Date.now()}`,
          weekNumber: nextWeek,
          title,
          tasks: [],
        },
      ],
    });
    setNewMilestoneTitle('');
  };

  const saveTrackInfo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCareerTrack({
      ...state.careerTrack,
      title: trackTitle.trim() || state.careerTrack.title,
      goalDescription: trackGoal.trim(),
    });
    setEditingTrack(false);
  };

  const timerProgress = 1 - secondsLeft / (selectedMinutes * 60);
  const radius = 64;
  const circ = 2 * Math.PI * radius;

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 font-medium">
              <GraduationCap className="w-4 h-4" />
              <span>مسار واحد للـ 90 يومًا · هدف اليوم: {todayLog.minimumMode ? phase.studyMinutesMin : phase.studyMinutesFull} دقيقة</span>
            </div>

            {editingTrack ? (
              <form onSubmit={saveTrackInfo} className="space-y-2.5 mt-3 max-w-xl">
                <input
                  type="text"
                  value={trackTitle}
                  onChange={(e) => setTrackTitle(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3 text-sm font-semibold text-slate-900 dark:text-slate-100"
                />
                <textarea
                  rows={2}
                  value={trackGoal}
                  onChange={(e) => setTrackGoal(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-3 text-xs text-slate-900 dark:text-slate-100"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="min-h-[38px] px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                  >
                    حفظ المسار
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTrack(false)}
                    className="min-h-[38px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2B45] text-xs"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-center gap-2 mt-1">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {state.careerTrack.title}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setTrackTitle(state.careerTrack.title);
                      setTrackGoal(state.careerTrack.goalDescription);
                      setEditingTrack(true);
                    }}
                    aria-label="تعديل المسار"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                  {state.careerTrack.goalDescription}
                </p>
              </>
            )}
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">ساعات هذا الأسبوع</p>
              <p className="text-xl font-bold font-mono-num text-blue-600 dark:text-blue-400">
                {weeklyHours} <span className="text-xs font-normal text-slate-500">ساعة</span>
              </p>
              <p className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                اليوم: {todayLog.studyMinutes} دقيقة
              </p>
            </div>
            <div className="h-10 w-px bg-slate-200 dark:bg-[#1E2B45]" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">إنجاز المسار</p>
              <p className="text-xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
                {completionPct}%
              </p>
              <p className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                {doneTasks} / {totalTasks} مهمة
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Focus Timer */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                مؤقت التركيز المدمج
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
              {todayLog.studySessionsCount} جلسات اليوم
            </span>
          </div>

          {/* 3 Quick Modes */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {TIMER_MODES.map((m) => (
              <button
                key={m.minutes}
                type="button"
                onClick={() => handleSelectMode(m.minutes)}
                className={`rounded-xl border p-2.5 text-center transition-colors ${
                  selectedMinutes === m.minutes
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="block text-xs font-bold font-mono-num">{m.label}</span>
                <span
                  className={`block text-[10px] mt-0.5 ${
                    selectedMinutes === m.minutes ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {m.sub}
                </span>
              </button>
            ))}
          </div>

          {/* Circular Timer */}
          <div className="flex flex-col items-center justify-center my-4">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-40 h-40 -rotate-90" viewBox="0 0 148 148">
                <circle
                  cx="74"
                  cy="74"
                  r={radius}
                  fill="none"
                  className="stroke-slate-200 dark:stroke-[#1E2B45]"
                  strokeWidth="8"
                />
                <circle
                  cx="74"
                  cy="74"
                  r={radius}
                  fill="none"
                  className="stroke-blue-500"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - timerProgress)}
                  style={{ transition: 'stroke-dashoffset 250ms linear' }}
                />
              </svg>
              <div className="absolute text-center">
                <span className="block text-3xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
                  {formatTimer(secondsLeft)}
                </span>
                <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {isRunning ? 'تركيز نشط' : 'جاهز للانطلاق'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 mt-5">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 transition-colors"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isRunning ? 'إيقاف مؤقت' : 'بدء الجلسة'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(selectedMinutes * 60);
              }}
              aria-label="إعادة المؤقت"
              className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#1E2B45] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#17233D]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleManualLog}
            className="mt-2.5 w-full min-h-[42px] rounded-xl bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
          >
            + تسجيل {selectedMinutes} دقيقة فورًا (أنجزتها خارج المؤقت)
          </button>

          {sessionLoggedBanner && (
            <p className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400 text-center">
              {sessionLoggedBanner}
            </p>
          )}
        </section>

        {/* Weekly Milestones & Micro-Tasks */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                الأهداف الأسبوعية والمهام الصغيرة (Milestones)
              </h2>
            </div>
            <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
              {completionPct}% مكتمل
            </span>
          </div>

          <div className="space-y-4">
            {state.careerTrack.milestones.map((ms) => {
              const msDone = ms.tasks.filter((t) => t.done).length;
              return (
                <div
                  key={ms.id}
                  className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {ms.title}
                    </h3>
                    <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400 shrink-0">
                      {msDone}/{ms.tasks.length}
                    </span>
                  </div>

                  <div className="space-y-2 mb-3">
                    {ms.tasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => toggleTask(ms.id, task.id)}
                        className="w-full text-right flex items-center gap-3 py-1.5 group"
                      >
                        <span
                          className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                            task.done
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 dark:border-[#2B3B5C] text-transparent group-hover:border-emerald-500'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span
                          className={`text-sm ${
                            task.done
                              ? 'line-through text-slate-400'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {task.title}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-slate-200/70 dark:border-[#1E2B45]">
                    <input
                      type="text"
                      value={newTaskInputs[ms.id] || ''}
                      onChange={(e) =>
                        setNewTaskInputs((prev) => ({ ...prev, [ms.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTask(ms.id);
                        }
                      }}
                      placeholder="أضف مهمة صغيرة جديدة..."
                      className="flex-1 min-h-[38px] rounded-lg bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] px-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => addTask(ms.id)}
                      className="min-h-[38px] px-3 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold hover:opacity-90"
                    >
                      إضافة
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={addMilestone} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newMilestoneTitle}
              onChange={(e) => setNewMilestoneTitle(e.target.value)}
              placeholder="إضافة هدف أسبوعي جديد (مثال: الأسبوع 9–10: الاختبار النهائي)..."
              className="flex-1 min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>هدف جديد</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
