import React, { useState } from 'react';
import {
  Scale,
  Plus,
  Calendar,
  FolderGit2,
  Video,
  User,
  Star,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DecisionStatus } from '../types';

export const DecisionsPage: React.FC = () => {
  const { decisions, users, projects, meetings, openQuickAdd, updateDecision } =
    useApp();

  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredDecisions = decisions.filter((d) => {
    if (statusFilter === 'all') return true;
    return d.status === statusFilter;
  });

  const handleStatusChange = async (id: string, newStatus: DecisionStatus) => {
    await updateDecision(id, { status: newStatus });
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Decision Log (Log Keputusan Bisnis)
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Arsip keputusan strategis beserta alasan (why), konteks waktu, dan pengambil keputusan.
          </p>
        </div>

        <button
          onClick={() => openQuickAdd('decision')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-md text-xs font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Log Decision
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
          All Decisions ({decisions.length})
        </button>
        <button
          onClick={() => setStatusFilter('active')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            statusFilter === 'active'
              ? 'bg-white dark:bg-neutral-700 text-emerald-600 dark:text-emerald-400 shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          Active
        </button>
        <button
          onClick={() => setStatusFilter('superseded')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            statusFilter === 'superseded'
              ? 'bg-white dark:bg-neutral-700 text-amber-600 dark:text-amber-400 shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          Superseded
        </button>
        <button
          onClick={() => setStatusFilter('cancelled')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            statusFilter === 'cancelled'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          Cancelled
        </button>
      </div>

      {/* Timeline of Decisions */}
      <div className="space-y-3">
        {filteredDecisions.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-lg p-12 text-center text-xs text-neutral-400">
            <Scale className="w-8 h-8 mx-auto mb-2 text-neutral-300 dark:text-neutral-600" />
            <p className="font-medium text-neutral-600 dark:text-neutral-300">
              Belum ada keputusan yang dicatat pada kategori ini.
            </p>
          </div>
        ) : (
          filteredDecisions.map((dec) => {
            const maker = users.find((u) => u.id === dec.makerId);
            const project = projects.find((p) => p.id === dec.projectId);
            const meeting = meetings.find((m) => m.id === dec.meetingId);

            return (
              <div
                key={dec.id}
                className="p-5 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-2xs space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded bg-purple-50 dark:bg-purple-950/40 text-purple-600">
                      <Scale className="w-4 h-4" />
                    </span>
                    <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                      {dec.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={dec.status}
                      onChange={(e) =>
                        handleStatusChange(dec.id, e.target.value as DecisionStatus)
                      }
                      className="text-xs font-semibold px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 focus:outline-none uppercase font-mono"
                    >
                      <option value="active">Active</option>
                      <option value="superseded">Superseded</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    <button
                      onClick={() =>
                        updateDecision(dec.id, { isFavorite: !dec.isFavorite })
                      }
                      className={`p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 ${
                        dec.isFavorite ? 'text-amber-500' : 'text-neutral-400'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                </div>

                {/* Reason & Context Box */}
                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800/80 text-xs">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 mb-0.5">
                    Reason & Context (Mengapa?)
                  </div>
                  <p className="text-neutral-800 dark:text-neutral-200 leading-relaxed font-medium">
                    &ldquo;{dec.reason}&rdquo;
                  </p>
                  {dec.description && (
                    <p className="text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                      {dec.description}
                    </p>
                  )}
                </div>

                {/* Metadata Line */}
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-500 pt-1 font-mono tabular-nums">
                  <div className="flex items-center gap-1 font-sans">
                    <User className="w-3 h-3 text-neutral-400" />
                    <span>Decided by: <strong className="font-semibold text-neutral-700 dark:text-neutral-300">{maker?.name}</strong></span>
                  </div>

                  <span>·</span>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-neutral-400" />
                    <span>{dec.date}</span>
                  </div>

                  {project && (
                    <>
                      <span>·</span>
                      <div className="flex items-center gap-1 font-sans">
                        <FolderGit2 className="w-3 h-3 text-blue-500" />
                        <span>Project: {project.name}</span>
                      </div>
                    </>
                  )}

                  {meeting && (
                    <>
                      <span>·</span>
                      <div className="flex items-center gap-1 font-sans">
                        <Video className="w-3 h-3 text-emerald-500" />
                        <span>Meeting: {meeting.title}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
