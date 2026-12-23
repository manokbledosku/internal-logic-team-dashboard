import React, { useState } from 'react';
import {
  Activity as ActivityIcon,
  Filter,
  CheckSquare,
  MessageSquare,
  Scale,
  Video,
  FolderGit2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ActivityPage: React.FC = () => {
  const { activities, users, projects, openTask, openMeeting, openProject } =
    useApp();

  const [userFilter, setUserFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const filteredActivities = activities.filter((act) => {
    if (userFilter !== 'all' && act.actorId !== userFilter) return false;
    if (typeFilter !== 'all' && act.action !== typeFilter) return false;
    return true;
  });

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'task_completed':
        return (
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
            completed
          </span>
        );
      case 'task_assigned':
        return (
          <span className="text-blue-600 dark:text-blue-400 font-semibold">
            assigned
          </span>
        );
      case 'comment_added':
        return (
          <span className="text-neutral-700 dark:text-neutral-300">
            commented on
          </span>
        );
      case 'decision_logged':
        return (
          <span className="text-purple-600 dark:text-purple-400 font-semibold">
            logged decision
          </span>
        );
      case 'meeting_scheduled':
        return (
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
            scheduled
          </span>
        );
      default:
        return <span>updated</span>;
    }
  };

  const handleItemClick = (act: (typeof activities)[0]) => {
    if (act.targetType === 'task') openTask(act.targetId);
    if (act.targetType === 'meeting') openMeeting(act.targetId);
    if (act.targetType === 'project') openProject(act.targetId);
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Activity Audit Log
        </h1>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
          Rekaman kronologis aksi operasional tim, perubahan status, komentar, dan keputusan bisnis.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="p-3 bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-neutral-500">
          <Filter className="w-3.5 h-3.5" />
          <span>Filters:</span>
        </div>

        <select
          value={userFilter}
          onChange={(e) => setUserFilter(e.target.value)}
          className="px-2.5 py-1.5 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-md text-neutral-700 dark:text-neutral-300 focus:outline-none"
        >
          <option value="all">All Team Members</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-2.5 py-1.5 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-md text-neutral-700 dark:text-neutral-300 focus:outline-none"
        >
          <option value="all">All Action Types</option>
          <option value="task_completed">Task Completed</option>
          <option value="task_assigned">Task Assigned</option>
          <option value="status_changed">Status Changed</option>
          <option value="comment_added">Comment Added</option>
          <option value="decision_logged">Decision Logged</option>
          <option value="meeting_scheduled">Meeting Scheduled</option>
        </select>
      </div>

      {/* Timeline Stream */}
      <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-4">
        {filteredActivities.length === 0 ? (
          <div className="py-12 text-center text-xs text-neutral-400">
            Tidak ada aktivitas yang tercatat.
          </div>
        ) : (
          filteredActivities.map((act) => (
            <div
              key={act.id}
              onClick={() => handleItemClick(act)}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition-colors cursor-pointer border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700"
            >
              <img
                src={act.actorAvatar}
                alt={act.actorName}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
              />

              <div className="flex-1 min-w-0 text-xs">
                <div className="leading-relaxed">
                  <strong className="font-semibold text-neutral-900 dark:text-white">
                    {act.actorName}
                  </strong>{' '}
                  {getActionBadge(act.action)}{' '}
                  <span className="font-semibold text-neutral-900 dark:text-white">
                    &ldquo;{act.targetTitle}&rdquo;
                  </span>
                </div>

                {act.details && (
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {act.details}
                  </p>
                )}

                <div className="text-[10px] text-neutral-400 font-mono mt-1">
                  {new Date(act.timestamp).toLocaleString()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
