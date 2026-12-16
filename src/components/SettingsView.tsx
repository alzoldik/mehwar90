import React, { useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  Cloud,
  Download,
  LocateFixed,
  LogIn,
  LogOut,
  Moon,
  RefreshCw,
  Sliders,
  Sun,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ARABIC_DAYS, CITY_PRAYER_PRESETS, PRAYER_LABELS } from '../data/defaults';
import { DayOfWeek, MehwarState, PrayerKey, UserProfile } from '../types/mehwar';
import { requestNotificationPermission, sendAppNotification } from '../utils/notifications';
import { exportStateAsJson, parseImportedState } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  state: MehwarState;
  firebaseUser: User | null;
  cloudSyncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  prayerRefreshing: boolean;
  onSignInGoogle: () => void;
  onSignOutGoogle: () => void;
  onRefreshDynamicPrayers: (city?: string, useGps?: boolean) => Promise<void>;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onToggleTheme: () => void;
  onImportState: (imported: MehwarState) => void;
  onOpenOnboarding: () => void;
  onResetToDemo: () => void;
  onClearAllData: () => void;
}

const ALL_DAYS: DayOfWeek[] = [6, 0, 1, 2, 3, 4, 5];
const PRAYER_KEYS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  firebaseUser,
  cloudSyncStatus,
  prayerRefreshing,
  onSignInGoogle,
  onSignOutGoogle,
  onRefreshDynamicPrayers,
  onUpdateProfile,
  onToggleTheme,
  onImportState,
  onOpenOnboarding,
  onResetToDemo,
  onClearAllData,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleEnableNotifications = async () => {
    const perm = await requestNotificationPermission();
    if (perm === 'granted') {
      onUpdateProfile({
        notifications: { ...state.profile.notifications, enabled: true },
      });
      sendAppNotification(
        'مِحور 90 — التنبيهات مُفعّلة',
        'ستصلك تنبيهات هادئة لمواقيت الصلاة، وقت الشغل، التمرين، المذاكرة، وإغلاق اليوم.',
        state.profile.notifications.soundEnabled
      );
      showToast('تم تفعيل تنبيهات المتصفح بنجاح.');
    } else if (perm === 'unsupported') {
      showToast('المتصفح لا يدعم تنبيهات النظام، لكن التنبيه الصوتي الهادئ متاح.');
    } else {
      showToast('لم يتم منح إذن التنبيهات من المتصفح.');
    }
  };

  const handleTestAlert = () => {
    sendAppNotification(
      'مِحور 90 — اختبار التنبيه الهادئ',
      'حان وقت المحطة القادمة في جدولك اليومي.',
      state.profile.notifications.soundEnabled
    );
    showToast('تم تشغيل نغمة التنبيه الهادئة وإرسال إشعار تجريبي.');
  };

  const handleCityChange = async (city: string) => {
    await onRefreshDynamicPrayers(city, false);
    showToast(`تم تحديث مواقيت الصلاة الديناميكية حسب مدينة ${city}.`);
  };

  const handleGpsPrayers = async () => {
    await onRefreshDynamicPrayers(undefined, true);
    showToast('تم تحديث مواقيت الصلاة ديناميكيًا حسب موقعك الجغرافي.');
  };

  const handlePrayerTimeEdit = (key: PrayerKey, value: string) => {
    onUpdateProfile({
      prayerTimes: {
        ...state.profile.prayerTimes,
        autoDynamic: false,
        [key]: value,
      },
    });
  };

  const toggleGymDay = (day: DayOfWeek) => {
    const current = state.profile.gymDays;
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day];
    if (next.length === 0) return;
    onUpdateProfile({ gymDays: next });
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedState(String(reader.result || ''));
      if (parsed) {
        onImportState(parsed);
        showToast('تم استيراد النسخة الاحتياطية بنجاح.');
      } else {
        showToast('ملف النسخة الاحتياطية غير صالح — يرجى اختيار ملف JSON صحيح من مِحور 90.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              الإعدادات، المزامنة السحابية (Firebase)، والمواقيت الديناميكية
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              ضبط نظام مِحور 90 حسب إيقاعك
            </h1>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-sm font-semibold text-slate-800 dark:text-slate-100"
          >
            {state.profile.theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>التبديل للوضع الفاتح</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-blue-600" />
                <span>التبديل للوضع الداكن</span>
              </>
            )}
          </button>
        </div>

        {statusMsg && (
          <div className="mt-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/40 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {statusMsg}
          </div>
        )}
      </section>

      {/* Firebase Cloud Sync Account Section */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Cloud className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                المزامنة السحابية مع Firebase
              </h2>
              {firebaseUser ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  مسجّل بحساب: <strong className="text-slate-800 dark:text-slate-200">{firebaseUser.email}</strong>
                  {' · '}
                  {cloudSyncStatus === 'syncing'
                    ? 'جاري المزامنة...'
                    : cloudSyncStatus === 'error'
                      ? 'تعذر الاتصال بالسحابة مؤقتًا (محفوظ محليًا)'
                      : 'جميع سجلاتك وتاسكاتك وميتنجزك محفوظة على Firebase'}
                </p>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  سجّل دخولك بحساب جوجل لحفظ ومزامنة جدولك اليومي، تاسكات الشغل، الميتنجز، الوزن، والأذكار تلقائيًا على Firebase بين الموبايل واللابتوب.
                </p>
              )}
            </div>
          </div>

          {firebaseUser ? (
            <button
              type="button"
              onClick={onSignOutGoogle}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2B45] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#17233D] flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignInGoogle}
              className="min-h-[44px] px-5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>تسجيل الدخول بجوجل (Firebase)</span>
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Dynamic Prayer Times & Work Hours */}
        <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                مواقيت الصلاة الديناميكية والتنبيهات
              </h2>
            </div>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              {state.profile.prayerTimes.autoDynamic ? 'تحديث تلقائي يومي' : 'مخصص يدويًا'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={state.profile.prayerTimes.city}
              onChange={(e) => handleCityChange(e.target.value)}
              className="flex-1 min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              {Object.keys(CITY_PRAYER_PRESETS).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={prayerRefreshing}
              onClick={handleGpsPrayers}
              className="min-h-[44px] px-3.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-60 flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LocateFixed className="w-4 h-4" />
              <span>{prayerRefreshing ? 'جاري التحديث...' : 'موقعي (GPS)'}</span>
            </button>

            <button
              type="button"
              disabled={prayerRefreshing}
              onClick={() => onRefreshDynamicPrayers(state.profile.prayerTimes.city, false)}
              aria-label="تحديث المواقيت الآن"
              className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#1E2B45] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#17233D] flex items-center justify-center shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${prayerRefreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            تُحدَّث المواقيت تلقائيًا كل يوم حسب التاريخ وموقعك بدون تعديل يدوي
            {state.profile.prayerTimes.lastUpdatedDate
              ? ` (آخر تحديث: ${state.profile.prayerTimes.lastUpdatedDate})`
              : ''}.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {PRAYER_KEYS.map((k) => (
              <div key={k}>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {PRAYER_LABELS[k]}
                </label>
                <input
                  type="time"
                  value={state.profile.prayerTimes[k]}
                  onChange={(e) => handlePrayerTimeEdit(k, e.target.value)}
                  className="w-full min-h-[40px] rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-2 text-xs font-mono-num text-slate-900 dark:text-slate-100"
                />
              </div>
            ))}
          </div>

          {/* Work Focus Schedule Settings */}
          <div className="pt-4 border-t border-slate-200 dark:border-[#1E2B45] space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              <Briefcase className="w-4 h-4 text-blue-500" />
              <span>ساعات الشغل وتذكير التاسكات</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  بداية الشغل
                </label>
                <input
                  type="time"
                  value={state.profile.workSchedule.workStartTime}
                  onChange={(e) =>
                    onUpdateProfile({
                      workSchedule: {
                        ...state.profile.workSchedule,
                        workStartTime: e.target.value,
                      },
                    })
                  }
                  className="w-full min-h-[40px] rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-2 text-xs font-mono-num text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  نهاية الشغل
                </label>
                <input
                  type="time"
                  value={state.profile.workSchedule.workEndTime}
                  onChange={(e) =>
                    onUpdateProfile({
                      workSchedule: {
                        ...state.profile.workSchedule,
                        workEndTime: e.target.value,
                      },
                    })
                  }
                  className="w-full min-h-[40px] rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-2 text-xs font-mono-num text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  التأجيل (دقيقة)
                </label>
                <input
                  type="number"
                  min={2}
                  max={60}
                  value={state.profile.workSchedule.checkInIntervalMinutes}
                  onChange={(e) =>
                    onUpdateProfile({
                      workSchedule: {
                        ...state.profile.workSchedule,
                        checkInIntervalMinutes: Math.min(60, Math.max(2, Number(e.target.value) || 10)),
                      },
                    })
                  }
                  className="w-full min-h-[40px] rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-2.5 text-xs font-mono-num text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-[#1E2B45]">
            {[
              { key: 'gymTime' as const, label: 'وقت التمرين الصباحي' },
              { key: 'studyTime' as const, label: 'وقت ساعة التطوير' },
              { key: 'shutDownTime' as const, label: 'وقت إغلاق اليوم' },
              { key: 'sleepReminderTime' as const, label: 'تنبيه النوم الثابت' },
            ].map((item) => (
              <div key={item.key}>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {item.label}
                </label>
                <input
                  type="time"
                  value={state.profile.notifications[item.key]}
                  onChange={(e) =>
                    onUpdateProfile({
                      notifications: {
                        ...state.profile.notifications,
                        [item.key]: e.target.value,
                      },
                    })
                  }
                  className="w-full min-h-[40px] rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] px-2.5 text-xs font-mono-num text-slate-900 dark:text-slate-100"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleEnableNotifications}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 transition-colors"
            >
              {state.profile.notifications.enabled ? 'التنبيهات مفعّلة' : 'تفعيل تنبيهات المتصفح'}
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateProfile({
                  notifications: {
                    ...state.profile.notifications,
                    soundEnabled: !state.profile.notifications.soundEnabled,
                  },
                })
              }
              className="flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2B45] text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <Volume2 className="w-4 h-4" />
              <span>
                الصوت الهادئ: {state.profile.notifications.soundEnabled ? 'مفعّل' : 'صامت'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleTestAlert}
              className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              اختبار التنبيه الآن
            </button>
          </div>
        </section>

        {/* Challenge Configuration + Offline Backup */}
        <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-blue-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              إعدادات التحدي والنسخ الاحتياطي (JSON)
            </h2>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label className="font-medium text-slate-600 dark:text-slate-300">
                اليوم الحالي في التحدي (لاختبار المراحل الثلاث 1–90)
              </label>
              <span className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
                اليوم {state.profile.currentChallengeDay} / 90
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={90}
              value={state.profile.currentChallengeDay}
              onChange={(e) =>
                onUpdateProfile({ currentChallengeDay: Number(e.target.value) })
              }
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>1–30 التثبيت</span>
              <span>31–60 رفع الجودة</span>
              <span>61–90 الحصاد</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
              أيام الجيم الأسبوعية ({state.profile.gymDays.length} أيام)
            </p>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {ALL_DAYS.map((d) => {
                const selected = state.profile.gymDays.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleGymDay(d)}
                    className={`min-h-[40px] rounded-xl text-xs font-medium border transition-colors ${
                      selected
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {ARABIC_DAYS[d]}
                  </button>
                );
              })}
            </div>
          </div>

          <PWAInstallButton />

          <div className="pt-4 border-t border-slate-200 dark:border-[#1E2B45] space-y-2.5">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              نسخ احتياطي محلي (JSON) بالإضافة للمزامنة السحابية
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  exportStateAsJson(state);
                  showToast('تم تحميل نسخة احتياطية بصيغة JSON.');
                }}
                className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 hover:border-emerald-500"
              >
                <Download className="w-4 h-4" />
                <span>تصدير نسخة JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 hover:border-blue-500"
              >
                <Upload className="w-4 h-4" />
                <span>استيراد نسخة JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleFileImport}
                className="hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={onOpenOnboarding}
                className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2B45] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#17233D]"
              >
                فتح معالج الإعداد السريع
              </button>

              <button
                type="button"
                onClick={() => {
                  onResetToDemo();
                  showToast('تم تحميل البيانات التجريبية الواقعية بنجاح.');
                }}
                className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2B45] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#17233D] flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>استعادة البيانات التجريبية</span>
              </button>
            </div>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="w-full min-h-[42px] px-4 rounded-xl border border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>مسح البيانات التجريبية والبدء من الصفر</span>
              </button>
            ) : (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-500/40 p-3 flex items-center justify-between gap-2">
                <span className="text-xs text-rose-700 dark:text-rose-300">
                  سيتم مسح السجلات وفتح معالج الإعداد لبياناتك الحقيقية.
                </span>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmClear(false);
                      onClearAllData();
                    }}
                    className="min-h-[36px] px-3 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                  >
                    تأكيد
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[36px] px-3 rounded-lg border border-slate-300 dark:border-[#1E2B45] text-xs"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
