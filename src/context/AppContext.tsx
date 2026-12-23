import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import {
  Role,
  User,
  Project,
  Task,
  Meeting,
  Decision,
  Note,
  Comment,
  Activity,
  AppNotification,
  RecentlyViewedItem,
} from '../types';
import { dataService } from '../services/dataService';

export type NavigationTab =
  | 'dashboard'
  | 'tasks'
  | 'my-tasks'
  | 'delegation'
  | 'calendar'
  | 'meetings'
  | 'projects'
  | 'notes'
  | 'decisions'
  | 'team'
  | 'activity'
  | 'settings';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface AppContextType {
  currentUser: User;
  users: User[];
  projects: Project[];
  tasks: Task[];
  meetings: Meeting[];
  decisions: Decision[];
  notes: Note[];
  comments: Comment[];
  activities: Activity[];
  notifications: AppNotification[];
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  // Modals & Navigation
  selectedTaskId: string | null;
  openTask: (id: string) => void;
  closeTask: () => void;
  selectedMeetingId: string | null;
  openMeeting: (id: string) => void;
  closeMeeting: () => void;
  selectedProjectId: string | null;
  openProject: (id: string) => void;
  closeProject: () => void;
  selectedMemberId: string | null;
  openMember: (id: string) => void;
  closeMember: () => void;
  isQuickAddOpen: boolean;
  setIsQuickAddOpen: (open: boolean) => void;
  quickAddType?: 'task' | 'project' | 'meeting' | 'note' | 'decision';
  openQuickAdd: (type?: 'task' | 'project' | 'meeting' | 'note' | 'decision') => void;
  isGlobalSearchOpen: boolean;
  setIsGlobalSearchOpen: (open: boolean) => void;
  // Crud actions
  createTask: (data: Partial<Task>) => Promise<Task>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskDone: (id: string) => Promise<void>;
  createProject: (data: Partial<Project>) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<Project>;
  createMeeting: (data: Partial<Meeting>) => Promise<Meeting>;
  updateMeeting: (id: string, updates: Partial<Meeting>) => Promise<Meeting>;
  createDecision: (data: Partial<Decision>) => Promise<Decision>;
  updateDecision: (id: string, updates: Partial<Decision>) => Promise<Decision>;
  createNote: (data: Partial<Note>) => Promise<Note>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<Note>;
  deleteNote: (id: string) => Promise<void>;
  addComment: (
    targetType: 'task' | 'project' | 'meeting' | 'decision',
    targetId: string,
    content: string,
    targetTitle?: string
  ) => Promise<Comment>;
  deleteComment: (id: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  // User switcher & Authentication
  isAuthenticated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    role: Role;
    title?: string;
    department?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  switchUser: (userId: string) => Promise<void>;
  createUser: (userData: Partial<User>) => Promise<User>;
  updateUser: (id: string, updates: Partial<User>) => Promise<User>;
  deleteUser: (id: string) => Promise<void>;
  resetSeedData: () => Promise<void>;
  // UI & Helpers
  recentlyViewed: RecentlyViewedItem[];
  addToRecentlyViewed: (item: {
    id: string;
    type: 'task' | 'project' | 'meeting' | 'note' | 'decision';
    title: string;
  }) => void;
  toasts: ToastItem[];
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  refreshData: () => Promise<void>;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User>({
    id: '',
    name: '',
    email: '',
    role: 'owner',
    title: 'Workspace Owner',
    avatar: '/src/assets/images/avatar_owner_alex_1790342303387.jpg',
    status: 'active',
    department: 'Management',
  });
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<
    'task' | 'project' | 'meeting' | 'note' | 'decision' | undefined
  >(undefined);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);

  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [theme, setThemeState] = useState<'light' | 'dark' | 'system'>(() => {
    return (localStorage.getItem('cc_theme') as any) || 'system';
  });

  const showToast = useCallback(
    (message: string, type: 'success' | 'info' | 'error' = 'success') => {
      const id = `t_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    },
    []
  );

  const applyTheme = useCallback((targetTheme: 'light' | 'dark' | 'system') => {
    const root = document.documentElement;
    if (
      targetTheme === 'dark' ||
      (targetTheme === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches)
    ) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, []);

  const setTheme = (t: 'light' | 'dark' | 'system') => {
    setThemeState(t);
    localStorage.setItem('cc_theme', t);
    applyTheme(t);
  };

  useEffect(() => {
    applyTheme(theme);
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = () => {
      if (theme === 'system') applyTheme('system');
    };
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [theme, applyTheme]);

  const loadData = useCallback(async () => {
    try {
      const data = await dataService.getBootstrap();
      const userList = data.users || [];
      setUsers(userList);
      setProjects(data.projects || []);
      setTasks(data.tasks || []);
      setMeetings(data.meetings || []);
      setDecisions(data.decisions || []);
      setNotes(data.notes || []);
      setComments(data.comments || []);
      setActivities(data.activities || []);
      setNotifications(data.notifications || []);

      const savedUserId = localStorage.getItem('cc_auth_user_id');
      const isAuthSaved = localStorage.getItem('cc_auth') === 'true';

      if (userList.length === 0) {
        setIsAuthenticated(false);
      } else {
        const matched =
          userList.find((u) => u.id === savedUserId) ||
          userList.find((u) => u.id === data.currentUserId);

        if (matched && isAuthSaved) {
          setCurrentUser(matched);
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      }
    } catch (e) {
      console.error('Failed to load data:', e);
      showToast('Gagal memuat data, menggunakan mode offline', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refreshData = async () => {
    await loadData();
  };

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return (
      localStorage.getItem('cc_auth') === 'true' &&
      !!localStorage.getItem('cc_auth_user_id')
    );
  });

  const login = async (credentials: { email: string; password: string }) => {
    const user = await dataService.login(credentials);
    setCurrentUser(user);
    setIsAuthenticated(true);
    localStorage.setItem('cc_auth', 'true');
    localStorage.setItem('cc_auth_user_id', user.id);
    showToast(`Selamat datang kembali, ${user.name}!`, 'success');
    refreshData();
  };

  const register = async (data: {
    name: string;
    email: string;
    password: string;
    role: any;
    title?: string;
    department?: string;
  }) => {
    const user = await dataService.register(data);
    setUsers((prev) => [...prev, user]);
    setCurrentUser(user);
    setIsAuthenticated(true);
    localStorage.setItem('cc_auth', 'true');
    localStorage.setItem('cc_auth_user_id', user.id);
    showToast(`Akun berhasil dibuat. Selamat datang, ${user.name}!`, 'success');
    refreshData();
  };

  const logout = async () => {
    await dataService.logout();
    setIsAuthenticated(false);
    localStorage.setItem('cc_auth', 'false');
    localStorage.removeItem('cc_auth_user_id');
    showToast('Anda telah keluar (signed out).', 'info');
  };

  const createUser = async (userData: Partial<User>): Promise<User> => {
    const newUser = await dataService.createUser(userData);
    setUsers((prev) => [...prev, newUser]);
    showToast(`Anggota baru ${newUser.name} berhasil ditambahkan.`, 'success');
    refreshData();
    return newUser;
  };

  const updateUser = async (id: string, updates: Partial<User>): Promise<User> => {
    const updated = await dataService.updateUser(id, updates);
    setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
    if (currentUser.id === id) {
      setCurrentUser(updated);
    }
    showToast(`Profil ${updated.name} berhasil diperbarui.`, 'success');
    refreshData();
    return updated;
  };

  const switchUser = async (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    await dataService.switchUser(userId);
    setCurrentUser(target);
    showToast(`Beralih ke profil: ${target.name} (${target.role.toUpperCase()})`, 'info');
  };

  const deleteUser = async (id: string): Promise<void> => {
    await dataService.deleteUser(id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
    showToast('Anggota tim berhasil dihapus.', 'info');
    refreshData();
  };

  const resetSeedData = async () => {
    setIsLoading(true);
    await dataService.resetSeed();
    await loadData();
    showToast('Data berhasil di-reset ke nilai bawaan', 'success');
  };

  const addToRecentlyViewed = useCallback(
    (item: {
      id: string;
      type: 'task' | 'project' | 'meeting' | 'note' | 'decision';
      title: string;
    }) => {
      setRecentlyViewed((prev) => {
        const filtered = prev.filter((p) => p.id !== item.id);
        return [
          { ...item, viewedAt: new Date().toISOString() },
          ...filtered,
        ].slice(0, 8);
      });
    },
    []
  );

  const openTask = (id: string) => {
    setSelectedTaskId(id);
    const t = tasks.find((item) => item.id === id);
    if (t) addToRecentlyViewed({ id: t.id, type: 'task', title: t.title });
  };
  const closeTask = () => setSelectedTaskId(null);

  const openMeeting = (id: string) => {
    setSelectedMeetingId(id);
    const m = meetings.find((item) => item.id === id);
    if (m) addToRecentlyViewed({ id: m.id, type: 'meeting', title: m.title });
  };
  const closeMeeting = () => setSelectedMeetingId(null);

  const openProject = (id: string) => {
    setSelectedProjectId(id);
    const p = projects.find((item) => item.id === id);
    if (p) addToRecentlyViewed({ id: p.id, type: 'project', title: p.name });
  };
  const closeProject = () => setSelectedProjectId(null);

  const openMember = (id: string) => setSelectedMemberId(id);
  const closeMember = () => setSelectedMemberId(null);

  const openQuickAdd = (type?: 'task' | 'project' | 'meeting' | 'note' | 'decision') => {
    setQuickAddType(type);
    setIsQuickAddOpen(true);
  };

  // Task Handlers
  const createTask = async (data: Partial<Task>): Promise<Task> => {
    const task = await dataService.createTask({
      ...data,
      creatorId: currentUser.id,
    });
    setTasks((prev) => [task, ...prev]);
    showToast('Tugas berhasil dibuat', 'success');
    refreshData();
    return task;
  };

  const updateTask = async (id: string, updates: Partial<Task>): Promise<Task> => {
    const updated = await dataService.updateTask(id, updates);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    showToast('Tugas berhasil diperbarui', 'success');
    refreshData();
    return updated;
  };

  const deleteTask = async (id: string): Promise<void> => {
    await dataService.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (selectedTaskId === id) setSelectedTaskId(null);
    showToast('Tugas dihapus', 'info');
    refreshData();
  };

  const toggleTaskDone = async (id: string): Promise<void> => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    const newProgress = newStatus === 'done' ? 100 : 0;
    await updateTask(id, { status: newStatus, progress: newProgress });
  };

  // Project Handlers
  const createProject = async (data: Partial<Project>): Promise<Project> => {
    const proj = await dataService.createProject({
      ...data,
      ownerId: currentUser.id,
    });
    setProjects((prev) => [proj, ...prev]);
    showToast('Proyek berhasil dibuat', 'success');
    refreshData();
    return proj;
  };

  const updateProject = async (id: string, updates: Partial<Project>): Promise<Project> => {
    const updated = await dataService.updateProject(id, updates);
    setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
    showToast('Proyek diperbarui', 'success');
    refreshData();
    return updated;
  };

  // Meeting Handlers
  const createMeeting = async (data: Partial<Meeting>): Promise<Meeting> => {
    const mtg = await dataService.createMeeting(data);
    setMeetings((prev) => [mtg, ...prev]);
    showToast('Meeting berhasil dijadwalkan', 'success');
    refreshData();
    return mtg;
  };

  const updateMeeting = async (id: string, updates: Partial<Meeting>): Promise<Meeting> => {
    const updated = await dataService.updateMeeting(id, updates);
    setMeetings((prev) => prev.map((m) => (m.id === id ? updated : m)));
    showToast('Meeting diperbarui', 'success');
    refreshData();
    return updated;
  };

  // Decision Handlers
  const createDecision = async (data: Partial<Decision>): Promise<Decision> => {
    const dec = await dataService.createDecision({
      ...data,
      makerId: currentUser.id,
    });
    setDecisions((prev) => [dec, ...prev]);
    showToast('Keputusan bisnis dicatat di Decision Log', 'success');
    refreshData();
    return dec;
  };

  const updateDecision = async (id: string, updates: Partial<Decision>): Promise<Decision> => {
    const updated = await dataService.updateDecision(id, updates);
    setDecisions((prev) => prev.map((d) => (d.id === id ? updated : d)));
    showToast('Keputusan diperbarui', 'success');
    refreshData();
    return updated;
  };

  // Note Handlers
  const createNote = async (data: Partial<Note>): Promise<Note> => {
    const not = await dataService.createNote({
      ...data,
      authorId: currentUser.id,
    });
    setNotes((prev) => [not, ...prev]);
    showToast('Catatan disimpan', 'success');
    refreshData();
    return not;
  };

  const updateNote = async (id: string, updates: Partial<Note>): Promise<Note> => {
    const updated = await dataService.updateNote(id, updates);
    setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
    showToast('Catatan diperbarui', 'success');
    refreshData();
    return updated;
  };

  const deleteNote = async (id: string): Promise<void> => {
    await dataService.deleteNote(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
    showToast('Catatan dihapus', 'info');
    refreshData();
  };

  // Comment Handlers
  const addComment = async (
    targetType: 'task' | 'project' | 'meeting' | 'decision',
    targetId: string,
    content: string,
    targetTitle?: string
  ): Promise<Comment> => {
    const c = await dataService.addComment(
      targetType,
      targetId,
      content,
      currentUser,
      targetTitle
    );
    setComments((prev) => [...prev, c]);
    showToast('Komentar berhasil dikirim', 'success');
    refreshData();
    return c;
  };

  const deleteComment = async (id: string): Promise<void> => {
    await dataService.deleteComment(id);
    setComments((prev) => prev.filter((c) => c.id !== id));
    showToast('Komentar dihapus', 'info');
    refreshData();
  };

  // Notifications
  const markNotificationRead = async (id: string): Promise<void> => {
    await dataService.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsRead = async (): Promise<void> => {
    await dataService.markAllNotificationsRead(currentUser.id);
    setNotifications((prev) =>
      prev.map((n) => (n.recipientId === currentUser.id ? { ...n, isRead: true } : n))
    );
    showToast('Semua notifikasi ditandai dibaca', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        projects,
        tasks,
        meetings,
        decisions,
        notes,
        comments,
        activities,
        notifications,
        currentTab,
        setCurrentTab,
        selectedTaskId,
        openTask,
        closeTask,
        selectedMeetingId,
        openMeeting,
        closeMeeting,
        selectedProjectId,
        openProject,
        closeProject,
        selectedMemberId,
        openMember,
        closeMember,
        isQuickAddOpen,
        setIsQuickAddOpen,
        quickAddType,
        openQuickAdd,
        isGlobalSearchOpen,
        setIsGlobalSearchOpen,
        createTask,
        updateTask,
        deleteTask,
        toggleTaskDone,
        createProject,
        updateProject,
        createMeeting,
        updateMeeting,
        createDecision,
        updateDecision,
        createNote,
        updateNote,
        deleteNote,
        addComment,
        deleteComment,
        markNotificationRead,
        markAllNotificationsRead,
        isAuthenticated,
        login,
        register,
        logout,
        createUser,
        updateUser,
        deleteUser,
        switchUser,
        resetSeedData,
        recentlyViewed,
        addToRecentlyViewed,
        toasts,
        showToast,
        theme,
        setTheme,
        refreshData,
        isLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
