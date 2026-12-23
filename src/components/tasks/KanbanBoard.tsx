import React from 'react';
import { Plus } from 'lucide-react';
import { Task, User, Project, TaskStatus } from '../../types';
import { TaskCard } from './TaskCard';
import { useApp } from '../../context/AppContext';

interface KanbanBoardProps {
  tasks: Task[];
  users: User[];
  projects: Project[];
}

const COLUMNS: { id: TaskStatus; label: string; dotColor: string }[] = [
  { id: 'todo', label: 'To Do', dotColor: 'bg-neutral-400' },
  { id: 'in_progress', label: 'In Progress', dotColor: 'bg-blue-500' },
  { id: 'review', label: 'Review', dotColor: 'bg-amber-500' },
  { id: 'blocked', label: 'Blocked', dotColor: 'bg-rose-500' },
  { id: 'done', label: 'Done', dotColor: 'bg-emerald-500' },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  users,
  projects,
}) => {
  const { openQuickAdd } = useApp();

  return (
    <div className="flex gap-4 overflow-x-auto pb-6 items-start">
      {COLUMNS.map((col) => {
        const columnTasks = tasks.filter((t) => t.status === col.id);

        return (
          <div
            key={col.id}
            className="w-72 shrink-0 bg-neutral-100/70 dark:bg-neutral-900/60 rounded-lg p-2.5 border border-neutral-200/70 dark:border-neutral-800"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between px-1.5 py-1 mb-2">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${col.dotColor}`} />
                <h3 className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  {col.label}
                </h3>
                <span className="text-[11px] font-mono tabular-nums text-neutral-400">
                  ({columnTasks.length})
                </span>
              </div>

              <button
                onClick={() => openQuickAdd('task')}
                className="p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                title={`Add task to ${col.label}`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Cards List */}
            <div className="space-y-2 min-h-24">
              {columnTasks.length === 0 ? (
                <div className="border border-dashed border-neutral-200 dark:border-neutral-800 rounded-md py-6 text-center text-[11px] text-neutral-400">
                  No tasks in {col.label}
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    users={users}
                    projects={projects}
                    compact
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
