import React, { useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Check,
  Download,
  ExternalLink,
  Link2,
  Plus,
  Trash2,
  Video,
} from 'lucide-react';
import { CalendarMeeting } from '../types/mehwar';
import { formatTimeArabic } from '../utils/behavioralEngine';
import {
  buildGoogleCalendarEventUrl,
  downloadMeetingIcs,
  sanitizeMeetingUrl,
} from '../utils/calendarUtils';

interface MeetingsPanelProps {
  todayKey: string;
  calendarUrl: string;
  meetings: CalendarMeeting[];
  onSaveCalendarUrl: (url: string) => void;
  onAddMeeting: (meeting: Omit<CalendarMeeting, 'id'>) => void;
  onToggleMeetingDone: (id: string) => void;
  onDeleteMeeting: (id: string) => void;
}

export const MeetingsPanel: React.FC<MeetingsPanelProps> = ({
  todayKey,
  calendarUrl,
  meetings,
  onSaveCalendarUrl,
  onAddMeeting,
  onToggleMeetingDone,
  onDeleteMeeting,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCalLinkEdit, setShowCalLinkEdit] = useState(false);
  const [calUrlDraft, setCalUrlDraft] = useState(calendarUrl);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayKey);
  const [startTime, setStartTime] = useState('11:00');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [meetingUrl, setMeetingUrl] = useState('');
  const [note, setNote] = useState('');

  const safeCalendarUrl = sanitizeMeetingUrl(calendarUrl);

  const sortedMeetings = [...meetings].sort((a, b) =>
    `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`)
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    onAddMeeting({
      title: trimmedTitle,
      date: date || todayKey,
      startTime: startTime || '11:00',
      durationMinutes: Math.min(480, Math.max(5, Number(durationMinutes) || 30)),
      meetingUrl: sanitizeMeetingUrl(meetingUrl),
      note: note.trim(),
      completed: false,
    });
    setTitle('');
    setMeetingUrl('');
    setNote('');
    setShowAddForm(false);
  };

  const handleSaveCal = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCalendarUrl(sanitizeMeetingUrl(calUrlDraft));
    setShowCalLinkEdit(false);
  };

  return (
    <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-500 shrink-0" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            الكاليندر ولينكات الميتنج
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          {safeCalendarUrl ? (
            <a
              href={safeCalendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] px-2.5 rounded-lg bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] text-xs font-medium text-blue-600 dark:text-blue-400 flex items-center gap-1 whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>فتح الكاليندر</span>
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setCalUrlDraft(calendarUrl);
              setShowCalLinkEdit((v) => !v);
            }}
            aria-label="ربط رابط الكاليندر"
            className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-[#1E2B45] text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1 whitespace-nowrap"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>{safeCalendarUrl ? 'تعديل الرابط' : 'ربط كاليندر'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="min-h-[36px] px-3 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>ميتنج</span>
          </button>
        </div>
      </div>

      {/* Personal Calendar URL Link Form */}
      {showCalLinkEdit && (
        <form
          onSubmit={handleSaveCal}
          className="mb-3 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-[#1E2B45] p-3 space-y-2"
        >
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            رابط الكاليندر الخاص بك (Google Calendar / Outlook / Cal.com)
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              dir="ltr"
              value={calUrlDraft}
              onChange={(e) => setCalUrlDraft(e.target.value)}
              placeholder="https://calendar.google.com/..."
              className="flex-1 min-h-[40px] rounded-lg bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] px-3 text-xs text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="min-h-[40px] px-3.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold shrink-0"
            >
              حفظ
            </button>
          </div>
        </form>
      )}

      {/* Add Meeting Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="mb-4 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-blue-500/40 p-3.5 space-y-2.5"
        >
          <input
            type="text"
            required
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان الميتنج (مثال: Daily Standup أو اجتماع العميل)"
            className="w-full min-h-[40px] rounded-lg bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] px-3 text-xs text-slate-900 dark:text-slate-100"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-[40px] rounded-lg bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] px-2 text-xs font-mono-num text-slate-900 dark:text-slate-100"
            />
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="min-h-[40px] rounded-lg bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] px-2 text-xs font-mono-num text-slate-900 dark:text-slate-100"
            />
            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="min-h-[40px] rounded-lg bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] px-2 text-xs font-mono-num text-slate-900 dark:text-slate-100"
            >
              {[15, 30, 45, 60, 90].map((d) => (
                <option key={d} value={d}>
                  {d} دقيقة
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            dir="ltr"
            maxLength={500}
            value={meetingUrl}
            onChange={(e) => setMeetingUrl(e.target.value)}
            placeholder="لينك الميتنج (https://meet.google.com/... أو Zoom / Teams)"
            className="w-full min-h-[40px] rounded-lg bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] px-3 text-xs text-slate-900 dark:text-slate-100"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 min-h-[40px] rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500"
            >
              إضافة للميتنجز والجدول
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-[#1E2B45] text-xs"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {/* Meetings List */}
      {sortedMeetings.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          لا توجد اجتماعات مسجلة الآن. أضف ميتنج باللينك الخاص به ليظهر في جدولك اليومي مع زر إضافة مباشر لـ Google Calendar أو تحميل ملف `.ics`.
        </p>
      ) : (
        <div className="space-y-2.5">
          {sortedMeetings.map((m) => {
            const safeLink = sanitizeMeetingUrl(m.meetingUrl);
            const gcalUrl = buildGoogleCalendarEventUrl(m);
            return (
              <div
                key={m.id}
                className={`rounded-xl border p-3 transition-colors ${
                  m.completed
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-500/30'
                    : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-[#1E2B45]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                      <span>{m.date === todayKey ? 'اليوم' : m.date}</span>
                      <span>·</span>
                      <span>{formatTimeArabic(m.startTime)}</span>
                      <span>·</span>
                      <span>{m.durationMinutes} د</span>
                    </div>
                    <p
                      className={`text-xs font-bold mt-0.5 ${
                        m.completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {m.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleMeetingDone(m.id)}
                      aria-label="تحديد الميتنج كمكتمل"
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                        m.completed
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 dark:border-[#2B3B5C] text-slate-400 hover:border-emerald-500'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMeeting(m.id)}
                      aria-label="حذف الميتنج"
                      className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-500 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                  {safeLink && (
                    <a
                      href={safeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[32px] px-2.5 rounded-lg bg-blue-600 text-white text-[11px] font-semibold flex items-center gap-1 hover:bg-blue-500 whitespace-nowrap"
                    >
                      <Video className="w-3 h-3" />
                      <span>دخول الميتنج</span>
                    </a>
                  )}
                  <a
                    href={gcalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[32px] px-2.5 rounded-lg bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] text-[11px] font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1 hover:border-emerald-500 whitespace-nowrap"
                  >
                    <CalendarPlus className="w-3 h-3" />
                    <span>Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadMeetingIcs(m)}
                    className="min-h-[32px] px-2.5 rounded-lg bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] text-[11px] font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1 hover:border-blue-500 whitespace-nowrap"
                  >
                    <Download className="w-3 h-3" />
                    <span>ملف .ics</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
