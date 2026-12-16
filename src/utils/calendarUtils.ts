import { CalendarMeeting } from '../types/mehwar';

function toCalendarStamp(dateStr: string, timeStr: string, addMinutes = 0): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1, hh || 9, (mm || 0) + addMinutes, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(
    dt.getHours()
  )}${pad(dt.getMinutes())}00`;
}

export function sanitizeMeetingUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) return `https://${trimmed}`;
  return '';
}

export function buildGoogleCalendarEventUrl(meeting: CalendarMeeting): string {
  const start = toCalendarStamp(meeting.date, meeting.startTime, 0);
  const end = toCalendarStamp(meeting.date, meeting.startTime, meeting.durationMinutes || 30);
  const safeUrl = sanitizeMeetingUrl(meeting.meetingUrl);
  const detailsParts = [
    meeting.note ? meeting.note : '',
    safeUrl ? `رابط الاجتماع: ${safeUrl}` : '',
    'تمت الإضافة عبر مِحور 90',
  ].filter(Boolean);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: meeting.title,
    dates: `${start}/${end}`,
    details: detailsParts.join('\n\n'),
  });
  if (safeUrl) {
    params.set('location', safeUrl);
  }
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadMeetingIcs(meeting: CalendarMeeting): void {
  const start = toCalendarStamp(meeting.date, meeting.startTime, 0);
  const end = toCalendarStamp(meeting.date, meeting.startTime, meeting.durationMinutes || 30);
  const safeUrl = sanitizeMeetingUrl(meeting.meetingUrl);
  const escapeIcs = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mehwar 90//Daily OS//AR',
    'BEGIN:VEVENT',
    `UID:${meeting.id}@mehwar90.app`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcs(meeting.title)}`,
    `DESCRIPTION:${escapeIcs([meeting.note, safeUrl ? `Meeting Link: ${safeUrl}` : ''].filter(Boolean).join('\n'))}`,
    safeUrl ? `LOCATION:${escapeIcs(safeUrl)}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${meeting.title.slice(0, 24).replace(/\s+/g, '-') || 'meeting'}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
