import React from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  UserCheck,
  SendHorizontal,
  Calendar,
  Video,
  FolderGit2,
  FileText,
  Scale,
  Users,
  Activity as ActivityIcon,
  Settings,
  X,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { useApp, NavigationTab } from '../../context/AppContext';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  mobileOpen,
  onCloseMobile,
}) => {
  const {
    currentTab,
    setCurrentTab,
    currentUser,
    tasks,
    meetings,
    openMember,
  } = useApp();

  // Metrics for quiet badges
  const myTasksCount = tasks.filter(
    (t) => t.assigneeId === currentUser.id && t.status !== 'done' && t.status !== 'cancelled'
  ).length;

  const delegatedWaitingReview = tasks.filter(
    (t) => t.creatorId === currentUser.id && t.status === 'review'
  ).length;

  const todayStr = '2026-09-25';
  const todayMeetingsCount = meetings.filter((m) => m.date === todayStr).length;

  const overdueCount = tasks.filter(
    (t) => t.dueDate < todayStr && t.status !== 'done' && t.status !== 'cancelled'
  ).length;

  const navItems: {
    id: NavigationTab;
    label: string;
    icon: React.ElementType;
    badge?: number;
    badgeColor?: string;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'tasks',
      label: 'Tasks',
      icon: CheckSquare,
      badge: overdueCount > 0 ? overdueCount : undefined,
      badgeColor: 'text-rose-600 dark:text-rose-400 font-semibold',
    },
    {
      id: 'my-tasks',
      label: 'My Tasks',
      icon: UserCheck,
      badge: myTasksCount > 0 ? myTasksCount : undefined,
    },
    {
      id: 'delegation',
      label: 'Delegation',
      icon: SendHorizontal,
      badge: delegatedWaitingReview > 0 ? delegatedWaitingReview : undefined,
      badgeColor: 'text-amber-600 dark:text-amber-400 font-semibold',
    },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    {
      id: 'meetings',
      label: 'Meetings',
      icon: Video,
      badge: todayMeetingsCount > 0 ? todayMeetingsCount : undefined,
    },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'decisions', label: 'Decision Log', icon: Scale },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'activity', label: 'Activity', icon: ActivityIcon },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (tab: NavigationTab) => {
    setCurrentTab(tab);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-neutral-950/60 z-40 md:hidden backdrop-blur-xs transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-14 px-5 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center font-bold text-sm tracking-tight">
              CC
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-white leading-none">
                CommandCenter
              </span>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                Internal Ops Hub
              </span>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="md:hidden text-neutral-500 hover:text-neutral-900 dark:hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          <div className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Workspaces
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-950 dark:text-white font-semibold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-neutral-900 dark:text-neutral-100'
                        : 'text-neutral-400 dark:text-neutral-500'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`text-[11px] font-mono tabular-nums px-1.5 py-0.2 rounded ${
                      item.badgeColor ||
                      'text-neutral-600 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* User Card & Active Role Preview */}
        {currentUser.name && (
          <div className="p-3 border-t border-neutral-200 dark:border-neutral-800">
            <button
              onClick={() => currentUser.id && openMember(currentUser.id)}
              className="w-full flex items-center justify-between p-2 rounded-md hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition-colors text-left group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={
                    currentUser.avatar ||
                    '/src/assets/images/avatar_owner_alex_1790342303387.jpg'
                  }
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-neutral-200 dark:border-neutral-700 shrink-0"
                />
                <div className="truncate">
                  <div className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-neutral-400" />
                    <span className="uppercase font-mono text-[10px] tracking-wide">
                      {currentUser.role}
                    </span>
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-700 dark:group-hover:text-neutral-200 transition-colors" />
            </button>
          </div>
        )}
      </aside>
    </>
  );
};
