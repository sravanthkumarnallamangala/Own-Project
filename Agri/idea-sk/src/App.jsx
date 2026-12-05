// src/App.jsx
import { useState } from 'react';
import { AuthProvider, useAuthContext } from './context/AuthContext.jsx';
import Sidebar    from './components/Sidebar.jsx';
import Dashboard  from './components/Dashboard.jsx';
import IdeasPage  from './components/IdeasPage.jsx';
import TasksPage  from './components/TasksPage.jsx';
import Terminal   from './components/Terminal.jsx';
import AuthGate   from './components/AuthGate.jsx';
import Spinner    from './components/ui/Spinner.jsx';

function AppShell() {
  const { user, loading } = useAuthContext();
  const [page, setPage]   = useState('dashboard');

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }}>
      <Spinner size={32} />
    </div>
  );

  if (!user) return <AuthGate />;

  const pages = {
    dashboard: <Dashboard onNavigate={setPage} />,
    ideas:     <IdeasPage />,
    tasks:     <TasksPage />,
    terminal:  <Terminal />,
  };

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar activePage={page} onNavigate={setPage} />
      <main style={{
        flex: 1,
        marginLeft: 'var(--sidebar-w)',
        padding: '32px 40px',
        maxWidth: '100%',
        overflow: 'auto',
      }}>
        <div className="fade-in" key={page}>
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
