import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckSquare,
  Video,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CalendarPage: React.FC = () => {
  const { tasks, meetings, openTask, openMeeting, openQuickAdd } = useApp();

  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(8); // 8 is September (0-indexed)
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');

  // Month navigation
  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  // Calendar matrix calculation
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const days = [];

    // Prev month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(
        dayNum
      ).padStart(2, '0')}`;
      days.push({ dayNum, dateStr, isCurrentMonth: false });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(
        2,
        '0'
      )}-${String(i).padStart(2, '0')}`;
      days.push({ dayNum: i, dateStr, isCurrentMonth: true });
    }

    // Next month padding to fill 35 or 42 grid cells
    const remaining = 35 - days.length > 0 ? 35 - days.length : 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const dateStr = `${currentYear}-${String(currentMonth + 2).padStart(
        2,
        '0'
      )}-${String(i).padStart(2, '0')}`;
      days.push({ dayNum: i, dateStr, isCurrentMonth: false });
    }

    return days;
  }, [currentYear, currentMonth]);

  const todayStr = '2026-09-25';

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Operations Calendar
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Sinkronisasi jadwal meeting, deadline tugas, dan follow-up operasional.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Month selector */}
          <div className="flex items-center bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-1">
            <button
              onClick={prevMonth}
              className="p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-xs font-semibold text-neutral-900 dark:text-white min-w-36 text-center font-mono">
              {monthNames[currentMonth]} {currentYear}
            </span>
            <button
              onClick={nextMonth}
              className="p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => openQuickAdd('meeting')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-md text-xs font-medium transition-colors"
          >
            + Schedule
          </button>
        </div>
      </div>

      {/* Calendar Grid Container */}
      <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-2xs">
        {/* Days of week header */}
        <div className="grid grid-cols-7 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 text-center py-2 text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-neutral-200 dark:divide-neutral-800">
          {calendarDays.map((day, idx) => {
            const isToday = day.dateStr === todayStr;
            const dayMeetings = meetings.filter((m) => m.date === day.dateStr);
            const dayTasks = tasks.filter((t) => t.dueDate === day.dateStr);

            return (
              <div
                key={idx}
                className={`min-h-28 p-1.5 flex flex-col transition-colors ${
                  day.isCurrentMonth
                    ? 'bg-white dark:bg-neutral-900'
                    : 'bg-neutral-50/60 dark:bg-neutral-950/40 opacity-40'
                } ${isToday ? 'ring-1 ring-neutral-900 dark:ring-white z-10' : ''}`}
              >
                {/* Day Number */}
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`text-xs font-mono tabular-nums px-1 rounded ${
                      isToday
                        ? 'font-bold bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                        : 'text-neutral-600 dark:text-neutral-400 font-medium'
                    }`}
                  >
                    {day.dayNum}
                  </span>
                  {isToday && (
                    <span className="text-[10px] uppercase font-mono tracking-tight text-neutral-500 font-semibold">
                      Today
                    </span>
                  )}
                </div>

                {/* Events list */}
                <div className="space-y-1 overflow-y-auto max-h-24">
                  {/* Meetings */}
                  {dayMeetings.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => openMeeting(m.id)}
                      className="p-1 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/60 text-[10px] text-emerald-900 dark:text-emerald-200 font-medium truncate cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-1"
                    >
                      <Video className="w-2.5 h-2.5 shrink-0 text-emerald-600" />
                      <span className="truncate">
                        {m.startTime} {m.title}
                      </span>
                    </div>
                  ))}

                  {/* Tasks */}
                  {dayTasks.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => openTask(t.id)}
                      className={`p-1 rounded text-[10px] truncate cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-1 border ${
                        t.status === 'done'
                          ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400 border-neutral-200 dark:border-neutral-700 line-through'
                          : t.priority === 'urgent'
                          ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border-rose-200 dark:border-rose-900'
                          : 'bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 border-blue-200/60 dark:border-blue-800/60'
                      }`}
                    >
                      <CheckSquare className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">{t.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
