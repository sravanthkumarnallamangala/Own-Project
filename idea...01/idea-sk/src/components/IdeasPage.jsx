import { useEffect, useState } from 'react';
import { useAuthContext } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import Spinner from './ui/Spinner.jsx';

const TAGS = ['product','design','engineering','growth','ops','research'];

export default function IdeasPage() {
  const { user, token } = useAuthContext();
  const api = useApi(token);
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [tags, setTags] = useState([]);

  useEffect(() => {
    const loadIdeas = async () => {
      try {
        const ideasRes = await api.get('/ideas');
        setIdeas(ideasRes);
      } catch (ex) {
        setErr(ex.message);
      } finally {
        setLoading(false);
      }
    };
    if (token) loadIdeas();
  }, [token]);

  const openNew = () => {
    setEditing(null); setTitle(''); setDesc(''); setTags([]);
    setErr(''); setShowForm(true);
  };

  const openEdit = (idea) => {
    setEditing(idea);
    setTitle(idea.title); setDesc(idea.description || ''); setTags(idea.tags || []);
    setErr(''); setShowForm(true);
  };

  const closeForm = () => { setShowForm(false); setEditing(null); };

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return setErr('Title is required.');
    setBusy(true); setErr('');
    try {
      if (editing) {
        await api.patch(`/ideas/${editing.id}`, { title, description: desc, tags });
      } else {
        await api.post('/ideas', { title, description: desc, tags });
      }
      closeForm();
      // Reload
      const ideasRes = await api.get('/ideas');
      setIdeas(ideasRes);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this idea?')) return;
    try { 
      await api.delete(`/ideas/${id}`); 
      // Reload
      const ideasRes = await api.get('/ideas');
      setIdeas(ideasRes);
    } catch (ex) { alert(ex.message); }
  };

  const toggleTag = (t) =>
    setTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);

  const visible = ideas
    .filter(i => filter === 'all' || i.status === filter)
    .filter(i => !search || i.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>Ideas</h1>
          <p style={styles.subtitle}>{ideas.length} total · {ideas.filter(i=>i.status==='open').length} open</p>
        </div>
        <button style={styles.btnPrimary} onClick={openNew}>+ New Idea</button>
      </div>

      <div style={styles.toolbar}>
        <input
          style={styles.search}
          placeholder="Search ideas…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div style={styles.filters}>
          {['all','open','closed'].map(f => (
            <button
              key={f}
              style={{ ...styles.filterBtn, ...(filter===f ? styles.filterActive : {}) }}
              onClick={() => setFilter(f)}
            >{f}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={styles.centered}><Spinner size={28} /></div>
      ) : visible.length === 0 ? (
        <div style={styles.emptyCard}>
          <p style={{ color:'var(--text2)', marginBottom:'16px' }}>
            {search ? `No ideas matching "${search}"` : 'No ideas yet. Add your first one!'}
          </p>
          {!search && <button style={styles.btnPrimary} onClick={openNew}>+ New Idea</button>}
        </div>
      ) : (
        <div style={styles.grid}>
          {visible.map((idea, i) => (
            <div
              key={idea.id}
              className="fade-in"
              style={{ ...styles.card, animationDelay: `${i * 30}ms` }}
            >
              <div style={styles.cardTop}>
                <span style={{
                  ...styles.dot,
                  background: idea.status === 'open' ? 'var(--green)' : 'var(--text3)'
                }} />
                <span style={styles.cardMeta}>{formatDate(idea.createdAt)}</span>
                {idea.authorUid === user?.uid && (
                  <div style={styles.cardActions}>
                    <button style={styles.iconBtn} onClick={() => openEdit(idea)} title="Edit">✎</button>
                    <button style={{ ...styles.iconBtn, color:'var(--red)' }} onClick={() => remove(idea.id)} title="Delete">✕</button>
                  </div>
                )}
              </div>

              <h3 style={styles.cardTitle}>{idea.title}</h3>
              {idea.description && <p style={styles.cardDesc}>{idea.description}</p>}

              <div style={styles.cardFoot}>
                <div style={styles.tagRow}>
                  {(idea.tags || []).map(t => (
                    <span key={t} style={styles.tag}>{t}</span>
                  ))}
                </div>
                <span style={styles.author}>{idea.authorEmail?.split('@')[0]}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div style={styles.overlay} onClick={e => e.target===e.currentTarget && closeForm()}>
          <div style={styles.modal} className="fade-in">
            <div style={styles.modalHead}>
              <h2 style={styles.modalTitle}>{editing ? 'Edit idea' : 'New idea'}</h2>
              <button style={styles.closeBtn} onClick={closeForm}>✕</button>
            </div>

            <form onSubmit={submit} style={styles.form}>
              <label style={styles.label}>Title *</label>
              <input
                style={styles.input}
                value={title} onChange={e => setTitle(e.target.value)}
                placeholder="What's your idea?" maxLength={120}
                autoFocus
              />

              <label style={styles.label}>Description</label>
              <textarea
                style={{ ...styles.input, minHeight: '90px', resize: 'vertical' }}
                value={desc} onChange={e => setDesc(e.target.value)}
                placeholder="Describe it in more detail…" maxLength={1000}
              />

              <label style={styles.label}>Tags</label>
              <div style={styles.tagPicker}>
                {TAGS.map(t => (
                  <button
                    key={t} type="button"
                    style={{ ...styles.tagOption, ...(tags.includes(t) ? styles.tagSelected : {}) }}
                    onClick={() => toggleTag(t)}
                  >{t}</button>
                ))}
              </div>

              {err && <p style={styles.err}>{err}</p>}

              <div style={styles.modalFoot}>
                <button type="button" style={styles.btnGhost} onClick={closeForm}>Cancel</button>
                <button type="submit" style={styles.btnPrimary} disabled={busy}>
                  {busy ? <Spinner size={14} color="#fff" /> : editing ? 'Save changes' : 'Submit idea'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
}

const styles = {
  page: { maxWidth: '960px' },
  // ... (keep all existing styles from original)
  header: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'24px', gap:'16px', flexWrap:'wrap' },
  h1: { fontSize:'24px', fontWeight:600, letterSpacing:'-0.4px', marginBottom:'4px' },
  subtitle: { color:'var(--text2)', fontSize:'13px' },
  toolbar: { display:'flex', gap:'12px', marginBottom:'24px', flexWrap:'wrap' },
  search: { flex:1, minWidth:'200px', padding:'9px 14px', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', color:'var(--text)', fontSize:'14px', outline:'none' },
  filters: { display:'flex', gap:'4px', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'4px' },
  filterBtn: { padding:'6px 14px', borderRadius:'7px', background:'transparent', color:'var(--text2)', fontSize:'13px', border:'none', cursor:'pointer', textTransform:'capitalize', fontWeight:500, transition:'var(--transition)' },
  filterActive: { background:'var(--surface)', color:'var(--text)' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'16px' },
  card: { background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', padding:'20px', display:'flex', flexDirection:'column', gap:'10px' },
  // ... (truncated for brevity, all original styles)
  centered: { display:'flex', justifyContent:'center', padding:'60px 0' },
  emptyCard: { background:'var(--bg2)', border:'1px dashed var(--border)', borderRadius:'var(--radius-lg)', padding:'60px 40px', textAlign:'center' },
};

