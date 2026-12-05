// src/components/Dashboard.jsx
import { useAuthContext } from '../context/AuthContext.jsx';
import { useFirestore } from '../hooks/useFirestore.js';

const APP_ID = import.meta.env.VITE_FIREBASE_PROJECT_ID || 'idea-sk';

export default function Dashboard({ onNavigate }) {
  const { user }  = useAuthContext();
  const { data: ideas, loading: iLoad } = useFirestore(
    `artifacts/${APP_ID}/public/data/ideas`
  );
  const { data: tasks, loading: tLoad } = useFirestore(
    user ? `artifacts/${APP_ID}/users/${user.uid}/tasks` : null
  );

  const open      = ideas.filter(i => i.status === 'open').length;
  const done      = tasks.filter(t => t.done).length;
  const pending   = tasks.filter(t => !t.done).length;
  const myIdeas   = ideas.filter(i => i.authorUid === user?.uid).length;

  const stats = [
    { label: 'Total Ideas',    value: iLoad ? '—' : ideas.length, color: 'var(--accent)',  bg: 'var(--accent-lo)' },
    { label: 'Open Ideas',     value: iLoad ? '—' : open,         color: 'var(--green)',   bg: 'var(--green-lo)'  },
    { label: 'Tasks Pending',  value: tLoad ? '—' : pending,      color: 'var(--amber)',   bg: 'var(--amber-lo)'  },
    { label: 'Tasks Completed',value: tLoad ? '—' : done,         color: 'var(--text2)',   bg: 'var(--bg3)'       },
  ];

  const recent = [...ideas].slice(0, 5);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const name  = user?.email?.split('@')[0] || 'there';

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>{greet}, {name} 👋</h1>
          <p style={styles.subtitle}>Here's what's happening with your ideas today.</p>
        </div>
        <button style={styles.btnPrimary} onClick={() => onNavigate('ideas')}>
          + New Idea
        </button>
      </div>

      {/* Stats grid */}
      <div style={styles.statsGrid}>
        {stats.map(s => (
          <div key={s.label} style={{ ...styles.statCard, borderTop: `3px solid ${s.color}` }}>
            <p style={{ ...styles.statValue, color: s.color }}>{s.value}</p>
            <p style={styles.statLabel}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* My ideas stat */}
      <div style={styles.myBanner}>
        <span style={styles.myBannerIcon}>◈</span>
        <span>You've submitted <strong style={{ color: 'var(--accent-hi)' }}>{myIdeas}</strong> idea{myIdeas !== 1 ? 's' : ''} so far.</span>
        <button style={styles.linkBtn} onClick={() => onNavigate('ideas')}>View all →</button>
      </div>

      {/* Recent ideas */}
      <section>
        <div style={styles.sectionHeader}>
          <h2 style={styles.h2}>Recent ideas</h2>
          <button style={styles.linkBtn} onClick={() => onNavigate('ideas')}>See all</button>
        </div>

        {iLoad ? (
          <p style={styles.empty}>Loading…</p>
        ) : recent.length === 0 ? (
          <div style={styles.emptyCard}>
            <p>No ideas yet. Be the first to add one!</p>
            <button style={styles.btnPrimary} onClick={() => onNavigate('ideas')}>+ Add Idea</button>
          </div>
        ) : (
          <div style={styles.ideaList}>
            {recent.map((idea, i) => (
              <div key={idea.id} className="fade-in" style={{ ...styles.ideaRow, animationDelay: `${i * 40}ms` }}>
                <div style={{ ...styles.ideaStatus, background: idea.status === 'open' ? 'var(--green)' : 'var(--text3)' }} />
                <div style={styles.ideaInfo}>
                  <p style={styles.ideaTitle}>{idea.title}</p>
                  <p style={styles.ideaMeta}>
                    {idea.authorEmail} · {formatDate(idea.createdAt)}
                  </p>
                </div>
                <span style={{ ...styles.badge, ...(idea.status === 'open' ? styles.badgeGreen : styles.badgeGray) }}>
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

const styles = {
  page: { maxWidth: '880px' },
  header: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    marginBottom: '32px', gap: '16px', flexWrap: 'wrap',
  },
  h1: { fontSize: '26px', fontWeight: 600, letterSpacing: '-0.5px', marginBottom: '4px' },
  h2: { fontSize: '16px', fontWeight: 600, color: 'var(--text)' },
  subtitle: { color: 'var(--text2)', fontSize: '14px' },

  btnPrimary: {
    padding: '9px 18px',
    background: 'var(--accent)',
    color: '#fff',
    borderRadius: 'var(--radius)',
    fontWeight: 600, fontSize: '13px',
    border: 'none', cursor: 'pointer',
    flexShrink: 0,
    transition: 'opacity var(--transition)',
  },
  linkBtn: {
    background: 'none', border: 'none',
    color: 'var(--accent-hi)', fontSize: '13px',
    cursor: 'pointer', fontWeight: 500,
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '16px',
    marginBottom: '20px',
  },
  statCard: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px 24px',
  },
  statValue: { fontSize: '32px', fontWeight: 700, fontFamily: 'var(--mono)', lineHeight: 1.1 },
  statLabel: { fontSize: '12px', color: 'var(--text2)', marginTop: '6px', fontWeight: 500 },

  myBanner: {
    background: 'var(--accent-lo)',
    border: '1px solid rgba(108,99,255,0.2)',
    borderRadius: 'var(--radius)',
    padding: '12px 16px',
    fontSize: '13px',
    color: 'var(--text2)',
    display: 'flex', alignItems: 'center', gap: '10px',
    marginBottom: '32px', flexWrap: 'wrap',
  },
  myBannerIcon: { color: 'var(--accent)', fontSize: '16px' },

  sectionHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: '14px',
  },
  ideaList: { display: 'flex', flexDirection: 'column', gap: '8px' },
  ideaRow: {
    display: 'flex', alignItems: 'center', gap: '14px',
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '14px 18px',
    transition: 'border-color var(--transition)',
  },
  ideaStatus: { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0 },
  ideaInfo: { flex: 1, minWidth: 0 },
  ideaTitle: { fontWeight: 500, fontSize: '14px', marginBottom: '2px' },
  ideaMeta: { fontSize: '12px', color: 'var(--text3)' },

  badge: {
    padding: '3px 10px', borderRadius: '20px',
    fontSize: '11px', fontWeight: 600,
    textTransform: 'capitalize', flexShrink: 0,
  },
  badgeGreen: { background: 'var(--green-lo)', color: 'var(--green)' },
  badgeGray:  { background: 'var(--bg3)',      color: 'var(--text3)' },

  empty: { color: 'var(--text3)', fontSize: '14px', padding: '24px 0' },
  emptyCard: {
    background: 'var(--bg2)', border: '1px dashed var(--border)',
    borderRadius: 'var(--radius-lg)', padding: '40px',
    textAlign: 'center', color: 'var(--text2)', fontSize: '14px',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px',
  },
};
