import React, { useState } from 'react';
import {
  FolderGit2,
  Plus,
  Calendar,
  CheckSquare,
  Users,
  Star,
  Archive,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProjectsPage: React.FC = () => {
  const { projects, tasks, users, openProject, openQuickAdd } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredProjects = projects.filter((p) => {
    if (statusFilter === 'all') return !p.isArchived;
    if (statusFilter === 'archived') return p.isArchived;
    return p.status === statusFilter && !p.isArchived;
  });

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Projects Management
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Pengelompokan inisiatif bisnis strategis, progress eksekusi tugas, dan tenggat waktu.
          </p>
        </div>

        <button
          onClick={() => openQuickAdd('project')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-md text-xs font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          New Project
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-lg w-fit">
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            statusFilter === 'all'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          Active ({projects.filter((p) => !p.isArchived).length})
        </button>
        <button
          onClick={() => setStatusFilter('planning')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            statusFilter === 'planning'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          Planning
        </button>
        <button
          onClick={() => setStatusFilter('completed')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            statusFilter === 'completed'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          Completed
        </button>
        <button
          onClick={() => setStatusFilter('archived')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            statusFilter === 'archived'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          Archived ({projects.filter((p) => p.isArchived).length})
        </button>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProjects.map((project) => {
          const projectTasks = tasks.filter((t) => t.projectId === project.id);
          const completedTasks = projectTasks.filter((t) => t.status === 'done');
          const members = users.filter((u) => project.memberIds.includes(u.id));
          const progressPercent =
            projectTasks.length > 0
              ? Math.round((completedTasks.length / projectTasks.length) * 100)
              : 0;

          return (
            <div
              key={project.id}
              onClick={() => openProject(project.id)}
              className="p-5 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all cursor-pointer shadow-2xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full mt-1 shrink-0"
                    style={{ backgroundColor: project.color || '#0284C7' }}
                  />
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-semibold">
                    {project.status}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-neutral-900 dark:text-white mb-1 leading-snug">
                  {project.name}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 mb-4 leading-relaxed">
                  {project.description}
                </p>
              </div>

              {/* Progress & Bottom Bar */}
              <div className="space-y-3 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 text-xs">
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-neutral-500 font-medium">Progress</span>
                    <span className="font-mono tabular-nums font-semibold text-neutral-800 dark:text-neutral-200">
                      {progressPercent}%
                    </span>
                  </div>
                  <div className="w-full bg-neutral-100 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-neutral-500 pt-1">
                  <div className="flex items-center gap-1 font-mono tabular-nums">
                    <Calendar className="w-3 h-3 text-neutral-400" />
                    <span>{project.deadline}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono tabular-nums">
                      {completedTasks.length}/{projectTasks.length} tasks
                    </span>
                    <div className="flex -space-x-1.5 overflow-hidden">
                      {members.map((u) => (
                        <img
                          key={u.id}
                          src={u.avatar}
                          alt={u.name}
                          title={u.name}
                          referrerPolicy="no-referrer"
                          className="w-5 h-5 rounded-full object-cover border border-white dark:border-neutral-900"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
