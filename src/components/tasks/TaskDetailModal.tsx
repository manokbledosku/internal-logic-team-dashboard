import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Clock,
  Send,
  Trash2,
  Star,
  Archive,
  Plus,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TaskStatus, Priority } from '../../types';

export const TaskDetailModal: React.FC = () => {
  const {
    selectedTaskId,
    closeTask,
    tasks,
    users,
    projects,
    comments,
    currentUser,
    updateTask,
    deleteTask,
    addComment,
    deleteComment,
  } = useApp();

  const [commentInput, setCommentInput] = useState('');
  const [subtaskTitle, setSubtaskTitle] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const task = tasks.find((t) => t.id === selectedTaskId);

  // Edit form states
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('medium');
  const [editDueDate, setEditDueDate] = useState('');
  const [editAssignee, setEditAssignee] = useState('');
  const [editProject, setEditProject] = useState('');

  if (!task) return null;

  const assignee = users.find((u) => u.id === task.assigneeId) || {
    name: 'Unassigned',
    avatar: '',
  };
  const creator = users.find((u) => u.id === task.creatorId) || {
    name: 'Unknown',
    avatar: '',
  };
  const project = projects.find((p) => p.id === task.projectId);
  const taskComments = comments.filter(
    (c) => c.targetType === 'task' && c.targetId === task.id
  );

  const startEdit = () => {
    setEditTitle(task.title);
    setEditDesc(task.description);
    setEditPriority(task.priority);
    setEditDueDate(task.dueDate);
    setEditAssignee(task.assigneeId);
    setEditProject(task.projectId || '');
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    await updateTask(task.id, {
      title: editTitle.trim() || task.title,
      description: editDesc.trim(),
      priority: editPriority,
      dueDate: editDueDate,
      assigneeId: editAssignee,
      projectId: editProject || undefined,
    });
    setIsEditing(false);
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    const isDone = newStatus === 'done';
    await updateTask(task.id, {
      status: newStatus,
      progress: isDone ? 100 : task.progress,
    });
  };

  const handleToggleSubtask = async (subtaskId: string) => {
    const updatedChecklist = task.checklist.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    const completedCount = updatedChecklist.filter((st) => st.completed).length;
    const progress =
      updatedChecklist.length > 0
        ? Math.round((completedCount / updatedChecklist.length) * 100)
        : task.progress;

    await updateTask(task.id, {
      checklist: updatedChecklist,
      progress,
      status: progress === 100 ? 'done' : task.status === 'done' ? 'in_progress' : task.status,
    });
  };

  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subtaskTitle.trim()) return;

    const newSubtask = {
      id: `sub_${Date.now()}`,
      title: subtaskTitle.trim(),
      completed: false,
    };
    const updatedChecklist = [...task.checklist, newSubtask];
    const completedCount = updatedChecklist.filter((st) => st.completed).length;
    const progress = Math.round((completedCount / updatedChecklist.length) * 100);

    await updateTask(task.id, {
      checklist: updatedChecklist,
      progress,
    });
    setSubtaskTitle('');
  };

  const handleDeleteSubtask = async (subtaskId: string) => {
    const updatedChecklist = task.checklist.filter((st) => st.id !== subtaskId);
    const completedCount = updatedChecklist.filter((st) => st.completed).length;
    const progress =
      updatedChecklist.length > 0
        ? Math.round((completedCount / updatedChecklist.length) * 100)
        : 0;

    await updateTask(task.id, {
      checklist: updatedChecklist,
      progress,
    });
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    await addComment('task', task.id, commentInput.trim(), task.title);
    setCommentInput('');
  };

  const isOverdue =
    task.dueDate < '2026-09-25' &&
    task.status !== 'done' &&
    task.status !== 'cancelled';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-neutral-950/60 backdrop-blur-xs">
      <div
        className="w-full max-w-4xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with quick status toggles */}
        <div className="px-6 py-3.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3 bg-neutral-50/50 dark:bg-neutral-900/50">
          <div className="flex items-center gap-2 overflow-x-auto">
            <span className="text-xs text-neutral-400 font-mono shrink-0">
              #{task.id}
            </span>
            <span className="text-neutral-300 dark:text-neutral-700">·</span>
            <select
              value={task.status}
              onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
              className="text-xs font-medium px-2.5 py-1 rounded bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 focus:outline-none"
            >
              <option value="backlog">Backlog</option>
              <option value="todo">Todo</option>
              <option value="in_progress">In Progress</option>
              <option value="blocked">Blocked</option>
              <option value="review">Review</option>
              <option value="done">Done</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              value={task.priority}
              onChange={(e) => updateTask(task.id, { priority: e.target.value as Priority })}
              className={`text-xs font-semibold px-2.5 py-1 rounded bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 focus:outline-none ${
                task.priority === 'urgent'
                  ? 'text-rose-600 dark:text-rose-400'
                  : task.priority === 'high'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-neutral-700 dark:text-neutral-300'
              }`}
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
              <option value="urgent">Urgent</option>
            </select>

            {isOverdue && (
              <span className="text-xs text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1 font-mono">
                <AlertCircle className="w-3.5 h-3.5" /> Overdue
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => updateTask(task.id, { isFavorite: !task.isFavorite })}
              className={`p-1.5 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
                task.isFavorite ? 'text-amber-500' : 'text-neutral-400'
              }`}
              title="Star task"
            >
              <Star className="w-4 h-4 fill-current" />
            </button>
            <button
              onClick={() => updateTask(task.id, { isArchived: !task.isArchived })}
              className={`p-1.5 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
                task.isArchived ? 'text-blue-500' : 'text-neutral-400'
              }`}
              title="Archive task"
            >
              <Archive className="w-4 h-4" />
            </button>
            <button
              onClick={closeTask}
              className="p-1.5 rounded text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content area: 2 columns */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-200 dark:divide-neutral-800">
          {/* Main Column */}
          <div className="md:col-span-2 p-6 space-y-6">
            {isEditing ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full text-lg font-bold px-3 py-1.5 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                />
                <textarea
                  rows={4}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveEdit}
                    className="px-3 py-1 rounded bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-medium"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-1 rounded text-neutral-500 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white leading-snug">
                    {task.title}
                  </h2>
                  <button
                    onClick={startEdit}
                    className="text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 underline shrink-0 mt-1"
                  >
                    Edit
                  </button>
                </div>

                <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 whitespace-pre-line leading-relaxed">
                  {task.description || (
                    <span className="italic text-neutral-400">
                      No detailed instructions provided yet.
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Progress bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                  Execution Progress
                </span>
                <span className="font-mono tabular-nums text-neutral-500">
                  {task.progress}%
                </span>
              </div>
              <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    task.progress === 100
                      ? 'bg-emerald-500'
                      : task.progress > 50
                      ? 'bg-blue-500'
                      : 'bg-neutral-400'
                  }`}
                  style={{ width: `${task.progress}%` }}
                />
              </div>
            </div>

            {/* Checklist / Subtasks */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                  Checklist & Subtasks (
                  {task.checklist.filter((c) => c.completed).length}/
                  {task.checklist.length})
                </span>
              </div>

              <div className="space-y-1.5">
                {task.checklist.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between p-2 rounded-md hover:bg-neutral-50 dark:hover:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800 transition-colors"
                  >
                    <label className="flex items-center gap-2.5 text-xs cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={sub.completed}
                        onChange={() => handleToggleSubtask(sub.id)}
                        className="rounded border-neutral-300 text-neutral-900 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                      />
                      <span
                        className={`truncate ${
                          sub.completed
                            ? 'line-through text-neutral-400 dark:text-neutral-500'
                            : 'text-neutral-800 dark:text-neutral-200'
                        }`}
                      >
                        {sub.title}
                      </span>
                    </label>
                    <button
                      onClick={() => handleDeleteSubtask(sub.id)}
                      className="text-neutral-400 hover:text-rose-500 p-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                <form onSubmit={handleAddSubtask} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={subtaskTitle}
                    onChange={(e) => setSubtaskTitle(e.target.value)}
                    placeholder="+ Add subtask / checklist item..."
                    className="flex-1 text-xs px-2.5 py-1.5 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-medium rounded-md bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 transition-colors"
                  >
                    Add
                  </button>
                </form>
              </div>
            </div>

            {/* Comments Thread */}
            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800">
              <h3 className="text-xs font-semibold text-neutral-900 dark:text-white mb-3">
                Discussion & Activity Comments ({taskComments.length})
              </h3>

              <div className="space-y-3 mb-4">
                {taskComments.length === 0 ? (
                  <div className="text-xs text-neutral-400 italic py-2">
                    Belum ada komentar. Tambahkan update progress atau catatan koordinasi di bawah.
                  </div>
                ) : (
                  taskComments.map((com) => (
                    <div
                      key={com.id}
                      className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800/80 text-xs"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <img
                            src={com.authorAvatar}
                            alt={com.authorName}
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded-full object-cover"
                          />
                          <span className="font-semibold text-neutral-900 dark:text-white">
                            {com.authorName}
                          </span>
                          <span className="text-[10px] text-neutral-400 font-mono">
                            {new Date(com.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        {(com.authorId === currentUser.id ||
                          currentUser.role === 'owner') && (
                          <button
                            onClick={() => deleteComment(com.id)}
                            className="text-neutral-400 hover:text-rose-500"
                            title="Hapus komentar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                        {com.content}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Add comment input */}
              <form onSubmit={handleCommentSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Ketik komentar / update progress..."
                  className="flex-1 text-xs px-3 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-medium rounded-md bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Kirim
                </button>
              </form>
            </div>
          </div>

          {/* Right Sidebar Details */}
          <div className="p-6 space-y-5 bg-neutral-50/40 dark:bg-neutral-900/30 text-xs">
            <div>
              <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                Assignee
              </span>
              <div className="flex items-center gap-2 p-1.5 rounded-md bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                <img
                  src={assignee.avatar}
                  alt={assignee.name}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover"
                />
                <span className="font-medium text-neutral-900 dark:text-white truncate">
                  {assignee.name}
                </span>
              </div>
            </div>

            <div>
              <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                Project
              </span>
              <div className="p-2 rounded-md bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 truncate font-medium">
                {project ? project.name : 'No linked project'}
              </div>
            </div>

            <div>
              <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                Due Date
              </span>
              <div className="flex items-center gap-2 p-2 rounded-md bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 font-mono tabular-nums text-neutral-800 dark:text-neutral-200">
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                {task.dueDate}
              </div>
            </div>

            {task.followUpDate && (
              <div>
                <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                  Follow-up Reminder
                </span>
                <div className="flex items-center gap-2 p-2 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 font-mono tabular-nums text-amber-800 dark:text-amber-300">
                  <Clock className="w-3.5 h-3.5" />
                  Follow up: {task.followUpDate}
                </div>
              </div>
            )}

            <div>
              <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                Tags
              </span>
              <div className="flex flex-wrap gap-1.5">
                {task.tags.length === 0 ? (
                  <span className="text-neutral-400 italic">No tags</span>
                ) : (
                  task.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-neutral-200/70 dark:bg-neutral-800 text-[11px] text-neutral-700 dark:text-neutral-300"
                    >
                      {tag}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-500 space-y-1">
              <div>Created by: {creator.name}</div>
              <div className="font-mono tabular-nums">
                Created: {new Date(task.createdAt).toLocaleDateString()}
              </div>
              <div className="font-mono tabular-nums">
                Updated: {new Date(task.updatedAt).toLocaleDateString()}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
              <button
                onClick={() =>
                  handleStatusChange(task.status === 'done' ? 'todo' : 'done')
                }
                className={`w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
                  task.status === 'done'
                    ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {task.status === 'done' ? 'Tandai Belum Selesai' : 'Tandai Selesai (Done)'}
              </button>

              <button
                onClick={() => deleteTask(task.id)}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Tugas Ini
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
