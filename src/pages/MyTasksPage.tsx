import React, { useState, useMemo } from 'react';
import {
  UserCheck,
  Plus,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowUpDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TaskCard } from '../components/tasks/TaskCard';
import { Priority } from '../types';

export const MyTasksPage: React.FC = () => {
  const { tasks, currentUser, users, projects, openQuickAdd } = useApp();

  const [activeFilter, setActiveFilter] = useState<
    'all' | 'today' | 'tomorrow' | 'this_week' | 'overdue' | 'completed'
  >('all');
  const [sortBy, setSortBy] = useState<'deadline' | 'priority' | 'updated'>('deadline');

  const todayStr = '2026-09-25';
  const tomorrowStr = '2026-09-26';
  const endOfWeekStr = '2026-09-27';

  const myTasks = useMemo(() => {
    return tasks.filter((t) => t.assigneeId === currentUser.id && !t.isArchived);
  }, [tasks, currentUser.id]);

  const filteredTasks = useMemo(() => {
    return myTasks
      .filter((t) => {
        if (activeFilter === 'today') {
          return t.dueDate === todayStr && t.status !== 'done';
        }
        if (activeFilter === 'tomorrow') {
          return t.dueDate === tomorrowStr && t.status !== 'done';
        }
        if (activeFilter === 'this_week') {
          return t.dueDate <= endOfWeekStr && t.status !== 'done';
        }
        if (activeFilter === 'overdue') {
          return t.dueDate < todayStr && t.status !== 'done' && t.status !== 'cancelled';
        }
        if (activeFilter === 'completed') {
          return t.status === 'done';
        }
        return true; // all
      })
      .sort((a, b) => {
        if (sortBy === 'deadline') return a.dueDate.localeCompare(b.dueDate);
        if (sortBy === 'priority') {
          const map: Record<Priority, number> = { urgent: 4, high: 3, medium: 2, low: 1 };
          return map[b.priority] - map[a.priority];
        }
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [myTasks, activeFilter, sortBy, todayStr, tomorrowStr, endOfWeekStr]);

  // Counts for filter pills
  const counts = {
    all: myTasks.length,
    today: myTasks.filter((t) => t.dueDate === todayStr && t.status !== 'done').length,
    tomorrow: myTasks.filter((t) => t.dueDate === tomorrowStr && t.status !== 'done').length,
    this_week: myTasks.filter((t) => t.dueDate <= endOfWeekStr && t.status !== 'done').length,
    overdue: myTasks.filter((t) => t.dueDate < todayStr && t.status !== 'done' && t.status !== 'cancelled').length,
    completed: myTasks.filter((t) => t.status === 'done').length,
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            My Tasks & Responsibilities
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Daftar pekerjaan spesifik yang menjadi tanggung jawab Anda saat ini.
          </p>
        </div>

        <button
          onClick={() => openQuickAdd('task')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-md text-xs font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add to My Tasks
        </button>
      </div>

      {/* Segmented Filter Bar (Functional Interactive Tabs) */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-lg">
        <div className="flex items-center gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeFilter === 'all'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
            }`}
          >
            All ({counts.all})
          </button>
          <button
            onClick={() => setActiveFilter('today')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeFilter === 'today'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
            }`}
          >
            Today ({counts.today})
          </button>
          <button
            onClick={() => setActiveFilter('tomorrow')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeFilter === 'tomorrow'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
            }`}
          >
            Tomorrow ({counts.tomorrow})
          </button>
          <button
            onClick={() => setActiveFilter('this_week')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeFilter === 'this_week'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
            }`}
          >
            This Week ({counts.this_week})
          </button>
          <button
            onClick={() => setActiveFilter('overdue')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeFilter === 'overdue'
                ? 'bg-white dark:bg-neutral-700 text-rose-600 dark:text-rose-400 shadow-2xs font-semibold'
                : 'text-rose-600/80 dark:text-rose-400/80 hover:text-rose-700'
            }`}
          >
            Overdue ({counts.overdue})
          </button>
          <button
            onClick={() => setActiveFilter('completed')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeFilter === 'completed'
                ? 'bg-white dark:bg-neutral-700 text-emerald-600 dark:text-emerald-400 shadow-2xs font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
            }`}
          >
            Completed ({counts.completed})
          </button>
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-1.5 px-2 text-xs text-neutral-500">
          <ArrowUpDown className="w-3.5 h-3.5" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-transparent text-neutral-700 dark:text-neutral-300 font-medium focus:outline-none"
          >
            <option value="deadline">Deadline</option>
            <option value="priority">Priority</option>
            <option value="updated">Recently Updated</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-2">
        {filteredTasks.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-lg p-12 text-center text-xs text-neutral-400">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-neutral-300 dark:text-neutral-600" />
            <p className="font-medium text-neutral-600 dark:text-neutral-300">
              Tidak ada tugas yang perlu dikerjakan pada kategori ini.
            </p>
            <button
              onClick={() => openQuickAdd('task')}
              className="mt-3 px-3 py-1.5 rounded-md bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-medium"
            >
              + Buat Tugas Baru
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              users={users}
              projects={projects}
            />
          ))
        )}
      </div>
    </div>
  );
};
