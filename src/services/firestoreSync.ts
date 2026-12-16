import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CalendarMeeting,
  DailyLog,
  MehwarState,
  SoulMealEntry,
  WeeklyRechargeEntry,
  WeightEntry,
  WorkTask,
} from '../types/mehwar';

function clampStr(val: string | undefined, max: number, fallback = ''): string {
  const s = (val ?? fallback).trim();
  return s.length > max ? s.slice(0, max) : s;
}

function buildWorkspacePayload(uid: string, state: MehwarState) {
  return {
    ownerId: uid,
    name: clampStr(state.profile.name, 80, 'بطل مِحور'),
    startDate: state.profile.startDate,
    currentChallengeDay: Math.min(90, Math.max(1, Math.round(state.profile.currentChallengeDay || 1))),
    baseStreaks: state.profile.baseStreaks,
    gymDays: state.profile.gymDays.slice(0, 7),
    startingWeightKg: Math.min(250, Math.max(30, Number(state.profile.startingWeightKg) || 70)),
    targetWeeklyGainKg: Math.min(2, Math.max(-2, Number(state.profile.targetWeeklyGainKg) || 0.35)),
    weeklySoulMealBudget: Math.min(7, Math.max(0, Math.round(state.profile.weeklySoulMealBudget ?? 2))),
    quranCurrentPage: Math.min(604, Math.max(1, Math.round(state.profile.quranCurrentPage || 1))),
    personalDuas: state.profile.personalDuas.slice(0, 30).map((d) => clampStr(d, 300)),
    prayerTimes: state.profile.prayerTimes,
    workSchedule: state.profile.workSchedule,
    calendarUrl: clampStr(state.profile.calendarUrl, 500),
    notifications: state.profile.notifications,
    careerTrack: state.careerTrack,
    gymTemplates: state.gymTemplates.slice(0, 8),
    onboardingCompleted: Boolean(state.profile.onboardingCompleted),
    isDemoData: Boolean(state.profile.isDemoData),
    theme: state.profile.theme === 'light' ? 'light' : 'dark',
  };
}

function buildDailyLogPayload(uid: string, log: DailyLog) {
  const base: Record<string, unknown> = {
    ownerId: uid,
    date: log.date,
    challengeDay: Math.min(90, Math.max(1, Math.round(log.challengeDay || 1))),
    minimumMode: Boolean(log.minimumMode),
    prayers: log.prayers,
    morningAdhkar: Boolean(log.morningAdhkar),
    eveningAdhkar: Boolean(log.eveningAdhkar),
    quranPagesRead: Math.min(604, Math.max(0, Number(log.quranPagesRead) || 0)),
    coldShower: Boolean(log.coldShower),
    nutrition: log.nutrition,
    workoutCompleted: Boolean(log.workoutCompleted),
    studyMinutes: Math.min(1440, Math.max(0, Math.round(log.studyMinutes || 0))),
    studySessionsCount: Math.min(50, Math.max(0, Math.round(log.studySessionsCount || 0))),
    sleepOnTime: Boolean(log.sleepOnTime),
    workFocusCompleted: Boolean(log.workFocusCompleted),
    urgeVictories: Math.min(100, Math.max(0, Math.round(log.urgeVictories || 0))),
    hadSlip: Boolean(log.hadSlip),
    characterReview: log.characterReview,
    completedBlocks: log.completedBlocks || {},
  };
  if (typeof log.isGymDayOverride === 'boolean') {
    base.isGymDayOverride = log.isGymDayOverride;
  }
  return base;
}

export async function loadUserStateFromFirestore(uid: string): Promise<MehwarState | null> {
  const userDocPath = `users/${uid}`;
  let workspaceSnap;
  try {
    workspaceSnap = await getDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userDocPath);
  }

  if (!workspaceSnap.exists()) {
    return null;
  }

  const ws = workspaceSnap.data();

  const fetchSub = async <T,>(sub: string, maxDocs = 95): Promise<Array<T & { id: string }>> => {
    const path = `users/${uid}/${sub}`;
    try {
      const q = query(collection(db, 'users', uid, sub), where('ownerId', '==', uid), limit(maxDocs));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  };

  const [logsArr, workTasksArr, meetingsArr, weightsArr, soulMealsArr, rechargesArr] =
    await Promise.all([
      fetchSub<DailyLog>('dailyLogs', 95),
      fetchSub<WorkTask>('workTasks', 120),
      fetchSub<CalendarMeeting>('meetings', 100),
      fetchSub<WeightEntry>('weightEntries', 60),
      fetchSub<SoulMealEntry>('soulMeals', 60),
      fetchSub<WeeklyRechargeEntry>('weeklyRecharges', 30),
    ]);

  const logsMap: Record<string, DailyLog> = {};
  logsArr.forEach((l) => {
    logsMap[l.date] = l;
  });

  return {
    version: 2,
    profile: {
      name: ws.name || 'بطل مِحور',
      startDate: ws.startDate,
      currentChallengeDay: ws.currentChallengeDay || 1,
      baseStreaks: ws.baseStreaks,
      gymDays: ws.gymDays || [0, 1, 3, 4],
      startingWeightKg: ws.startingWeightKg || 70,
      targetWeeklyGainKg: ws.targetWeeklyGainKg ?? 0.35,
      weeklySoulMealBudget: ws.weeklySoulMealBudget ?? 2,
      quranCurrentPage: ws.quranCurrentPage || 1,
      personalDuas: ws.personalDuas || [],
      prayerTimes: ws.prayerTimes,
      workSchedule: ws.workSchedule || {
        workStartTime: '09:00',
        workEndTime: '17:00',
        checkInIntervalMinutes: 10,
        autoPromptEnabled: true,
      },
      calendarUrl: ws.calendarUrl || '',
      notifications: ws.notifications,
      onboardingCompleted: Boolean(ws.onboardingCompleted),
      isDemoData: Boolean(ws.isDemoData),
      theme: ws.theme === 'light' ? 'light' : 'dark',
    },
    careerTrack: ws.careerTrack,
    gymTemplates: ws.gymTemplates || [],
    logs: logsMap,
    workTasks: workTasksArr,
    meetings: meetingsArr,
    weightHistory: weightsArr.sort((a, b) => a.date.localeCompare(b.date)),
    soulMeals: soulMealsArr.sort((a, b) => b.date.localeCompare(a.date)),
    weeklyRecharges: rechargesArr,
  };
}

export async function saveWorkspaceDoc(uid: string, state: MehwarState): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const payload = buildWorkspacePayload(uid, state);
  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { ownerId: _ignored, ...mutableFields } = payload;
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveDailyLogDoc(uid: string, log: DailyLog): Promise<void> {
  const path = `users/${uid}/dailyLogs/${log.date}`;
  const ref = doc(db, 'users', uid, 'dailyLogs', log.date);
  const payload = buildDailyLogPayload(uid, log);
  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { ownerId: _o, date: _d, ...mutableFields } = payload;
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createWorkTaskDoc(uid: string, task: WorkTask): Promise<void> {
  const path = `users/${uid}/workTasks/${task.id}`;
  const ref = doc(db, 'users', uid, 'workTasks', task.id);
  try {
    await setDoc(ref, {
      ownerId: uid,
      date: task.date,
      title: clampStr(task.title, 200, 'مهمة عمل'),
      estimatedMinutes: Math.min(480, Math.max(5, Math.round(task.estimatedMinutes))),
      actualMinutes: Math.min(600, Math.max(0, Math.round(task.actualMinutes))),
      status: 'active',
      startedAt: clampStr(task.startedAt, 40, new Date().toISOString()),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateWorkTaskDoc(
  uid: string,
  taskId: string,
  updates: Partial<WorkTask>
): Promise<void> {
  const path = `users/${uid}/workTasks/${taskId}`;
  const ref = doc(db, 'users', uid, 'workTasks', taskId);
  const cleanUpdates: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.status) cleanUpdates.status = updates.status;
  if (typeof updates.actualMinutes === 'number') {
    cleanUpdates.actualMinutes = Math.min(600, Math.max(0, Math.round(updates.actualMinutes)));
  }
  if (updates.status === 'completed') {
    cleanUpdates.completedAt = clampStr(updates.completedAt, 40, new Date().toISOString());
  } else if (updates.startedAt) {
    cleanUpdates.startedAt = clampStr(updates.startedAt, 40);
  }
  try {
    await updateDoc(ref, cleanUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createMeetingDoc(uid: string, meeting: CalendarMeeting): Promise<void> {
  const path = `users/${uid}/meetings/${meeting.id}`;
  const ref = doc(db, 'users', uid, 'meetings', meeting.id);
  try {
    await setDoc(ref, {
      ownerId: uid,
      date: meeting.date,
      title: clampStr(meeting.title, 200, 'اجتماع'),
      startTime: meeting.startTime,
      durationMinutes: Math.min(480, Math.max(5, Math.round(meeting.durationMinutes || 30))),
      meetingUrl: clampStr(meeting.meetingUrl, 500),
      note: clampStr(meeting.note, 400),
      completed: Boolean(meeting.completed),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleMeetingDoc(
  uid: string,
  meetingId: string,
  completed: boolean
): Promise<void> {
  const path = `users/${uid}/meetings/${meetingId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'meetings', meetingId), {
      completed: Boolean(completed),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMeetingDoc(uid: string, meetingId: string): Promise<void> {
  const path = `users/${uid}/meetings/${meetingId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'meetings', meetingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createWeightEntryDoc(uid: string, entry: WeightEntry): Promise<void> {
  const path = `users/${uid}/weightEntries/${entry.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'weightEntries', entry.id), {
      ownerId: uid,
      date: entry.date,
      weightKg: Math.min(250, Math.max(30, Number(entry.weightKg))),
      note: clampStr(entry.note, 240),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createSoulMealDoc(uid: string, entry: SoulMealEntry): Promise<void> {
  const path = `users/${uid}/soulMeals/${entry.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'soulMeals', entry.id), {
      ownerId: uid,
      date: entry.date,
      weekKey: entry.weekKey,
      mealName: clampStr(entry.mealName, 120, 'وجبة مزاج'),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveWeeklyRechargeDoc(
  uid: string,
  entry: WeeklyRechargeEntry
): Promise<void> {
  const path = `users/${uid}/weeklyRecharges/${entry.weekKey}`;
  const ref = doc(db, 'users', uid, 'weeklyRecharges', entry.weekKey);
  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        weekKey: entry.weekKey,
        date: entry.date,
        activity: clampStr(entry.activity, 200, 'خروجة هادئة'),
        completed: Boolean(entry.completed),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        date: entry.date,
        activity: clampStr(entry.activity, 200, 'خروجة هادئة'),
        completed: Boolean(entry.completed),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Seeds a newly signed-in user's initial workspace and recent records once (<= 10 subdocs)
 * when their Firestore workspace does not exist yet.
 */
export async function bootstrapUserInFirestore(uid: string, state: MehwarState): Promise<void> {
  await saveWorkspaceDoc(uid, state);
  const recentLogs = Object.values(state.logs)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);
  await Promise.all([
    ...recentLogs.map((log) => saveDailyLogDoc(uid, log)),
    ...state.meetings.slice(0, 5).map((m) => createMeetingDoc(uid, m)),
    ...state.weightHistory.slice(-5).map((w) => createWeightEntryDoc(uid, w)),
    ...state.soulMeals.slice(0, 5).map((s) => createSoulMealDoc(uid, s)),
    ...state.weeklyRecharges.slice(-2).map((r) => saveWeeklyRechargeDoc(uid, r)),
  ]);
}
