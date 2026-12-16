export type TabId = 'today' | 'spiritual' | 'gym' | 'study' | 'analytics' | 'settings';

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type PhaseNumber = 1 | 2 | 3;

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday ... 6 = Saturday

export type CharacterRating = 'excellent' | 'average' | 'needs_attention';

export interface BaseStreaks {
  prayers: number;
  gym: number;
  coldShower: number;
  noSmoking: number;
}

export interface PrayerTimes {
  city: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  autoDynamic?: boolean;
  lastUpdatedDate?: string; // YYYY-MM-DD
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export interface WorkScheduleSettings {
  workStartTime: string; // "09:00"
  workEndTime: string; // "17:00"
  checkInIntervalMinutes: number; // default 10
  autoPromptEnabled: boolean;
}

export interface WorkTask {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  estimatedMinutes: number;
  actualMinutes: number;
  status: 'active' | 'paused' | 'completed';
  startedAt: string; // ISO string
  completedAt?: string; // ISO string
}

export interface CalendarMeeting {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  startTime: string; // "11:00"
  durationMinutes: number;
  meetingUrl: string;
  note: string;
  completed: boolean;
}

export interface PrayerRecord {
  completed: boolean;
  inMosque: boolean;
  postAdhkarDone: boolean;
}

export interface CharacterReview {
  completed: boolean;
  tongueControl: CharacterRating | null;
  relationshipCheck: CharacterRating | null;
  relationshipTarget: string;
  note: string;
  gymBagPrepared: boolean;
  phoneAway: boolean;
}

export interface NutritionLog {
  preWorkoutSnack: boolean;
  breakfast: boolean;
  lunch: boolean;
  afternoonSnack: boolean;
  dinner: boolean;
  bulkShake: boolean;
  waterCups: number;
}

export interface ExerciseSet {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;
  weightKg: number;
  previousWeightKg: number;
  completed: boolean;
}

export interface WorkoutSession {
  templateId: string;
  title: string;
  completed: boolean;
  exercises: ExerciseSet[];
  durationMinutes: number;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  challengeDay: number;
  minimumMode: boolean;
  isGymDayOverride?: boolean;
  prayers: Record<PrayerKey, PrayerRecord>;
  morningAdhkar: boolean;
  eveningAdhkar: boolean;
  quranPagesRead: number;
  coldShower: boolean;
  nutrition: NutritionLog;
  workoutCompleted: boolean;
  workoutSession?: WorkoutSession;
  studyMinutes: number;
  studySessionsCount: number;
  sleepOnTime: boolean;
  workFocusCompleted: boolean;
  urgeVictories: number;
  hadSlip: boolean;
  characterReview: CharacterReview;
  completedBlocks: Record<string, boolean>;
}

export interface WeightEntry {
  id: string;
  date: string;
  weightKg: number;
  note?: string;
}

export interface SoulMealEntry {
  id: string;
  date: string;
  weekKey: string;
  mealName: string;
}

export interface StudyTask {
  id: string;
  title: string;
  done: boolean;
}

export interface StudyMilestone {
  id: string;
  weekNumber: number;
  title: string;
  tasks: StudyTask[];
}

export interface CareerTrack {
  title: string;
  goalDescription: string;
  milestones: StudyMilestone[];
}

export interface WeeklyRechargeEntry {
  id: string;
  weekKey: string;
  activity: string;
  completed: boolean;
  date: string;
}

export interface GymTemplate {
  id: string;
  name: string;
  focus: string;
  exercises: Array<{
    id: string;
    name: string;
    targetSets: number;
    targetReps: string;
    currentWeightKg: number;
    lastWeightKg: number;
  }>;
}

export interface NotificationSettings {
  enabled: boolean;
  soundEnabled: boolean;
  sleepReminderTime: string;
  shutDownTime: string;
  gymTime: string;
  studyTime: string;
}

export interface UserProfile {
  name: string;
  startDate: string; // YYYY-MM-DD
  currentChallengeDay: number; // 1..90
  baseStreaks: BaseStreaks;
  gymDays: DayOfWeek[]; // 4 days per week
  startingWeightKg: number;
  targetWeeklyGainKg: number;
  weeklySoulMealBudget: number; // 1 or 2
  quranCurrentPage: number; // 1..604
  personalDuas: string[];
  prayerTimes: PrayerTimes;
  workSchedule: WorkScheduleSettings;
  calendarUrl: string;
  notifications: NotificationSettings;
  onboardingCompleted: boolean;
  isDemoData: boolean;
  theme: 'dark' | 'light';
}

export interface MehwarState {
  version: number;
  profile: UserProfile;
  careerTrack: CareerTrack;
  gymTemplates: GymTemplate[];
  logs: Record<string, DailyLog>;
  workTasks: WorkTask[];
  meetings: CalendarMeeting[];
  weightHistory: WeightEntry[];
  soulMeals: SoulMealEntry[];
  weeklyRecharges: WeeklyRechargeEntry[];
}

export interface StorageAdapter {
  load: () => MehwarState | null;
  save: (state: MehwarState) => void;
  clear: () => void;
}
