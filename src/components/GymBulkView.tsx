import React, { useState } from 'react';
import {
  Check,
  Droplets,
  Dumbbell,
  Flame,
  Plus,
  Scale,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { ARABIC_DAYS, getWeekKey } from '../data/defaults';
import { DailyLog, GymTemplate, MehwarState, NutritionLog } from '../types/mehwar';
import { isGymDayForDate } from '../utils/behavioralEngine';

interface GymBulkViewProps {
  state: MehwarState;
  todayKey: string;
  todayLog: DailyLog;
  onCompleteWorkout: (templateId: string, updatedExercises: GymTemplate['exercises']) => void;
  onUpdateNutrition: (updates: Partial<NutritionLog>) => void;
  onLogSoulMeal: (mealName: string) => void;
  onLogWeight: (weightKg: number, note: string) => void;
}

export const GymBulkView: React.FC<GymBulkViewProps> = ({
  state,
  todayKey,
  todayLog,
  onCompleteWorkout,
  onUpdateNutrition,
  onLogSoulMeal,
  onLogWeight,
}) => {
  const isGymDay = isGymDayForDate(state, todayKey, todayLog);
  const [selectedTemplateId, setSelectedTemplateId] = useState(state.gymTemplates[0]?.id || 'upper_a');
  const activeTemplate =
    state.gymTemplates.find((t) => t.id === selectedTemplateId) || state.gymTemplates[0];

  const [weightsDraft, setWeightsDraft] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    state.gymTemplates.forEach((tpl) => {
      tpl.exercises.forEach((ex) => {
        map[ex.id] = ex.currentWeightKg;
      });
    });
    return map;
  });

  const [soulMealInput, setSoulMealInput] = useState('');
  const [weightInput, setWeightInput] = useState(
    String(state.weightHistory[state.weightHistory.length - 1]?.weightKg ?? state.profile.startingWeightKg)
  );
  const [weightNote, setWeightNote] = useState('');
  const [workoutSavedNotice, setWorkoutSavedNotice] = useState(false);

  const currentWeekKey = getWeekKey(todayKey);
  const weekSoulMeals = state.soulMeals.filter((m) => m.weekKey === currentWeekKey);
  const soulMealsRemaining = Math.max(0, state.profile.weeklySoulMealBudget - weekSoulMeals.length);

  const adjustWeight = (exerciseId: string, delta: number) => {
    setWeightsDraft((prev) => ({
      ...prev,
      [exerciseId]: Math.max(0, Math.round(((prev[exerciseId] ?? 0) + delta) * 10) / 10),
    }));
  };

  const handleSaveWorkout = () => {
    if (!activeTemplate) return;
    const updatedExercises = activeTemplate.exercises.map((ex) => ({
      ...ex,
      lastWeightKg: ex.currentWeightKg,
      currentWeightKg: weightsDraft[ex.id] ?? ex.currentWeightKg,
    }));
    onCompleteWorkout(activeTemplate.id, updatedExercises);
    setWorkoutSavedNotice(true);
    setTimeout(() => setWorkoutSavedNotice(false), 2600);
  };

  const handleAddSoulMeal = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = soulMealInput.trim();
    if (!trimmed) return;
    onLogSoulMeal(trimmed);
    setSoulMealInput('');
  };

  const handleAddWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(weightInput);
    if (Number.isNaN(parsed) || parsed < 30 || parsed > 220) return;
    onLogWeight(parsed, weightNote.trim());
    setWeightNote('');
  };

  // Weight Chart Calculation
  const weightPoints = state.weightHistory.slice(-8);
  const minW = weightPoints.length ? Math.min(...weightPoints.map((p) => p.weightKg)) - 0.8 : 65;
  const maxW = weightPoints.length ? Math.max(...weightPoints.map((p) => p.weightKg)) + 0.8 : 75;
  const rangeW = Math.max(1, maxW - minW);

  const latestWeight = weightPoints[weightPoints.length - 1]?.weightKg ?? state.profile.startingWeightKg;
  const totalGain = Math.round((latestWeight - state.profile.startingWeightKg) * 10) / 10;

  const avgCompoundWeight = Math.round(
    (state.gymTemplates.reduce(
      (sum, t) => sum + (t.exercises[0]?.currentWeightKg ?? 0),
      0
    ) /
      Math.max(1, state.gymTemplates.length)) *
      10
  ) / 10;

  const mealItems: Array<{ key: keyof NutritionLog; title: string; subtitle: string }> = [
    { key: 'preWorkoutSnack', title: 'سناك قبل التمرين', subtitle: '3–5 تمرات + موزة + كوب ماء' },
    { key: 'breakfast', title: '1. الفطار الصباحي', subtitle: 'غني بالبروتين والكارب المعقد (بيض/جبنة/خبز)' },
    { key: 'lunch', title: '2. الغداء الأساسي', subtitle: 'بروتين واضح + أرز/بطاطس + خضار' },
    { key: 'afternoonSnack', title: '3. سناك العصر (سعرات ذكية)', subtitle: 'مكسرات + تمر أو ساندوتش زبدة فول سوداني' },
    { key: 'dinner', title: '4. العشاء الصحي', subtitle: 'وجبة متوازنة بعد صلاة العشاء' },
    { key: 'bulkShake', title: 'الشيك اليومي للزيادة العضلية', subtitle: 'لبن + شوفان + موز + زبدة فول سوداني' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
              الجيم والزيادة العضلية النظيفة (Lean Bulk) · {isGymDay ? 'اليوم: يوم تمرين' : 'اليوم: يوم راحة واستشفاء'}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              تطور الأوزان والتغذية بدون تعقيد
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              أيام الجيم الأسبوعية: {state.profile.gymDays.map((d) => ARABIC_DAYS[d]).join(' · ')}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">الوزن الحالي</p>
              <p className="text-xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
                {latestWeight} <span className="text-xs font-normal text-slate-500">كجم</span>
              </p>
              <p className="text-xs font-mono-num text-emerald-600 dark:text-emerald-400">
                {totalGain >= 0 ? `+${totalGain}` : totalGain} كجم منذ البداية
              </p>
            </div>
            <div className="h-10 w-px bg-slate-200 dark:bg-[#1E2B45]" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">متوسط أوزان المركبة</p>
              <p className="text-xl font-bold font-mono-num text-blue-600 dark:text-blue-400">
                {avgCompoundWeight} <span className="text-xs font-normal text-slate-500">كجم</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">تقدم تدريجي</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Progressive Overload Gym Logger */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-blue-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                سجل التمرين وتطور الأوزان (Progressive Overload)
              </h2>
            </div>
            {todayLog.workoutCompleted && (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                تم تسجيل تمرين اليوم
              </span>
            )}
          </div>

          {/* 4-Day Split Segmented Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
            {state.gymTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplateId(tpl.id)}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold border transition-colors truncate ${
                  tpl.id === selectedTemplateId
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-300'
                }`}
              >
                {tpl.name.split('—')[0].trim()}
              </button>
            ))}
          </div>

          {activeTemplate && (
            <>
              <div className="mb-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {activeTemplate.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {activeTemplate.focus}
                </p>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-[#1E2B45] border-y border-slate-200 dark:border-[#1E2B45]">
                {activeTemplate.exercises.map((ex) => {
                  const val = weightsDraft[ex.id] ?? ex.currentWeightKg;
                  const delta = Math.round((val - ex.lastWeightKg) * 10) / 10;
                  return (
                    <div
                      key={ex.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {ex.name}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono-num">
                          <span>{ex.targetSets} مجموعات × {ex.targetReps}</span>
                          <span aria-hidden="true">·</span>
                          <span>السابق: {ex.lastWeightKg} كجم</span>
                          {delta !== 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className={delta > 0 ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-500'}>
                                {delta > 0 ? `+${delta}` : delta} كجم
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => adjustWeight(ex.id, -2.5)}
                          className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-sm font-bold text-slate-700 dark:text-slate-200"
                        >
                          −
                        </button>
                        <div className="min-w-[74px] text-center font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
                          {val} كجم
                        </div>
                        <button
                          type="button"
                          onClick={() => adjustWeight(ex.id, 2.5)}
                          className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-sm font-bold text-slate-700 dark:text-slate-200"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleSaveWorkout}
                  className="min-h-[46px] px-6 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 active:scale-[0.98] transition-all flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>إتمام التمرين اليوم وحفظ الأوزان</span>
                </button>
                {workoutSavedNotice && (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    تم تسجيل التمرين وتحديث الأوزان المرجعية
                  </span>
                )}
              </div>
            </>
          )}
        </section>

        {/* Simple Calorie-Free Nutrition + Soul Meal */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Utensils className="w-5 h-5 text-emerald-500" />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  نظام الأكل بدون تعقيد السعرات
                </h2>
              </div>
              <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                {mealItems.filter((m) => Boolean(todayLog.nutrition[m.key])).length}/6
              </span>
            </div>

            <div className="space-y-2">
              {mealItems.map((item) => {
                const checked = Boolean(todayLog.nutrition[item.key]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      onUpdateNutrition({ [item.key]: !checked } as Partial<NutritionLog>)
                    }
                    className={`w-full text-right rounded-xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
                      checked
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/15 border-emerald-500/40'
                        : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] hover:border-emerald-500/40'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                    <span
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${
                        checked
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

            {/* Water Row */}
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-[#1E2B45] flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <Droplets className="w-4 h-4 text-sky-500" />
                <span>أكواب الماء اليوم</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateNutrition({ waterCups: Math.max(0, todayLog.nutrition.waterCups - 1) })
                  }
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] text-sm font-bold"
                >
                  −
                </button>
                <span className="min-w-[44px] text-center font-mono-num text-sm font-bold text-sky-600 dark:text-sky-400">
                  {todayLog.nutrition.waterCups}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateNutrition({ waterCups: Math.min(16, todayLog.nutrition.waterCups + 1) })
                  }
                  className="w-9 h-9 rounded-lg bg-sky-600 text-white text-sm font-bold"
                >
                  +
                </button>
              </div>
            </div>
          </section>

          {/* Flexible Soul Meal */}
          <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-500" />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  وجبة المزاج المرنة (بدون ذنب)
                </h2>
              </div>
              <span className="text-xs font-mono-num text-amber-600 dark:text-amber-400 font-semibold">
                المتبقي: {soulMealsRemaining} / {state.profile.weeklySoulMealBudget}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
              رصيد أسبوعي (1–2 وجبة مثل مكرونة بشاميل أو أكلة مفضلة) تُسجَّل دون خصم نقاط لدعم معدل الحرق العالي والاستمرارية.
            </p>

            <form onSubmit={handleAddSoulMeal} className="flex gap-2 mb-3">
              <input
                type="text"
                value={soulMealInput}
                onChange={(e) => setSoulMealInput(e.target.value)}
                placeholder="مثال: مكرونة بشاميل، شاورما..."
                className="flex-1 min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-500 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>تسجيل</span>
              </button>
            </form>

            {weekSoulMeals.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-[#1E2B45]">
                {weekSoulMeals.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300"
                  >
                    <span>{m.mealName}</span>
                    <span className="font-mono-num text-slate-400">{m.date}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Friday Morning Weigh-In & Trend Chart */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="lg:w-5/12 space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-500" />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  ميزان الجمعة الصباحي
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                سجّل وزنك صباح كل جمعة على معدة فارغة. المعدل المثالي للزيادة العضلية النظيفة: +0.25 إلى +0.5 كجم أسبوعيًا مع ارتفاع أوزان التمرين.
              </p>
            </div>

            <form onSubmit={handleAddWeight} className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    الوزن (كجم)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={30}
                    max={220}
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3 text-sm font-mono-num text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    ملاحظة سريعة
                  </label>
                  <input
                    type="text"
                    value={weightNote}
                    onChange={(e) => setWeightNote(e.target.value)}
                    placeholder="تطور القوة أو الشكل..."
                    className="w-full min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors"
              >
                تسجيل قراءة الميزان
              </button>
            </form>
          </div>

          {/* Crisp SVG Weight Progression Chart */}
          <div className="lg:w-7/12 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span>منحنى تطور الوزن الأسبوعي</span>
              </div>
              <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                البداية: {state.profile.startingWeightKg} كجم · الهدف الأسبوعي: +{state.profile.targetWeeklyGainKg} كجم
              </span>
            </div>

            {weightPoints.length >= 2 ? (
              <svg viewBox="0 0 460 170" className="w-full h-44 overflow-visible" role="img" aria-label="رسم بياني لتطور الوزن">
                {[0, 0.5, 1].map((frac) => {
                  const y = 20 + frac * 115;
                  const val = (maxW - frac * rangeW).toFixed(1);
                  return (
                    <g key={frac}>
                      <line
                        x1="40"
                        y1={y}
                        x2="440"
                        y2={y}
                        className="stroke-slate-200 dark:stroke-[#1E2B45]"
                        strokeDasharray="3 3"
                      />
                      <text
                        x="32"
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[10px] font-mono-num"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                <polyline
                  fill="none"
                  className="stroke-emerald-500"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={weightPoints
                    .map((p, idx) => {
                      const x = 50 + (idx / (weightPoints.length - 1)) * 380;
                      const y = 20 + ((maxW - p.weightKg) / rangeW) * 115;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />

                {weightPoints.map((p, idx) => {
                  const x = 50 + (idx / (weightPoints.length - 1)) * 380;
                  const y = 20 + ((maxW - p.weightKg) / rangeW) * 115;
                  return (
                    <g key={p.id}>
                      <circle cx={x} cy={y} r="5" className="fill-emerald-500 stroke-white dark:stroke-[#0B1120]" strokeWidth="2" />
                      <text
                        x={x}
                        y={y - 10}
                        textAnchor="middle"
                        className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold font-mono-num"
                      >
                        {p.weightKg}
                      </text>
                      <text
                        x={x}
                        y="156"
                        textAnchor="middle"
                        className="fill-slate-400 text-[10px] font-mono-num"
                      >
                        {p.date.slice(5)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <div className="h-40 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                سجّل قراءتين على الأقل ليظهر منحنى تطور الوزن الأسبوعي.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
