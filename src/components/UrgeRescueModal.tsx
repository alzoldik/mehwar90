import React, { useEffect, useState } from 'react';
import { Check, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { playGentleChime } from '../utils/notifications';

interface UrgeRescueModalProps {
  cleanDaysTotal: number;
  soundEnabled: boolean;
  onVictory: () => void;
  onLogSlip: () => void;
  onClose: () => void;
}

const RESCUE_ALTERNATIVES = [
  'اشرب كوب ماء بارد ببطء الآن',
  'امضغ لبانة أو نعناع فورًا',
  'قم وتمشَّ دقيقتين وغيّر مكانك الحالي',
  'استعذ بالله من الشيطان وادعُ بالثبات',
];

const BREATH_STEPS = [
  { label: 'شهيق هادئ من الأنف', seconds: 4 },
  { label: 'احبس النفس بهدوء', seconds: 4 },
  { label: 'زفير بطيء من الفم', seconds: 4 },
  { label: 'راحة قبل النفس التالي', seconds: 4 },
];

export const UrgeRescueModal: React.FC<UrgeRescueModalProps> = ({
  cleanDaysTotal,
  soundEnabled,
  onVictory,
  onLogSlip,
  onClose,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(180); // 3 minutes
  const [breathTick, setBreathTick] = useState(0);
  const [checkedAlts, setCheckedAlts] = useState<Record<number, boolean>>({});
  const [confirmSlip, setConfirmSlip] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (soundEnabled) playGentleChime('complete');
          return 0;
        }
        return prev - 1;
      });
      setBreathTick((t) => (t + 1) % 16);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [soundEnabled]);

  const breathPhaseIndex = Math.floor(breathTick / 4);
  const breathPhase = BREATH_STEPS[breathPhaseIndex];
  const breathSecondInPhase = (breathTick % 4) + 1;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-6 sm:p-7 my-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0" />
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                وقت الزنقة — إنقاذ الـ 3 دقائق
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                الموجة تصل ذروتها وتنكسر خلال 3 دقائق فقط. تنفّس وابقَ ثابتًا.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-[#17233D]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grounding Anchor Message */}
        <div className="mt-5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-500/40 p-4 text-center">
          <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
            رصيدك الحقيقي الذي بنيته حتى هذه اللحظة
          </p>
          <p className="text-2xl font-bold font-mono-num text-emerald-700 dark:text-emerald-400 mt-1">
            {cleanDaysTotal} يومًا من الثبات
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            لا تستبدل {cleanDaysTotal} يومًا من البناء الحقيقي برغبة عابرة مدتها دقائق.
          </p>
        </div>

        {/* Box Breathing Animation + 3-Minute Countdown */}
        <div className="my-6 flex flex-col items-center justify-center">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <div className="absolute inset-3 rounded-full bg-emerald-500/15 border border-emerald-500/40 animate-box-breath" />
            <div className="relative z-10 w-28 h-28 rounded-full bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </span>
              <span className="text-[11px] font-mono-num text-emerald-600 dark:text-emerald-400 mt-0.5">
                {breathSecondInPhase} / 4
              </span>
            </div>
          </div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-3">
            {secondsLeft === 0 ? 'انتهت الدقائق الثلاث بنجاح — أنت أقوى من الموجة' : breathPhase.label}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            تمرين التنفس المربع (4 شهيق · 4 حبس · 4 زفير · 4 راحة)
          </p>
        </div>

        {/* Quick Alternatives Checklist */}
        <div className="space-y-2 mb-6">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            بدائل فورية لكسر التوتر والملل:
          </p>
          {RESCUE_ALTERNATIVES.map((alt, idx) => {
            const done = Boolean(checkedAlts[idx]);
            return (
              <button
                key={alt}
                type="button"
                onClick={() => setCheckedAlts((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                className={`w-full text-right min-h-[44px] px-3.5 rounded-xl border flex items-center justify-between gap-3 text-sm transition-colors ${
                  done
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-800 dark:text-slate-200'
                }`}
              >
                <span>{alt}</span>
                <span
                  className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${
                    done
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 dark:border-[#2B3B5C] text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onVictory}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>تجاوزت اللحظة بحمد الله (تسجيل انتصار)</span>
          </button>

          {!confirmSlip ? (
            <button
              type="button"
              onClick={() => setConfirmSlip(true)}
              className="w-full min-h-[40px] rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              حدثت زلة اليوم — تفعيل قاعدة «ممنوع يومين ورا بعض» دون تصفير التحدي
            </button>
          ) : (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/40 p-3.5 text-center space-y-2.5">
              <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                لا بأس، لن نُصفّر تحديك. سيتم تسجيل اليوم وتفعيل «وضع الاستعادة» للغد حتى لا تتكرر الزلة يومين متتاليين.
              </p>
              <div className="flex gap-2 justify-center">
                <button
                  type="button"
                  onClick={onLogSlip}
                  className="min-h-[38px] px-4 rounded-lg bg-amber-600 text-white text-xs font-semibold"
                >
                  تأكيد وتفعيل الاستعادة
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSlip(false)}
                  className="min-h-[38px] px-4 rounded-lg border border-slate-300 dark:border-[#1E2B45] text-xs"
                >
                  تراجع
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
