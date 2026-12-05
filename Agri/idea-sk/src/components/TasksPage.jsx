// src/components/TasksPage.jsx
import { useState } from 'react';
import { useAuthContext } from '../context/AuthContext.jsx';
import { useFirestore } from '../hooks/useFirestore.js';
import { useApi } from '../hooks/useApi.js';
import Spinner from './ui/Spinner.jsx';

const APP_ID = import.meta.env.VITE_FIREBASE_PROJECT_ID || 'idea-sk';

const PRIORITY_COLORS = {
  high:   { color: 'var(--red)',    bg: 'var(--red-lo)'   },
  medium: { color: 'var(--amber)',  bg: 'var(--amber-lo)' },
  low:    { color: 'var(--green)',  bg: 'var(--green-lo)' },
};

export default function TasksPage() {
  const { user, token } = useAuthContext();
  const api = useApi(token);

  const { data: tasks, loading } = useFirestore(
    user ? `artifacts/${APP_ID}/users/${user.uid}/tasks` : null
  );

  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPrio,  setNewPrio]  = useState('medium');
  const [newDue,   setNewDue]   = useState('');
  const [busy,     setBusy]     = useState(false);
  const [filter,   setFilter]   = useState('all'); // all | pending | done

  const submit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setBusy(true);
    try {
      await api.post('/tasks', { title: newTitle, priority: newPrio, dueDate: newDue || null });
      setNewTitle(''); setNewPrio('medium'); setNewDue(''); setShowForm(false);
    } catch (ex) { alert(ex.message); }
    finally { setBusy(false); }
  };

  const toggleDone = async (task) => {
    try { await api.patch(`/tasks/${task.id}`, { done: !task.done }); }
    catch (ex) { alert(ex.message); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this task?')) return;
    try { await api.delete(`/tasks/${id}`); } catch (ex) { alert(ex.message); }
  };

  const pending  = tasks.filter(t => !t.done);
  const done     = tasks.filter(t => t.done);

  const visible = filter === 'pending' ? pending
    : filter === 'done'    ? done
    : tasks;

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>Tasks</h1>
          <p style={styles.subtitle}>
            {pending.length} pending · {done.length} completed
          </p>
        </div>
        <button style={styles.btnPrimary} onClick={() => setShowForm(v => !v)}>
          {showForm ? '✕ Close' : '+ New Task'}
        </button>
      </div>

      {/* Inline add form */}
      {showForm && (
        <form onSubmit={submit} style={styles.addForm} className="fade-in">
          <input
            style={styles.addInput}
            value={newTitle} onChange={e => setNewTitle(e.target.value)}
            placeholder="What needs to be done?" autoFocus maxLength={200}
          />
          <select
            style={styles.select}
            value={newPrio} onChange={e => setNewPrio(e.target.value)}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <input
            type="date" style={styles.dateInput}
            value={newDue} onChange={e => setNewDue(e.target.value)}
          />
          <button type="submit" style={styles.btnPrimary} disabled={busy || !newTitle.trim()}>
            {busy ? <Spinner size={14} color="#fff" /> : 'Add'}
          </button>
        </form>
      )}

      {/* Filter */}
      <div style={styles.filters}>
        {[['all','All'], ['pending','Pending'], ['done','Done']].map(([val, label]) => (
          <button
            key={val}
            style={{ ...styles.filterBtn, ...(filter===val ? styles.filterActive : {}) }}
            onClick={() => setFilter(val)}
          >{label}</button>
        ))}
      </div>

      {/* Task list */}
      {loading ? (
        <div style={styles.centered}><Spinner size={28} /></div>
      ) : visible.length === 0 ? (
        <div style={styles.emptyCard}>
          <p style={{ color:'var(--text2)' }}>
            {filter === 'done' ? 'No completed tasks yet.' : 'No tasks here. Add one above!'}
          </p>
        </div>
      ) : (
        <div style={styles.taskList}>
          {visible.map((task, i) => {
            const pc = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium;
            const overdue = task.dueDate && !task.done && new Date(task.dueDate) < new Date();
            return (
              <div
                key={task.id}
                className="fade-in"
                style={{
                  ...styles.taskRow,
                  ...(task.done ? styles.taskDone : {}),
                  animationDelay: `${i * 25}ms`,
                }}
              >
                {/* Checkbox */}
                <button
                  style={{ ...styles.checkbox, ...(task.done ? styles.checkboxDone : {}) }}
                  onClick={() => toggleDone(task)}
                  title="Toggle done"
                >
                  {task.done && '✓'}
                </button>

                {/* Content */}
                <div style={styles.taskContent}>
                  <p style={{ ...styles.taskTitle, ...(task.done ? { textDecoration:'line-through', color:'var(--text3)' } : {}) }}>
                    {task.title}
                  </p>
                  <div style={styles.taskMeta}>
                    <span style={{ ...styles.priorityBadge, color: pc.color, background: pc.bg }}>
                      {task.priority}
                    </span>
                    {task.dueDate && (
                      <span style={{ ...styles.dueBadge, color: overdue ? 'var(--red)' : 'var(--text3)' }}>
                        {overdue ? '⚠ ' : ''}Due {formatDate(task.dueDate)}
                      </span>
                    )}
                    <span style={styles.taskDate}>Added {formatDate(task.createdAt)}</span>
                  </div>
                </div>

                {/* Delete */}
                <button
                  style={{ ...styles.iconBtn, color:'var(--text3)' }}
                  onClick={() => remove(task.id)}
                  title="Delete"
                >✕</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { month:'short', day:'numeric' });
}

const styles = {
  page: { maxWidth: '720px' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'24px', gap:'16px', flexWrap:'wrap' },
  h1: { fontSize:'24px', fontWeight:600, letterSpacing:'-0.4px', marginBottom:'4px' },
  subtitle: { color:'var(--text2)', fontSize:'13px' },

  addForm: {
    display:'flex', gap:'10px', marginBottom:'20px',
    background:'var(--bg2)', border:'1px solid var(--border)',
    borderRadius:'var(--radius-lg)', padding:'16px',
    flexWrap:'wrap',
  },
  addInput: {
    flex:1, minWidth:'200px',
    padding:'9px 14px',
    background:'var(--bg3)', border:'1px solid var(--border)',
    borderRadius:'var(--radius)', color:'var(--text)', fontSize:'14px', outline:'none',
  },
  select: {
    padding:'9px 12px',
    background:'var(--bg3)', border:'1px solid var(--border)',
    borderRadius:'var(--radius)', color:'var(--text)', fontSize:'13px', outline:'none',
  },
  dateInput: {
    padding:'9px 12px',
    background:'var(--bg3)', border:'1px solid var(--border)',
    borderRadius:'var(--radius)', color:'var(--text)', fontSize:'13px', outline:'none',
    colorScheme:'dark',
  },

  filters: { display:'flex', gap:'4px', marginBottom:'20px', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'4px', width:'fit-content' },
  filterBtn: { padding:'6px 16px', borderRadius:'7px', background:'transparent', color:'var(--text2)', fontSize:'13px', border:'none', cursor:'pointer', fontWeight:500, transition:'var(--transition)' },
  filterActive: { background:'var(--surface)', color:'var(--text)' },

  taskList: { display:'flex', flexDirection:'column', gap:'8px' },
  taskRow: {
    display:'flex', alignItems:'center', gap:'14px',
    background:'var(--bg2)', border:'1px solid var(--border)',
    borderRadius:'var(--radius)', padding:'14px 16px',
    transition:'border-color var(--transition), opacity var(--transition)',
  },
  taskDone: { opacity:0.55 },

  checkbox: {
    width:'20px', height:'20px', borderRadius:'5px',
    border:'1.5px solid var(--border-hi)',
    background:'transparent', cursor:'pointer',
    display:'flex', alignItems:'center', justifyContent:'center',
    fontSize:'11px', fontWeight:700, color:'#fff',
    flexShrink:0, transition:'var(--transition)',
  },
  checkboxDone: { background:'var(--green)', borderColor:'var(--green)' },

  taskContent: { flex:1, minWidth:0 },
  taskTitle: { fontSize:'14px', fontWeight:500, marginBottom:'4px' },
  taskMeta: { display:'flex', alignItems:'center', gap:'8px', flexWrap:'wrap' },
  priorityBadge: { padding:'2px 8px', borderRadius:'20px', fontSize:'11px', fontWeight:600, textTransform:'capitalize' },
  dueBadge: { fontSize:'11px', fontWeight:500 },
  taskDate: { fontSize:'11px', color:'var(--text3)' },

  iconBtn: { background:'transparent', border:'none', cursor:'pointer', fontSize:'14px', padding:'4px 6px', borderRadius:'var(--radius-sm)', transition:'color var(--transition)' },
  centered: { display:'flex', justifyContent:'center', padding:'60px 0' },
  emptyCard: {
    background:'var(--bg2)', border:'1px dashed var(--border)',
    borderRadius:'var(--radius-lg)', padding:'60px 40px', textAlign:'center',
  },
  btnPrimary: {
    padding:'9px 20px', background:'var(--accent)', color:'#fff',
    borderRadius:'var(--radius)', fontWeight:600, fontSize:'13px',
    border:'none', cursor:'pointer',
    display:'flex', alignItems:'center', gap:'6px',
    whiteSpace:'nowrap',
  },
};
