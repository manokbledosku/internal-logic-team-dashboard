import React, { useState, useMemo } from 'react';
import {
  SendHorizontal,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  ShieldCheck,
  Check,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DelegationPage: React.FC = () => {
  const {
    tasks,
    currentUser,
    users,
    projects,
    openTask,
    openQuickAdd,
    updateTask,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'by_me' | 'to_me' | 'waiting_review' | 'overdue'
  >('by_me');

  const todayStr = '2026-09-25';

  const assignedByMe = useMemo(
    () => tasks.filter((t) => t.creatorId === currentUser.id && t.assigneeId !== currentUser.id),
    [tasks, currentUser.id]
  );

  const assignedToMe = useMemo(
    () => tasks.filter((t) => t.assigneeId === currentUser.id && t.creatorId !== currentUser.id),
    [tasks, currentUser.id]
  );

  const waitingReview = useMemo(
    () => tasks.filter((t) => t.status === 'review'),
    [tasks]
  );

  const overdueDelegations = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.dueDate < todayStr &&
          t.status !== 'done' &&
          t.status !== 'cancelled' &&
          t.assigneeId !== t.creatorId
      ),
    [tasks, todayStr]
  );

  const currentList = useMemo(() => {
    switch (activeTab) {
      case 'by_me':
        return assignedByMe;
      case 'to_me':
        return assignedToMe;
      case 'waiting_review':
        return waitingReview;
      case 'overdue':
        return overdueDelegations;
    }
  }, [activeTab, assignedByMe, assignedToMe, waitingReview, overdueDelegations]);

  const handleApprove = async (e: React.MouseEvent, taskId: string) => {
    e.stopPropagation();
    await updateTask(taskId, { status: 'done', progress: 100 });
  };

  const handleRequestRevision = async (e: React.MouseEvent, taskId: string) => {
    e.stopPropagation();
    await updateTask(taskId, { status: 'in_progress', progress: 50 });
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Delegation & Accountability Hub
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Pantau pekerjaan yang didelegasikan, tracking progress tim, dan persetujuan review.
          </p>
        </div>

        <button
          onClick={() => openQuickAdd('task')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-md text-xs font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Delegate New Task
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-lg overflow-x-auto">
        <button
          onClick={() => setActiveTab('by_me')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            activeTab === 'by_me'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          Assigned by Me ({assignedByMe.length})
        </button>
        <button
          onClick={() => setActiveTab('to_me')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            activeTab === 'to_me'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          Assigned to Me ({assignedToMe.length})
        </button>
        <button
          onClick={() => setActiveTab('waiting_review')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            activeTab === 'waiting_review'
              ? 'bg-white dark:bg-neutral-700 text-amber-600 dark:text-amber-400 shadow-2xs font-semibold'
              : 'text-amber-600/80 dark:text-amber-400/80 hover:text-amber-700'
          }`}
        >
          Waiting for Review ({waitingReview.length})
        </button>
        <button
          onClick={() => setActiveTab('overdue')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            activeTab === 'overdue'
              ? 'bg-white dark:bg-neutral-700 text-rose-600 dark:text-rose-400 shadow-2xs font-semibold'
              : 'text-rose-600/80 dark:text-rose-400/80 hover:text-rose-700'
          }`}
        >
          Overdue Delegations ({overdueDelegations.length})
        </button>
      </div>

      {/* Delegation Cards List with Visual Progress Indicators */}
      <div className="space-y-2.5">
        {currentList.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-lg p-12 text-center text-xs text-neutral-400">
            <SendHorizontal className="w-8 h-8 mx-auto mb-2 text-neutral-300 dark:text-neutral-600" />
            <p className="font-medium text-neutral-600 dark:text-neutral-300">
              Tidak ada data delegasi pada kategori ini.
            </p>
          </div>
        ) : (
          currentList.map((task) => {
            const assignee = users.find((u) => u.id === task.assigneeId);
            const creator = users.find((u) => u.id === task.creatorId);
            const project = projects.find((p) => p.id === task.projectId);
            const isOverdue =
              task.dueDate < todayStr &&
              task.status !== 'done' &&
              task.status !== 'cancelled';

            return (
              <div
                key={task.id}
                onClick={() => openTask(task.id)}
                className="p-4 bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors cursor-pointer shadow-2xs"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Left: Title & Metadata */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                        {task.title}
                      </h3>
                      {isOverdue && (
                        <span className="text-[10px] text-rose-600 dark:text-rose-400 font-mono font-semibold flex items-center gap-0.5">
                          <AlertCircle className="w-3 h-3" /> Overdue
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-neutral-500">
                      {/* Assignee info */}
                      {assignee && (
                        <div className="flex items-center gap-1.5">
                          <img
                            src={assignee.avatar}
                            alt={assignee.name}
                            referrerPolicy="no-referrer"
                            className="w-4 h-4 rounded-full object-cover"
                          />
                          <span className="text-neutral-800 dark:text-neutral-200 font-medium">
                            {assignee.name}
                          </span>
                        </div>
                      )}
                      <span>·</span>
                      {creator && (
                        <span>By: {creator.name}</span>
                      )}
                      {project && (
                        <>
                          <span>·</span>
                          <span className="truncate max-w-32">{project.name}</span>
                        </>
                      )}
                      <span>·</span>
                      <span className="font-mono tabular-nums">Due: {task.dueDate}</span>
                    </div>
                  </div>

                  {/* Center: Visual Progress Indicator */}
                  <div className="w-full md:w-56 shrink-0">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-neutral-400 font-mono">Progress</span>
                      <span className="font-mono tabular-nums font-semibold text-neutral-800 dark:text-neutral-200">
                        {task.progress}%
                      </span>
                    </div>
                    <div className="w-full bg-neutral-100 dark:bg-neutral-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          task.status === 'done'
                            ? 'bg-emerald-500'
                            : task.status === 'review'
                            ? 'bg-amber-500'
                            : 'bg-blue-500'
                        }`}
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Right: Status badge & Action buttons */}
                  <div className="flex items-center gap-2 shrink-0 justify-between md:justify-end">
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-semibold">
                      {task.status.replace('_', ' ')}
                    </span>

                    {task.status === 'review' && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => handleApprove(e, task.id)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium transition-colors"
                          title="Approve & Mark Done"
                        >
                          <Check className="w-3 h-3" /> Approve
                        </button>
                        <button
                          onClick={(e) => handleRequestRevision(e, task.id)}
                          className="flex items-center gap-1 px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 text-[11px] transition-colors"
                          title="Request revision"
                        >
                          <RotateCcw className="w-3 h-3" /> Revisi
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
