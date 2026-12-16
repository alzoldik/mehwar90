import { PrayerTimes } from '../types/mehwar';
import { formatDateKey } from '../data/defaults';

export interface CityCoords {
  city: string;
  enCity: string;
  country: string;
  lat: number;
  lng: number;
  tzOffset: number; // standard offset hours
  method: number; // AlAdhan method (5 = Egyptian, 4 = Umm Al-Qura, 3 = MWL)
  fajrAngle: number;
  ishaAngle: number;
}

export const ARAB_CITY_COORDS: Record<string, CityCoords> = {
  القاهرة: {
    city: 'القاهرة',
    enCity: 'Cairo',
    country: 'Egypt',
    lat: 30.0444,
    lng: 31.2357,
    tzOffset: 2,
    method: 5,
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
  الإسكندرية: {
    city: 'الإسكندرية',
    enCity: 'Alexandria',
    country: 'Egypt',
    lat: 31.2001,
    lng: 29.9187,
    tzOffset: 2,
    method: 5,
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
  الرياض: {
    city: 'الرياض',
    enCity: 'Riyadh',
    country: 'Saudi Arabia',
    lat: 24.7136,
    lng: 46.6753,
    tzOffset: 3,
    method: 4,
    fajrAngle: 18.5,
    ishaAngle: 18.5,
  },
  جدة: {
    city: 'جدة',
    enCity: 'Jeddah',
    country: 'Saudi Arabia',
    lat: 21.4858,
    lng: 39.1925,
    tzOffset: 3,
    method: 4,
    fajrAngle: 18.5,
    ishaAngle: 18.5,
  },
  دبي: {
    city: 'دبي',
    enCity: 'Dubai',
    country: 'United Arab Emirates',
    lat: 25.2048,
    lng: 55.2708,
    tzOffset: 4,
    method: 8,
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
  عمّان: {
    city: 'عمّان',
    enCity: 'Amman',
    country: 'Jordan',
    lat: 31.9454,
    lng: 35.9284,
    tzOffset: 3,
    method: 3,
    fajrAngle: 18,
    ishaAngle: 17,
  },
  'الدار البيضاء': {
    city: 'الدار البيضاء',
    enCity: 'Casablanca',
    country: 'Morocco',
    lat: 33.5731,
    lng: -7.5898,
    tzOffset: 1,
    method: 3,
    fajrAngle: 18,
    ishaAngle: 17,
  },
};

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function hoursToHHMM(hours: number): string {
  const normalized = ((hours % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.round((normalized - h) * 60);
  const finalH = m === 60 ? (h + 1) % 24 : h;
  const finalM = m === 60 ? 0 : m;
  return `${String(finalH).padStart(2, '0')}:${String(finalM).padStart(2, '0')}`;
}

/**
 * Pure astronomical fallback calculation for any date & coordinates
 * so prayer times ALWAYS update dynamically every day even offline.
 */
export function calculateAstronomicalPrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  tzOffset: number,
  fajrAngle = 19.5,
  ishaAngle = 17.5,
  cityLabel = 'القاهرة'
): PrayerTimes {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));

  // Solar declination & equation of time (Spencer approximation)
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  const eqTimeMinutes =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const solarNoon = 12 + tzOffset - lng / 15 - eqTimeMinutes / 60;

  const hourAngleForAltitude = (altDeg: number): number => {
    const latRad = toRad(lat);
    const cosH =
      (Math.sin(toRad(altDeg)) - Math.sin(latRad) * Math.sin(decl)) /
      (Math.cos(latRad) * Math.cos(decl));
    const clamped = Math.max(-0.99, Math.min(0.99, cosH));
    return toDeg(Math.acos(clamped)) / 15;
  };

  const fajrH = solarNoon - hourAngleForAltitude(-fajrAngle);
  const dhuhrH = solarNoon + 2 / 60; // +2 min safety margin
  const asrAlt = toDeg(Math.atan(1 / (1 + Math.tan(Math.abs(toRad(lat) - decl)))));
  const asrH = solarNoon + hourAngleForAltitude(asrAlt);
  const maghribH = solarNoon + hourAngleForAltitude(-0.833) + 2 / 60;
  const ishaH = solarNoon + hourAngleForAltitude(-ishaAngle);

  return {
    city: cityLabel,
    latitude: lat,
    longitude: lng,
    autoDynamic: true,
    lastUpdatedDate: formatDateKey(date),
    fajr: hoursToHHMM(fajrH),
    dhuhr: hoursToHHMM(dhuhrH),
    asr: hoursToHHMM(asrH),
    maghrib: hoursToHHMM(maghribH),
    isha: hoursToHHMM(ishaH),
  };
}

function cleanApiTime(raw: string): string {
  // AlAdhan returns "05:12 (EET)" -> strip timezone label
  const match = raw.match(/(\d{1,2}:\d{2})/);
  if (!match) return '05:00';
  const [h, m] = match[1].split(':');
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
}

/**
 * Dynamically fetches today's real prayer times from AlAdhan API by city or GPS coordinates,
 * with automatic daily astronomical fallback when offline.
 */
export async function fetchDynamicPrayerTimes(params: {
  city: string;
  latitude?: number;
  longitude?: number;
  date?: Date;
}): Promise<{ times: PrayerTimes; source: 'api' | 'astronomical' }> {
  const date = params.date || new Date();
  const dateKey = formatDateKey(date);
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();

  const preset = ARAB_CITY_COORDS[params.city] || ARAB_CITY_COORDS['القاهرة'];
  const lat = params.latitude ?? preset.lat;
  const lng = params.longitude ?? preset.lng;
  const tzOffset =
    params.latitude !== undefined ? -date.getTimezoneOffset() / 60 : preset.tzOffset;

  try {
    const url =
      params.latitude !== undefined && params.longitude !== undefined
        ? `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${lat}&longitude=${lng}&method=5`
        : `https://api.aladhan.com/v1/timingsByCity/${dd}-${mm}-${yyyy}?city=${encodeURIComponent(
            preset.enCity
          )}&country=${encodeURIComponent(preset.country)}&method=${preset.method}`;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timeout);

    if (res.ok) {
      const json = (await res.json()) as {
        data?: { timings?: Record<string, string> };
      };
      const t = json?.data?.timings;
      if (t && t.Fajr && t.Dhuhr && t.Asr && t.Maghrib && t.Isha) {
        return {
          source: 'api',
          times: {
            city: params.city,
            country: preset.country,
            latitude: lat,
            longitude: lng,
            autoDynamic: true,
            lastUpdatedDate: dateKey,
            fajr: cleanApiTime(t.Fajr),
            dhuhr: cleanApiTime(t.Dhuhr),
            asr: cleanApiTime(t.Asr),
            maghrib: cleanApiTime(t.Maghrib),
            isha: cleanApiTime(t.Isha),
          },
        };
      }
    }
  } catch {
    // Offline or network blocked — smoothly fall through to dynamic astronomical engine
  }

  return {
    source: 'astronomical',
    times: calculateAstronomicalPrayerTimes(
      date,
      lat,
      lng,
      tzOffset,
      preset.fajrAngle,
      preset.ishaAngle,
      params.city
    ),
  };
}
