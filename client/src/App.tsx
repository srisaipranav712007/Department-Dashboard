import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FilterProvider } from './context/FilterContext';
import { SocketProvider } from './context/SocketContext';

// Layout Components
import { TopHeader } from './components/layout/TopHeader';
import { Sidebar } from './components/layout/Sidebar';

// Pages
import { DashboardPage } from './pages/DashboardPage';
import { FacultyPage } from './pages/FacultyPage';
import { StudentsPage } from './pages/StudentsPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { PublicationsPage } from './pages/PublicationsPage';
import { ResearchPage } from './pages/ResearchPage';
import { PlacementsPage } from './pages/PlacementsPage';
import { LaboratoriesPage } from './pages/LaboratoriesPage';
import { EventsPage } from './pages/EventsPage';
import { AccreditationPage } from './pages/AccreditationPage';
import { KpiPage } from './pages/KpiPage';
import { ReportsPage } from './pages/ReportsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';

import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 15, // 15 seconds
    },
  },
});

const CollegeBanner: React.FC = () => (
  <div className="fixed top-0 left-0 right-0 z-50 w-full bg-white shadow-md border-b border-slate-200 h-[96px] flex items-center justify-center overflow-hidden px-4 py-1.5">
    <img
      src="/college-logo.png"
      alt="Vaagdevi College of Engineering"
      className="h-full w-auto max-w-full object-contain"
    />
  </div>
);

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col" style={{ paddingTop: '96px' }}>
      <CollegeBanner />
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          isSidebarCollapsed ? 'md:pl-20' : 'md:pl-64'
        }`}
      >
        <TopHeader
          onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            Initializing CSM MANAGEMENT...
          </p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} />

      <Route
        path="/"
        element={
          <Layout>
            <DashboardPage />
          </Layout>
        }
      />
      <Route
        path="/faculty"
        element={
          <Layout>
            <FacultyPage />
          </Layout>
        }
      />
      <Route
        path="/students"
        element={
          <Layout>
            <StudentsPage />
          </Layout>
        }
      />
      <Route
        path="/achievements"
        element={
          <Layout>
            <AchievementsPage />
          </Layout>
        }
      />
      <Route
        path="/publications"
        element={
          <Layout>
            <PublicationsPage />
          </Layout>
        }
      />
      <Route
        path="/research"
        element={
          <Layout>
            <ResearchPage />
          </Layout>
        }
      />
      <Route
        path="/placements"
        element={
          <Layout>
            <PlacementsPage />
          </Layout>
        }
      />
      <Route
        path="/laboratories"
        element={
          <Layout>
            <LaboratoriesPage />
          </Layout>
        }
      />
      <Route
        path="/events"
        element={
          <Layout>
            <EventsPage />
          </Layout>
        }
      />
      <Route
        path="/accreditation"
        element={
          <Layout>
            <AccreditationPage />
          </Layout>
        }
      />
      <Route
        path="/kpi-monitoring"
        element={
          <Layout>
            <KpiPage />
          </Layout>
        }
      />
      <Route
        path="/reports"
        element={
          <Layout>
            <ReportsPage />
          </Layout>
        }
      />
      <Route
        path="/notifications"
        element={
          <Layout>
            <NotificationsPage />
          </Layout>
        }
      />
      <Route
        path="/audit-logs"
        element={
          <Layout>
            <AuditLogsPage />
          </Layout>
        }
      />

      <Route
        path="/settings"
        element={
          <Layout>
            <SettingsPage />
          </Layout>
        }
      />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <FilterProvider>
            <SocketProvider>
              <BrowserRouter>
                <AppContent />
              </BrowserRouter>
            </SocketProvider>
          </FilterProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
