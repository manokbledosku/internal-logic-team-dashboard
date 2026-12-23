import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  MessageSquare,
  CheckSquare,
  AlertCircle,
  Star,
} from 'lucide-react';
import { Task, User, Project } from '../../types';
import { useApp } from '../../context/AppContext';

interface TaskCardProps {
  task: Task;
  users: User[];
  projects: Project[];
  compact?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  users,
  projects,
  compact = false,
}) => {
  const { openTask, toggleTaskDone, updateTask, comments } = useApp();

  const assignee = users.find((u) => u.id === task.assigneeId);
  const project = projects.find((p) => p.id === task.projectId);
  const commentCount = comments.filter(
    (c) => c.targetType === 'task' && c.targetId === task.id
  ).length;

  const isDone = task.status === 'done';
  const isOverdue =
    task.dueDate < '2026-09-25' && !isDone && task.status !== 'cancelled';

  const priorityColors = {
    urgent: 'text-rose-600 dark:text-rose-400 font-bold',
    high: 'text-amber-600 dark:text-amber-400 font-semibold',
    medium: 'text-blue-600 dark:text-blue-400',
    low: 'text-neutral-500 dark:text-neutral-400',
  };

  return (
    <div
      onClick={() => openTask(task.id)}
      className={`group relative bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 rounded-lg p-3 hover:border-neutral-400 dark:hover:border-neutral-700 transition-all cursor-pointer shadow-2xs ${
        isDone ? 'opacity-65' : ''
      }`}
    >
      <div className="flex items-start gap-2.5">
        {/* Quick Checkbox button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleTaskDone(task.id);
          }}
          className="mt-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors shrink-0"
        >
          {isDone ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-500/10" />
          ) : (
            <Circle className="w-4 h-4 hover:stroke-neutral-800" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h4
              className={`text-xs font-semibold leading-tight truncate ${
                isDone
                  ? 'line-through text-neutral-400 dark:text-neutral-500'
                  : 'text-neutral-900 dark:text-neutral-100'
              }`}
            >
              {task.title}
            </h4>

            {task.isFavorite && (
              <Star className="w-3 h-3 text-amber-500 fill-current shrink-0" />
            )}
          </div>

          {!compact && task.description && (
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-1 mb-2">
              {task.description}
            </p>
          )}

          {/* Clean metadata line without pill sandwiches */}
          <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
            <div className="flex items-center gap-2 truncate">
              {/* Priority label */}
              <span className={`capitalize ${priorityColors[task.priority]}`}>
                {task.priority}
              </span>

              {project && (
                <>
                  <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">·</span>
                  <span className="truncate max-w-28 text-neutral-600 dark:text-neutral-300">
                    {project.name}
                  </span>
                </>
              )}

              {/* Due date with tabular numbers */}
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">·</span>
              <span
                className={`flex items-center gap-1 font-mono tabular-nums ${
                  isOverdue
                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                    : ''
                }`}
              >
                {isOverdue && <AlertCircle className="w-3 h-3 shrink-0" />}
                {task.dueDate === '2026-09-25' ? 'Today' : task.dueDate.substring(5)}
              </span>
            </div>

            {/* Right icons: Subtasks, Comments, Assignee */}
            <div className="flex items-center gap-2 shrink-0">
              {task.checklist.length > 0 && (
                <span className="flex items-center gap-1 font-mono tabular-nums text-[10px]">
                  <CheckSquare className="w-3 h-3 text-neutral-400" />
                  {task.checklist.filter((c) => c.completed).length}/
                  {task.checklist.length}
                </span>
              )}

              {commentCount > 0 && (
                <span className="flex items-center gap-1 font-mono tabular-nums text-[10px]">
                  <MessageSquare className="w-3 h-3 text-neutral-400" />
                  {commentCount}
                </span>
              )}

              {assignee && (
                <img
                  src={assignee.avatar}
                  alt={assignee.name}
                  title={`Assigned to ${assignee.name}`}
                  referrerPolicy="no-referrer"
                  className="w-4 h-4 rounded-full object-cover border border-neutral-200 dark:border-neutral-700"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
