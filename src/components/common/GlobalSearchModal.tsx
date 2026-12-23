import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  X,
  CheckSquare,
  FolderGit2,
  Video,
  FileText,
  Scale,
  Users,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const GlobalSearchModal: React.FC = () => {
  const {
    isGlobalSearchOpen,
    setIsGlobalSearchOpen,
    tasks,
    projects,
    meetings,
    notes,
    decisions,
    users,
    openTask,
    openProject,
    openMeeting,
    openMember,
    setCurrentTab,
  } = useApp();

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isGlobalSearchOpen) {
      setQuery('');
    }
  }, [isGlobalSearchOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isGlobalSearchOpen) {
        setIsGlobalSearchOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGlobalSearchOpen, setIsGlobalSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;

    const matchedTasks = tasks
      .filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      )
      .slice(0, 5);

    const matchedProjects = projects
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedMeetings = meetings
      .filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.agenda.some((a) => a.toLowerCase().includes(q))
      )
      .slice(0, 4);

    const matchedNotes = notes
      .filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((tag) => tag.toLowerCase().includes(q))
      )
      .slice(0, 4);

    const matchedDecisions = decisions
      .filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.reason.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedMembers = users
      .filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q)
      )
      .slice(0, 4);

    return {
      tasks: matchedTasks,
      projects: matchedProjects,
      meetings: matchedMeetings,
      notes: matchedNotes,
      decisions: matchedDecisions,
      members: matchedMembers,
      totalCount:
        matchedTasks.length +
        matchedProjects.length +
        matchedMeetings.length +
        matchedNotes.length +
        matchedDecisions.length +
        matchedMembers.length,
    };
  }, [query, tasks, projects, meetings, notes, decisions, users]);

  if (!isGlobalSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-neutral-950/60 backdrop-blur-xs">
      <div
        className="w-full max-w-2xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[80vh] animate-in fade-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-3.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-neutral-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type to search tasks, meetings, projects, SOPs, decisions..."
            className="flex-1 bg-transparent text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd
            onClick={() => setIsGlobalSearchOpen(false)}
            className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-500 cursor-pointer"
          >
            ESC
          </kbd>
        </div>

        {/* Results Container */}
        <div className="overflow-y-auto p-4 space-y-4 flex-1">
          {!query ? (
            <div className="py-12 text-center text-xs text-neutral-400">
              Start typing to search across your command center items...
            </div>
          ) : results && results.totalCount === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-400">
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            results && (
              <>
                {/* Tasks */}
                {results.tasks.length > 0 && (
                  <div>
                    <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <CheckSquare className="w-3.5 h-3.5 text-neutral-400" />
                      Tasks ({results.tasks.length})
                    </div>
                    <div className="space-y-1">
                      {results.tasks.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => {
                            openTask(task.id);
                            setIsGlobalSearchOpen(false);
                          }}
                          className="flex items-center justify-between p-2 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                        >
                          <div className="min-w-0 pr-3">
                            <div className="text-xs font-medium text-neutral-900 dark:text-white truncate">
                              {task.title}
                            </div>
                            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                              Status: {task.status.replace('_', ' ')} · Priority: {task.priority} · Due: {task.dueDate}
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Projects */}
                {results.projects.length > 0 && (
                  <div>
                    <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <FolderGit2 className="w-3.5 h-3.5 text-blue-500" />
                      Projects ({results.projects.length})
                    </div>
                    <div className="space-y-1">
                      {results.projects.map((proj) => (
                        <div
                          key={proj.id}
                          onClick={() => {
                            openProject(proj.id);
                            setIsGlobalSearchOpen(false);
                          }}
                          className="flex items-center justify-between p-2 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                        >
                          <div className="min-w-0 pr-3">
                            <div className="text-xs font-medium text-neutral-900 dark:text-white truncate">
                              {proj.name}
                            </div>
                            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                              {proj.description}
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Meetings */}
                {results.meetings.length > 0 && (
                  <div>
                    <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Video className="w-3.5 h-3.5 text-emerald-500" />
                      Meetings ({results.meetings.length})
                    </div>
                    <div className="space-y-1">
                      {results.meetings.map((m) => (
                        <div
                          key={m.id}
                          onClick={() => {
                            openMeeting(m.id);
                            setIsGlobalSearchOpen(false);
                          }}
                          className="flex items-center justify-between p-2 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                        >
                          <div className="min-w-0 pr-3">
                            <div className="text-xs font-medium text-neutral-900 dark:text-white truncate">
                              {m.title}
                            </div>
                            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                              {m.date} at {m.startTime} · {m.location}
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes & Decisions */}
                {results.notes.length > 0 && (
                  <div>
                    <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-amber-500" />
                      Notes ({results.notes.length})
                    </div>
                    <div className="space-y-1">
                      {results.notes.map((note) => (
                        <div
                          key={note.id}
                          onClick={() => {
                            setCurrentTab('notes');
                            setIsGlobalSearchOpen(false);
                          }}
                          className="flex items-center justify-between p-2 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                        >
                          <div className="min-w-0 pr-3">
                            <div className="text-xs font-medium text-neutral-900 dark:text-white truncate">
                              {note.title}
                            </div>
                            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                              Category: {note.category}
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Team Members */}
                {results.members.length > 0 && (
                  <div>
                    <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-purple-500" />
                      Team Members ({results.members.length})
                    </div>
                    <div className="space-y-1">
                      {results.members.map((u) => (
                        <div
                          key={u.id}
                          onClick={() => {
                            openMember(u.id);
                            setIsGlobalSearchOpen(false);
                          }}
                          className="flex items-center justify-between p-2 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0 pr-3">
                            <img
                              src={u.avatar}
                              alt={u.name}
                              referrerPolicy="no-referrer"
                              className="w-6 h-6 rounded-full object-cover"
                            />
                            <div className="truncate">
                              <div className="text-xs font-medium text-neutral-900 dark:text-white truncate">
                                {u.name}
                              </div>
                              <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                                {u.title} · {u.department}
                              </div>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
};
