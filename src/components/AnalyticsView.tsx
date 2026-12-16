import React, { useState } from 'react';
import {
  CalendarDays,
  Check,
  Coffee,
  Compass,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatDateKey, getWeekKey, RECHARGE_IDEAS } from '../data/defaults';
import { MehwarState } from '../types/mehwar';
import {
  calculateDayScore,
  calculatePillarStreaks,
  calculateRadarScores,
  getPhaseInfo,
  isGymDayForDate,
} from '../utils/behavioralEngine';

interface AnalyticsViewProps {
  state: MehwarState;
  todayKey: string;
  onSaveWeeklyRecharge: (activity: string, completed: boolean) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  state,
  todayKey,
  onSaveWeeklyRecharge,
}) => {
  const streaks = calculatePillarStreaks(state);
  const radarScores = calculateRadarScores(state);
  const currentWeekKey = getWeekKey(todayKey);
  const currentRecharge = state.weeklyRecharges.find((r) => r.weekKey === currentWeekKey);

  const [selectedActivity, setSelectedActivity] = useState(
    currentRecharge?.activity || RECHARGE_IDEAS[0]
  );
  const [customActivity, setCustomActivity] = useState('');
  const [selectedHeatmapDay, setSelectedHeatmapDay] = useState<number>(
    state.profile.currentChallengeDay
  );

  // Build 90-day grid mapped from startDate
  const start = new Date(`${state.profile.startDate}T12:00:00`);
  const heatmapCells = Array.from({ length: 90 }).map((_, idx) => {
    const dayNum = idx + 1;
    const d = new Date(start);
    d.setDate(start.getDate() + idx);
    const key = formatDateKey(d);
    const log = state.logs[key];
    const phaseInfo = getPhaseInfo(dayNum);
    const isGym = isGymDayForDate(state, key, log);
    const score = log ? calculateDayScore(log, phaseInfo, isGym) : null;
    return {
      dayNum,
      date: key,
      log,
      score,
      isFuture: dayNum > state.profile.currentChallengeDay,
      isToday: dayNum === state.profile.currentChallengeDay,
    };
  });

  const inspectedCell =
    heatmapCells.find((c) => c.dayNum === selectedHeatmapDay) ||
    heatmapCells[state.profile.currentChallengeDay - 1];

  // Weekly Friday Summary (Last 7 logged days)
  const last7 = Object.values(state.logs)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);
  const avgScore7 =
    last7.length > 0
      ? Math.round(
          last7.reduce((sum, l) => {
            const p = getPhaseInfo(l.challengeDay);
            return sum + calculateDayScore(l, p, isGymDayForDate(state, l.date, l));
          }, 0) / last7.length
        )
      : 0;
  const gymSessions7 = last7.filter((l) => l.workoutCompleted).length;
  const studyHours7 = (last7.reduce((s, l) => s + l.studyMinutes, 0) / 60).toFixed(1);
  const urgeVictoriesTotal = Object.values(state.logs).reduce((s, l) => s + l.urgeVictories, 0);

  // Custom SVG Radar Chart Geometry
  const radarSize = 260;
  const center = radarSize / 2;
  const maxRadius = 86;
  const axesCount = radarScores.length;

  const getRadarPoint = (index: number, valueRatio: number) => {
    const angle = (Math.PI * 2 * index) / axesCount - Math.PI / 2;
    return {
      x: center + Math.cos(angle) * maxRadius * valueRatio,
      y: center + Math.sin(angle) * maxRadius * valueRatio,
    };
  };

  const radarPolygonPoints = radarScores
    .map((item, i) => {
      const pt = getRadarPoint(i, Math.max(0.08, item.score / 100));
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  const handleSaveRecharge = (completed: boolean) => {
    const act = customActivity.trim() || selectedActivity;
    onSaveWeeklyRecharge(act, completed);
    if (customActivity.trim()) {
      setSelectedActivity(customActivity.trim());
      setCustomActivity('');
    }
  };

  const getHeatmapColor = (score: number | null, isFuture: boolean, isMin?: boolean) => {
    if (isFuture || score === null) return 'bg-slate-100 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45]';
    if (isMin && score >= 60) return 'bg-amber-500/80 border-amber-400';
    if (score >= 85) return 'bg-emerald-500 border-emerald-400';
    if (score >= 65) return 'bg-emerald-600/70 border-emerald-500/60';
    if (score >= 40) return 'bg-emerald-800/50 border-emerald-700/50';
    return 'bg-rose-500/40 border-rose-500/50';
  };

  return (
    <div className="space-y-6">
      {/* Top Shield & 3-Phase Roadmap */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-[#1E2B45]">
          <div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              لوحة الـ 90 يومًا والتوازن النفسي
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              حصاد الانضباط عبر المراحل الثلاث
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-500/40 px-4 py-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">درع العادات النظيفة</p>
                <p className="text-base font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
                  {streaks.noSmoking} يوم · {urgeVictoriesTotal} انتصار زنقة
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Phases Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
          {[1, 2, 3].map((pNum) => {
            const pInfo = getPhaseInfo(pNum === 1 ? 1 : pNum === 2 ? 31 : 61);
            const isActive =
              (pNum === 1 && state.profile.currentChallengeDay <= 30) ||
              (pNum === 2 &&
                state.profile.currentChallengeDay >= 31 &&
                state.profile.currentChallengeDay <= 60) ||
              (pNum === 3 && state.profile.currentChallengeDay >= 61);
            const isPast =
              (pNum === 1 && state.profile.currentChallengeDay > 30) ||
              (pNum === 2 && state.profile.currentChallengeDay > 60);

            return (
              <div
                key={pNum}
                className={`rounded-xl border p-4 ${
                  isActive
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/15 border-emerald-500/60'
                    : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45]'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono-num text-slate-500 dark:text-slate-400">{pInfo.dayRange}</span>
                  <span
                    className={`font-semibold ${
                      isActive
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : isPast
                          ? 'text-blue-500'
                          : 'text-slate-400'
                    }`}
                  >
                    {isActive ? 'المرحلة الحالية' : isPast ? 'مكتملة' : 'قادمة'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{pInfo.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{pInfo.subtitle}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 90-Day Heatmap + 6-Axis Radar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 90-Day Heatmap */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                الخريطة الحرارية لـ 90 يومًا
              </h2>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> كامل
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" /> يوم ضغط
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-slate-200 dark:bg-[#1E2B45]" /> قادم
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {[
              { label: 'الشهر الأول: التثبيت (1–30)', slice: heatmapCells.slice(0, 30) },
              { label: 'الشهر الثاني: رفع الجودة (31–60)', slice: heatmapCells.slice(30, 60) },
              { label: 'الشهر الثالث: الحصاد والإتقان (61–90)', slice: heatmapCells.slice(60, 90) },
            ].map((group) => (
              <div key={group.label}>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  {group.label}
                </p>
                <div className="grid grid-cols-10 sm:grid-cols-15 gap-1.5">
                  {group.slice.map((cell) => (
                    <button
                      key={cell.dayNum}
                      type="button"
                      onClick={() => setSelectedHeatmapDay(cell.dayNum)}
                      title={`يوم ${cell.dayNum} (${cell.date})`}
                      className={`h-7 rounded-md border text-[10px] font-mono-num transition-transform active:scale-95 ${getHeatmapColor(
                        cell.score,
                        cell.isFuture,
                        cell.log?.minimumMode
                      )} ${
                        cell.dayNum === selectedHeatmapDay
                          ? 'ring-2 ring-blue-500 ring-offset-1 ring-offset-white dark:ring-offset-[#111A2E]'
                          : ''
                      } ${
                        cell.score !== null && cell.score >= 60
                          ? 'text-white font-semibold'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {cell.dayNum}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Inspected Day Details */}
          {inspectedCell && (
            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-[#1E2B45] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
              <div>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  اليوم {inspectedCell.dayNum}
                </span>
                <span className="mx-1.5 text-slate-400">·</span>
                <span className="font-mono-num">{inspectedCell.date}</span>
                {inspectedCell.log?.minimumMode && (
                  <>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span className="text-amber-600 dark:text-amber-400 font-semibold">يوم ضغط (حد أدنى)</span>
                  </>
                )}
              </div>
              {inspectedCell.log ? (
                <div className="font-mono-num">
                  الإنجاز: <strong className="text-emerald-600 dark:text-emerald-400">{inspectedCell.score}%</strong>
                  {' · '}مذاكرة: {inspectedCell.log.studyMinutes} د{' · '}قرآن: {inspectedCell.log.quranPagesRead} ص
                </div>
              ) : (
                <span className="text-slate-400">يوم قادم في رحلتك</span>
              )}
            </div>
          )}
        </section>

        {/* 6-Axis Radar Chart */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-1">
            <Compass className="w-5 h-5 text-blue-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              مؤشر التوازن بين المحاور الستة
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            متوسط الأداء الفعلي خلال آخر 14 يومًا لضمان النمو المتوازن.
          </p>

          <div className="flex justify-center">
            <svg viewBox={`0 0 ${radarSize} ${radarSize}`} className="w-64 h-64 overflow-visible" role="img" aria-label="مؤشر التوازن بين المحاور الستة">
              {[0.33, 0.66, 1].map((ring) => (
                <polygon
                  key={ring}
                  fill="none"
                  className="stroke-slate-200 dark:stroke-[#1E2B45]"
                  strokeWidth="1"
                  points={radarScores
                    .map((_, i) => {
                      const pt = getRadarPoint(i, ring);
                      return `${pt.x},${pt.y}`;
                    })
                    .join(' ')}
                />
              ))}

              {radarScores.map((_, i) => {
                const pt = getRadarPoint(i, 1);
                return (
                  <line
                    key={i}
                    x1={center}
                    y1={center}
                    x2={pt.x}
                    y2={pt.y}
                    className="stroke-slate-200 dark:stroke-[#1E2B45]"
                    strokeWidth="1"
                  />
                );
              })}

              <polygon
                points={radarPolygonPoints}
                className="fill-emerald-500/20 stroke-emerald-500"
                strokeWidth="2.5"
              />

              {radarScores.map((item, i) => {
                const pt = getRadarPoint(i, Math.max(0.08, item.score / 100));
                const labelPt = getRadarPoint(i, 1.24);
                return (
                  <g key={item.axis}>
                    <circle cx={pt.x} cy={pt.y} r="4" className="fill-emerald-500" />
                    <text
                      x={labelPt.x}
                      y={labelPt.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold"
                    >
                      {item.axis}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-3 pt-4 border-t border-slate-200 dark:border-[#1E2B45]">
            {radarScores.map((r) => (
              <div key={r.axis} className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B1120]">
                <span className="text-slate-600 dark:text-slate-300">{r.axis}</span>
                <span className="font-mono-num font-bold text-slate-900 dark:text-slate-100">{r.score}%</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Weekly Recharge Planner + Friday Weekly Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Weekly Recharge */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <Coffee className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                مخطط الخروجة الهادئة (Weekly Recharge)
              </h2>
            </div>
            {currentRecharge?.completed && (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                أُنجز تجديد هذا الأسبوع
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
            تذكير مساء الخميس والجمعة لاختيار نشاط تجديد واحد هادئ يناسب شخصيتك ويُحتسب ضمن إنجازات الأسبوع لحماية التوازن النفسي.
          </p>

          <div className="space-y-2 mb-4">
            {RECHARGE_IDEAS.map((idea) => {
              const active = selectedActivity === idea && !customActivity;
              return (
                <button
                  key={idea}
                  type="button"
                  onClick={() => {
                    setSelectedActivity(idea);
                    setCustomActivity('');
                  }}
                  className={`w-full text-right min-h-[44px] px-3.5 rounded-xl border text-sm transition-colors flex items-center justify-between ${
                    active
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-semibold'
                      : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{idea}</span>
                  {active && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={customActivity}
              onChange={(e) => setCustomActivity(e.target.value)}
              placeholder="أو اكتب نشاط تجديد هادئ مخصص..."
              className="flex-1 min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={() => handleSaveRecharge(true)}
              className="min-h-[44px] px-5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
            >
              تسجيل إتمام الخروجة
            </button>
          </div>
        </section>

        {/* Weekly Friday Summary */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-blue-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              ملخص الجمعة الأسبوعي
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            قراءة سريعة لأداء آخر 7 أيام لاتخاذ قرار واضح للأسبوع القادم.
          </p>

          <div className="divide-y divide-slate-100 dark:divide-[#1E2B45]">
            {[
              { label: 'متوسط الالتزام اليومي', value: `${avgScore7}%` },
              { label: 'جلسات الجيم المكتملة', value: `${gymSessions7} / ${state.profile.gymDays.length}` },
              { label: 'ساعات المذاكرة المهنية', value: `${studyHours7} ساعة` },
              { label: 'تجديد التوازن الأسبوعي', value: currentRecharge?.completed ? 'مكتمل' : 'مخطط للخميس/الجمعة' },
              {
                label: 'آخر قراءة لميزان الجمعة',
                value: `${state.weightHistory[state.weightHistory.length - 1]?.weightKg ?? state.profile.startingWeightKg} كجم`,
              },
            ].map((row) => (
              <div key={row.label} className="py-3 flex items-center justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-300">{row.label}</span>
                <span className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
