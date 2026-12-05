// src/App.jsx
import { useState } from 'react';
import AuthGate from './components/AuthGate.jsx';
import Dashboard from './components/Dashboard.jsx';
import IdeasPage from './components/IdeasPage.jsx';
import ProjectsPage from './components/ProjectsPage.jsx';
import Settings from './components/Settings.jsx';
import Sidebar from './components/Sidebar.jsx';
import TasksPage from './components/TasksPage.jsx';
import Spinner from './components/ui/Spinner.jsx';
import { AuthProvider, useAuthContext } from './context/AuthContext.jsx';

function AppShell() {
  const { user, loading } = useAuthContext();
  const [page, setPage]   = useState('dashboard');

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <Spinner size={32} />
    </div>
  );

  if (!user) return <AuthGate />;

  const pages = {
    dashboard: <Dashboard onNavigate={setPage} />,
    ideas:     <IdeasPage />,
    projects:  <ProjectsPage />,
    tasks:     <TasksPage />,
    settings:  <Settings />,
  };

  return (
    <div className="app-container">
      <Sidebar activePage={page} onNavigate={setPage} />
      <main className="app-sidebar-main">
        <div className="app-page-container" key={page}>
          {pages[page] ?? <Dashboard onNavigate={setPage} />}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
