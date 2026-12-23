import React from 'react';
import {
  X,
  Calendar,
  Users,
  CheckSquare,
  Plus,
  Star,
  Archive,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TaskCard } from '../tasks/TaskCard';

export const ProjectDetailModal: React.FC = () => {
  const {
    selectedProjectId,
    closeProject,
    projects,
    tasks,
    users,
    notes,
    openQuickAdd,
    updateProject,
  } = useApp();

  const project = projects.find((p) => p.id === selectedProjectId);
  if (!project) return null;

  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const completedTasks = projectTasks.filter((t) => t.status === 'done');
  const projectNotes = notes.filter((n) => n.projectId === project.id);
  const members = users.filter((u) => project.memberIds.includes(u.id));
  const owner = users.find((u) => u.id === project.ownerId);

  const progressPercent =
    projectTasks.length > 0
      ? Math.round((completedTasks.length / projectTasks.length) * 100)
      : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-neutral-950/60 backdrop-blur-xs">
      <div
        className="w-full max-w-4xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3 bg-neutral-50/50 dark:bg-neutral-900/50">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-neutral-500 mb-0.5">
              <span>Project Hub</span>
              <span>·</span>
              <span className="font-semibold text-neutral-700 dark:text-neutral-300 capitalize">
                Status: {project.status}
              </span>
            </div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white truncate">
              {project.name}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() =>
                updateProject(project.id, { isFavorite: !project.isFavorite })
              }
              className={`p-1.5 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 ${
                project.isFavorite ? 'text-amber-500' : 'text-neutral-400'
              }`}
            >
              <Star className="w-4 h-4 fill-current" />
            </button>
            <button
              onClick={() =>
                updateProject(project.id, { isArchived: !project.isArchived })
              }
              className={`p-1.5 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 ${
                project.isArchived ? 'text-blue-500' : 'text-neutral-400'
              }`}
            >
              <Archive className="w-4 h-4" />
            </button>
            <button
              onClick={closeProject}
              className="p-1.5 rounded text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-200 dark:divide-neutral-800">
          {/* Main 2 Cols */}
          <div className="md:col-span-2 p-6 space-y-6">
            <div className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {project.description || 'No description added for this project.'}
            </div>

            {/* Progress */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-neutral-900 dark:text-white">
                  Execution Progress ({completedTasks.length}/{projectTasks.length} tasks completed)
                </span>
                <span className="font-mono tabular-nums text-neutral-600 dark:text-neutral-400 font-semibold">
                  {progressPercent}%
                </span>
              </div>
              <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Tasks in project */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-neutral-900 dark:text-white flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5 text-neutral-400" />
                  Project Tasks ({projectTasks.length})
                </h3>
                <button
                  onClick={() => openQuickAdd('task')}
                  className="flex items-center gap-1 text-xs text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Task
                </button>
              </div>

              <div className="space-y-2">
                {projectTasks.length === 0 ? (
                  <div className="p-6 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-lg text-center text-xs text-neutral-400">
                    No tasks assigned to this project yet.
                  </div>
                ) : (
                  projectTasks.map((task) => (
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

            {/* Linked Notes */}
            {projectNotes.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-neutral-900 dark:text-white mb-2">
                  Linked Documentation & Notes ({projectNotes.length})
                </h3>
                <div className="space-y-2">
                  {projectNotes.map((note) => (
                    <div
                      key={note.id}
                      className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/40 text-xs"
                    >
                      <div className="font-semibold text-neutral-900 dark:text-white mb-1">
                        {note.title}
                      </div>
                      <p className="text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                        {note.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right sidebar details */}
          <div className="p-6 space-y-5 bg-neutral-50/40 dark:bg-neutral-900/30 text-xs">
            <div>
              <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                Project Owner
              </span>
              <div className="flex items-center gap-2 p-2 rounded bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                <img
                  src={owner?.avatar}
                  alt={owner?.name}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover"
                />
                <span className="font-semibold text-neutral-900 dark:text-white">
                  {owner?.name}
                </span>
              </div>
            </div>

            <div>
              <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                Project Deadline
              </span>
              <div className="flex items-center gap-2 p-2 rounded bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 font-mono tabular-nums text-neutral-900 dark:text-white">
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                {project.deadline}
              </div>
            </div>

            <div>
              <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                Team Members ({members.length})
              </span>
              <div className="space-y-1.5">
                {members.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center gap-2 p-1.5 rounded bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700"
                  >
                    <img
                      src={u.avatar}
                      alt={u.name}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <div className="truncate">
                      <div className="font-medium text-neutral-900 dark:text-white truncate">
                        {u.name}
                      </div>
                      <div className="text-[10px] text-neutral-400 capitalize">
                        {u.role}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
