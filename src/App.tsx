import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { RecentlyViewedBar } from './components/layout/RecentlyViewedBar';
import { ToastContainer } from './components/common/Toast';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { QuickAddModal } from './components/common/QuickAddModal';
import { TaskDetailModal } from './components/tasks/TaskDetailModal';
import { MeetingDetailModal } from './components/meetings/MeetingDetailModal';
import { ProjectDetailModal } from './components/projects/ProjectDetailModal';
import { MemberDetailModal } from './components/team/MemberDetailModal';
import { AuthScreen } from './components/auth/AuthScreen';

// Pages
import { DashboardPage } from './pages/DashboardPage';
import { TasksPage } from './pages/TasksPage';
import { MyTasksPage } from './pages/MyTasksPage';
import { DelegationPage } from './pages/DelegationPage';
import { CalendarPage } from './pages/CalendarPage';
import { MeetingsPage } from './pages/MeetingsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { NotesPage } from './pages/NotesPage';
import { DecisionsPage } from './pages/DecisionsPage';
import { TeamPage } from './pages/TeamPage';
import { ActivityPage } from './pages/ActivityPage';
import { SettingsPage } from './pages/SettingsPage';

const AppContent: React.FC = () => {
  const { currentTab, isLoading, isAuthenticated } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!isAuthenticated) {
    return (
      <>
        <AuthScreen />
        <ToastContainer />
      </>
    );
  }

  const renderCurrentPage = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'tasks':
        return <TasksPage />;
      case 'my-tasks':
        return <MyTasksPage />;
      case 'delegation':
        return <DelegationPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'meetings':
        return <MeetingsPage />;
      case 'projects':
        return <ProjectsPage />;
      case 'notes':
        return <NotesPage />;
      case 'decisions':
        return <DecisionsPage />;
      case 'team':
        return <TeamPage />;
      case 'activity':
        return <ActivityPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main App Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <RecentlyViewedBar />

        {/* Dynamic Page Viewport */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span className="w-2 h-2 rounded-full bg-neutral-400 animate-ping" />
                <span>Loading Command Center...</span>
              </div>
            </div>
          ) : (
            renderCurrentPage()
          )}
        </main>
      </div>

      {/* Global Modals */}
      <TaskDetailModal />
      <MeetingDetailModal />
      <ProjectDetailModal />
      <MemberDetailModal />
      <QuickAddModal />
      <GlobalSearchModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
