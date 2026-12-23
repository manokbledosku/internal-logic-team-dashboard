export type Role = 'owner' | 'manager' | 'member';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: Role;
  title: string;
  avatar: string;
  status: 'active' | 'away' | 'offline';
  department: string;
  createdAt?: string;
}

export type TaskStatus =
  | 'backlog'
  | 'todo'
  | 'in_progress'
  | 'blocked'
  | 'review'
  | 'done'
  | 'cancelled';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
}

export interface Comment {
  id: string;
  targetType: 'task' | 'project' | 'meeting' | 'decision';
  targetId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  assigneeId: string;
  creatorId: string;
  dueDate: string;
  startDate?: string;
  createdAt: string;
  updatedAt: string;
  projectId?: string;
  tags: string[];
  checklist: Subtask[];
  progress: number; // 0 - 100
  followUpDate?: string;
  isFavorite?: boolean;
  isArchived?: boolean;
}

export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed' | 'archived';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  ownerId: string;
  memberIds: string[];
  deadline: string;
  createdAt: string;
  updatedAt: string;
  color?: string;
  isFavorite?: boolean;
  isArchived?: boolean;
}

export interface Meeting {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  participantIds: string[];
  location: string;
  projectId?: string;
  agenda: string[];
  notes: string;
  decisions: string[];
  actionItemTaskIds: string[];
  followUpDate?: string;
  isFavorite?: boolean;
  isArchived?: boolean;
  createdAt: string;
}

export type DecisionStatus = 'active' | 'superseded' | 'cancelled';

export interface Decision {
  id: string;
  title: string;
  description: string;
  makerId: string;
  date: string;
  projectId?: string;
  meetingId?: string;
  reason: string;
  status: DecisionStatus;
  isFavorite?: boolean;
  createdAt: string;
}

export type NoteCategory =
  | 'Strategy'
  | 'SOP'
  | 'Research'
  | 'Customer'
  | 'Technical'
  | 'Idea'
  | 'Meeting Notes';

export interface Note {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  tags: string[];
  authorId: string;
  projectId?: string;
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
  isArchived?: boolean;
}

export type ActivityAction =
  | 'task_created'
  | 'task_assigned'
  | 'task_completed'
  | 'status_changed'
  | 'comment_added'
  | 'meeting_scheduled'
  | 'decision_logged'
  | 'project_created';

export interface Activity {
  id: string;
  actorId: string;
  actorName: string;
  actorAvatar: string;
  action: ActivityAction;
  targetType: 'task' | 'project' | 'meeting' | 'decision' | 'note';
  targetId: string;
  targetTitle: string;
  timestamp: string;
  details?: string;
  projectId?: string;
}

export type NotificationType =
  | 'task_assigned'
  | 'deadline_approaching'
  | 'task_overdue'
  | 'task_review'
  | 'meeting_invite'
  | 'comment_added';

export interface AppNotification {
  id: string;
  recipientId: string;
  title: string;
  message: string;
  type: NotificationType;
  targetType: 'task' | 'meeting' | 'project' | 'decision';
  targetId: string;
  isRead: boolean;
  createdAt: string;
}

export interface RecentlyViewedItem {
  id: string;
  type: 'task' | 'project' | 'meeting' | 'note' | 'decision';
  title: string;
  viewedAt: string;
}
