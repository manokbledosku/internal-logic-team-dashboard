import React, { useState } from 'react';
import {
  Users,
  CheckSquare,
  FolderGit2,
  Mail,
  ShieldCheck,
  ChevronRight,
  Plus,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AddMemberModal } from '../components/team/AddMemberModal';

export const TeamPage: React.FC = () => {
  const { users, tasks, projects, openMember, openQuickAdd } = useApp();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

  const todayStr = '2026-09-25';

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Team & Operational Workload
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Daftar personil bisnis internal, kapasitas beban kerja aktif, dan penugasan proyek.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddMemberOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-md text-xs font-medium transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            + Add Team Member
          </button>
          <button
            onClick={() => openQuickAdd('task')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700/80 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-md text-xs font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Assign Task
          </button>
        </div>
      </div>

      {/* Team Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {users.map((member) => {
          const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
          const activeTasks = memberTasks.filter(
            (t) => t.status !== 'done' && t.status !== 'cancelled'
          );
          const completedTasks = memberTasks.filter((t) => t.status === 'done');
          const overdueTasks = memberTasks.filter(
            (t) =>
              t.dueDate < todayStr &&
              t.status !== 'done' &&
              t.status !== 'cancelled'
          );
          const memberProjects = projects.filter((p) =>
            p.memberIds.includes(member.id)
          );

          return (
            <div
              key={member.id}
              onClick={() => openMember(member.id)}
              className="p-5 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all cursor-pointer shadow-2xs group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border border-neutral-200 dark:border-neutral-700 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                          {member.name}
                        </h3>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-semibold">
                          {member.role}
                        </span>
                      </div>
                      <div className="text-xs text-neutral-500 mt-0.5">
                        {member.title} · {member.department}
                      </div>
                      <div className="text-[11px] text-neutral-400 flex items-center gap-1 mt-1">
                        <Mail className="w-3 h-3" />
                        <span>{member.email}</span>
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-800 dark:group-hover:text-white transition-colors" />
                </div>
              </div>

              {/* Workload Stats Strip */}
              <div className="grid grid-cols-4 divide-x divide-neutral-100 dark:divide-neutral-800 border-t border-neutral-100 dark:border-neutral-800 pt-3 mt-2 text-center text-xs">
                <div>
                  <div className="text-[10px] text-neutral-400 uppercase font-medium">
                    Active
                  </div>
                  <div className="font-mono tabular-nums font-bold text-neutral-900 dark:text-white mt-0.5">
                    {activeTasks.length}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-neutral-400 uppercase font-medium">
                    Done
                  </div>
                  <div className="font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {completedTasks.length}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-neutral-400 uppercase font-medium">
                    Overdue
                  </div>
                  <div className={`font-mono tabular-nums font-bold mt-0.5 ${
                    overdueTasks.length > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-neutral-400'
                  }`}>
                    {overdueTasks.length}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-neutral-400 uppercase font-medium">
                    Projects
                  </div>
                  <div className="font-mono tabular-nums font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                    {memberProjects.length}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <AddMemberModal
        isOpen={isAddMemberOpen}
        onClose={() => setIsAddMemberOpen(false)}
      />
    </div>
  );
};
