import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Plus,
  Bell,
  Check,
  Calendar,
  CheckSquare,
  AlertCircle,
  MessageSquare,
  ChevronDown,
  Sun,
  Moon,
  Monitor,
  LogOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const {
    currentUser,
    users,
    switchUser,
    logout,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    openQuickAdd,
    setIsGlobalSearchOpen,
    openTask,
    openMeeting,
    theme,
    setTheme,
  } = useApp();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut for Cmd+K
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen(true);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsGlobalSearchOpen]);

  // Current user's notifications
  const userNotifs = notifications.filter(
    (n) => n.recipientId === currentUser.id
  );
  const unreadCount = userNotifs.filter((n) => !n.isRead).length;

  const handleNotificationClick = (notif: (typeof notifications)[0]) => {
    markNotificationRead(notif.id);
    setIsNotifOpen(false);
    if (notif.targetType === 'task') {
      openTask(notif.targetId);
    } else if (notif.targetType === 'meeting') {
      openMeeting(notif.targetId);
    }
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'task_assigned':
      case 'task_review':
        return <CheckSquare className="w-3.5 h-3.5 text-blue-500 shrink-0" />;
      case 'task_overdue':
        return <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />;
      case 'meeting_invite':
        return <Calendar className="w-3.5 h-3.5 text-emerald-500 shrink-0" />;
      default:
        return <MessageSquare className="w-3.5 h-3.5 text-neutral-500 shrink-0" />;
    }
  };

  return (
    <header className="h-14 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-4 md:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Zone 1: Mobile Toggle & Search Launcher */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-1.5 rounded-md text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          onClick={() => setIsGlobalSearchOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-neutral-100/80 dark:bg-neutral-800/80 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 rounded-md text-xs transition-colors w-44 md:w-72 justify-between"
        >
          <div className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Search tasks, notes, projects...</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-neutral-400 bg-white dark:bg-neutral-700/60 border border-neutral-200 dark:border-neutral-600 rounded">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Zone 2 & 3: Actions, Quick Add, Notifications, Profile Switcher */}
      <div className="flex items-center gap-2">
        {/* Quick Add Button */}
        <button
          onClick={() => openQuickAdd()}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-md text-xs font-medium transition-colors shadow-2xs whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Quick Add</span>
        </button>

        {/* Theme Toggle Button */}
        <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 rounded-md p-0.5">
          <button
            onClick={() => setTheme('light')}
            className={`p-1.5 rounded text-neutral-500 ${
              theme === 'light'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs'
                : 'hover:text-neutral-900 dark:hover:text-white'
            }`}
            title="Light mode"
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`p-1.5 rounded text-neutral-500 ${
              theme === 'dark'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs'
                : 'hover:text-neutral-900 dark:hover:text-white'
            }`}
            title="Dark mode"
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setTheme('system')}
            className={`p-1.5 rounded text-neutral-500 ${
              theme === 'system'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs'
                : 'hover:text-neutral-900 dark:hover:text-white'
            }`}
            title="System theme"
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 rounded-md text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-neutral-900" />
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-neutral-900 rounded-lg shadow-xl border border-neutral-200 dark:border-neutral-800 z-50 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="text-[11px] font-mono tabular-nums text-neutral-500">
                      ({unreadCount} new)
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[11px] text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800/60">
                {userNotifs.length === 0 ? (
                  <div className="py-8 text-center text-xs text-neutral-400">
                    No notifications right now
                  </div>
                ) : (
                  userNotifs.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`p-3 text-left flex gap-3 cursor-pointer transition-colors ${
                        notif.isRead
                          ? 'hover:bg-neutral-50 dark:hover:bg-neutral-800/40 opacity-75'
                          : 'bg-neutral-50/70 dark:bg-neutral-800/40 hover:bg-neutral-100/70 dark:hover:bg-neutral-800/80'
                      }`}
                    >
                      <div className="mt-0.5">{getNotifIcon(notif.type)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium text-neutral-900 dark:text-white flex items-center justify-between">
                          <span className="truncate">{notif.title}</span>
                          {!notif.isRead && (
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 ml-2" />
                          )}
                        </div>
                        <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-0.5 line-clamp-2">
                          {notif.message}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Switcher Menu */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2 p-1.5 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left"
          >
            <img
              src={
                currentUser.avatar ||
                '/src/assets/images/avatar_owner_alex_1790342303387.jpg'
              }
              alt={currentUser.name || 'User'}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover border border-neutral-200 dark:border-neutral-700"
            />
            <div className="hidden lg:block text-left">
              <div className="text-xs font-medium text-neutral-900 dark:text-white leading-tight">
                {currentUser.name || 'Account'}
              </div>
              <div className="text-[10px] text-neutral-500 uppercase font-mono">
                {currentUser.role || 'Member'}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-neutral-900 rounded-lg shadow-xl border border-neutral-200 dark:border-neutral-800 z-50 p-2">
              <div className="px-2 py-1.5 border-b border-neutral-100 dark:border-neutral-800 mb-1">
                <div className="text-xs font-semibold text-neutral-900 dark:text-white">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-neutral-500">{currentUser.email}</div>
                <div className="text-[10px] text-neutral-400 uppercase font-mono mt-0.5">
                  Role: {currentUser.role}
                </div>
              </div>

              <div className="p-1 border-b border-neutral-100 dark:border-neutral-800 mb-1">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out (Keluar)</span>
                </button>
              </div>

              <div className="px-2 py-1 text-[10px] uppercase font-mono text-neutral-400">
                Switch Active Member
              </div>
              <div className="space-y-0.5">
                {users.map((u) => {
                  const isCurrent = u.id === currentUser.id;
                  return (
                    <button
                      key={u.id}
                      onClick={() => {
                        switchUser(u.id);
                        setIsProfileOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-xs transition-colors ${
                        isCurrent
                          ? 'bg-neutral-100 dark:bg-neutral-800 font-medium text-neutral-900 dark:text-white'
                          : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <img
                          src={u.avatar}
                          alt={u.name}
                          referrerPolicy="no-referrer"
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        <div className="text-left truncate">
                          <div className="truncate">{u.name}</div>
                          <div className="text-[10px] text-neutral-400 capitalize">
                            {u.role}
                          </div>
                        </div>
                      </div>
                      {isCurrent && <Check className="w-3.5 h-3.5 text-neutral-700 dark:text-neutral-300" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
