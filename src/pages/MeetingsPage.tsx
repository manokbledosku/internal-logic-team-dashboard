import React, { useState } from 'react';
import {
  Video,
  Plus,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckSquare,
  Scale,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MeetingsPage: React.FC = () => {
  const { meetings, users, projects, openMeeting, openQuickAdd } = useApp();

  const [filterMode, setFilterMode] = useState<'upcoming' | 'past' | 'all'>('upcoming');

  const todayStr = '2026-09-25';

  const filteredMeetings = meetings.filter((m) => {
    if (filterMode === 'upcoming') return m.date >= todayStr;
    if (filterMode === 'past') return m.date < todayStr;
    return true;
  });

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Meeting Management
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Jadwal rapat operasional, agenda pembahasan, notulensi, dan tindak lanjut keputusan.
          </p>
        </div>

        <button
          onClick={() => openQuickAdd('meeting')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-md text-xs font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Schedule Meeting
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-lg w-fit">
        <button
          onClick={() => setFilterMode('upcoming')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            filterMode === 'upcoming'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          Upcoming ({meetings.filter((m) => m.date >= todayStr).length})
        </button>
        <button
          onClick={() => setFilterMode('past')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            filterMode === 'past'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          Past Meetings ({meetings.filter((m) => m.date < todayStr).length})
        </button>
        <button
          onClick={() => setFilterMode('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            filterMode === 'all'
              ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          All ({meetings.length})
        </button>
      </div>

      {/* Meetings Grid / List */}
      <div className="space-y-3">
        {filteredMeetings.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-lg p-12 text-center text-xs text-neutral-400">
            <Video className="w-8 h-8 mx-auto mb-2 text-neutral-300 dark:text-neutral-600" />
            <p className="font-medium text-neutral-600 dark:text-neutral-300">
              Tidak ada meeting terjadwal pada kategori ini.
            </p>
          </div>
        ) : (
          filteredMeetings.map((m) => {
            const project = projects.find((p) => p.id === m.projectId);
            const participants = users.filter((u) => m.participantIds.includes(u.id));

            return (
              <div
                key={m.id}
                onClick={() => openMeeting(m.id)}
                className="p-4 bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors cursor-pointer shadow-2xs"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-bold text-neutral-900 dark:text-white truncate">
                        {m.title}
                      </h3>
                      {m.isFavorite && (
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-current shrink-0" />
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-neutral-500 font-mono tabular-nums mb-2">
                      <span className="flex items-center gap-1 font-semibold text-neutral-800 dark:text-neutral-200">
                        <Calendar className="w-3 h-3 text-neutral-400" />
                        {m.date}
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-neutral-400" />
                        {m.startTime} – {m.endTime}
                      </span>
                      {project && (
                        <>
                          <span>·</span>
                          <span className="font-sans font-medium text-neutral-700 dark:text-neutral-300">
                            {project.name}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-neutral-500">
                      <MapPin className="w-3 h-3 text-neutral-400 shrink-0" />
                      <span className="truncate">{m.location}</span>
                    </div>
                  </div>

                  {/* Right metadata: Agenda count, decisions, participants */}
                  <div className="flex items-center gap-4 text-xs text-neutral-500 shrink-0">
                    {m.agenda.length > 0 && (
                      <span className="flex items-center gap-1">
                        <CheckSquare className="w-3.5 h-3.5 text-neutral-400" />
                        {m.agenda.length} Agenda
                      </span>
                    )}

                    {m.decisions.length > 0 && (
                      <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400 font-medium">
                        <Scale className="w-3.5 h-3.5" />
                        {m.decisions.length} Decisions
                      </span>
                    )}

                    {/* Participant Avatars */}
                    <div className="flex -space-x-1.5 overflow-hidden">
                      {participants.map((u) => (
                        <img
                          key={u.id}
                          src={u.avatar}
                          alt={u.name}
                          title={u.name}
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 rounded-full object-cover border border-white dark:border-neutral-900"
                        />
                      ))}
                    </div>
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
