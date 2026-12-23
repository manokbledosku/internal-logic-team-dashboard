import React from 'react';
import {
  CheckSquare,
  Clock,
  AlertCircle,
  Video,
  Send,
  Plus,
  ArrowRight,
  TrendingUp,
  Activity as ActivityIcon,
  CheckCircle2,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TaskCard } from '../components/tasks/TaskCard';

export const DashboardPage: React.FC = () => {
  const {
    currentUser,
    users,
    projects,
    tasks,
    meetings,
    activities,
    openTask,
    openMeeting,
    openQuickAdd,
    setCurrentTab,
  } = useApp();

  const todayStr = '2026-09-25';

  // Metrics
  const tasksToday = tasks.filter((t) => t.dueDate === todayStr);
  const completedToday = tasks.filter(
    (t) => t.status === 'done'
  );
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
  const overdueTasks = tasks.filter(
    (t) =>
      t.dueDate < todayStr &&
      t.status !== 'done' &&
      t.status !== 'cancelled'
  );
  const upcomingMeetings = meetings
    .filter((m) => m.date >= todayStr)
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));

  const waitingReviewTasks = tasks.filter((t) => t.status === 'review');
  const delegatedByMe = tasks.filter(
    (t) =>
      t.creatorId === currentUser.id &&
      t.assigneeId !== currentUser.id &&
      t.status !== 'done'
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome & Priority Command Center Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Personal Command Center
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Selamat datang, <span className="font-semibold text-neutral-800 dark:text-neutral-200">{currentUser.name}</span>.
            Berikut operasional prioritas hari ini, Jumat 25 September 2026.
          </p>
        </div>

        {/* Quick Actions Row */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => openQuickAdd('task')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-md text-xs font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Task
          </button>
          <button
            onClick={() => openQuickAdd('meeting')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700/80 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 rounded-md text-xs font-medium transition-colors"
          >
            <Video className="w-3.5 h-3.5" />
            Schedule Meeting
          </button>
          <button
            onClick={() => openQuickAdd('note')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700/80 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 rounded-md text-xs font-medium transition-colors"
          >
            New Note
          </button>
          <button
            onClick={() => openQuickAdd('decision')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700/80 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 rounded-md text-xs font-medium transition-colors"
          >
            Log Decision
          </button>
        </div>
      </div>

      {/* Priority Inbox: "Needs Attention Now" */}
      {(overdueTasks.length > 0 || waitingReviewTasks.length > 0) && (
        <div className="p-4 rounded-lg bg-neutral-900 text-white dark:bg-neutral-800 border border-neutral-800 dark:border-neutral-700">
          <div className="flex items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-wider text-rose-400">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Needs Attention Now</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {overdueTasks.length > 0 && (
              <div className="bg-neutral-800/80 dark:bg-neutral-900/60 p-3 rounded border border-neutral-700/70">
                <div className="text-neutral-400 text-[11px] mb-1">
                  Overdue Task ({overdueTasks.length})
                </div>
                {overdueTasks.slice(0, 2).map((t) => (
                  <div
                    key={t.id}
                    onClick={() => openTask(t.id)}
                    className="flex items-center justify-between py-1 cursor-pointer hover:text-neutral-200"
                  >
                    <span className="truncate pr-2 font-medium">{t.title}</span>
                    <span className="text-[11px] text-rose-400 font-mono shrink-0">
                      Due: {t.dueDate}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {waitingReviewTasks.length > 0 && (
              <div className="bg-neutral-800/80 dark:bg-neutral-900/60 p-3 rounded border border-neutral-700/70">
                <div className="text-neutral-400 text-[11px] mb-1">
                  Waiting for Review ({waitingReviewTasks.length})
                </div>
                {waitingReviewTasks.slice(0, 2).map((t) => (
                  <div
                    key={t.id}
                    onClick={() => openTask(t.id)}
                    className="flex items-center justify-between py-1 cursor-pointer hover:text-neutral-200"
                  >
                    <span className="truncate pr-2 font-medium">{t.title}</span>
                    <span className="text-[11px] text-amber-400 font-mono shrink-0">
                      Review Needed
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Today's Overview Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Tasks Today
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-neutral-900 dark:text-white mt-1">
            {tasksToday.length}
          </div>
          <div className="text-[11px] text-neutral-500 mt-0.5">Deadline hari ini</div>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            In Progress
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400 mt-1">
            {inProgressTasks.length}
          </div>
          <div className="text-[11px] text-neutral-500 mt-0.5">Sedang dikerjakan</div>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Completed
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
            {completedToday.length}
          </div>
          <div className="text-[11px] text-neutral-500 mt-0.5">Tugas selesai</div>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Overdue
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-rose-600 dark:text-rose-400 mt-1">
            {overdueTasks.length}
          </div>
          <div className="text-[11px] text-neutral-500 mt-0.5">Melewati deadline</div>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 col-span-2 sm:col-span-1">
          <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Meetings
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-purple-600 dark:text-purple-400 mt-1">
            {upcomingMeetings.length}
          </div>
          <div className="text-[11px] text-neutral-500 mt-0.5">Jadwal mendatang</div>
        </div>
      </div>

      {/* Main Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Today's Tasks & Delegated Tasks */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Tasks */}
          <div className="bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                <h3 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">
                  Today&apos;s Tasks ({tasksToday.length})
                </h3>
              </div>
              <button
                onClick={() => setCurrentTab('tasks')}
                className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1"
              >
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2">
              {tasksToday.length === 0 ? (
                <div className="py-6 text-center text-xs text-neutral-400">
                  Tidak ada tugas ber-deadline hari ini.
                </div>
              ) : (
                tasksToday.map((task) => (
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

          {/* Delegated Tasks / Who is Doing What */}
          <div className="bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                <h3 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">
                  Delegated Tasks ({delegatedByMe.length})
                </h3>
              </div>
              <button
                onClick={() => setCurrentTab('delegation')}
                className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1"
              >
                Delegation Hub <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2">
              {delegatedByMe.length === 0 ? (
                <div className="py-6 text-center text-xs text-neutral-400">
                  Tidak ada tugas yang sedang didelegasikan ke anggota lain.
                </div>
              ) : (
                delegatedByMe.slice(0, 4).map((task) => {
                  const assignee = users.find((u) => u.id === task.assigneeId);
                  return (
                    <div
                      key={task.id}
                      onClick={() => openTask(task.id)}
                      className="p-3 rounded-lg border border-neutral-100 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition-colors cursor-pointer text-xs"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-semibold text-neutral-900 dark:text-white truncate pr-2">
                          {task.title}
                        </span>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 shrink-0">
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-neutral-500">
                        <div className="flex items-center gap-2">
                          {assignee && (
                            <div className="flex items-center gap-1.5">
                              <img
                                src={assignee.avatar}
                                alt={assignee.name}
                                referrerPolicy="no-referrer"
                                className="w-4 h-4 rounded-full object-cover"
                              />
                              <span className="text-neutral-700 dark:text-neutral-300 font-medium">
                                {assignee.name}
                              </span>
                            </div>
                          )}
                          <span>·</span>
                          <span>Due: {task.dueDate}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono tabular-nums">
                            {task.progress}%
                          </span>
                          <div className="w-16 bg-neutral-100 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-blue-500 h-full rounded-full"
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Upcoming Meetings & Recent Activity */}
        <div className="space-y-6">
          {/* Upcoming Meetings */}
          <div className="bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-emerald-500" />
                <h3 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">
                  Upcoming Meetings
                </h3>
              </div>
              <button
                onClick={() => setCurrentTab('meetings')}
                className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1"
              >
                All <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2.5">
              {upcomingMeetings.length === 0 ? (
                <div className="py-6 text-center text-xs text-neutral-400">
                  Tidak ada jadwal meeting.
                </div>
              ) : (
                upcomingMeetings.slice(0, 3).map((m) => (
                  <div
                    key={m.id}
                    onClick={() => openMeeting(m.id)}
                    className="p-3 rounded-lg border border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/40 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer text-xs"
                  >
                    <div className="font-semibold text-neutral-900 dark:text-white mb-1">
                      {m.title}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-neutral-500 font-mono tabular-nums">
                      <Clock className="w-3 h-3 text-neutral-400" />
                      <span>
                        {m.date} · {m.startTime} – {m.endTime}
                      </span>
                    </div>
                    <div className="text-[11px] text-neutral-400 truncate mt-1">
                      {m.location}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Activity Feed */}
          <div className="bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ActivityIcon className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                <h3 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">
                  Recent Activity
                </h3>
              </div>
              <button
                onClick={() => setCurrentTab('activity')}
                className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1"
              >
                Log <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3">
              {activities.slice(0, 5).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5 text-xs">
                  <img
                    src={act.actorAvatar}
                    alt={act.actorName}
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded-full object-cover shrink-0 mt-0.5"
                  />
                  <div className="min-w-0 flex-1 leading-snug">
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      {act.actorName}
                    </span>{' '}
                    <span className="text-neutral-600 dark:text-neutral-400">
                      {act.action === 'task_completed'
                        ? 'completed'
                        : act.action === 'task_assigned'
                        ? 'assigned'
                        : act.action === 'comment_added'
                        ? 'commented on'
                        : act.action === 'decision_logged'
                        ? 'logged decision'
                        : act.action === 'meeting_scheduled'
                        ? 'scheduled meeting'
                        : 'updated'}{' '}
                    </span>
                    <span className="font-medium text-neutral-900 dark:text-neutral-100 truncate">
                      &ldquo;{act.targetTitle}&rdquo;
                    </span>
                    <div className="text-[10px] text-neutral-400 font-mono mt-0.5">
                      {new Date(act.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
