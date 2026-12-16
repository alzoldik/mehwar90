import React, { useState } from 'react';
import { Building2, Check, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { PRAYER_LABELS } from '../data/defaults';
import { PrayerKey, PrayerRecord } from '../types/mehwar';
import { playGentleChime } from '../utils/notifications';

interface PostPrayerSheetProps {
  prayerKey: PrayerKey;
  record: PrayerRecord;
  personalDuas: string[];
  soundEnabled: boolean;
  onUpdatePrayer: (prayerKey: PrayerKey, updates: Partial<PrayerRecord>) => void;
  onUpdateDuas: (duas: string[]) => void;
  onClose: () => void;
}

const TASBIH_PHASES = [
  { label: 'سبحان الله', target: 33 },
  { label: 'الحمد لله', target: 33 },
  { label: 'الله أكبر', target: 33 },
  { label: 'لا إله إلا الله وحده لا شريك له...', target: 1 },
];

export const PostPrayerSheet: React.FC<PostPrayerSheetProps> = ({
  prayerKey,
  record,
  personalDuas,
  soundEnabled,
  onUpdatePrayer,
  onUpdateDuas,
  onClose,
}) => {
  const [istighfar, setIstighfar] = useState(0);
  const [ayatKursiDone, setAyatKursiDone] = useState(false);
  const [tasbihTotal, setTasbihTotal] = useState(0); // 0..100
  const [newDua, setNewDua] = useState('');

  const getCurrentTasbih = () => {
    if (tasbihTotal < 33) return { phase: TASBIH_PHASES[0], count: tasbihTotal };
    if (tasbihTotal < 66) return { phase: TASBIH_PHASES[1], count: tasbihTotal - 33 };
    if (tasbihTotal < 99) return { phase: TASBIH_PHASES[2], count: tasbihTotal - 66 };
    return { phase: TASBIH_PHASES[3], count: tasbihTotal - 99 };
  };

  const currentTasbih = getCurrentTasbih();

  const handleTasbihTap = () => {
    if (tasbihTotal >= 100) return;
    const next = tasbihTotal + 1;
    setTasbihTotal(next);
    if (soundEnabled && (next === 33 || next === 66 || next === 99 || next === 100)) {
      playGentleChime('complete');
    }
  };

  const handleAddDua = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDua.trim();
    if (!trimmed) return;
    onUpdateDuas([...personalDuas, trimmed]);
    setNewDua('');
  };

  const handleDeleteDua = (index: number) => {
    onUpdateDuas(personalDuas.filter((_, idx) => idx !== index));
  };

  const handleFinishCard = () => {
    onUpdatePrayer(prayerKey, {
      completed: true,
      postAdhkarDone: true,
    });
    if (soundEnabled) playGentleChime('complete');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#111A2E] border-t sm:border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-[#1E2B45]">
          <div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              بطاقة الـ 3 دقائق بعد الصلاة
            </p>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              صلاة {PRAYER_LABELS[prayerKey]}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-[#17233D]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5 mt-5">
          {/* Mosque Toggle */}
          <div className="flex items-center justify-between gap-3 py-3 border-b border-slate-200 dark:border-[#1E2B45]">
            <div className="flex items-center gap-2.5">
              <Building2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  صلاة في المسجد
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  تُحتسب ضمن هدف المرحلة الثانية للارتقاء بالجودة
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdatePrayer(prayerKey, { inMosque: !record.inMosque })}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                record.inMosque
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#1E2B45]'
              }`}
            >
              {record.inMosque ? 'في المسجد' : 'تفعيل الشارة'}
            </button>
          </div>

          {/* 1. Istighfar 3x */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                1. أستغفر الله (3 مرات)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIstighfar((c) => Math.min(3, c + 1))}
              className={`min-h-[44px] min-w-[64px] rounded-xl text-sm font-mono-num font-semibold transition-colors shrink-0 ${
                istighfar >= 3
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-slate-900 dark:text-slate-100'
              }`}
            >
              {istighfar}/3
            </button>
          </div>

          {/* 2. Ayat Al-Kursi */}
          <div className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                2. آية الكرسي
              </p>
              <button
                type="button"
                onClick={() => setAyatKursiDone((v) => !v)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  ayatKursiDone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] text-slate-600 dark:text-slate-300'
                }`}
              >
                {ayatKursiDone ? 'تمت القراءة' : 'تم'}
              </button>
            </div>
            <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
              اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ.
            </p>
          </div>

          {/* 3. Interactive Tasbih 33/33/33 */}
          <div className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  3. التسبيح التفاعلي (33 / 33 / 33)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                  الإجمالي: {tasbihTotal} / 100
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTasbihTotal(0)}
                aria-label="إعادة العداد"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-[#17233D]"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleTasbihTap}
              className="w-full py-5 px-4 rounded-xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] active:scale-[0.98] transition-transform text-center"
            >
              <span className="block text-base font-bold text-emerald-600 dark:text-emerald-400">
                {tasbihTotal >= 100 ? 'اكتمل التسبيح بحمد الله' : currentTasbih.phase.label}
              </span>
              <span className="block text-2xl font-bold font-mono-num text-slate-900 dark:text-slate-100 mt-1">
                {tasbihTotal >= 100 ? '100 / 100' : `${currentTasbih.count} / ${currentTasbih.phase.target}`}
              </span>
              <span className="block text-xs text-slate-400 mt-1">
                اضغط هنا للتسبيح
              </span>
            </button>
          </div>

          {/* 4. Editable Personal Duas */}
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
              4. أدعيتك الشخصية (العمل، الصحة، الأهل، الثبات)
            </p>
            <div className="space-y-2 mb-3">
              {personalDuas.map((dua, idx) => (
                <div
                  key={`${dua.slice(0, 12)}-${idx}`}
                  className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-3"
                >
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{dua}</p>
                  <button
                    type="button"
                    onClick={() => handleDeleteDua(idx)}
                    aria-label="حذف الدعاء"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddDua} className="flex gap-2">
              <input
                type="text"
                value={newDua}
                onChange={(e) => setNewDua(e.target.value)}
                placeholder="أضف دعاءً شخصيًا جديدًا..."
                className="flex-1 min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                aria-label="إضافة دعاء"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-900 dark:bg-slate-800 text-white hover:opacity-90 shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-[#1E2B45]">
          <button
            type="button"
            onClick={handleFinishCard}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 active:scale-[0.98] transition-all"
          >
            <Check className="w-4 h-4" />
            <span>حفظ إتمام صلاة {PRAYER_LABELS[prayerKey]} والأذكار</span>
          </button>
        </div>
      </div>
    </div>
  );
};
