import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Dumbbell, Flame, GraduationCap, MapPin, X } from 'lucide-react';
import { ARABIC_DAYS, CITY_PRAYER_PRESETS } from '../data/defaults';
import { DayOfWeek, UserProfile } from '../types/mehwar';

interface OnboardingWizardProps {
  initialProfile: UserProfile;
  initialCareerTitle: string;
  initialCareerGoal: string;
  onComplete: (data: {
    name: string;
    baseStreaks: UserProfile['baseStreaks'];
    gymDays: DayOfWeek[];
    startingWeightKg: number;
    careerTitle: string;
    careerGoal: string;
    city: string;
    quranPage: number;
  }) => void;
  onCancel: () => void;
}

const ALL_DAYS: DayOfWeek[] = [6, 0, 1, 2, 3, 4, 5]; // السبت -> الجمعة

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  initialProfile,
  initialCareerTitle,
  initialCareerGoal,
  onComplete,
  onCancel,
}) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState(initialProfile.name || '');
  const [baseStreaks, setBaseStreaks] = useState(initialProfile.baseStreaks);
  const [gymDays, setGymDays] = useState<DayOfWeek[]>(initialProfile.gymDays);
  const [startingWeightKg, setStartingWeightKg] = useState(String(initialProfile.startingWeightKg));
  const [careerTitle, setCareerTitle] = useState(initialCareerTitle);
  const [careerGoal, setCareerGoal] = useState(initialCareerGoal);
  const [city, setCity] = useState(initialProfile.prayerTimes.city || 'القاهرة');
  const [quranPage, setQuranPage] = useState(String(initialProfile.quranCurrentPage || 1));

  const toggleGymDay = (day: DayOfWeek) => {
    setGymDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleFinish = () => {
    onComplete({
      name: name.trim() || 'بطل مِحور',
      baseStreaks: {
        prayers: Math.max(0, Number(baseStreaks.prayers) || 0),
        gym: Math.max(0, Number(baseStreaks.gym) || 0),
        coldShower: Math.max(0, Number(baseStreaks.coldShower) || 0),
        noSmoking: Math.max(0, Number(baseStreaks.noSmoking) || 0),
      },
      gymDays: gymDays.length > 0 ? gymDays : [0, 1, 3, 4],
      startingWeightKg: Math.max(35, Number(startingWeightKg) || 70),
      careerTitle: careerTitle.trim() || 'مسار التطوير المهني',
      careerGoal: careerGoal.trim() || 'الالتزام بمسار واحد عملي خلال 90 يومًا.',
      city,
      quranPage: Math.min(604, Math.max(1, Number(quranPage) || 1)),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-6 sm:p-8 my-auto">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-[#1E2B45]">
          <div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mb-1">
              الإعداد الذكي · البناء فوق الأساس الموجود (المستوى الثاني)
            </p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              تجهيز تحدي الـ 90 يومًا في مِحور 90
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="إغلاق المعالج"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-[#17233D] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-4 gap-2 my-5">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-colors ${
                s <= step ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-[#1E2B45]'
              }`}
            />
          ))}
        </div>

        {/* Step 1: Level 2 Base Streaks */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold mb-1">
                <Flame className="w-4 h-4 text-emerald-500" />
                <h3>أنت لا تبدأ من الصفر — أدخل رصيدك السابق</h3>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                أضف عدد الأيام التي التزمت بها مسبقًا في الأعمدة الأربعة الأساسية (مثلًا 75 يومًا) ليُحسب تقدمك الحقيقي فوقها.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                الاسم الأول
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: أحمد"
                className="w-full min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                { key: 'prayers' as const, label: 'الصلوات الخمس (أيام سابقة)' },
                { key: 'gym' as const, label: 'الجيم الصباحي (أيام سابقة)' },
                { key: 'coldShower' as const, label: 'الدش البارد (أيام سابقة)' },
                { key: 'noSmoking' as const, label: 'الإقلاع عن التدخين (أيام سابقة)' },
              ].map((item) => (
                <div key={item.key}>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    {item.label}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={3650}
                    value={baseStreaks[item.key]}
                    onChange={(e) =>
                      setBaseStreaks((prev) => ({
                        ...prev,
                        [item.key]: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3.5 text-sm font-mono-num text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Gym Days & Weight */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold mb-1">
                <Dumbbell className="w-4 h-4 text-blue-500" />
                <h3>أيام الجيم الأربعة والوزن الحالي</h3>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                اختر أيام التمرين الأسبوعية ليبدّل الجدول اليومي تلقائيًا بين «يوم جيم» و«يوم راحة».
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  أيام الجيم المختارة ({gymDays.length} أيام/أسبوع)
                </span>
                <span className="text-xs text-slate-400">الموصى به: 4 أيام</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {ALL_DAYS.map((day) => {
                  const selected = gymDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleGymDay(day)}
                      className={`min-h-[44px] rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-300 hover:border-blue-500/60'
                      }`}
                    >
                      {ARABIC_DAYS[day]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                الوزن الحالي صباحًا على معدة فارغة (كجم)
              </label>
              <input
                type="number"
                step="0.1"
                min={35}
                max={200}
                value={startingWeightKg}
                onChange={(e) => setStartingWeightKg(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3.5 text-sm font-mono-num text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                الهدف الافتراضي للزيادة العضلية النظيفة: +0.25 إلى +0.5 كجم أسبوعيًا.
              </p>
            </div>
          </div>
        )}

        {/* Step 3: 90-Day Career Track */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold mb-1">
                <GraduationCap className="w-4 h-4 text-blue-500" />
                <h3>مسار واحد للـ 90 يومًا</h3>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                اختر مهارة واحدة أو مشروعًا عمليًا واحدًا يرفع مستواك المهني دون تشتيت بين عشر دورات.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                عنوان المسار أو المشروع العملي
              </label>
              <input
                type="text"
                value={careerTitle}
                onChange={(e) => setCareerTitle(e.target.value)}
                placeholder="مثال: إتقان System Design وبناء مشروع Backend كامل"
                className="w-full min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                النتيجة الملموسة في اليوم 90
              </label>
              <textarea
                rows={3}
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                placeholder="مثال: إنهاء المشروع ونشره وتطوير جاهزيتي للترقية أو وظيفة أفضل."
                className="w-full rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        )}

        {/* Step 4: City Prayer Times & Quran Page */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold mb-1">
                <MapPin className="w-4 h-4 text-emerald-500" />
                <h3>مواقيت الصلاة وبداية ورد القرآن</h3>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                اختر مدينتك لضبط جدولك اليومي حول الصلوات الخمس، ويمكنك تعديل كل توقيت يدويًا لاحقًا من الإعدادات.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                المدينة
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Object.keys(CITY_PRAYER_PRESETS).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCity(c)}
                    className={`min-h-[44px] rounded-xl text-sm font-medium border transition-colors ${
                      city === c
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-300 hover:border-emerald-500/60'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                رقم الصفحة الحالية في المصحف (1 – 604)
              </label>
              <input
                type="number"
                min={1}
                max={604}
                value={quranPage}
                onChange={(e) => setQuranPage(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3.5 text-sm font-mono-num text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex items-center justify-between gap-3 mt-7 pt-5 border-t border-slate-200 dark:border-[#1E2B45]">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2B45] text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#17233D] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowRight className="w-4 h-4" />
              <span>السابق</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              الاستمرار بالبيانات التجريبية
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
            >
              <span>التالي</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="flex items-center gap-2 min-h-[44px] px-6 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Check className="w-4 h-4" />
              <span>بدء التحدي الآن</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
