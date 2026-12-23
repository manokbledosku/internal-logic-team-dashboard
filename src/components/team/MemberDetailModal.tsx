import React, { useState } from 'react';
import {
  X,
  CheckSquare,
  FolderGit2,
  Plus,
  Mail,
  ShieldCheck,
  Trash2,
  Edit2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TaskCard } from '../tasks/TaskCard';
import { Role } from '../../types';

export const MemberDetailModal: React.FC = () => {
  const {
    selectedMemberId,
    closeMember,
    users,
    tasks,
    projects,
    openQuickAdd,
    updateUser,
    deleteUser,
    currentUser,
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDept, setEditDept] = useState('');

  const member = users.find((u) => u.id === selectedMemberId);
  if (!member) return null;

  const handleRoleChange = async (newRole: Role) => {
    await updateUser(member.id, { role: newRole });
  };

  const handleSaveProfile = async () => {
    await updateUser(member.id, {
      title: editTitle.trim() || member.title,
      department: editDept.trim() || member.department,
    });
    setIsEditing(false);
  };

  const handleDeleteMember = async () => {
    if (confirm(`Hapus anggota ${member.name} dari sistem tim?`)) {
      await deleteUser(member.id);
      closeMember();
    }
  };

  const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
  const activeTasks = memberTasks.filter(
    (t) => t.status !== 'done' && t.status !== 'cancelled'
  );
  const completedTasks = memberTasks.filter((t) => t.status === 'done');
  const overdueTasks = memberTasks.filter(
    (t) =>
      t.dueDate < '2026-09-25' &&
      t.status !== 'done' &&
      t.status !== 'cancelled'
  );

  const memberProjects = projects.filter((p) =>
    p.memberIds.includes(member.id)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-neutral-950/60 backdrop-blur-xs">
      <div
        className="w-full max-w-3xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 flex flex-col max-h-[85vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-neutral-200 dark:border-neutral-800 flex items-start justify-between bg-neutral-50/50 dark:bg-neutral-900/50">
          <div className="flex items-center gap-4">
            <img
              src={member.avatar}
              alt={member.name}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border-2 border-neutral-200 dark:border-neutral-700 shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                  {member.name}
                </h2>
                {/* Dynamic Role Switcher */}
                <select
                  value={member.role}
                  onChange={(e) => handleRoleChange(e.target.value as Role)}
                  className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white font-semibold focus:outline-none cursor-pointer"
                  title="Ubah Role Anggota"
                >
                  <option value="owner">Owner / Admin</option>
                  <option value="manager">Manager</option>
                  <option value="member">Member</option>
                </select>
              </div>

              {isEditing ? (
                <div className="flex items-center gap-2 mt-1.5">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Job Title"
                    className="text-xs px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800"
                  />
                  <input
                    type="text"
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    placeholder="Department"
                    className="text-xs px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800"
                  />
                  <button
                    onClick={handleSaveProfile}
                    className="px-2 py-1 text-xs rounded bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="text-xs text-neutral-500"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5 flex items-center gap-2">
                  <span>
                    {member.title} · {member.department}
                  </span>
                  <button
                    onClick={() => {
                      setEditTitle(member.title);
                      setEditDept(member.department);
                      setIsEditing(true);
                    }}
                    className="text-[11px] text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
                    title="Edit info jabatan"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 mt-1">
                <Mail className="w-3 h-3 text-neutral-400" />
                <span>{member.email}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openQuickAdd('task')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Delegate Task
            </button>
            {member.id !== currentUser.id && (
              <button
                onClick={handleDeleteMember}
                className="p-1.5 rounded text-neutral-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                title="Hapus Anggota Ini"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={closeMember}
              className="p-1.5 rounded text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-4 divide-x divide-neutral-200 dark:divide-neutral-800 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/30 dark:bg-neutral-900/30 text-center py-3">
          <div>
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider font-medium">
              Active Tasks
            </div>
            <div className="text-lg font-mono tabular-nums font-bold text-neutral-900 dark:text-white mt-0.5">
              {activeTasks.length}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider font-medium">
              Completed
            </div>
            <div className="text-lg font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {completedTasks.length}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider font-medium">
              Overdue
            </div>
            <div className="text-lg font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400 mt-0.5">
              {overdueTasks.length}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider font-medium">
              Projects
            </div>
            <div className="text-lg font-mono tabular-nums font-bold text-blue-600 dark:text-blue-400 mt-0.5">
              {memberProjects.length}
            </div>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Active Tasks */}
          <div>
            <h3 className="text-xs font-semibold text-neutral-900 dark:text-white mb-2.5 flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5 text-neutral-400" />
              Assigned Tasks ({activeTasks.length})
            </h3>
            <div className="space-y-2">
              {activeTasks.length === 0 ? (
                <div className="text-xs text-neutral-400 italic py-2">
                  No active tasks right now.
                </div>
              ) : (
                activeTasks.map((task) => (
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

          {/* Involved Projects */}
          <div>
            <h3 className="text-xs font-semibold text-neutral-900 dark:text-white mb-2.5 flex items-center gap-1.5">
              <FolderGit2 className="w-3.5 h-3.5 text-blue-500" />
              Active Projects ({memberProjects.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {memberProjects.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800/50 text-xs"
                >
                  <div className="font-semibold text-neutral-900 dark:text-white">
                    {p.name}
                  </div>
                  <div className="text-[11px] text-neutral-500 line-clamp-1 mt-0.5">
                    {p.description}
                  </div>
                  <div className="text-[10px] text-neutral-400 font-mono mt-2">
                    Deadline: {p.deadline}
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
