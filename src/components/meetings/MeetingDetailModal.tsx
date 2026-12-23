import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckSquare,
  Plus,
  Send,
  Trash2,
  Scale,
  Star,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const MeetingDetailModal: React.FC = () => {
  const {
    selectedMeetingId,
    closeMeeting,
    meetings,
    users,
    projects,
    tasks,
    updateMeeting,
    createTask,
    openTask,
    createDecision,
    comments,
    addComment,
    deleteComment,
    currentUser,
  } = useApp();

  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [meetingNotes, setMeetingNotes] = useState('');
  const [newAgendaItem, setNewAgendaItem] = useState('');
  const [newActionItemTitle, setNewActionItemTitle] = useState('');
  const [newDecisionTitle, setNewDecisionTitle] = useState('');
  const [commentInput, setCommentInput] = useState('');

  const meeting = meetings.find((m) => m.id === selectedMeetingId);
  if (!meeting) return null;

  const project = projects.find((p) => p.id === meeting.projectId);
  const participants = users.filter((u) => meeting.participantIds.includes(u.id));
  const actionTasks = tasks.filter((t) =>
    meeting.actionItemTaskIds.includes(t.id)
  );
  const meetingComments = comments.filter(
    (c) => c.targetType === 'meeting' && c.targetId === meeting.id
  );

  const handleSaveNotes = async () => {
    await updateMeeting(meeting.id, { notes: meetingNotes });
    setIsEditingNotes(false);
  };

  const handleAddAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgendaItem.trim()) return;
    const updated = [...meeting.agenda, newAgendaItem.trim()];
    await updateMeeting(meeting.id, { agenda: updated });
    setNewAgendaItem('');
  };

  const handleAddActionItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActionItemTitle.trim()) return;

    const newTask = await createTask({
      title: newActionItemTitle.trim(),
      description: `Action item dari meeting "${meeting.title}"`,
      dueDate: meeting.date,
      projectId: meeting.projectId,
      priority: 'high',
      assigneeId: currentUser.id,
    });

    const updatedTaskIds = [...meeting.actionItemTaskIds, newTask.id];
    await updateMeeting(meeting.id, { actionItemTaskIds: updatedTaskIds });
    setNewActionItemTitle('');
  };

  const handleAddDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDecisionTitle.trim()) return;

    await createDecision({
      title: newDecisionTitle.trim(),
      reason: `Diputuskan pada rapat: ${meeting.title}`,
      projectId: meeting.projectId,
      meetingId: meeting.id,
      date: meeting.date,
    });

    const updatedDecisions = [...meeting.decisions, newDecisionTitle.trim()];
    await updateMeeting(meeting.id, { decisions: updatedDecisions });
    setNewDecisionTitle('');
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    await addComment('meeting', meeting.id, commentInput.trim(), meeting.title);
    setCommentInput('');
  };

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
              <span>Meeting Brief</span>
              {project && (
                <>
                  <span>·</span>
                  <span className="text-neutral-700 dark:text-neutral-300 font-medium">
                    {project.name}
                  </span>
                </>
              )}
            </div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white truncate">
              {meeting.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() =>
                updateMeeting(meeting.id, { isFavorite: !meeting.isFavorite })
              }
              className={`p-1.5 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 ${
                meeting.isFavorite ? 'text-amber-500' : 'text-neutral-400'
              }`}
            >
              <Star className="w-4 h-4 fill-current" />
            </button>
            <button
              onClick={closeMeeting}
              className="p-1.5 rounded text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-200 dark:divide-neutral-800">
          {/* Main 2 cols */}
          <div className="md:col-span-2 p-6 space-y-6">
            {/* Description */}
            {meeting.description && (
              <div className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {meeting.description}
              </div>
            )}

            {/* Agenda */}
            <div>
              <div className="text-xs font-semibold text-neutral-900 dark:text-white mb-2 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-neutral-400" />
                Meeting Agenda ({meeting.agenda.length})
              </div>

              <div className="space-y-1.5 mb-2">
                {meeting.agenda.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 p-2 rounded bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800 text-xs text-neutral-800 dark:text-neutral-200"
                  >
                    <span className="font-mono text-neutral-400 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span className="flex-1">{item}</span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAgenda} className="flex gap-2">
                <input
                  type="text"
                  value={newAgendaItem}
                  onChange={(e) => setNewAgendaItem(e.target.value)}
                  placeholder="+ Add agenda topic..."
                  className="flex-1 text-xs px-2.5 py-1.5 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200"
                >
                  Add
                </button>
              </form>
            </div>

            {/* Meeting Notes */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-semibold text-neutral-900 dark:text-white">
                  Meeting Notes & Key Takeaways
                </div>
                {!isEditingNotes && (
                  <button
                    onClick={() => {
                      setMeetingNotes(meeting.notes);
                      setIsEditingNotes(true);
                    }}
                    className="text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 underline"
                  >
                    Edit Notes
                  </button>
                )}
              </div>

              {isEditingNotes ? (
                <div className="space-y-2">
                  <textarea
                    rows={4}
                    value={meetingNotes}
                    onChange={(e) => setMeetingNotes(e.target.value)}
                    className="w-full text-xs p-2.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveNotes}
                      className="px-3 py-1 text-xs font-medium rounded bg-neutral-900 dark:bg-white text-white dark:text-neutral-900"
                    >
                      Save Notes
                    </button>
                    <button
                      onClick={() => setIsEditingNotes(false)}
                      className="px-3 py-1 text-xs text-neutral-500"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
                  {meeting.notes || (
                    <span className="italic text-neutral-400">
                      Belum ada catatan meeting. Klik &ldquo;Edit Notes&rdquo; untuk mencatat poin penting diskusi.
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Decisions Made in Meeting */}
            <div>
              <div className="text-xs font-semibold text-neutral-900 dark:text-white mb-2 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-purple-500" />
                Decisions Made
              </div>

              <div className="space-y-1.5 mb-2">
                {meeting.decisions.length === 0 ? (
                  <div className="text-xs text-neutral-400 italic py-1">
                    No decisions recorded yet.
                  </div>
                ) : (
                  meeting.decisions.map((dec, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200/50 dark:border-purple-900/50 text-xs text-neutral-800 dark:text-neutral-200"
                    >
                      {dec}
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddDecision} className="flex gap-2">
                <input
                  type="text"
                  value={newDecisionTitle}
                  onChange={(e) => setNewDecisionTitle(e.target.value)}
                  placeholder="+ Record formal decision..."
                  className="flex-1 text-xs px-2.5 py-1.5 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200"
                >
                  Log
                </button>
              </form>
            </div>

            {/* Action Items / Follow-up Tasks */}
            <div>
              <div className="text-xs font-semibold text-neutral-900 dark:text-white mb-2 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-blue-500" />
                Action Items (Follow-up Tasks)
              </div>

              <div className="space-y-1.5 mb-2">
                {actionTasks.length === 0 ? (
                  <div className="text-xs text-neutral-400 italic py-1">
                    No action items created yet.
                  </div>
                ) : (
                  actionTasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => openTask(task.id)}
                      className="flex items-center justify-between p-2 rounded bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 text-xs cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <span className="font-medium text-neutral-900 dark:text-white">
                        {task.title}
                      </span>
                      <span className="text-[11px] text-neutral-500 font-mono">
                        Due: {task.dueDate} · {task.status}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddActionItem} className="flex gap-2">
                <input
                  type="text"
                  value={newActionItemTitle}
                  onChange={(e) => setNewActionItemTitle(e.target.value)}
                  placeholder="+ Delegate new action item task..."
                  className="flex-1 text-xs px-2.5 py-1.5 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200"
                >
                  Assign
                </button>
              </form>
            </div>

            {/* Comments Thread */}
            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800">
              <h3 className="text-xs font-semibold text-neutral-900 dark:text-white mb-2">
                Meeting Discussion ({meetingComments.length})
              </h3>
              <div className="space-y-2 mb-3">
                {meetingComments.map((com) => (
                  <div
                    key={com.id}
                    className="p-2.5 rounded bg-neutral-50 dark:bg-neutral-800/40 text-xs border border-neutral-100 dark:border-neutral-800"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-neutral-900 dark:text-white">
                        {com.authorName}
                      </span>
                      {com.authorId === currentUser.id && (
                        <button
                          onClick={() => deleteComment(com.id)}
                          className="text-neutral-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-neutral-700 dark:text-neutral-300">
                      {com.content}
                    </p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleCommentSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Ketik komentar meeting..."
                  className="flex-1 text-xs px-3 py-1.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium rounded bg-neutral-900 dark:bg-white text-white dark:text-neutral-900"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>

          {/* Right details sidebar */}
          <div className="p-6 space-y-5 bg-neutral-50/40 dark:bg-neutral-900/30 text-xs">
            <div>
              <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                Date & Schedule
              </span>
              <div className="p-2.5 rounded bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 space-y-1">
                <div className="flex items-center gap-2 font-mono tabular-nums font-semibold text-neutral-900 dark:text-white">
                  <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                  {meeting.date}
                </div>
                <div className="flex items-center gap-2 font-mono tabular-nums text-neutral-600 dark:text-neutral-300">
                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                  {meeting.startTime} – {meeting.endTime}
                </div>
              </div>
            </div>

            <div>
              <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                Location / Link
              </span>
              <div className="p-2.5 rounded bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-between text-neutral-800 dark:text-neutral-200">
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span className="truncate">{meeting.location}</span>
                </div>
              </div>
            </div>

            <div>
              <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                Participants ({participants.length})
              </span>
              <div className="space-y-1.5">
                {participants.map((u) => (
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
                        {u.role} · {u.department}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {meeting.followUpDate && (
              <div>
                <span className="text-neutral-400 uppercase tracking-wider text-[10px] font-medium block mb-1">
                  Follow-up Reminder
                </span>
                <div className="p-2 rounded bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-mono tabular-nums">
                  Follow-up: {meeting.followUpDate}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
