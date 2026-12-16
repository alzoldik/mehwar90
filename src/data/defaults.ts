import {
  DayOfWeek,
  DailyLog,
  GymTemplate,
  MehwarState,
  PrayerKey,
  PrayerTimes,
  UserProfile,
} from '../types/mehwar';

export const ARABIC_DAYS: Record<DayOfWeek, string> = {
  0: 'الأحد',
  1: 'الاثنين',
  2: 'الثلاثاء',
  3: 'الأربعاء',
  4: 'الخميس',
  5: 'الجمعة',
  6: 'السبت',
};

export const PRAYER_LABELS: Record<PrayerKey, string> = {
  fajr: 'الفجر',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

export const CITY_PRAYER_PRESETS: Record<string, PrayerTimes> = {
  القاهرة: {
    city: 'القاهرة',
    fajr: '05:12',
    dhuhr: '12:00',
    asr: '14:46',
    maghrib: '17:04',
    isha: '18:27',
  },
  الإسكندرية: {
    city: 'الإسكندرية',
    fajr: '05:19',
    dhuhr: '12:05',
    asr: '14:49',
    maghrib: '17:06',
    isha: '18:30',
  },
  الرياض: {
    city: 'الرياض',
    fajr: '05:09',
    dhuhr: '11:51',
    asr: '14:53',
    maghrib: '17:13',
    isha: '18:43',
  },
  جدة: {
    city: 'جدة',
    fajr: '05:31',
    dhuhr: '12:18',
    asr: '15:24',
    maghrib: '17:46',
    isha: '19:16',
  },
  دبي: {
    city: 'دبي',
    fajr: '05:33',
    dhuhr: '12:17',
    asr: '15:18',
    maghrib: '17:37',
    isha: '19:07',
  },
  عمّان: {
    city: 'عمّان',
    fajr: '05:04',
    dhuhr: '11:40',
    asr: '14:22',
    maghrib: '16:39',
    isha: '18:04',
  },
  'الدار البيضاء': {
    city: 'الدار البيضاء',
    fajr: '06:51',
    dhuhr: '13:26',
    asr: '16:07',
    maghrib: '18:24',
    isha: '19:50',
  },
};

export const MORNING_ADHKAR = [
  {
    id: 'm1',
    title: 'أصبحنا وأصبح الملك لله',
    text: 'أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.',
    count: 1,
  },
  {
    id: 'm2',
    title: 'سيد الاستغفار',
    text: 'اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليّ وأبوء بذنبي فاغفر لي.',
    count: 1,
  },
  {
    id: 'm3',
    title: 'المعوذات والإخلاص',
    text: 'قراءة سورة الإخلاص والفلق والناس (3 مرات).',
    count: 3,
  },
  {
    id: 'm4',
    title: 'بسم الله الذي لا يضر مع اسمه شيء',
    text: 'بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم.',
    count: 3,
  },
  {
    id: 'm5',
    title: 'رضيت بالله ربًا',
    text: 'رضيت بالله ربًا، وبالإسلام دينًا، وبمحمد ﷺ نبيًا ورسولًا.',
    count: 3,
  },
];

export const EVENING_ADHKAR = [
  {
    id: 'e1',
    title: 'أمسينا وأمسى الملك لله',
    text: 'أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.',
    count: 1,
  },
  {
    id: 'e2',
    title: 'آية الكرسي',
    text: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ...',
    count: 1,
  },
  {
    id: 'e3',
    title: 'اللهم بك أمسينا',
    text: 'اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير.',
    count: 1,
  },
  {
    id: 'e4',
    title: 'أعوذ بكلمات الله التامات',
    text: 'أعوذ بكلمات الله التامات من شر ما خلق.',
    count: 3,
  },
  {
    id: 'e5',
    title: 'الصلاة على النبي ﷺ',
    text: 'اللهم صلِّ وسلم وبارك على نبينا محمد (10 مرات).',
    count: 10,
  },
];

export const DEFAULT_PERSONAL_DUAS = [
  'اللهم بارك لي في وقتي ورزقي وعملي، وافتح لي أبواب التوفيق والإتقان.',
  'اللهم احفظ لساني من الغضب والزلل، وأصلح ما بيني وبين الناس.',
  'اللهم ثبّتني على ترك التدخين وكل عادة تضرني، وقوِّ عزيمتي وبدني.',
  'اللهم ارزقني الإخلاص والقبول، واجعل أيامي القادمة خيرًا مما مضى.',
];

export const RECHARGE_IDEAS = [
  'مشي ساعة هادئة بدون سماعات',
  'قهوة هادئة في مكان مريح مع كتاب أو دفتر',
  'تجمع خفيف وهادئ مع العائلة',
  'جلسة صافية مع صديق مقرب',
  'ساعة استرخاء ومراجعة أسبوعية في مكان مفتوح',
];

export const DEFAULT_GYM_TEMPLATES: GymTemplate[] = [
  {
    id: 'upper_a',
    name: 'علوي أ — قوة وصدر وظهر',
    focus: 'تركيز على الضغط والسحب الأفقي',
    exercises: [
      { id: 'ua1', name: 'بنش برس بالبار (Bench Press)', targetSets: 4, targetReps: '6–8', currentWeightKg: 65, lastWeightKg: 62.5 },
      { id: 'ua2', name: 'تجديف بالبار (Barbell Row)', targetSets: 4, targetReps: '8–10', currentWeightKg: 60, lastWeightKg: 57.5 },
      { id: 'ua3', name: 'ضغط كتف بالدمبل (DB Overhead Press)', targetSets: 3, targetReps: '8–10', currentWeightKg: 20, lastWeightKg: 20 },
      { id: 'ua4', name: 'سحب عالي واسع (Lat Pulldown)', targetSets: 3, targetReps: '10–12', currentWeightKg: 55, lastWeightKg: 52.5 },
      { id: 'ua5', name: 'بايسيبس بالبار + ترايسيبس بالحبل', targetSets: 3, targetReps: '12', currentWeightKg: 25, lastWeightKg: 25 },
    ],
  },
  {
    id: 'lower_a',
    name: 'سفلي أ — سكوات وقوة الأرجل',
    focus: 'تركيز على الأماميات والجذع',
    exercises: [
      { id: 'la1', name: 'سكوات خلفي (Back Squat)', targetSets: 4, targetReps: '6–8', currentWeightKg: 82.5, lastWeightKg: 80 },
      { id: 'la2', name: 'ديدلفت روماني (Romanian Deadlift)', targetSets: 3, targetReps: '8–10', currentWeightKg: 75, lastWeightKg: 72.5 },
      { id: 'la3', name: 'دفع أرجل (Leg Press)', targetSets: 3, targetReps: '10–12', currentWeightKg: 140, lastWeightKg: 135 },
      { id: 'la4', name: 'سمانة واقف (Standing Calf Raise)', targetSets: 4, targetReps: '12–15', currentWeightKg: 50, lastWeightKg: 47.5 },
    ],
  },
  {
    id: 'upper_b',
    name: 'علوي ب — ضخامة وتفاصيل',
    focus: 'تركيز على الضغط المائل والكتف الجانبي',
    exercises: [
      { id: 'ub1', name: 'صدر مائل بالدمبل (Incline DB Press)', targetSets: 4, targetReps: '8–10', currentWeightKg: 26, lastWeightKg: 24 },
      { id: 'ub2', name: 'عقلة أو سحب بوزن (Weighted Pull-Ups)', targetSets: 4, targetReps: '8–10', currentWeightKg: 5, lastWeightKg: 2.5 },
      { id: 'ub3', name: 'رفرفة جانبية بالدمبل (Lateral Raises)', targetSets: 4, targetReps: '12–15', currentWeightKg: 10, lastWeightKg: 10 },
      { id: 'ub4', name: 'سحب كابل جالس (Seated Cable Row)', targetSets: 3, targetReps: '10–12', currentWeightKg: 57.5, lastWeightKg: 55 },
    ],
  },
  {
    id: 'lower_b',
    name: 'سفلي ب — خلفيات وتوازن',
    focus: 'تركيز على الخلفيات والاندفاع',
    exercises: [
      { id: 'lb1', name: 'ديدلفت تقليدي أو تراپ بار', targetSets: 3, targetReps: '5–6', currentWeightKg: 100, lastWeightKg: 95 },
      { id: 'lb2', name: 'سكوات بلغاري (Bulgarian Split Squat)', targetSets: 3, targetReps: '10 لكل رجل', currentWeightKg: 18, lastWeightKg: 16 },
      { id: 'lb3', name: 'مرجحة خلفيات (Leg Curl)', targetSets: 3, targetReps: '10–12', currentWeightKg: 45, lastWeightKg: 42.5 },
      { id: 'lb4', name: 'بلانك بوزن + بطن معلق', targetSets: 3, targetReps: '60 ثانية', currentWeightKg: 10, lastWeightKg: 10 },
    ],
  },
];

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekKey(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00`);
  const day = date.getDay();
  const diff = (day + 1) % 7; // Start week on Saturday for Arab week rhythm
  const sat = new Date(date);
  sat.setDate(date.getDate() - diff);
  return formatDateKey(sat);
}

export function createEmptyDailyLog(date: string, challengeDay: number): DailyLog {
  return {
    date,
    challengeDay,
    minimumMode: false,
    prayers: {
      fajr: { completed: false, inMosque: false, postAdhkarDone: false },
      dhuhr: { completed: false, inMosque: false, postAdhkarDone: false },
      asr: { completed: false, inMosque: false, postAdhkarDone: false },
      maghrib: { completed: false, inMosque: false, postAdhkarDone: false },
      isha: { completed: false, inMosque: false, postAdhkarDone: false },
    },
    morningAdhkar: false,
    eveningAdhkar: false,
    quranPagesRead: 0,
    coldShower: false,
    nutrition: {
      preWorkoutSnack: false,
      breakfast: false,
      lunch: false,
      afternoonSnack: false,
      dinner: false,
      bulkShake: false,
      waterCups: 0,
    },
    workoutCompleted: false,
    studyMinutes: 0,
    studySessionsCount: 0,
    sleepOnTime: false,
    workFocusCompleted: false,
    urgeVictories: 0,
    hadSlip: false,
    characterReview: {
      completed: false,
      tongueControl: null,
      relationshipCheck: null,
      relationshipTarget: '',
      note: '',
      gymBagPrepared: false,
      phoneAway: false,
    },
    completedBlocks: {},
  };
}

export function createDemoState(referenceDate = new Date()): MehwarState {
  const todayKey = formatDateKey(referenceDate);
  const startDate = new Date(referenceDate);
  startDate.setDate(referenceDate.getDate() - 13); // Day 14 today
  const startDateKey = formatDateKey(startDate);

  const gymDays: DayOfWeek[] = [0, 1, 3, 4]; // الأحد، الاثنين، الأربعاء، الخميس
  const logs: Record<string, DailyLog> = {};

  for (let i = 0; i < 14; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const key = formatDateKey(d);
    const dayNum = i + 1;
    const dow = d.getDay() as DayOfWeek;
    const isGym = gymDays.includes(dow);

    if (i < 13) {
      const isYesterday = i === 12;
      const isMinDay = i === 5 || i === 10;
      logs[key] = {
        date: key,
        challengeDay: dayNum,
        minimumMode: isMinDay,
        prayers: {
          fajr: { completed: true, inMosque: i % 4 === 0, postAdhkarDone: true },
          dhuhr: { completed: true, inMosque: false, postAdhkarDone: true },
          asr: { completed: true, inMosque: false, postAdhkarDone: !isMinDay },
          maghrib: { completed: true, inMosque: i % 2 === 0, postAdhkarDone: true },
          isha: { completed: true, inMosque: i % 3 === 0, postAdhkarDone: true },
        },
        morningAdhkar: true,
        eveningAdhkar: !isMinDay,
        quranPagesRead: isMinDay ? 1 : 2,
        coldShower: true,
        nutrition: {
          preWorkoutSnack: isGym,
          breakfast: true,
          lunch: true,
          afternoonSnack: !isMinDay,
          dinner: true,
          bulkShake: true,
          waterCups: isMinDay ? 7 : 9,
        },
        workoutCompleted: isGym,
        studyMinutes: isMinDay ? 20 : isYesterday ? 30 : 40,
        studySessionsCount: isMinDay ? 1 : 2,
        // Yesterday intentionally missed sleepOnTime to demonstrate "ممنوع يومين ورا بعض" recovery rule!
        sleepOnTime: isYesterday ? false : i !== 4,
        workFocusCompleted: true,
        urgeVictories: i === 3 || i === 9 ? 1 : 0,
        hadSlip: false,
        characterReview: {
          completed: true,
          tongueControl: i === 6 ? 'average' : 'excellent',
          relationshipCheck: 'excellent',
          relationshipTarget: i === 12 ? 'الاتصال بوالدي والاطمئنان عليه' : '',
          note: i === 12 ? 'يوم عمل طويل، تأخرت في النوم لكن التزمت بباقي المحاور.' : 'يوم منضبط ومستقر بحمد الله.',
          gymBagPrepared: true,
          phoneAway: !isYesterday,
        },
        completedBlocks: {
          fajr: true,
          preworkout: isGym,
          gym: isGym,
          shower: true,
          work: true,
          dhuhr: true,
          asr: true,
          maghrib: true,
          study: true,
          isha: true,
          shake: true,
          shutdown: true,
          sleep: !isYesterday,
        },
      };
    } else {
      // Today (Day 14): morning partially completed so user can interact immediately
      const todayDow = referenceDate.getDay() as DayOfWeek;
      const todayIsGym = gymDays.includes(todayDow);
      logs[key] = {
        ...createEmptyDailyLog(todayKey, 14),
        prayers: {
          fajr: { completed: true, inMosque: false, postAdhkarDone: true },
          dhuhr: { completed: true, inMosque: false, postAdhkarDone: true },
          asr: { completed: false, inMosque: false, postAdhkarDone: false },
          maghrib: { completed: false, inMosque: false, postAdhkarDone: false },
          isha: { completed: false, inMosque: false, postAdhkarDone: false },
        },
        morningAdhkar: true,
        quranPagesRead: 2,
        coldShower: true,
        workoutCompleted: todayIsGym,
        nutrition: {
          preWorkoutSnack: todayIsGym,
          breakfast: true,
          lunch: true,
          afternoonSnack: false,
          dinner: false,
          bulkShake: false,
          waterCups: 5,
        },
        studyMinutes: 25,
        studySessionsCount: 1,
        completedBlocks: {
          fajr: true,
          preworkout: true,
          gym: todayIsGym,
          shower: true,
          dhuhr: true,
        },
      };
    }
  }

  const w1 = new Date(startDate);
  const w2 = new Date(startDate);
  w2.setDate(startDate.getDate() + 7);

  const profile: UserProfile = {
    name: 'أحمد',
    startDate: startDateKey,
    currentChallengeDay: 14,
    baseStreaks: {
      prayers: 75,
      gym: 75,
      coldShower: 75,
      noSmoking: 75,
    },
    gymDays,
    startingWeightKg: 68.4,
    targetWeeklyGainKg: 0.35,
    weeklySoulMealBudget: 2,
    quranCurrentPage: 142,
    personalDuas: DEFAULT_PERSONAL_DUAS,
    prayerTimes: {
      ...CITY_PRAYER_PRESETS['القاهرة'],
      autoDynamic: true,
    },
    workSchedule: {
      workStartTime: '09:00',
      workEndTime: '17:00',
      checkInIntervalMinutes: 10,
      autoPromptEnabled: true,
    },
    calendarUrl: 'https://calendar.google.com',
    notifications: {
      enabled: false,
      soundEnabled: true,
      sleepReminderTime: '22:15',
      shutDownTime: '21:45',
      gymTime: '06:30',
      studyTime: '17:45',
    },
    onboardingCompleted: true,
    isDemoData: true,
    theme: 'dark',
  };

  return {
    version: 2,
    profile,
    careerTrack: {
      title: 'إتقان تصميم الأنظمة وبناء مشروع Backend متكامل',
      goalDescription: 'مسار واحد مركز لمدة 90 يومًا للانتقال لمستوى هندسي أعلى عبر تطبيق عملي أسبوعي.',
      milestones: [
        {
          id: 'ms1',
          weekNumber: 1,
          title: 'الأسبوع 1–2: أساسيات المعمارية وقواعد البيانات',
          tasks: [
            { id: 't1', title: 'تصميم مخطط الجداول والفهارس (Indexing)', done: true },
            { id: 't2', title: 'بناء طبقة المصادقة والصلاحيات الآمنة', done: true },
            { id: 't3', title: 'كتابة اختبارات التكامل للمسارات الأساسية', done: false },
          ],
        },
        {
          id: 'ms2',
          weekNumber: 3,
          title: 'الأسبوع 3–4: الأداء والتخزين المؤقت (Caching)',
          tasks: [
            { id: 't4', title: 'تطبيق Redis Cache للاستعلامات المتكررة', done: false },
            { id: 't5', title: 'تحسين زمن الاستجابة وقياس الأداء', done: false },
            { id: 't6', title: 'إضافة قوائم الانتظار للمهام الخلفية', done: false },
          ],
        },
        {
          id: 'ms3',
          weekNumber: 5,
          title: 'الأسبوع 5–8: النشر والمراقبة ومشروع التخرج',
          tasks: [
            { id: 't7', title: 'تجهيز Docker & CI/CD Pipeline', done: false },
            { id: 't8', title: 'توثيق APIs وإطلاق النسخة النهائية', done: false },
          ],
        },
      ],
    },
    gymTemplates: DEFAULT_GYM_TEMPLATES,
    logs,
    workTasks: [
      {
        id: 'wt-demo-1',
        date: todayKey,
        title: 'مراجعة مهام الـ Sprint الصباحية وتحديث التذاكر',
        estimatedMinutes: 30,
        actualMinutes: 28,
        status: 'completed',
        startedAt: new Date(referenceDate.getTime() - 90 * 60 * 1000).toISOString(),
        completedAt: new Date(referenceDate.getTime() - 62 * 60 * 1000).toISOString(),
      },
    ],
    meetings: [
      {
        id: 'meet-demo-1',
        date: todayKey,
        title: 'Daily Standup — اجتماع الفريق اليومي',
        startTime: '10:30',
        durationMinutes: 15,
        meetingUrl: 'https://meet.google.com',
        note: 'تحديث سريع حول إنجاز الأمس وخطة اليوم',
        completed: false,
      },
    ],
    weightHistory: [
      { id: 'wt1', date: formatDateKey(w1), weightKg: 68.4, note: 'بداية التحدي — ميزان الجمعة صباحًا' },
      { id: 'wt2', date: formatDateKey(w2), weightKg: 68.8, note: '+0.4 كجم — زيادة نظيفة وثابتة' },
      { id: 'wt3', date: todayKey, weightKg: 69.2, note: '+0.4 كجم — تطور واضح في البنش والسكوات' },
    ],
    soulMeals: [
      {
        id: 'sm1',
        date: formatDateKey(w2),
        weekKey: getWeekKey(formatDateKey(w2)),
        mealName: 'مكرونة بشاميل بيتي',
      },
    ],
    weeklyRecharges: [
      {
        id: 'wr1',
        weekKey: getWeekKey(formatDateKey(w1)),
        activity: 'مشي ساعة هادئة بدون سماعات',
        completed: true,
        date: formatDateKey(w1),
      },
      {
        id: 'wr2',
        weekKey: getWeekKey(todayKey),
        activity: 'قهوة هادئة في مكان مريح مع كتاب أو دفتر',
        completed: false,
        date: todayKey,
      },
    ],
  };
}

export function createFreshStateFromOnboarding(params: {
  name: string;
  baseStreaks: UserProfile['baseStreaks'];
  gymDays: DayOfWeek[];
  startingWeightKg: number;
  careerTitle: string;
  careerGoal: string;
  city: string;
  quranPage: number;
  theme: 'dark' | 'light';
}): MehwarState {
  const todayKey = formatDateKey(new Date());
  const prayerTimes = {
    ...(CITY_PRAYER_PRESETS[params.city] || CITY_PRAYER_PRESETS['القاهرة']),
    autoDynamic: true,
  };

  return {
    version: 2,
    profile: {
      name: params.name.trim() || 'بطل مِحور',
      startDate: todayKey,
      currentChallengeDay: 1,
      baseStreaks: params.baseStreaks,
      gymDays: params.gymDays.length > 0 ? params.gymDays : [0, 1, 3, 4],
      startingWeightKg: params.startingWeightKg || 70,
      targetWeeklyGainKg: 0.35,
      weeklySoulMealBudget: 2,
      quranCurrentPage: Math.min(604, Math.max(1, params.quranPage || 1)),
      personalDuas: DEFAULT_PERSONAL_DUAS,
      prayerTimes,
      workSchedule: {
        workStartTime: '09:00',
        workEndTime: '17:00',
        checkInIntervalMinutes: 10,
        autoPromptEnabled: true,
      },
      calendarUrl: '',
      notifications: {
        enabled: false,
        soundEnabled: true,
        sleepReminderTime: '22:15',
        shutDownTime: '21:45',
        gymTime: '06:30',
        studyTime: '17:45',
      },
      onboardingCompleted: true,
      isDemoData: false,
      theme: params.theme,
    },
    careerTrack: {
      title: params.careerTitle.trim() || 'تطوير المهارة المهنية الأساسية',
      goalDescription: params.careerGoal.trim() || 'التركيز على مسار عملي واحد لمدة 90 يومًا.',
      milestones: [
        {
          id: 'ms-init-1',
          weekNumber: 1,
          title: 'الأسبوع 1–2: التأسيس والانطلاقة',
          tasks: [
            { id: 't-init-1', title: 'تحديد المصادر وخطة التطبيق العملي', done: false },
            { id: 't-init-2', title: 'إنجاز أول تطبيق مصغر في المسار', done: false },
          ],
        },
        {
          id: 'ms-init-2',
          weekNumber: 3,
          title: 'الأسبوع 3–4: البناء والتعمق',
          tasks: [
            { id: 't-init-3', title: 'تطبيق عملي متوسط الحجم', done: false },
          ],
        },
      ],
    },
    gymTemplates: DEFAULT_GYM_TEMPLATES,
    logs: {
      [todayKey]: createEmptyDailyLog(todayKey, 1),
    },
    workTasks: [],
    meetings: [],
    weightHistory: [
      {
        id: `wt-${todayKey}`,
        date: todayKey,
        weightKg: params.startingWeightKg || 70,
        note: 'الوزن الابتدائي عند بداية التحدي',
      },
    ],
    soulMeals: [],
    weeklyRecharges: [],
  };
}
