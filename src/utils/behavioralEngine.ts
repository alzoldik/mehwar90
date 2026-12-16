import {
  DailyLog,
  DayOfWeek,
  MehwarState,
  PhaseNumber,
  PrayerKey,
} from '../types/mehwar';
import { formatDateKey } from '../data/defaults';

export interface PhaseInfo {
  phase: PhaseNumber;
  name: string;
  subtitle: string;
  dayRange: string;
  quranPagesFull: number;
  quranPagesMin: number;
  studyMinutesFull: number;
  studyMinutesMin: number;
  mosquePrayerTarget: number;
  sleepTarget: string;
  highlights: string[];
}

export function getPhaseInfo(challengeDay: number): PhaseInfo {
  const day = Math.min(90, Math.max(1, challengeDay));
  if (day <= 30) {
    return {
      phase: 1,
      name: 'المرحلة الأولى: التثبيت',
      subtitle: 'بناء الإيقاع اليومي وتثبيت الأعمدة بدون إرهاق',
      dayRange: 'يوم 1 – 30',
      quranPagesFull: 2,
      quranPagesMin: 0.5,
      studyMinutesFull: 30,
      studyMinutesMin: 20,
      mosquePrayerTarget: 0,
      sleepTarget: '10:30 م',
      highlights: [
        'أذكار 3 دقائق بعد كل صلاة',
        'صفحتان قرآن يوميًا (نصف صفحة في يوم الضغط)',
        '30 دقيقة مذاكرة مركزة يوميًا',
        'شيك السعرات اليومي + النوم 10:30 م',
      ],
    };
  }
  if (day <= 60) {
    return {
      phase: 2,
      name: 'المرحلة الثانية: رفع الجودة',
      subtitle: 'تعميق التركيز وزيادة الأوزان وصلاة المسجد',
      dayRange: 'يوم 31 – 60',
      quranPagesFull: 3,
      quranPagesMin: 1,
      studyMinutesFull: 45,
      studyMinutesMin: 20,
      mosquePrayerTarget: 1,
      sleepTarget: '10:30 م',
      highlights: [
        'زيادة المذاكرة إلى 45–60 دقيقة يوميًا',
        'هدف صلاة فرض واحد على الأقل في المسجد يوميًا',
        'تتبع زيادة الأوزان التدريجية في الجيم (Progressive Overload)',
        '3 صفحات قرآن يوميًا',
      ],
    };
  }
  return {
    phase: 3,
    name: 'المرحلة الثالثة: الحصاد والإتقان',
    subtitle: 'بلوغ الذروة وإغلاق المشروع وتقييم التحول الشامل',
    dayRange: 'يوم 61 – 90',
    quranPagesFull: 5,
    quranPagesMin: 1,
    studyMinutesFull: 60,
    studyMinutesMin: 20,
    mosquePrayerTarget: 2,
    sleepTarget: '10:30 م',
    highlights: [
      'ربع حزب قرآن يوميًا (~5 صفحات)',
      'إنهاء مشروع ومسار المذاكرة بالكامل',
      'تقييم نهائي للزيادة العضلية وتطور الأوزان',
      'الحفاظ التام على درع العادات والنوم المنتظم',
    ],
  };
}

export interface RecoveryAlert {
  id: string;
  pillar: string;
  message: string;
  actionHint: string;
}

export function getYesterdayKey(todayKey: string): string {
  const d = new Date(`${todayKey}T12:00:00`);
  d.setDate(d.getDate() - 1);
  return formatDateKey(d);
}

export function isGymDayForDate(state: MehwarState, dateKey: string, log?: DailyLog): boolean {
  if (log && typeof log.isGymDayOverride === 'boolean') {
    return log.isGymDayOverride;
  }
  const d = new Date(`${dateKey}T12:00:00`);
  const dow = d.getDay() as DayOfWeek;
  return state.profile.gymDays.includes(dow);
}

/**
 * Rule 3: Never Miss Twice ("ممنوع يومين ورا بعض")
 * Inspects yesterday's log; if any core habit was missed yesterday and not yet done today,
 * surfaces a calm recovery banner instead of resetting the entire 90-day streak.
 */
export function getNeverMissTwiceAlerts(state: MehwarState, todayKey: string): RecoveryAlert[] {
  const yesterdayKey = getYesterdayKey(todayKey);
  const yLog = state.logs[yesterdayKey];
  const tLog = state.logs[todayKey];
  if (!yLog) return [];

  const alerts: RecoveryAlert[] = [];
  const prayerKeys: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const yPrayersDone = prayerKeys.filter((k) => yLog.prayers[k]?.completed).length;
  const tPrayersDone = tLog ? prayerKeys.filter((k) => tLog.prayers[k]?.completed).length : 0;

  if (yPrayersDone < 5 && tPrayersDone < 5) {
    alerts.push({
      id: 'recovery-prayers',
      pillar: 'الصلوات الخمس',
      message: 'فاتتك صلاة بالأمس — لا تكررها اليوم، احفظ صلواتك الخمس كاملة.',
      actionHint: 'اكسر السلسلة السلبية الآن',
    });
  }

  if (yLog.quranPagesRead <= 0 && (!tLog || tLog.quranPagesRead <= 0)) {
    alerts.push({
      id: 'recovery-quran',
      pillar: 'ورد القرآن',
      message: 'لم يُسجَّل ورد القرآن بالأمس — ولو نصف صفحة اليوم تعيد الإيقاع فورًا.',
      actionHint: 'افتح الروحانيات وسجل وردك',
    });
  }

  if (yLog.studyMinutes < 20 && (!tLog || tLog.studyMinutes < 20)) {
    alerts.push({
      id: 'recovery-study',
      pillar: 'المذاكرة المهنية',
      message: 'توقفت المذاكرة بالأمس — جلسة 20 دقيقة فقط اليوم تحمي سلسلتك.',
      actionHint: 'ابدأ جلسة سريعة الآن',
    });
  }

  if (!yLog.sleepOnTime && (!tLog || !tLog.sleepOnTime)) {
    alerts.push({
      id: 'recovery-sleep',
      pillar: 'النوم 10:30 م',
      message: 'تأخرت في النوم بالأمس — وضع الاستعادة مفعّل الليلة لإغلاق اليوم 9:45 م.',
      actionHint: 'التزم بطقس إغلاق اليوم الليلة',
    });
  }

  if (!yLog.coldShower && (!tLog || !tLog.coldShower)) {
    alerts.push({
      id: 'recovery-cold',
      pillar: 'الدش البارد',
      message: 'فاتك الدش البارد بالأمس — دقيقة واحدة اليوم تعيد الانضباط.',
      actionHint: 'أنجزه بعد التمرين أو صباحًا',
    });
  }

  if (yLog.hadSlip && (!tLog || !tLog.hadSlip)) {
    alerts.push({
      id: 'recovery-shield',
      pillar: 'درع العادات',
      message: 'حدثت زلة بالأمس — التحدي مستمر ولم يُصفَّر. هدف اليوم الوحيد: يوم نظيف كامل.',
      actionHint: 'استخدم زر وقت الزنقة عند أي موجة',
    });
  }

  return alerts;
}

export function calculatePillarStreaks(state: MehwarState) {
  const logs = Object.values(state.logs).sort((a, b) => a.date.localeCompare(b.date));
  const prayerKeys: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  let prayersAdded = 0;
  let gymAdded = 0;
  let coldAdded = 0;
  let cleanAdded = 0;

  let consecutiveCleanMisses = 0;

  for (const log of logs) {
    const completedPrayers = prayerKeys.filter((k) => log.prayers[k]?.completed).length;
    if (completedPrayers >= 5) prayersAdded += 1;
    if (log.workoutCompleted) gymAdded += 1;
    if (log.coldShower) coldAdded += 1;
    if (!log.hadSlip) {
      cleanAdded += 1;
      consecutiveCleanMisses = 0;
    } else {
      consecutiveCleanMisses += 1;
      // Only penalize if missed twice in a row
      if (consecutiveCleanMisses >= 2) {
        cleanAdded = 0;
      }
    }
  }

  return {
    prayers: state.profile.baseStreaks.prayers + prayersAdded,
    gym: state.profile.baseStreaks.gym + gymAdded,
    coldShower: state.profile.baseStreaks.coldShower + coldAdded,
    noSmoking: state.profile.baseStreaks.noSmoking + cleanAdded,
  };
}

export function calculateDayScore(log: DailyLog, phase: PhaseInfo, isGymDay: boolean): number {
  const prayerKeys: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const prayersCount = prayerKeys.filter((k) => log.prayers[k]?.completed).length;

  const quranTarget = log.minimumMode ? phase.quranPagesMin : phase.quranPagesFull;
  const studyTarget = log.minimumMode ? phase.studyMinutesMin : phase.studyMinutesFull;

  let earned = 0;
  let total = 0;

  // Prayers (25 pts)
  total += 25;
  earned += (prayersCount / 5) * 25;

  // Quran + Adhkar (15 pts)
  total += 15;
  earned += Math.min(1, log.quranPagesRead / quranTarget) * 10;
  earned += (log.morningAdhkar ? 2.5 : 0) + (log.eveningAdhkar ? 2.5 : 0);

  // Study (20 pts)
  total += 20;
  earned += Math.min(1, log.studyMinutes / studyTarget) * 20;

  // Gym (15 pts on gym day)
  if (isGymDay) {
    total += 15;
    earned += log.workoutCompleted ? 15 : 0;
  }

  // Cold shower + Nutrition shake + meals (15 pts)
  total += 15;
  earned += log.coldShower ? 5 : 0;
  const mealHits =
    (log.nutrition.breakfast ? 1 : 0) +
    (log.nutrition.lunch ? 1 : 0) +
    (log.nutrition.dinner ? 1 : 0) +
    (log.nutrition.bulkShake ? 2 : 0);
  const mealTarget = log.minimumMode ? 3 : 5;
  earned += Math.min(1, mealHits / mealTarget) * 10;

  // Sleep & Shut Down (10 pts)
  total += 10;
  earned += log.sleepOnTime ? 6 : 0;
  earned += log.characterReview.completed ? 4 : 0;

  return Math.round((earned / total) * 100);
}

export function calculateRadarScores(state: MehwarState): Array<{ axis: string; score: number }> {
  const logs = Object.values(state.logs);
  if (logs.length === 0) {
    return [
      { axis: 'الروحانيات', score: 0 },
      { axis: 'الجيم', score: 0 },
      { axis: 'التغذية', score: 0 },
      { axis: 'المذاكرة', score: 0 },
      { axis: 'النوم', score: 0 },
      { axis: 'درع العادات', score: 100 },
    ];
  }

  const recent = logs.slice(-14);
  const prayerKeys: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const phase = getPhaseInfo(state.profile.currentChallengeDay);

  let spiritualSum = 0;
  let gymDone = 0;
  let gymScheduled = 0;
  let nutritionSum = 0;
  let studySum = 0;
  let sleepSum = 0;
  let shieldSum = 0;

  for (const log of recent) {
    const pRatio = prayerKeys.filter((k) => log.prayers[k]?.completed).length / 5;
    const qRatio = Math.min(1, log.quranPagesRead / (log.minimumMode ? phase.quranPagesMin : phase.quranPagesFull));
    spiritualSum += (pRatio * 0.65 + qRatio * 0.35) * 100;

    if (isGymDayForDate(state, log.date, log)) {
      gymScheduled += 1;
      if (log.workoutCompleted) gymDone += 1;
    }

    const mealScore =
      ((log.nutrition.breakfast ? 1 : 0) +
        (log.nutrition.lunch ? 1 : 0) +
        (log.nutrition.dinner ? 1 : 0) +
        (log.nutrition.bulkShake ? 2 : 0)) /
      5;
    const waterScore = Math.min(1, log.nutrition.waterCups / 8);
    nutritionSum += (mealScore * 0.75 + waterScore * 0.25) * 100;

    const studyTarget = log.minimumMode ? phase.studyMinutesMin : phase.studyMinutesFull;
    studySum += Math.min(1, log.studyMinutes / studyTarget) * 100;

    sleepSum += (log.sleepOnTime ? 70 : 0) + (log.characterReview.completed ? 30 : 0);
    shieldSum += log.hadSlip ? 30 : 100;
  }

  const n = recent.length;
  return [
    { axis: 'الروحانيات', score: Math.round(spiritualSum / n) },
    { axis: 'الجيم', score: gymScheduled > 0 ? Math.round((gymDone / gymScheduled) * 100) : 85 },
    { axis: 'التغذية', score: Math.round(nutritionSum / n) },
    { axis: 'المذاكرة', score: Math.round(studySum / n) },
    { axis: 'النوم', score: Math.round(sleepSum / n) },
    { axis: 'درع العادات', score: Math.round(shieldSum / n) },
  ];
}

export interface TimelineBlock {
  id: string;
  time: string;
  title: string;
  description: string;
  minDescription?: string;
  category: 'spiritual' | 'gym' | 'nutrition' | 'study' | 'work' | 'sleep';
  completed: boolean;
  actionLabel?: string;
  actionType?: 'prayer' | 'gym' | 'quiet_work_study' | 'study' | 'shutdown' | 'shake' | 'quran';
  prayerKey?: PrayerKey;
  inMosque?: boolean;
  isRecoveryTarget?: boolean;
}

export function buildDailyTimeline(
  state: MehwarState,
  log: DailyLog,
  isGymDay: boolean,
  phase: PhaseInfo,
  recoveryIds: string[]
): TimelineBlock[] {
  const pt = state.profile.prayerTimes;
  const minMode = log.minimumMode;
  const quranPages = minMode ? phase.quranPagesMin : phase.quranPagesFull;
  const studyMins = minMode ? phase.studyMinutesMin : phase.studyMinutesFull;

  const blocks: TimelineBlock[] = [
    {
      id: 'fajr',
      time: pt.fajr,
      title: 'بداية اليوم مع ربنا — صلاة الفجر',
      description: `صلاة الفجر + بطاقة الـ 3 دقائق (أذكار ودعاء) + ورد القرآن (${quranPages} ${quranPages === 0.5 ? 'صفحة' : quranPages === 2 ? 'صفحتان' : 'صفحات'})`,
      minDescription: 'صلاة الفجر + أذكار سريعة + نصف صفحة قرآن',
      category: 'spiritual',
      completed: log.prayers.fajr.completed && log.quranPagesRead >= quranPages,
      actionLabel: 'بطاقة الـ 3 دقائق',
      actionType: 'prayer',
      prayerKey: 'fajr',
      inMosque: log.prayers.fajr.inMosque,
      isRecoveryTarget: recoveryIds.includes('recovery-prayers') || recoveryIds.includes('recovery-quran'),
    },
  ];

  if (isGymDay) {
    blocks.push(
      {
        id: 'preworkout',
        time: '06:00',
        title: 'طاقة قبل التمرين (يوم جيم)',
        description: 'سناك سريع: 3–5 تمرات + موزة + كوب ماء قبل الانطلاق.',
        minDescription: '3 تمرات + كوب ماء سريع',
        category: 'nutrition',
        completed: log.nutrition.preWorkoutSnack,
      },
      {
        id: 'gym',
        time: state.profile.notifications.gymTime || '06:30',
        title: 'التمرين الصباحي (6:30 – 7:45 ص)',
        description:
          phase.phase >= 2
            ? 'تمرين الأوزان + تتبع زيادة الأوزان التدريجية (Progressive Overload).'
            : 'تمرين الجيم الصباحي وتسجيل الأوزان الحالية.',
        minDescription: 'تمرين مختصر 25 دقيقة (التمارين المركبة الأساسية فقط)',
        category: 'gym',
        completed: log.workoutCompleted,
        actionLabel: 'سجل التمرين',
        actionType: 'gym',
      }
    );
  } else {
    blocks.push({
      id: 'rest_morning',
      time: '06:30',
      title: 'صباح يوم الراحة (6:30 – 7:30 ص)',
      description: 'ساعة مذاكرة صباحية صافية أو مشي خفيف لتنشيط الدورة الدموية.',
      minDescription: '20 دقيقة مشي هادئ أو مراجعة خفيفة',
      category: 'study',
      completed: Boolean(log.completedBlocks['rest_morning']) || log.studyMinutes >= 20,
      actionLabel: 'مؤقت 30 د',
      actionType: 'quiet_work_study',
    });
  }

  blocks.push(
    {
      id: 'shower',
      time: '07:50',
      title: 'انتعاش وبناء — الدش البارد والفطار',
      description: 'دش بارد + فطار غني بالبروتين والكارب + أذكار الصباح.',
      minDescription: 'دش بارد 60 ثانية + فطار سريع + أذكار الصباح',
      category: 'nutrition',
      completed: log.coldShower && log.nutrition.breakfast && log.morningAdhkar,
      isRecoveryTarget: recoveryIds.includes('recovery-cold'),
    },
    {
      id: 'work',
      time: '09:00',
      title: 'فترة العمل (9:00 ص – 5:00 م)',
      description: `التركيز في العمل + شرب الماء (${log.nutrition.waterCups}/8 أكواب) + استغلال الوقت الهادئ للمذاكرة.`,
      category: 'work',
      completed: log.workFocusCompleted,
      actionLabel: 'الشغل هادي دلوقتي',
      actionType: 'quiet_work_study',
    },
    {
      id: 'dhuhr',
      time: pt.dhuhr,
      title: 'صلاة الظهر وساعة الراحة',
      description: 'صلاة الظهر + الأذكار + الغداء الصحي + خيار 30 دقيقة مذاكرة خفيفة أو راحة كاملة.',
      category: 'spiritual',
      completed: log.prayers.dhuhr.completed && log.nutrition.lunch,
      actionLabel: 'بطاقة الـ 3 دقائق',
      actionType: 'prayer',
      prayerKey: 'dhuhr',
      inMosque: log.prayers.dhuhr.inMosque,
    },
    {
      id: 'asr',
      time: pt.asr,
      title: 'صلاة العصر وسناك السعرات',
      description: 'صلاة العصر + دقيقتان أذكار ودعاء + سناك سعرات (مكسرات / تمر / ساندوتش).',
      category: 'spiritual',
      completed: log.prayers.asr.completed && log.nutrition.afternoonSnack,
      actionLabel: 'بطاقة الـ 3 دقائق',
      actionType: 'prayer',
      prayerKey: 'asr',
      inMosque: log.prayers.asr.inMosque,
    },
    {
      id: 'maghrib',
      time: pt.maghrib,
      title: 'صلاة المغرب — فصلان من الشغل',
      description: 'إنهاء العمل + صلاة المغرب (مع شارة صلاة في المسجد) + أذكار المساء.',
      category: 'spiritual',
      completed: log.prayers.maghrib.completed && log.eveningAdhkar,
      actionLabel: 'بطاقة الـ 3 دقائق',
      actionType: 'prayer',
      prayerKey: 'maghrib',
      inMosque: log.prayers.maghrib.inMosque,
    },
    {
      id: 'study',
      time: state.profile.notifications.studyTime || '17:45',
      title: `ساعة التطوير المهني (${studyMins} دقيقة)`,
      description: `جلسة مذاكرة مركزة في: ${state.careerTrack.title}`,
      minDescription: '20 دقيقة مذاكرة (حد أدنى للحفاظ على السلسلة)',
      category: 'study',
      completed: log.studyMinutes >= studyMins,
      actionLabel: `ابدأ ${studyMins} دقيقة`,
      actionType: 'study',
      isRecoveryTarget: recoveryIds.includes('recovery-study'),
    },
    {
      id: 'isha',
      time: pt.isha,
      title: 'صلاة العشاء والعشاء الصحي',
      description: 'صلاة العشاء + بطاقة الأذكار + وجبة العشاء الغنية بالبروتين.',
      category: 'spiritual',
      completed: log.prayers.isha.completed && log.nutrition.dinner,
      actionLabel: 'بطاقة الـ 3 دقائق',
      actionType: 'prayer',
      prayerKey: 'isha',
      inMosque: log.prayers.isha.inMosque,
    },
    {
      id: 'shake',
      time: '20:30',
      title: 'وجبة التعافي ووقت الراحة',
      description: 'شيك الزيادة العضلية (لبن + شوفان + موز + زبدة فول سوداني) + وقت حر أو الخروجة الأسبوعية الهادئة.',
      minDescription: 'شيك الزيادة العضلية السريع + راحة ذهنية',
      category: 'nutrition',
      completed: log.nutrition.bulkShake,
      actionLabel: 'تم الشيك',
      actionType: 'shake',
    },
    {
      id: 'shutdown',
      time: state.profile.notifications.shutDownTime || '21:45',
      title: 'إغلاق اليوم (Shut Down Ritual)',
      description: 'إبعاد الموبايل + مراجعة 3 دقائق (المحاسبة والمعاملات) + تجهيز شنطة الجيم وملابس الغد.',
      minDescription: 'مراجعة سريعة لدقيقة + إبعاد الموبايل',
      category: 'sleep',
      completed: log.characterReview.completed,
      actionLabel: 'مراجعة 3 دقائق',
      actionType: 'shutdown',
      isRecoveryTarget: recoveryIds.includes('recovery-sleep'),
    },
    {
      id: 'sleep',
      time: state.profile.notifications.sleepReminderTime || '22:15',
      title: 'وقت النوم الثابت (10:15 – 10:30 م)',
      description: 'نوم منضبط لضمان 7 ساعات كاملة قبل صلاة الفجر والتمرين.',
      category: 'sleep',
      completed: log.sleepOnTime,
      isRecoveryTarget: recoveryIds.includes('recovery-sleep'),
    }
  );

  return blocks;
}

export function formatTimeArabic(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = mStr || '00';
  if (Number.isNaN(h)) return time24;
  const suffix = h < 12 ? 'ص' : 'م';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${m} ${suffix}`;
}
