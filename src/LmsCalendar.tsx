import React, { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { CalendarEvent, Classroom } from './lmsTypes';
import type { Lang } from './tutorScience';

interface Props {
  events: CalendarEvent[];
  lang: Lang;
  canAddEvent?: boolean;
  classrooms?: Classroom[];
  onAddEvent?: (ev: Omit<CalendarEvent, 'id' | 'createdBy'>) => void;
}

const EVENT_TYPE_META: Record<
  CalendarEvent['type'],
  { ar: string; en: string; colorClass: string }
> = {
  assignment: { ar: 'واجب', en: 'Assignment', colorClass: 'ev-assignment' },
  quiz: { ar: 'اختبار', en: 'Quiz', colorClass: 'ev-quiz' },
  lab: { ar: 'تجربة مخبرية', en: 'Lab', colorClass: 'ev-lab' },
  lesson: { ar: 'درس', en: 'Lesson', colorClass: 'ev-lesson' },
  review: { ar: 'مراجعة', en: 'Review', colorClass: 'ev-review' },
  announcement: { ar: 'إعلان', en: 'Announcement', colorClass: 'ev-announcement' },
  task: { ar: 'مهمة', en: 'Task', colorClass: 'ev-task' },
};

export function LmsCalendar({
  events,
  lang,
  canAddEvent = false,
  classrooms = [],
  onAddEvent,
}: Props) {
  const isAr = lang === 'ar';
  const todayStr = new Date().toISOString().slice(0, 10);
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [filterType, setFilterType] = useState<'all' | CalendarEvent['type']>('all');

  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<CalendarEvent['type']>('lesson');
  const [newDate, setNewDate] = useState(todayStr);
  const [newTime, setNewTime] = useState('10:00');
  const [newClassroomId, setNewClassroomId] = useState<string>('');
  const [newNotes, setNewNotes] = useState('');

  const visibleEvents = useMemo(
    () => (filterType === 'all' ? events : events.filter(e => e.type === filterType)),
    [events, filterType],
  );

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of visibleEvents) {
      const key = ev.date.slice(0, 10);
      const list = map.get(key) || [];
      list.push(ev);
      map.set(key, list);
    }
    return map;
  }, [visibleEvents]);

  const monthDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const first = new Date(year, month, 1);
    const startWeekday = first.getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { dateStr: string; dayNumber: number; inMonth: boolean }[] = [];
    for (let i = 0; i < startWeekday; i++) {
      const d = new Date(year, month, 1 - (startWeekday - i));
      cells.push({ dateStr: d.toISOString().slice(0, 10), dayNumber: d.getDate(), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      cells.push({
        dateStr: `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        dayNumber: d,
        inMonth: true,
      });
    }
    while (cells.length % 7 !== 0) {
      const last = new Date(year, month, daysInMonth + (cells.length - startWeekday - daysInMonth + 1));
      cells.push({ dateStr: last.toISOString().slice(0, 10), dayNumber: last.getDate(), inMonth: false });
    }
    return cells;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const base = new Date(selectedDate || todayStr);
    const start = new Date(base);
    start.setDate(base.getDate() - base.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return {
        dateStr: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString(isAr ? 'ar-AE' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' }),
      };
    });
  }, [selectedDate, todayStr, isAr]);

  const weekdayLabels = isAr
    ? ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const monthHeading = cursorDate.toLocaleDateString(isAr ? 'ar-AE' : 'en-US', {
    month: 'long',
    year: 'numeric',
  });

  const selectedDayEvents = eventsByDate.get(selectedDate) || [];

  function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!onAddEvent || !newTitle.trim()) return;
    onAddEvent({
      title: newTitle.trim(),
      type: newType,
      date: newDate,
      time: newTime,
      classroomId: newClassroomId || null,
      notes: newNotes.trim(),
    });
    setNewTitle('');
    setNewNotes('');
    setSelectedDate(newDate);
  }

  return (
    <div className="lms-calendar-shell" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="lms-calendar-toolbar">
        <div className="lms-cal-nav">
          <button
            type="button"
            className="lms-btn-ghost"
            onClick={() =>
              setCursorDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))
            }
            aria-label={isAr ? 'الشهر السابق' : 'Previous month'}
          >
            {isAr ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          <h3>
            <CalendarIcon size={17} /> {monthHeading}
          </h3>
          <button
            type="button"
            className="lms-btn-ghost"
            onClick={() =>
              setCursorDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))
            }
            aria-label={isAr ? 'الشهر التالي' : 'Next month'}
          >
            {isAr ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>

        <div className="lms-cal-controls">
          <div className="lms-segmented">
            <button
              type="button"
              className={viewMode === 'month' ? 'active' : ''}
              onClick={() => setViewMode('month')}
            >
              {isAr ? 'عرض شهري' : 'Month'}
            </button>
            <button
              type="button"
              className={viewMode === 'week' ? 'active' : ''}
              onClick={() => setViewMode('week')}
            >
              {isAr ? 'عرض أسبوعي' : 'Week'}
            </button>
          </div>
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value as 'all' | CalendarEvent['type'])}
            aria-label={isAr ? 'تصفية نوع الحدث' : 'Filter event type'}
          >
            <option value="all">{isAr ? 'كل الأحداث' : 'All events'}</option>
            {Object.entries(EVENT_TYPE_META).map(([k, v]) => (
              <option key={k} value={k}>
                {isAr ? v.ar : v.en}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="lms-cal-legend">
        {Object.entries(EVENT_TYPE_META).map(([k, meta]) => (
          <span key={k} className={`lms-cal-pill ${meta.colorClass}`}>
            {isAr ? meta.ar : meta.en}
          </span>
        ))}
      </div>

      {viewMode === 'month' ? (
        <div className="lms-cal-month-grid">
          {weekdayLabels.map(w => (
            <div key={w} className="lms-cal-weekday">
              {w}
            </div>
          ))}
          {monthDays.map(cell => {
            const dayEvents = eventsByDate.get(cell.dateStr) || [];
            const isSelected = cell.dateStr === selectedDate;
            const isToday = cell.dateStr === todayStr;
            return (
              <button
                key={cell.dateStr}
                type="button"
                className={[
                  'lms-cal-day',
                  !cell.inMonth ? 'muted' : '',
                  isSelected ? 'selected' : '',
                  isToday ? 'today' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => setSelectedDate(cell.dateStr)}
              >
                <span className="lms-cal-day-num">{cell.dayNumber}</span>
                <div className="lms-cal-dots">
                  {dayEvents.slice(0, 3).map(ev => (
                    <span
                      key={ev.id}
                      className={`lms-cal-chip ${EVENT_TYPE_META[ev.type].colorClass}`}
                      title={ev.title}
                    >
                      {ev.title}
                    </span>
                  ))}
                  {dayEvents.length > 3 && (
                    <small className="lms-cal-more">+{dayEvents.length - 3}</small>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="lms-cal-week-grid">
          {weekDays.map(day => {
            const list = eventsByDate.get(day.dateStr) || [];
            return (
              <div
                key={day.dateStr}
                className={`lms-cal-week-col ${day.dateStr === selectedDate ? 'selected' : ''}`}
                onClick={() => setSelectedDate(day.dateStr)}
              >
                <header>{day.label}</header>
                {list.length === 0 ? (
                  <small className="lms-muted-text">{isAr ? 'لا مواعيد' : 'No events'}</small>
                ) : (
                  list.map(ev => (
                    <div key={ev.id} className={`lms-cal-chip ${EVENT_TYPE_META[ev.type].colorClass}`}>
                      <strong>{ev.title}</strong>
                      {ev.time && <span>{ev.time}</span>}
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="lms-cal-detail-grid">
        <div className="lms-panel-card">
          <h4>
            {isAr ? `تفاصيل يوم ${selectedDate}` : `Events on ${selectedDate}`}
          </h4>
          {selectedDayEvents.length === 0 ? (
            <p className="lms-muted-text">
              {isAr ? 'لا توجد واجبات أو اختبارات أو حصص مجدولة في هذا اليوم.' : 'No scheduled events on this date.'}
            </p>
          ) : (
            <ul className="lms-cal-events-list">
              {selectedDayEvents.map(ev => (
                <li key={ev.id} className={`lms-cal-event-row ${EVENT_TYPE_META[ev.type].colorClass}`}>
                  <div>
                    <span className={`lms-cal-pill ${EVENT_TYPE_META[ev.type].colorClass}`}>
                      {isAr ? EVENT_TYPE_META[ev.type].ar : EVENT_TYPE_META[ev.type].en}
                    </span>
                    <strong>{ev.title}</strong>
                    {ev.time && <small> · {ev.time}</small>}
                    {ev.notes && <p>{ev.notes}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {canAddEvent && onAddEvent && (
          <form className="lms-panel-card lms-cal-add-form" onSubmit={handleCreateEvent}>
            <h4>
              <Plus size={16} /> {isAr ? 'إضافة موعد أو حصة جديدة' : 'Schedule New Event'}
            </h4>
            <label>
              <span>{isAr ? 'عنوان الحدث' : 'Title'}</span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder={isAr ? 'مثال: حصة مراجعة المعايرة' : 'e.g. Titration Review'}
              />
            </label>
            <div className="lms-two-cols">
              <label>
                <span>{isAr ? 'التصنيف' : 'Type'}</span>
                <select value={newType} onChange={e => setNewType(e.target.value as CalendarEvent['type'])}>
                  {Object.entries(EVENT_TYPE_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {isAr ? v.ar : v.en}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>{isAr ? 'الصف' : 'Classroom'}</span>
                <select value={newClassroomId} onChange={e => setNewClassroomId(e.target.value)}>
                  <option value="">{isAr ? 'جميع الصفوف' : 'All classes'}</option>
                  {classrooms.filter(c => !c.archived).map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="lms-two-cols">
              <label>
                <span>{isAr ? 'التاريخ' : 'Date'}</span>
                <input type="date" required value={newDate} onChange={e => setNewDate(e.target.value)} />
              </label>
              <label>
                <span>{isAr ? 'الوقت' : 'Time'}</span>
                <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)} />
              </label>
            </div>
            <label>
              <span>{isAr ? 'ملاحظات للطالب' : 'Notes'}</span>
              <input
                type="text"
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
                placeholder={isAr ? 'تعليمات مختصرة...' : 'Optional instructions...'}
              />
            </label>
            <button type="submit" className="lms-btn-primary">
              <Plus size={15} /> {isAr ? 'إضافة للتقويم' : 'Add to Calendar'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
