import { useEffect, useState } from 'react';
import { useAuthContext } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import Spinner from './ui/Spinner.jsx';

const PRIORITY_COLORS = {
  high: { color: 'var(--red)', bg: 'var(--red-lo)' },
  medium: { color: 'var(--amber)', bg: 'var(--amber-lo)' },
  low: { color: 'var(--green)', bg: 'var(--green-lo)' },
};

export default function TasksPage() {
  const { user, token } = useAuthContext();
  const api = useApi(token);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPrio, setNewPrio] = useState('medium');
  const [newDue, setNewDue] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const loadTasks = async () => {
      if (!token) return;
      try {
        const tasksRes = await api.get('/tasks');
        setTasks(tasksRes);
      } catch (ex) {
        console.error(ex);
      } finally {
        setLoading(false);
      }
    };
    loadTasks();
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setBusy(true);
    try {
      await api.post('/tasks', { title: newTitle, priority: newPrio, dueDate: newDue || null });
      setNewTitle(''); setNewPrio('medium'); setNewDue(''); setShowForm(false);
      // Reload
      const tasksRes = await api.get('/tasks');
      setTasks(tasksRes);
    } catch (ex) { 
      alert(ex.message); 
    } finally { 
      setBusy(false); 
    }
  };

  const toggleDone = async (task) => {
    try { 
      await api.patch(`/tasks/${task.id}`, { done: !task.done }); 
      // Reload
      const tasksRes = await api.get('/tasks');
      setTasks(tasksRes);
    } catch (ex) { 
      alert(ex.message); 
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this task?')) return;
    try { 
      await api.delete(`/tasks/${id}`); 
      // Reload
      const tasksRes = await api.get('/tasks');
      setTasks(tasksRes);
    } catch (ex) { 
      alert(ex.message); 
    }
  };

  const pending = tasks.filter(t => !t.done);
  const done = tasks.filter(t => t.done);

  const visible = filter === 'pending' ? pending : filter === 'done' ? done : tasks;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>Tasks</h1>
          <p style={styles.subtitle}>{pending.length} pending · {done.length} completed</p>
        </div>
        <button style={styles.btnPrimary} onClick={() => setShowForm(v => !v)}>
          {showForm ? '✕ Close' : '+ New Task'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} style={styles.addForm} className="fade-in">
          <input
            style={styles.addInput}
            value={newTitle} onChange={e => setNewTitle(e.target.value)}
            placeholder="What needs to be done?" autoFocus maxLength={200}
          />
          <select style={styles.select} value={newPrio} onChange={e => setNewPrio(e.target.value)}>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <input type="date" style={styles.dateInput} value={newDue} onChange={e => setNewDue(e.target.value)} />
          <button type="submit" style={styles.btnPrimary} disabled={busy || !newTitle.trim()}>
            {busy ? <Spinner size={14} color="#fff" /> : 'Add'}
          </button>
        </form>
      )}

      <div style={styles.filters}>
        {[['all','All'], ['pending','Pending'], ['done','Done']].map(([val, label]) => (
          <button
            key={val}
            style={{ ...styles.filterBtn, ...(filter===val ? styles.filterActive : {}) }}
            onClick={() => setFilter(val)}
          >{label}</button>
        ))}
      </div>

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
              <div key={task.id} className="fade-in" style={{
                ...styles.taskRow,
                ...(task.done ? styles.taskDone : {}),
                animationDelay: `${i * 25}ms`,
              }}>
                <button style={{ ...styles.checkbox, ...(task.done ? styles.checkboxDone : {}) }} onClick={() => toggleDone(task)} title="Toggle done">
                  {task.done && '✓'}
                </button>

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

                <button style={{ ...styles.iconBtn, color:'var(--text3)' }} onClick={() => remove(task.id)} title="Delete">
                  ✕
                </button>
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
  // ... all original styles kept
};

