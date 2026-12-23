import {
  User,
  Project,
  Task,
  Meeting,
  Decision,
  Note,
  Comment,
  Activity,
  AppNotification,
} from '../types';
import {
  SEED_USERS,
  SEED_PROJECTS,
  SEED_TASKS,
  SEED_MEETINGS,
  SEED_DECISIONS,
  SEED_NOTES,
  SEED_COMMENTS,
  SEED_ACTIVITIES,
  SEED_NOTIFICATIONS,
} from '../data/seedData';

export interface BootstrapData {
  currentUserId: string;
  users: User[];
  projects: Project[];
  tasks: Task[];
  meetings: Meeting[];
  decisions: Decision[];
  notes: Note[];
  comments: Comment[];
  activities: Activity[];
  notifications: AppNotification[];
}

const LOCAL_STORAGE_KEY = 'command_center_db_v1';

function getLocalFallback(): BootstrapData {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading localStorage:', e);
  }
  return {
    currentUserId: '',
    users: SEED_USERS,
    projects: SEED_PROJECTS,
    tasks: SEED_TASKS,
    meetings: SEED_MEETINGS,
    decisions: SEED_DECISIONS,
    notes: SEED_NOTES,
    comments: SEED_COMMENTS,
    activities: SEED_ACTIVITIES,
    notifications: SEED_NOTIFICATIONS,
  };
}

function saveLocalFallback(data: BootstrapData) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Error saving localStorage:', e);
  }
}

export const dataService = {
  async register(data: {
    name: string;
    email: string;
    password: string;
    role: 'owner' | 'manager' | 'member';
    title?: string;
    department?: string;
    avatar?: string;
  }): Promise<User> {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const json = await res.json();
        return json.user;
      } else {
        const errorJson = await res.json();
        throw new Error(errorJson.error || 'Registration failed');
      }
    } catch (e: any) {
      if (e.message && e.message !== 'Failed to fetch') throw e;
    }

    // Local fallback
    const local = getLocalFallback();
    const newUser: User = {
      id: `usr_${Date.now()}`,
      name: data.name,
      email: data.email.toLowerCase(),
      password: data.password,
      role: data.role,
      title: data.title || 'Team Member',
      avatar:
        data.avatar ||
        '/src/assets/images/avatar_owner_alex_1790342303387.jpg',
      status: 'active',
      department: data.department || 'Operations',
      createdAt: new Date().toISOString(),
    };
    local.users.push(newUser);
    local.currentUserId = newUser.id;
    saveLocalFallback(local);
    return newUser;
  },

  async login(credentials: { email: string; password: string }): Promise<User> {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      if (res.ok) {
        const json = await res.json();
        return json.user;
      } else {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Invalid email or password');
      }
    } catch (e: any) {
      if (e.message && e.message !== 'Failed to fetch') throw e;
    }

    // Local fallback
    const local = getLocalFallback();
    const user = local.users.find(
      (u) => u.email.toLowerCase() === credentials.email.toLowerCase()
    );
    if (!user) throw new Error('Pengguna tidak ditemukan dengan email ini.');
    if (user.password && user.password !== credentials.password) {
      throw new Error('Kata sandi salah.');
    }
    local.currentUserId = user.id;
    saveLocalFallback(local);
    return user;
  },

  async logout(): Promise<void> {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.warn('Logout API failed:', e);
    }
  },

  async createUser(userData: Partial<User>): Promise<User> {
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API createUser failed, storing local:', e);
    }

    const local = getLocalFallback();
    const newUser: User = {
      id: `usr_${Date.now()}`,
      name: userData.name || 'New Member',
      email: userData.email || 'user@commandcenter.internal',
      role: userData.role || 'member',
      title: userData.title || 'Team Member',
      avatar:
        userData.avatar ||
        '/src/assets/images/avatar_dev_budi_1790342326194.jpg',
      status: 'active',
      department: userData.department || 'General',
      createdAt: new Date().toISOString(),
    };
    local.users.push(newUser);
    saveLocalFallback(local);
    return newUser;
  },

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API updateUser failed, storing local:', e);
    }

    const local = getLocalFallback();
    const index = local.users.findIndex((u) => u.id === id);
    if (index !== -1) {
      local.users[index] = { ...local.users[index], ...updates };
      saveLocalFallback(local);
      return local.users[index];
    }
    throw new Error('User not found');
  },

  async deleteUser(id: string): Promise<void> {
    try {
      await fetch(`/api/users/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('API deleteUser failed:', e);
    }

    const local = getLocalFallback();
    local.users = local.users.filter((u) => u.id !== id);
    saveLocalFallback(local);
  },

  async getBootstrap(): Promise<BootstrapData> {
    try {
      const res = await fetch('/api/bootstrap');
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          saveLocalFallback(json.data);
          return json.data;
        }
      }
    } catch (e) {
      console.warn('API fetch failed, falling back to local storage:', e);
    }
    return getLocalFallback();
  },

  async switchUser(userId: string): Promise<string> {
    try {
      await fetch('/api/switch-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
    } catch (e) {
      console.warn('API switch user failed, updated local:', e);
    }
    const local = getLocalFallback();
    local.currentUserId = userId;
    saveLocalFallback(local);
    return userId;
  },

  async resetSeed(): Promise<BootstrapData> {
    try {
      await fetch('/api/reset-seed', { method: 'POST' });
    } catch (e) {
      console.warn('API reset failed, falling back:', e);
    }
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    const fresh = getLocalFallback();
    saveLocalFallback(fresh);
    return fresh;
  },

  async createTask(taskData: Partial<Task>): Promise<Task> {
    const newTask: Task = {
      id: `tsk_${Date.now()}`,
      title: taskData.title || 'Untitled Task',
      description: taskData.description || '',
      status: taskData.status || 'todo',
      priority: taskData.priority || 'medium',
      assigneeId: taskData.assigneeId || 'usr_owner',
      creatorId: taskData.creatorId || 'usr_owner',
      dueDate: taskData.dueDate || new Date().toISOString().split('T')[0],
      startDate: taskData.startDate,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      projectId: taskData.projectId,
      tags: taskData.tags || [],
      checklist: taskData.checklist || [],
      progress: taskData.progress || 0,
      followUpDate: taskData.followUpDate,
      isFavorite: taskData.isFavorite,
    };

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API createTask failed, storing locally:', e);
    }

    const local = getLocalFallback();
    local.tasks.unshift(newTask);
    saveLocalFallback(local);
    return newTask;
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API updateTask failed, updating locally:', e);
    }

    const local = getLocalFallback();
    const index = local.tasks.findIndex((t) => t.id === id);
    if (index !== -1) {
      local.tasks[index] = {
        ...local.tasks[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      saveLocalFallback(local);
      return local.tasks[index];
    }
    throw new Error('Task not found');
  },

  async deleteTask(id: string): Promise<void> {
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('API deleteTask failed:', e);
    }
    const local = getLocalFallback();
    local.tasks = local.tasks.filter((t) => t.id !== id);
    saveLocalFallback(local);
  },

  async createProject(projectData: Partial<Project>): Promise<Project> {
    const newProject: Project = {
      id: `proj_${Date.now()}`,
      name: projectData.name || 'New Project',
      description: projectData.description || '',
      status: projectData.status || 'active',
      ownerId: projectData.ownerId || 'usr_owner',
      memberIds: projectData.memberIds || ['usr_owner'],
      deadline: projectData.deadline || '2026-10-31',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      color: projectData.color || '#0284C7',
      isFavorite: projectData.isFavorite,
    };

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProject),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API createProject failed, storing locally:', e);
    }

    const local = getLocalFallback();
    local.projects.unshift(newProject);
    saveLocalFallback(local);
    return newProject;
  },

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API updateProject failed:', e);
    }
    const local = getLocalFallback();
    const index = local.projects.findIndex((p) => p.id === id);
    if (index !== -1) {
      local.projects[index] = {
        ...local.projects[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      saveLocalFallback(local);
      return local.projects[index];
    }
    throw new Error('Project not found');
  },

  async createMeeting(meetingData: Partial<Meeting>): Promise<Meeting> {
    const newMeeting: Meeting = {
      id: `mtg_${Date.now()}`,
      title: meetingData.title || 'Untitled Meeting',
      description: meetingData.description || '',
      date: meetingData.date || new Date().toISOString().split('T')[0],
      startTime: meetingData.startTime || '09:00',
      endTime: meetingData.endTime || '10:00',
      participantIds: meetingData.participantIds || ['usr_owner'],
      location: meetingData.location || 'Google Meet',
      projectId: meetingData.projectId,
      agenda: meetingData.agenda || [],
      notes: meetingData.notes || '',
      decisions: meetingData.decisions || [],
      actionItemTaskIds: meetingData.actionItemTaskIds || [],
      followUpDate: meetingData.followUpDate,
      isFavorite: meetingData.isFavorite,
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch('/api/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMeeting),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API createMeeting failed:', e);
    }
    const local = getLocalFallback();
    local.meetings.unshift(newMeeting);
    saveLocalFallback(local);
    return newMeeting;
  },

  async updateMeeting(id: string, updates: Partial<Meeting>): Promise<Meeting> {
    try {
      const res = await fetch(`/api/meetings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API updateMeeting failed:', e);
    }
    const local = getLocalFallback();
    const index = local.meetings.findIndex((m) => m.id === id);
    if (index !== -1) {
      local.meetings[index] = { ...local.meetings[index], ...updates };
      saveLocalFallback(local);
      return local.meetings[index];
    }
    throw new Error('Meeting not found');
  },

  async createDecision(decisionData: Partial<Decision>): Promise<Decision> {
    const newDecision: Decision = {
      id: `dec_${Date.now()}`,
      title: decisionData.title || 'Untitled Decision',
      description: decisionData.description || '',
      makerId: decisionData.makerId || 'usr_owner',
      date: decisionData.date || new Date().toISOString().split('T')[0],
      projectId: decisionData.projectId,
      meetingId: decisionData.meetingId,
      reason: decisionData.reason || '',
      status: decisionData.status || 'active',
      isFavorite: decisionData.isFavorite,
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch('/api/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDecision),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API createDecision failed:', e);
    }
    const local = getLocalFallback();
    local.decisions.unshift(newDecision);
    saveLocalFallback(local);
    return newDecision;
  },

  async updateDecision(id: string, updates: Partial<Decision>): Promise<Decision> {
    try {
      const res = await fetch(`/api/decisions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API updateDecision failed:', e);
    }
    const local = getLocalFallback();
    const index = local.decisions.findIndex((d) => d.id === id);
    if (index !== -1) {
      local.decisions[index] = { ...local.decisions[index], ...updates };
      saveLocalFallback(local);
      return local.decisions[index];
    }
    throw new Error('Decision not found');
  },

  async createNote(noteData: Partial<Note>): Promise<Note> {
    const newNote: Note = {
      id: `not_${Date.now()}`,
      title: noteData.title || 'Untitled Note',
      content: noteData.content || '',
      category: noteData.category || 'Idea',
      tags: noteData.tags || [],
      authorId: noteData.authorId || 'usr_owner',
      projectId: noteData.projectId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isFavorite: noteData.isFavorite,
    };

    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNote),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API createNote failed:', e);
    }
    const local = getLocalFallback();
    local.notes.unshift(newNote);
    saveLocalFallback(local);
    return newNote;
  },

  async updateNote(id: string, updates: Partial<Note>): Promise<Note> {
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API updateNote failed:', e);
    }
    const local = getLocalFallback();
    const index = local.notes.findIndex((n) => n.id === id);
    if (index !== -1) {
      local.notes[index] = {
        ...local.notes[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      saveLocalFallback(local);
      return local.notes[index];
    }
    throw new Error('Note not found');
  },

  async deleteNote(id: string): Promise<void> {
    try {
      await fetch(`/api/notes/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('API deleteNote failed:', e);
    }
    const local = getLocalFallback();
    local.notes = local.notes.filter((n) => n.id !== id);
    saveLocalFallback(local);
  },

  async addComment(
    targetType: 'task' | 'project' | 'meeting' | 'decision',
    targetId: string,
    content: string,
    author: User,
    targetTitle?: string
  ): Promise<Comment> {
    const newComment: Comment = {
      id: `com_${Date.now()}`,
      targetType,
      targetId,
      authorId: author.id,
      authorName: author.name,
      authorAvatar: author.avatar,
      content,
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newComment, targetTitle }),
      });
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (e) {
      console.warn('API addComment failed, storing locally:', e);
    }

    const local = getLocalFallback();
    local.comments.push(newComment);
    saveLocalFallback(local);
    return newComment;
  },

  async deleteComment(id: string): Promise<void> {
    try {
      await fetch(`/api/comments/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('API deleteComment failed:', e);
    }
    const local = getLocalFallback();
    local.comments = local.comments.filter((c) => c.id !== id);
    saveLocalFallback(local);
  },

  async markNotificationRead(id: string): Promise<void> {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    } catch (e) {
      console.warn('API markNotificationRead failed:', e);
    }
    const local = getLocalFallback();
    const n = local.notifications.find((item) => item.id === id);
    if (n) n.isRead = true;
    saveLocalFallback(local);
  },

  async markAllNotificationsRead(userId: string): Promise<void> {
    try {
      await fetch('/api/notifications/read-all', { method: 'POST' });
    } catch (e) {
      console.warn('API markAllNotificationsRead failed:', e);
    }
    const local = getLocalFallback();
    local.notifications.forEach((item) => {
      if (item.recipientId === userId) item.isRead = true;
    });
    saveLocalFallback(local);
  },
};
