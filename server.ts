import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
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
} from './src/data/seedData';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json());

// In-memory & JSON file persistence
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface DatabaseSchema {
  currentUserId: string;
  users: typeof SEED_USERS;
  projects: typeof SEED_PROJECTS;
  tasks: typeof SEED_TASKS;
  meetings: typeof SEED_MEETINGS;
  decisions: typeof SEED_DECISIONS;
  notes: typeof SEED_NOTES;
  comments: typeof SEED_COMMENTS;
  activities: typeof SEED_ACTIVITIES;
  notifications: typeof SEED_NOTIFICATIONS;
}

function getDefaultData(): DatabaseSchema {
  return {
    currentUserId: '',
    users: [],
    projects: [],
    tasks: [],
    meetings: [],
    decisions: [],
    notes: [],
    comments: [],
    activities: [],
    notifications: [],
  };
}

let db: DatabaseSchema = getDefaultData();

function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      db = JSON.parse(content);
    } else {
      saveDb();
    }
  } catch (err) {
    console.error('Failed to load DB file, using memory seed:', err);
    db = getDefaultData();
  }
}

function saveDb() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save DB file:', err);
  }
}

loadDb();

// Helper to log activities
function logActivity(
  actorId: string,
  action: any,
  targetType: any,
  targetId: string,
  targetTitle: string,
  details?: string,
  projectId?: string
) {
  const actor = db.users.find((u) => u.id === actorId);
  const newActivity = {
    id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    actorId: actor?.id || actorId || 'usr_system',
    actorName: actor?.name || 'System',
    actorAvatar: actor?.avatar || '/src/assets/images/avatar_owner_alex_1790342303387.jpg',
    action,
    targetType,
    targetId,
    targetTitle,
    timestamp: new Date().toISOString(),
    details,
    projectId,
  };
  db.activities.unshift(newActivity);
  if (db.activities.length > 100) {
    db.activities = db.activities.slice(0, 100);
  }
}

// REST API Endpoints
app.get('/api/bootstrap', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: db,
  });
});

app.post('/api/reset-seed', (_req: Request, res: Response) => {
  db = getDefaultData();
  saveDb();
  res.json({ success: true, message: 'Database reset to default seed data' });
});

// Auth & User Management Endpoints
app.post('/api/auth/register', (req: Request, res: Response) => {
  const { name, email, password, role = 'member', title = 'Team Member', department = 'General' } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'Email already registered. Please sign in.' });
  }

  // Pre-configured avatar or dynamic avatar URL
  const defaultAvatars = [
    '/src/assets/images/avatar_owner_alex_1790342303387.jpg',
    '/src/assets/images/avatar_manager_sarah_1790342314339.jpg',
    '/src/assets/images/avatar_dev_budi_1790342326194.jpg',
    '/src/assets/images/avatar_marketing_maya_1790342337402.jpg',
  ];
  const chosenAvatar =
    req.body.avatar || defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)];

  const newUser = {
    id: `usr_${Date.now()}`,
    name,
    email: email.toLowerCase(),
    password,
    role: role as 'owner' | 'manager' | 'member',
    title,
    avatar: chosenAvatar,
    status: 'active' as const,
    department,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  db.currentUserId = newUser.id;

  logActivity(
    newUser.id,
    'task_created',
    'project',
    newUser.id,
    newUser.name,
    `Anggota baru mendaftar dengan role ${newUser.role.toUpperCase()}`
  );

  saveDb();
  res.status(201).json({
    success: true,
    user: newUser,
    message: 'Registration successful',
  });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  if (!user) {
    return res.status(401).json({ error: 'User not found with this email' });
  }

  // Verify password (supports default seed password fallback)
  if (user.password && user.password !== password) {
    return res.status(401).json({ error: 'Incorrect password' });
  }

  db.currentUserId = user.id;
  saveDb();

  res.json({
    success: true,
    user,
    message: 'Login successful',
  });
});

app.post('/api/auth/logout', (_req: Request, res: Response) => {
  // Reset or clear current user
  res.json({ success: true, message: 'Logged out successfully' });
});

// Dynamic Team Users CRUD
app.get('/api/users', (_req: Request, res: Response) => {
  res.json({ success: true, data: db.users });
});

app.post('/api/users', (req: Request, res: Response) => {
  const { name, email, role = 'member', title = 'Team Member', department = 'General' } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'Email already exists' });
  }

  const defaultAvatars = [
    '/src/assets/images/avatar_owner_alex_1790342303387.jpg',
    '/src/assets/images/avatar_manager_sarah_1790342314339.jpg',
    '/src/assets/images/avatar_dev_budi_1790342326194.jpg',
    '/src/assets/images/avatar_marketing_maya_1790342337402.jpg',
  ];
  const chosenAvatar =
    req.body.avatar || defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)];

  const newUser = {
    id: `usr_${Date.now()}`,
    name,
    email: email.toLowerCase(),
    password: req.body.password || 'password123',
    role: role as 'owner' | 'manager' | 'member',
    title,
    avatar: chosenAvatar,
    status: 'active' as const,
    department,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  saveDb();
  res.status(201).json({ success: true, data: newUser });
});

app.patch('/api/users/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = db.users.findIndex((u) => u.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  db.users[index] = {
    ...db.users[index],
    ...req.body,
  };

  saveDb();
  res.json({ success: true, data: db.users[index] });
});

app.delete('/api/users/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  if (id === db.currentUserId) {
    return res.status(400).json({ error: 'Cannot delete current active user' });
  }
  const index = db.users.findIndex((u) => u.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  const deleted = db.users.splice(index, 1)[0];
  saveDb();
  res.json({ success: true, data: deleted });
});

app.post('/api/switch-user', (req: Request, res: Response) => {
  const { userId } = req.body;
  if (!userId || !db.users.find((u) => u.id === userId)) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }
  db.currentUserId = userId;
  saveDb();
  res.json({ success: true, currentUserId: userId });
});

// Tasks
app.get('/api/tasks', (_req: Request, res: Response) => {
  res.json({ success: true, data: db.tasks });
});

app.post('/api/tasks', (req: Request, res: Response) => {
  const newTask = {
    ...req.body,
    id: `tsk_${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    progress: req.body.progress ?? 0,
    checklist: req.body.checklist ?? [],
    tags: req.body.tags ?? [],
  };
  db.tasks.unshift(newTask);

  logActivity(
    newTask.creatorId || db.currentUserId,
    'task_created',
    'task',
    newTask.id,
    newTask.title,
    `Tugas dibuat dengan prioritas ${newTask.priority}`,
    newTask.projectId
  );

  // If assigned to someone else, generate notification
  if (newTask.assigneeId && newTask.assigneeId !== newTask.creatorId) {
    db.notifications.unshift({
      id: `notif_${Date.now()}`,
      recipientId: newTask.assigneeId,
      title: 'Tugas Baru Didelegasikan',
      message: `Anda ditugaskan mengerjakan "${newTask.title}" dengan deadline ${newTask.dueDate}`,
      type: 'task_assigned',
      targetType: 'task',
      targetId: newTask.id,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  }

  saveDb();
  res.status(201).json({ success: true, data: newTask });
});

app.patch('/api/tasks/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = db.tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const prev = db.tasks[index];
  const updated = {
    ...prev,
    ...req.body,
    updatedAt: new Date().toISOString(),
  };

  if (req.body.status && req.body.status !== prev.status) {
    if (req.body.status === 'done') {
      updated.progress = 100;
      logActivity(
        db.currentUserId,
        'task_completed',
        'task',
        updated.id,
        updated.title,
        'Tugas diselesaikan',
        updated.projectId
      );
    } else {
      logActivity(
        db.currentUserId,
        'status_changed',
        'task',
        updated.id,
        updated.title,
        `Status diubah ke ${req.body.status}`,
        updated.projectId
      );
    }
  }

  db.tasks[index] = updated;
  saveDb();
  res.json({ success: true, data: updated });
});

app.delete('/api/tasks/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = db.tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  const deleted = db.tasks.splice(index, 1)[0];
  saveDb();
  res.json({ success: true, data: deleted });
});

// Projects
app.get('/api/projects', (_req: Request, res: Response) => {
  res.json({ success: true, data: db.projects });
});

app.post('/api/projects', (req: Request, res: Response) => {
  const newProject = {
    ...req.body,
    id: `proj_${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    memberIds: req.body.memberIds ?? [db.currentUserId],
  };
  db.projects.unshift(newProject);
  logActivity(
    db.currentUserId,
    'project_created',
    'project',
    newProject.id,
    newProject.name,
    'Proyek baru dibuat'
  );
  saveDb();
  res.status(201).json({ success: true, data: newProject });
});

app.patch('/api/projects/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = db.projects.findIndex((p) => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Project not found' });
  }
  db.projects[index] = {
    ...db.projects[index],
    ...req.body,
    updatedAt: new Date().toISOString(),
  };
  saveDb();
  res.json({ success: true, data: db.projects[index] });
});

// Meetings
app.get('/api/meetings', (_req: Request, res: Response) => {
  res.json({ success: true, data: db.meetings });
});

app.post('/api/meetings', (req: Request, res: Response) => {
  const newMeeting = {
    ...req.body,
    id: `mtg_${Date.now()}`,
    createdAt: new Date().toISOString(),
    agenda: req.body.agenda ?? [],
    decisions: req.body.decisions ?? [],
    actionItemTaskIds: req.body.actionItemTaskIds ?? [],
  };
  db.meetings.unshift(newMeeting);

  logActivity(
    db.currentUserId,
    'meeting_scheduled',
    'meeting',
    newMeeting.id,
    newMeeting.title,
    `Meeting dijadwalkan pada ${newMeeting.date} pukul ${newMeeting.startTime}`,
    newMeeting.projectId
  );

  saveDb();
  res.status(201).json({ success: true, data: newMeeting });
});

app.patch('/api/meetings/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = db.meetings.findIndex((m) => m.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Meeting not found' });
  }
  db.meetings[index] = {
    ...db.meetings[index],
    ...req.body,
  };
  saveDb();
  res.json({ success: true, data: db.meetings[index] });
});

// Decisions
app.get('/api/decisions', (_req: Request, res: Response) => {
  res.json({ success: true, data: db.decisions });
});

app.post('/api/decisions', (req: Request, res: Response) => {
  const newDecision = {
    ...req.body,
    id: `dec_${Date.now()}`,
    createdAt: new Date().toISOString(),
    makerId: req.body.makerId || db.currentUserId,
  };
  db.decisions.unshift(newDecision);

  logActivity(
    newDecision.makerId,
    'decision_logged',
    'decision',
    newDecision.id,
    newDecision.title,
    `Keputusan bisnis dicatat: "${newDecision.reason}"`,
    newDecision.projectId
  );

  saveDb();
  res.status(201).json({ success: true, data: newDecision });
});

app.patch('/api/decisions/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = db.decisions.findIndex((d) => d.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Decision not found' });
  }
  db.decisions[index] = {
    ...db.decisions[index],
    ...req.body,
  };
  saveDb();
  res.json({ success: true, data: db.decisions[index] });
});

// Notes
app.get('/api/notes', (_req: Request, res: Response) => {
  res.json({ success: true, data: db.notes });
});

app.post('/api/notes', (req: Request, res: Response) => {
  const newNote = {
    ...req.body,
    id: `not_${Date.now()}`,
    authorId: req.body.authorId || db.currentUserId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: req.body.tags ?? [],
  };
  db.notes.unshift(newNote);
  saveDb();
  res.status(201).json({ success: true, data: newNote });
});

app.patch('/api/notes/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = db.notes.findIndex((n) => n.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Note not found' });
  }
  db.notes[index] = {
    ...db.notes[index],
    ...req.body,
    updatedAt: new Date().toISOString(),
  };
  saveDb();
  res.json({ success: true, data: db.notes[index] });
});

app.delete('/api/notes/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = db.notes.findIndex((n) => n.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Note not found' });
  }
  const deleted = db.notes.splice(index, 1)[0];
  saveDb();
  res.json({ success: true, data: deleted });
});

// Comments
app.get('/api/comments', (req: Request, res: Response) => {
  const { targetType, targetId } = req.query;
  let result = db.comments;
  if (targetType) {
    result = result.filter((c) => c.targetType === targetType);
  }
  if (targetId) {
    result = result.filter((c) => c.targetId === targetId);
  }
  res.json({ success: true, data: result });
});

app.post('/api/comments', (req: Request, res: Response) => {
  const author = db.users.find((u) => u.id === db.currentUserId) || db.users[0];
  const newComment = {
    id: `com_${Date.now()}`,
    targetType: req.body.targetType,
    targetId: req.body.targetId,
    authorId: author.id,
    authorName: author.name,
    authorAvatar: author.avatar,
    content: req.body.content,
    createdAt: new Date().toISOString(),
  };
  db.comments.push(newComment);

  logActivity(
    author.id,
    'comment_added',
    req.body.targetType,
    req.body.targetId,
    req.body.targetTitle || 'Item',
    req.body.content.substring(0, 60)
  );

  saveDb();
  res.status(201).json({ success: true, data: newComment });
});

app.delete('/api/comments/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = db.comments.findIndex((c) => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Comment not found' });
  }
  // Authorization check: only author or owner/manager can delete
  const comment = db.comments[index];
  const currentUser = db.users.find((u) => u.id === db.currentUserId);
  if (
    comment.authorId !== db.currentUserId &&
    currentUser?.role !== 'owner' &&
    currentUser?.role !== 'manager'
  ) {
    return res.status(403).json({ error: 'Unauthorized to delete this comment' });
  }

  const deleted = db.comments.splice(index, 1)[0];
  saveDb();
  res.json({ success: true, data: deleted });
});

// Notifications
app.patch('/api/notifications/:id/read', (req: Request, res: Response) => {
  const { id } = req.params;
  const notif = db.notifications.find((n) => n.id === id);
  if (notif) {
    notif.isRead = true;
    saveDb();
  }
  res.json({ success: true });
});

app.post('/api/notifications/read-all', (_req: Request, res: Response) => {
  db.notifications.forEach((n) => {
    if (n.recipientId === db.currentUserId) {
      n.isRead = true;
    }
  });
  saveDb();
  res.json({ success: true });
});

// Start Server & mount Vite
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer();
