import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  Cloud,
  Dumbbell,
  GraduationCap,
  LogIn,
  Moon,
  Settings,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { AnalyticsView } from './components/AnalyticsView';
import { GymBulkView } from './components/GymBulkView';
import { OnboardingWizard } from './components/OnboardingWizard';
import { PostPrayerSheet } from './components/PostPrayerSheet';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { SettingsView } from './components/SettingsView';
import { SpiritualView } from './components/SpiritualView';
import { StudyHubView } from './components/StudyHubView';
import { TodayView } from './components/TodayView';
import { UrgeRescueModal } from './components/UrgeRescueModal';
import {
  createDemoState,
  createEmptyDailyLog,
  createFreshStateFromOnboarding,
  formatDateKey,
  getWeekKey,
} from './data/defaults';
import { auth, googleProvider } from './firebase';
import {
  bootstrapUserInFirestore,
  createMeetingDoc,
  createSoulMealDoc,
  createWeightEntryDoc,
  createWorkTaskDoc,
  deleteMeetingDoc,
  loadUserStateFromFirestore,
  saveDailyLogDoc,
  saveWeeklyRechargeDoc,
  saveWorkspaceDoc,
  toggleMeetingDoc,
  updateWorkTaskDoc,
} from './services/firestoreSync';
import {
  CalendarMeeting,
  CareerTrack,
  DailyLog,
  DayOfWeek,
  GymTemplate,
  MehwarState,
  NutritionLog,
  PrayerKey,
  PrayerRecord,
  SoulMealEntry,
  TabId,
  UserProfile,
  WeeklyRechargeEntry,
  WeightEntry,
  WorkTask,
} from './types/mehwar';
import {
  calculatePillarStreaks,
  getPhaseInfo,
  isGymDayForDate,
  TimelineBlock,
} from './utils/behavioralEngine';
import { playGentleChime, sendAppNotification } from './utils/notifications';
import { fetchDynamicPrayerTimes } from './utils/prayerTimesEngine';
import { localStorageAdapter } from './utils/storage';

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'today', label: 'اليوم', icon: CalendarCheck },
  { id: 'spiritual', label: 'الروحانيات', icon: BookOpen },
  { id: 'gym', label: 'الجيم والأكل', icon: Dumbbell },
  { id: 'study', label: 'المذاكرة', icon: GraduationCap },
  { id: 'analytics', label: 'التحليلات', icon: BarChart3 },
  { id: 'settings', label: 'الإعدادات', icon: Settings },
];

export default function App() {
  const [state, setState] = useState<MehwarState>(() => {
    const saved = localStorageAdapter.load();
    return saved || createDemoState();
  });

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [prayerRefreshing, setPrayerRefreshing] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [activePrayerModal, setActivePrayerModal] = useState<PrayerKey | null>(null);
  const [showUrgeRescue, setShowUrgeRescue] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [studyPresetMinutes, setStudyPresetMinutes] = useState<number | null>(null);

  const lastNotifiedRef = useRef<string>('');
  const stateRef = useRef<MehwarState>(state);
  const workspaceDebounceRef = useRef<number | null>(null);
  const logDebounceRef = useRef<number | null>(null);
  const hasHydratedCloudRef = useRef<boolean>(false);

  stateRef.current = state;

  const todayKey = useMemo(() => formatDateKey(new Date()), []);

  const todayLog: DailyLog = useMemo(() => {
    return (
      state.logs[todayKey] ||
      createEmptyDailyLog(todayKey, state.profile.currentChallengeDay)
    );
  }, [state.logs, todayKey, state.profile.currentChallengeDay]);

  // Persist to LocalStorage immediately (offline-first cache)
  useEffect(() => {
    localStorageAdapter.save(state);
  }, [state]);

  // Sync dark / light class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.profile.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.profile.theme]);

  // Firebase Auth listener + initial Cloud Hydration
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        hasHydratedCloudRef.current = false;
        setCloudSyncStatus('idle');
        return;
      }

      setCloudSyncStatus('syncing');
      try {
        const remote = await loadUserStateFromFirestore(user.uid);
        if (remote) {
          setState(remote);
        } else {
          await bootstrapUserInFirestore(user.uid, stateRef.current);
        }
        hasHydratedCloudRef.current = true;
        setCloudSyncStatus('synced');
      } catch (err) {
        console.error('Cloud load/bootstrap failed:', err);
        setCloudSyncStatus('error');
      }
    });
    return () => unsubscribe();
  }, []);

  // Helper: Debounced Workspace sync to Firestore (>= 1.2s)
  const scheduleWorkspaceSync = useCallback(
    (nextState: MehwarState) => {
      if (!authReady || !firebaseUser || !hasHydratedCloudRef.current) return;
      if (workspaceDebounceRef.current) {
        window.clearTimeout(workspaceDebounceRef.current);
      }
      setCloudSyncStatus('syncing');
      workspaceDebounceRef.current = window.setTimeout(async () => {
        try {
          await saveWorkspaceDoc(firebaseUser.uid, nextState);
          setCloudSyncStatus('synced');
        } catch {
          setCloudSyncStatus('error');
        }
      }, 1200);
    },
    [authReady, firebaseUser]
  );

  // Helper: Debounced DailyLog sync to Firestore (>= 1s)
  const scheduleDailyLogSync = useCallback(
    (log: DailyLog) => {
      if (!authReady || !firebaseUser || !hasHydratedCloudRef.current) return;
      if (logDebounceRef.current) {
        window.clearTimeout(logDebounceRef.current);
      }
      setCloudSyncStatus('syncing');
      logDebounceRef.current = window.setTimeout(async () => {
        try {
          await saveDailyLogDoc(firebaseUser.uid, log);
          setCloudSyncStatus('synced');
        } catch {
          setCloudSyncStatus('error');
        }
      }, 1000);
    },
    [authReady, firebaseUser]
  );

  // Dynamic Daily Prayer Times Refresh
  const refreshDynamicPrayers = useCallback(
    async (cityOverride?: string, useGps = false) => {
      setPrayerRefreshing(true);
      try {
        let lat = stateRef.current.profile.prayerTimes.latitude;
        let lng = stateRef.current.profile.prayerTimes.longitude;
        let city = cityOverride || stateRef.current.profile.prayerTimes.city || 'القاهرة';

        if (useGps && 'geolocation' in navigator) {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: false,
              timeout: 7000,
            });
          });
          lat = pos.coords.latitude;
          lng = pos.coords.longitude;
          city = 'موقعي الحالي (GPS)';
        } else if (cityOverride) {
          lat = undefined;
          lng = undefined;
        }

        const { times } = await fetchDynamicPrayerTimes({
          city,
          latitude: lat,
          longitude: lng,
          date: new Date(),
        });

        setState((prev) => {
          const next = {
            ...prev,
            profile: {
              ...prev.profile,
              prayerTimes: times,
            },
          };
          scheduleWorkspaceSync(next);
          return next;
        });
      } catch {
        // Fallback already handled inside fetchDynamicPrayerTimes
      } finally {
        setPrayerRefreshing(false);
      }
    },
    [scheduleWorkspaceSync]
  );

  // Auto-update dynamic prayer times once per new calendar day
  useEffect(() => {
    const pt = state.profile.prayerTimes;
    if (pt.autoDynamic !== false && pt.lastUpdatedDate !== todayKey) {
      refreshDynamicPrayers(pt.city, false);
    }
  }, [todayKey, state.profile.prayerTimes.autoDynamic, state.profile.prayerTimes.lastUpdatedDate, state.profile.prayerTimes.city, refreshDynamicPrayers]);

  // Smart Timeline Notification Checker (every 30s)
  useEffect(() => {
    if (!state.profile.notifications.enabled) return;
    const checkAlerts = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      if (lastNotifiedRef.current === hhmm) return;

      const schedule: Array<{ time: string; title: string; body: string }> = [
        { time: state.profile.prayerTimes.fajr, title: 'مِحور 90 · صلاة الفجر', body: 'بداية اليوم مع ربنا: الفجر + بطاقة الـ 3 دقائق + ورد القرآن.' },
        { time: state.profile.notifications.gymTime, title: 'مِحور 90 · التمرين الصباحي', body: 'وقت التمرين الصباحي أو ساعة الصباح الهادئة.' },
        { time: state.profile.workSchedule.workStartTime, title: 'مِحور 90 · بداية وقت الشغل', body: 'هل عندك تاسك شغال عليها دلوقتي؟ اكتب عنوانها والـ Estimation.' },
        { time: state.profile.prayerTimes.dhuhr, title: 'مِحور 90 · صلاة الظهر', body: 'صلاة الظهر + الأذكار + الغداء الصحي.' },
        { time: state.profile.prayerTimes.asr, title: 'مِحور 90 · صلاة العصر', body: 'صلاة العصر + دقيقتان أذكار + سناك السعرات.' },
        { time: state.profile.prayerTimes.maghrib, title: 'مِحور 90 · صلاة المغرب', body: 'فصلان من الشغل + صلاة المغرب + أذكار المساء.' },
        { time: state.profile.notifications.studyTime, title: 'مِحور 90 · ساعة التطوير', body: `وقت المذاكرة المركزة في: ${state.careerTrack.title}` },
        { time: state.profile.prayerTimes.isha, title: 'مِحور 90 · صلاة العشاء', body: 'صلاة العشاء + الأذكار + العشاء الصحي.' },
        { time: state.profile.notifications.shutDownTime, title: 'مِحور 90 · إغلاق اليوم', body: 'إبعاد الموبايل + مراجعة 3 دقائق (اللسان والمعاملات) + تجهيز شنطة الغد.' },
        { time: state.profile.notifications.sleepReminderTime, title: 'مِحور 90 · وقت النوم الثابت', body: 'النوم الآن يضمن لك 7 ساعات كاملة قبل الفجر.' },
        ...state.meetings
          .filter((m) => m.date === todayKey && !m.completed)
          .map((m) => ({
            time: m.startTime,
            title: `مِحور 90 · ميتنج الآن: ${m.title}`,
            body: m.meetingUrl ? 'اضغط لفتح التطبيق والدخول لرابط الاجتماع.' : 'حان موعد اجتماعك المجدول.',
          })),
      ];

      const match = schedule.find((s) => s.time === hhmm);
      if (match) {
        lastNotifiedRef.current = hhmm;
        sendAppNotification(match.title, match.body, state.profile.notifications.soundEnabled);
      }
    };

    const interval = window.setInterval(checkAlerts, 30000);
    return () => window.clearInterval(interval);
  }, [
    state.profile.notifications,
    state.profile.prayerTimes,
    state.profile.workSchedule.workStartTime,
    state.careerTrack.title,
    state.meetings,
    todayKey,
  ]);

  const handleSignInGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google Sign-In error:', err);
    }
  };

  const handleSignOutGoogle = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign-Out error:', err);
    }
  };

  const updateTodayLog = (updater: (log: DailyLog) => DailyLog) => {
    setState((prev) => {
      const existing =
        prev.logs[todayKey] ||
        createEmptyDailyLog(todayKey, prev.profile.currentChallengeDay);
      const updatedLog = updater(existing);
      scheduleDailyLogSync(updatedLog);
      return {
        ...prev,
        logs: {
          ...prev.logs,
          [todayKey]: updatedLog,
        },
      };
    });
  };

  const chimeIfEnabled = () => {
    if (state.profile.notifications.soundEnabled) {
      playGentleChime('complete');
    }
  };

  const handleToggleMinimumMode = () => {
    updateTodayLog((log) => ({ ...log, minimumMode: !log.minimumMode }));
  };

  const handleToggleGymDayOverride = () => {
    const currentlyGym = isGymDayForDate(state, todayKey, todayLog);
    updateTodayLog((log) => ({ ...log, isGymDayOverride: !currentlyGym }));
  };

  const handleToggleTimelineBlock = (block: TimelineBlock) => {
    const nextDone = !block.completed;
    if (nextDone) chimeIfEnabled();

    const phase = getPhaseInfo(state.profile.currentChallengeDay);
    const quranTarget = todayLog.minimumMode ? phase.quranPagesMin : phase.quranPagesFull;
    const studyTarget = todayLog.minimumMode ? phase.studyMinutesMin : phase.studyMinutesFull;

    updateTodayLog((log) => {
      const updated = {
        ...log,
        completedBlocks: { ...log.completedBlocks, [block.id]: nextDone },
      };

      switch (block.id) {
        case 'fajr':
          updated.prayers = {
            ...log.prayers,
            fajr: { ...log.prayers.fajr, completed: nextDone, postAdhkarDone: nextDone },
          };
          if (nextDone && log.quranPagesRead < quranTarget) {
            updated.quranPagesRead = quranTarget;
          }
          break;
        case 'preworkout':
          updated.nutrition = { ...log.nutrition, preWorkoutSnack: nextDone };
          break;
        case 'gym':
          updated.workoutCompleted = nextDone;
          break;
        case 'shower':
          updated.coldShower = nextDone;
          updated.nutrition = { ...log.nutrition, breakfast: nextDone };
          updated.morningAdhkar = nextDone;
          break;
        case 'work':
          updated.workFocusCompleted = nextDone;
          break;
        case 'dhuhr':
          updated.prayers = {
            ...log.prayers,
            dhuhr: { ...log.prayers.dhuhr, completed: nextDone },
          };
          updated.nutrition = { ...log.nutrition, lunch: nextDone };
          break;
        case 'asr':
          updated.prayers = {
            ...log.prayers,
            asr: { ...log.prayers.asr, completed: nextDone },
          };
          updated.nutrition = { ...log.nutrition, afternoonSnack: nextDone };
          break;
        case 'maghrib':
          updated.prayers = {
            ...log.prayers,
            maghrib: { ...log.prayers.maghrib, completed: nextDone },
          };
          updated.eveningAdhkar = nextDone;
          break;
        case 'study':
          updated.studyMinutes = nextDone ? Math.max(log.studyMinutes, studyTarget) : 0;
          break;
        case 'isha':
          updated.prayers = {
            ...log.prayers,
            isha: { ...log.prayers.isha, completed: nextDone },
          };
          updated.nutrition = { ...log.nutrition, dinner: nextDone };
          break;
        case 'shake':
          updated.nutrition = { ...log.nutrition, bulkShake: nextDone };
          break;
        case 'shutdown':
          updated.characterReview = { ...log.characterReview, completed: nextDone };
          break;
        case 'sleep':
          updated.sleepOnTime = nextDone;
          break;
        default:
          break;
      }
      return updated;
    });
  };

  // Work Focus Task Handlers (synced to Firestore)
  const handleStartWorkTask = (title: string, estimatedMinutes: number) => {
    const newTask: WorkTask = {
      id: `task-${Date.now()}`,
      date: todayKey,
      title,
      estimatedMinutes,
      actualMinutes: 0,
      status: 'active',
      startedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      workTasks: [newTask, ...prev.workTasks],
    }));
    if (authReady && firebaseUser && hasHydratedCloudRef.current) {
      createWorkTaskDoc(firebaseUser.uid, newTask).catch(() => setCloudSyncStatus('error'));
    }
  };

  const handleUpdateWorkTask = (taskId: string, updates: Partial<WorkTask>) => {
    setState((prev) => ({
      ...prev,
      workTasks: prev.workTasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
    }));
    if (updates.status === 'completed') {
      updateTodayLog((l) => ({ ...l, workFocusCompleted: true }));
    }
    if (authReady && firebaseUser && hasHydratedCloudRef.current) {
      updateWorkTaskDoc(firebaseUser.uid, taskId, updates).catch(() => setCloudSyncStatus('error'));
    }
  };

  // Calendar & Meetings Handlers (synced to Firestore)
  const handleSaveCalendarUrl = (url: string) => {
    handleUpdateProfile({ calendarUrl: url });
  };

  const handleAddMeeting = (meetingData: Omit<CalendarMeeting, 'id'>) => {
    chimeIfEnabled();
    const newMeeting: CalendarMeeting = {
      ...meetingData,
      id: `meet-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      meetings: [...prev.meetings, newMeeting],
    }));
    if (authReady && firebaseUser && hasHydratedCloudRef.current) {
      createMeetingDoc(firebaseUser.uid, newMeeting).catch(() => setCloudSyncStatus('error'));
    }
  };

  const handleToggleMeetingDone = (meetingId: string) => {
    const target = state.meetings.find((m) => m.id === meetingId);
    if (!target) return;
    const nextDone = !target.completed;
    if (nextDone) chimeIfEnabled();
    setState((prev) => ({
      ...prev,
      meetings: prev.meetings.map((m) =>
        m.id === meetingId ? { ...m, completed: nextDone } : m
      ),
    }));
    if (authReady && firebaseUser && hasHydratedCloudRef.current) {
      toggleMeetingDoc(firebaseUser.uid, meetingId, nextDone).catch(() =>
        setCloudSyncStatus('error')
      );
    }
  };

  const handleDeleteMeeting = (meetingId: string) => {
    setState((prev) => ({
      ...prev,
      meetings: prev.meetings.filter((m) => m.id !== meetingId),
    }));
    if (authReady && firebaseUser && hasHydratedCloudRef.current) {
      deleteMeetingDoc(firebaseUser.uid, meetingId).catch(() => setCloudSyncStatus('error'));
    }
  };

  const handleUpdatePrayer = (prayerKey: PrayerKey, updates: Partial<PrayerRecord>) => {
    updateTodayLog((log) => ({
      ...log,
      prayers: {
        ...log.prayers,
        [prayerKey]: {
          ...log.prayers[prayerKey],
          ...updates,
        },
      },
    }));
  };

  const handleLogQuranPages = (pages: number) => {
    chimeIfEnabled();
    setState((prev) => {
      const existing =
        prev.logs[todayKey] ||
        createEmptyDailyLog(todayKey, prev.profile.currentChallengeDay);
      const nextBookmark = Math.min(604, Math.ceil(prev.profile.quranCurrentPage + pages));
      const updatedLog: DailyLog = {
        ...existing,
        quranPagesRead: Math.round((existing.quranPagesRead + pages) * 10) / 10,
      };
      const nextState: MehwarState = {
        ...prev,
        profile: {
          ...prev.profile,
          quranCurrentPage: nextBookmark,
        },
        logs: {
          ...prev.logs,
          [todayKey]: updatedLog,
        },
      };
      scheduleWorkspaceSync(nextState);
      scheduleDailyLogSync(updatedLog);
      return nextState;
    });
  };

  const handleUpdateNutrition = (updates: Partial<NutritionLog>) => {
    updateTodayLog((log) => ({
      ...log,
      nutrition: { ...log.nutrition, ...updates },
    }));
  };

  const handleCompleteWorkout = (
    templateId: string,
    updatedExercises: GymTemplate['exercises']
  ) => {
    chimeIfEnabled();
    setState((prev) => {
      const existing =
        prev.logs[todayKey] ||
        createEmptyDailyLog(todayKey, prev.profile.currentChallengeDay);
      const updatedLog: DailyLog = {
        ...existing,
        workoutCompleted: true,
      };
      const nextState: MehwarState = {
        ...prev,
        gymTemplates: prev.gymTemplates.map((tpl) =>
          tpl.id === templateId ? { ...tpl, exercises: updatedExercises } : tpl
        ),
        logs: {
          ...prev.logs,
          [todayKey]: updatedLog,
        },
      };
      scheduleWorkspaceSync(nextState);
      scheduleDailyLogSync(updatedLog);
      return nextState;
    });
  };

  const handleLogSoulMeal = (mealName: string) => {
    chimeIfEnabled();
    const entry: SoulMealEntry = {
      id: `sm-${Date.now()}`,
      date: todayKey,
      weekKey: getWeekKey(todayKey),
      mealName,
    };
    setState((prev) => ({
      ...prev,
      soulMeals: [entry, ...prev.soulMeals],
    }));
    if (authReady && firebaseUser && hasHydratedCloudRef.current) {
      createSoulMealDoc(firebaseUser.uid, entry).catch(() => setCloudSyncStatus('error'));
    }
  };

  const handleLogWeight = (weightKg: number, note: string) => {
    chimeIfEnabled();
    const entry: WeightEntry = {
      id: `wt-${Date.now()}`,
      date: todayKey,
      weightKg,
      note,
    };
    setState((prev) => ({
      ...prev,
      weightHistory: [...prev.weightHistory, entry],
    }));
    if (authReady && firebaseUser && hasHydratedCloudRef.current) {
      createWeightEntryDoc(firebaseUser.uid, entry).catch(() => setCloudSyncStatus('error'));
    }
  };

  const handleLogStudySession = (minutes: number) => {
    updateTodayLog((log) => ({
      ...log,
      studyMinutes: log.studyMinutes + minutes,
      studySessionsCount: log.studySessionsCount + 1,
    }));
  };

  const handleUpdateCareerTrack = (track: CareerTrack) => {
    setState((prev) => {
      const next = { ...prev, careerTrack: track };
      scheduleWorkspaceSync(next);
      return next;
    });
  };

  const handleSaveWeeklyRecharge = (activity: string, completed: boolean) => {
    chimeIfEnabled();
    const weekKey = getWeekKey(todayKey);
    const entry: WeeklyRechargeEntry = {
      id: `wr-${Date.now()}`,
      weekKey,
      activity,
      completed,
      date: todayKey,
    };
    setState((prev) => {
      const filtered = prev.weeklyRecharges.filter((r) => r.weekKey !== weekKey);
      return {
        ...prev,
        weeklyRecharges: [...filtered, entry],
      };
    });
    if (authReady && firebaseUser && hasHydratedCloudRef.current) {
      saveWeeklyRechargeDoc(firebaseUser.uid, entry).catch(() => setCloudSyncStatus('error'));
    }
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => {
      const next = {
        ...prev,
        profile: { ...prev.profile, ...updates },
      };
      scheduleWorkspaceSync(next);
      return next;
    });
  };

  const handleToggleTheme = () => {
    handleUpdateProfile({
      theme: state.profile.theme === 'dark' ? 'light' : 'dark',
    });
  };

  const handleOnboardingComplete = async (data: {
    name: string;
    baseStreaks: UserProfile['baseStreaks'];
    gymDays: DayOfWeek[];
    startingWeightKg: number;
    careerTitle: string;
    careerGoal: string;
    city: string;
    quranPage: number;
  }) => {
    const fresh = createFreshStateFromOnboarding({
      ...data,
      theme: state.profile.theme,
    });
    setState(fresh);
    setShowOnboarding(false);
    setActiveTab('today');
    if (authReady && firebaseUser) {
      bootstrapUserInFirestore(firebaseUser.uid, fresh).catch(() =>
        setCloudSyncStatus('error')
      );
    }
    refreshDynamicPrayers(data.city, false);
  };

  const streaks = calculatePillarStreaks(state);
  const phase = getPhaseInfo(state.profile.currentChallengeDay);
  const mobileTabs = NAV_ITEMS.slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Persistent Sidebar (RTL right side) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:right-0 bg-white dark:bg-[#0F172A] border-l border-slate-200 dark:border-[#1E2B45] z-30">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-[#1E2B45]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-display font-extrabold text-sm flex items-center justify-center shrink-0">
              90
            </div>
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
              مِحور 90
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="التنقل الرئيسي">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-600/12 text-emerald-700 dark:text-emerald-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#17233D]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-[#1E2B45] space-y-3">
          {/* Firebase Account Quick Card */}
          {firebaseUser ? (
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="w-full text-right rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-500/35 p-3 text-xs hover:border-emerald-500/70 transition-colors"
            >
              <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400 font-semibold mb-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <Cloud className="w-3.5 h-3.5" />
                  <span>متصل بـ Firebase</span>
                </span>
                <span>{cloudSyncStatus === 'syncing' ? 'حفظ...' : 'مُزامَن'}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {firebaseUser.email}
              </p>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSignInGoogle}
              className="w-full min-h-[42px] px-3 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white text-xs font-semibold hover:opacity-95 transition-opacity flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>مزامنة Firebase بجوجل</span>
            </button>
          )}

          <div className="rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-3 text-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
              <span>تقدم التحدي</span>
              <span className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
                {state.profile.currentChallengeDay}/90
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-[#1E2B45] overflow-hidden mb-1.5">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: `${Math.round((state.profile.currentChallengeDay / 90) * 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{phase.name}</p>
          </div>

          <PWAInstallButton compact />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pr-64 flex flex-col min-w-0">
        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-200 dark:border-[#1E2B45] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <span className="lg:hidden font-display text-base font-extrabold text-slate-900 dark:text-slate-100 whitespace-nowrap">
              مِحور 90
            </span>
            <span className="hidden lg:inline font-display text-base font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
              {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate">
            <span className="font-mono-num">اليوم {state.profile.currentChallengeDay} من 90</span>
            <span aria-hidden="true">·</span>
            <span>{state.profile.prayerTimes.city}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num text-emerald-600 dark:text-emerald-400">
              درع {streaks.noSmoking} يوم
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!firebaseUser && (
              <button
                type="button"
                onClick={handleSignInGoogle}
                className="lg:hidden min-h-[38px] px-3 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>دخول</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label="تبديل المظهر"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#17233D] transition-colors"
            >
              {state.profile.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              aria-label="الإعدادات"
              className={`lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl transition-colors ${
                activeTab === 'settings'
                  ? 'bg-emerald-600/15 text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#17233D]'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-32 lg:pb-12">
          {activeTab === 'today' && (
            <TodayView
              state={state}
              todayKey={todayKey}
              todayLog={todayLog}
              onToggleMinimumMode={handleToggleMinimumMode}
              onToggleGymDayOverride={handleToggleGymDayOverride}
              onToggleTimelineBlock={handleToggleTimelineBlock}
              onOpenPrayerSheet={(key) => setActivePrayerModal(key)}
              onOpenQuietWorkStudy={(mins) => {
                setStudyPresetMinutes(mins);
                setActiveTab('study');
              }}
              onNavigateGym={() => setActiveTab('gym')}
              onNavigateShutDown={() => setActiveTab('spiritual')}
              onAddWater={(delta) =>
                handleUpdateNutrition({
                  waterCups: Math.max(0, Math.min(16, todayLog.nutrition.waterCups + delta)),
                })
              }
              onOpenOnboarding={() => setShowOnboarding(true)}
              onStartWorkTask={handleStartWorkTask}
              onUpdateWorkTask={handleUpdateWorkTask}
              onSaveCalendarUrl={handleSaveCalendarUrl}
              onAddMeeting={handleAddMeeting}
              onToggleMeetingDone={handleToggleMeetingDone}
              onDeleteMeeting={handleDeleteMeeting}
            />
          )}

          {activeTab === 'spiritual' && (
            <SpiritualView
              state={state}
              todayLog={todayLog}
              onOpenPrayerSheet={(key) => setActivePrayerModal(key)}
              onUpdatePrayer={handleUpdatePrayer}
              onLogQuranPages={handleLogQuranPages}
              onToggleMorningAdhkar={() => {
                if (!todayLog.morningAdhkar) chimeIfEnabled();
                updateTodayLog((l) => ({ ...l, morningAdhkar: !l.morningAdhkar }));
              }}
              onToggleEveningAdhkar={() => {
                if (!todayLog.eveningAdhkar) chimeIfEnabled();
                updateTodayLog((l) => ({ ...l, eveningAdhkar: !l.eveningAdhkar }));
              }}
              onSaveCharacterReview={(review) => {
                chimeIfEnabled();
                updateTodayLog((l) => ({ ...l, characterReview: review }));
              }}
            />
          )}

          {activeTab === 'gym' && (
            <GymBulkView
              state={state}
              todayKey={todayKey}
              todayLog={todayLog}
              onCompleteWorkout={handleCompleteWorkout}
              onUpdateNutrition={handleUpdateNutrition}
              onLogSoulMeal={handleLogSoulMeal}
              onLogWeight={handleLogWeight}
            />
          )}

          {activeTab === 'study' && (
            <StudyHubView
              state={state}
              todayLog={todayLog}
              presetMinutes={studyPresetMinutes}
              onClearPresetMinutes={() => setStudyPresetMinutes(null)}
              onLogStudySession={handleLogStudySession}
              onUpdateCareerTrack={handleUpdateCareerTrack}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              state={state}
              todayKey={todayKey}
              onSaveWeeklyRecharge={handleSaveWeeklyRecharge}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              state={state}
              firebaseUser={firebaseUser}
              cloudSyncStatus={cloudSyncStatus}
              prayerRefreshing={prayerRefreshing}
              onSignInGoogle={handleSignInGoogle}
              onSignOutGoogle={handleSignOutGoogle}
              onRefreshDynamicPrayers={refreshDynamicPrayers}
              onUpdateProfile={handleUpdateProfile}
              onToggleTheme={handleToggleTheme}
              onImportState={(imported) => {
                setState(imported);
                if (authReady && firebaseUser) {
                  bootstrapUserInFirestore(firebaseUser.uid, imported).catch(() =>
                    setCloudSyncStatus('error')
                  );
                }
              }}
              onOpenOnboarding={() => setShowOnboarding(true)}
              onResetToDemo={() => setState(createDemoState())}
              onClearAllData={() => {
                localStorageAdapter.clear();
                setShowOnboarding(true);
              }}
            />
          )}
        </main>
      </div>

      {/* Floating Emergency Button: "وقت الزنقة" */}
      <button
        type="button"
        onClick={() => setShowUrgeRescue(true)}
        className="fixed left-4 bottom-20 lg:bottom-6 z-40 min-h-[48px] px-4 rounded-2xl bg-rose-600 text-white shadow-lg shadow-rose-950/30 hover:bg-rose-500 active:scale-95 transition-all flex items-center gap-2 text-sm font-bold whitespace-nowrap"
      >
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>وقت الزنقة</span>
      </button>

      {/* Mobile Fixed Bottom Navigation (5 Tabs) */}
      <nav
        aria-label="التنقل السفلي"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-200 dark:border-[#1E2B45] pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] leading-none whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Interactive Modals & Sheets */}
      {activePrayerModal && (
        <PostPrayerSheet
          prayerKey={activePrayerModal}
          record={todayLog.prayers[activePrayerModal]}
          personalDuas={state.profile.personalDuas}
          soundEnabled={state.profile.notifications.soundEnabled}
          onUpdatePrayer={handleUpdatePrayer}
          onUpdateDuas={(duas) => handleUpdateProfile({ personalDuas: duas })}
          onClose={() => setActivePrayerModal(null)}
        />
      )}

      {showUrgeRescue && (
        <UrgeRescueModal
          cleanDaysTotal={streaks.noSmoking}
          soundEnabled={state.profile.notifications.soundEnabled}
          onVictory={() => {
            chimeIfEnabled();
            updateTodayLog((l) => ({ ...l, urgeVictories: l.urgeVictories + 1 }));
            setShowUrgeRescue(false);
          }}
          onLogSlip={() => {
            updateTodayLog((l) => ({ ...l, hadSlip: true }));
            setShowUrgeRescue(false);
          }}
          onClose={() => setShowUrgeRescue(false)}
        />
      )}

      {showOnboarding && (
        <OnboardingWizard
          initialProfile={state.profile}
          initialCareerTitle={state.careerTrack.title}
          initialCareerGoal={state.careerTrack.goalDescription}
          onComplete={handleOnboardingComplete}
          onCancel={() => setShowOnboarding(false)}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
