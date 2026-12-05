import { useEffect, useState } from 'react';
import { useAuthContext } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import Spinner from './ui/Spinner.jsx';

export default function Dashboard({ onNavigate }) {
  const { user, token } = useAuthContext();
  const api = useApi(token);
  const [ideas, setIdeas] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [ideasRes, tasksRes, projectsRes] = await Promise.all([
          api.get('/ideas'),
          token ? api.get('/tasks') : Promise.resolve([]),
          token ? api.get('/projects') : Promise.resolve([])
        ]);
        setIdeas(ideasRes);
        setTasks(tasksRes);
        setProjects(projectsRes);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (token) loadData();
  }, [token]);

  if (loading) return <Spinner size={32} />;

  const open = ideas.filter(i => i.status === 'open').length;
  const done = tasks.filter(t => t.done).length;
  const pending = tasks.filter(t => !t.done).length;
  const myIdeas = ideas.filter(i => i.authorUid === user?.uid).length;

  const liveProjects = projects.filter(p => p.status === 'live' || p.status === 'processing').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  const pendingProjects = projects.filter(p => p.status === 'pending').length;
  const processingProjects = projects.filter(p => p.status === 'processing').length;

  const stats = [
    { label: 'Live Projects', value: liveProjects, color: 'var(--green)', bg: 'var(--green-lo)' },
    { label: 'Completed', value: completedProjects, color: 'var(--blue)', bg: 'var(--blue-lo)' },
    { label: 'Pending', value: pendingProjects, color: 'var(--amber)', bg: 'var(--amber-lo)' },
    { label: 'Processing', value: processingProjects, color: 'var(--purple)', bg: 'var(--purple-lo)' },
  ];

  const recent = ideas.slice(0, 5);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const name = user?.email?.split('@')[0] || 'there';

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-h1">{greet}, {name} 👋</h1>
          <p className="dashboard-subtitle">Here's what's happening with your ideas today.</p>
        </div>
        <button className="btn-primary" onClick={() => onNavigate('ideas')}>
          + New Idea
        </button>
      </div>

      <div className="stats-grid">
        {stats.map((s, i) => (
          <div key={i} className="stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <p className="stat-value" style={{ color: s.color }}>{s.value}</p>
            <p className="stat-label">{s.label}</p>
          </div>
        ))}
      </div>
      <div style={{ height: 300, margin: '24px 0' }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={stats} dataKey="value" nameKey="label" cx="50%" cy="50%" outerRadius={80} fill="#8884d8">
              {stats.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="my-banner">
        <span className="my-banner-icon">◈</span>
        <span>You've submitted <strong style={{ color: 'var(--accent-hi)' }}>{myIdeas}</strong> idea{myIdeas !== 1 ? 's' : ''} so far.</span>
        <button className="btn-link" onClick={() => onNavigate('ideas')}>View all →</button>
      </div>

      <section>
        <div className="section-header">
          <h2 className="section-h2">Recent ideas</h2>
          <button className="btn-link" onClick={() => onNavigate('ideas')}>See all</button>
        </div>

        {recent.length === 0 ? (
          <div className="empty-card">
            <p>No ideas yet. Be the first to add one!</p>
            <button className="btn-primary" onClick={() => onNavigate('ideas')}>+ Add Idea</button>
          </div>
        ) : (
          <div className="idea-list">
            {recent.map((idea, i) => (
              <div key={idea.id} className="fade-in idea-row" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="idea-status" style={{ background: idea.status === 'open' ? 'var(--green)' : 'var(--text3)' }} />
                <div className="idea-info">
                  <p className="idea-title">{idea.title}</p>
                  <p className="idea-meta">
                    {idea.authorEmail} · {formatDate(idea.createdAt)}
                  </p>
                </div>
                <span className={`badge ${idea.status === 'open' ? 'badge-open' : 'badge-closed'}`}>
                  {idea.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

