import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { EmptyState, Modal, Spinner } from '../../components/common/UI';
import {
  adminBlockUser,
  adminCreateAlert,
  adminCreateResource,
  adminDeleteAlert,
  adminDeleteResource,
  adminGetAlerts,
  adminGetIssues,
  adminGetResources,
  adminGetStats,
  adminGetUsers,
  adminGetVolunteers,
  adminUpdateResource
} from '../../services/api';

// ─── USERS PAGE ──────────────────────────────────────────────────────────────
export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await adminGetUsers({ search });
      setUsers(data.users || []);
      setTotal(data.total || 0);
    } catch { toast.error('Failed to load users.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [search]);

  const toggleBlock = async (id, blocked) => {
    try {
      await adminBlockUser(id, !blocked);
      toast.success(`User ${!blocked ? 'blocked' : 'unblocked'}.`);
      fetch();
    } catch { toast.error('Action failed.'); }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">User Management</h1>
        <p className="text-slate-400 text-sm mt-0.5">{total} registered villagers</p>
      </div>

      <div className="card">
        <div className="relative">
          <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
          <input className="input pl-10 py-2.5" placeholder="Search by name or phone..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        : users.length === 0 ? <EmptyState icon="users" title="No users found" />
        : (
          <div className="space-y-3">
            {users.map(u => (
              <div key={u._id} className={`card flex items-center gap-4 ${u.isBlocked ? 'opacity-60' : ''}`}>
                <div className="w-12 h-12 rounded-xl bg-agrama-500/20 border border-agrama-500/30 flex items-center justify-center text-agrama-400 font-bold text-lg flex-shrink-0">
                  {u.name[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-semibold">{u.name}</p>
                    {u.isVolunteer && (
                      <span className="text-[10px] bg-forest-500/10 border border-forest-500/20 text-forest-400 px-2 py-0.5 rounded-full">Volunteer</span>
                    )}
                    {u.isBlocked && (
                      <span className="text-[10px] bg-red-500/10 border border-red-500/20 text-red-400 px-2 py-0.5 rounded-full">Blocked</span>
                    )}
                  </div>
                  <p className="text-slate-400 text-sm">{u.villageName} · House {u.houseNumber}</p>
                  <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                    <span><i className="fas fa-phone mr-1" />{u.phone}</span>
                    <span><i className="fas fa-file-lines mr-1" />{u.stats?.totalReported || 0} reported</span>
                    <span><i className="fas fa-check mr-1 text-forest-400" />{u.stats?.totalResolved || 0} resolved</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button onClick={() => toggleBlock(u._id, u.isBlocked)}
                    className={`text-xs py-1.5 px-3 rounded-lg border transition-all
                      ${u.isBlocked
                        ? 'bg-forest-500/10 border-forest-500/20 text-forest-400 hover:bg-forest-500/20'
                        : 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'}`}>
                    <i className={`fas fa-${u.isBlocked ? 'unlock' : 'ban'} mr-1`} />
                    {u.isBlocked ? 'Unblock' : 'Block'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}

// ─── VOLUNTEERS PAGE ──────────────────────────────────────────────────────────
export function AdminVolunteersPage() {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminGetVolunteers().then(({ data }) => setVolunteers(data.volunteers || [])).finally(() => setLoading(false));
  }, []);

  const availColors = { Available: 'text-forest-400 bg-forest-500/10 border-forest-500/20', Busy: 'text-earth-400 bg-earth-400/10 border-earth-400/20', Offline: 'text-slate-400 bg-slate-500/10 border-slate-500/20' };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Volunteer Management</h1>
        <p className="text-slate-400 text-sm mt-0.5">{volunteers.length} registered volunteers</p>
      </div>

      {loading ? <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        : volunteers.length === 0 ? <EmptyState icon="hands-helping" title="No volunteers yet" subtitle="Citizens can register as volunteers through the app" />
        : (
          <div className="grid md:grid-cols-2 gap-4">
            {volunteers.map(v => (
              <div key={v._id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-forest-500/10 border border-forest-500/20 flex items-center justify-center text-forest-400 font-bold text-lg">
                      {v.name?.[0] || '?'}
                    </div>
                    <div>
                      <p className="text-white font-semibold">{v.name}</p>
                      <p className="text-slate-400 text-sm">{v.villageName}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${availColors[v.availability] || availColors.Offline}`}>
                    {v.availability}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {v.skills?.map(s => (
                    <span key={s} className="text-xs bg-white/5 border border-white/10 text-slate-300 px-2 py-0.5 rounded-full">{s}</span>
                  ))}
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500 border-t border-white/5 pt-3">
                  <a href={`tel:${v.phone}`} className="text-agrama-400 hover:text-agrama-300"><i className="fas fa-phone mr-1" />{v.phone}</a>
                  <span><i className="fas fa-check-circle mr-1 text-forest-400" />{v.tasksCompleted} tasks done</span>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}

// ─── ALERTS PAGE ─────────────────────────────────────────────────────────────
export function AdminAlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', type: 'info' });
  const [posting, setPosting] = useState(false);

  const fetch = () => adminGetAlerts().then(({ data }) => setAlerts(data.alerts || [])).finally(() => setLoading(false));
  useEffect(() => { fetch(); }, []);

  const submit = async () => {
    if (!form.title || !form.message) return toast.error('Fill title and message.');
    setPosting(true);
    try { await adminCreateAlert(form); toast.success('Alert posted!'); setShowNew(false); setForm({ title:'', message:'', type:'info' }); fetch(); }
    catch { toast.error('Failed to post alert.'); } finally { setPosting(false); }
  };

  const deactivate = async (id) => {
    try { await adminDeleteAlert(id); toast.success('Alert removed.'); fetch(); }
    catch { toast.error('Failed.'); }
  };

  const typeConfig = {
    emergency: { icon: 'triangle-exclamation', cls: 'border-red-500/20 bg-red-500/5', badge: 'bg-red-500/10 border-red-500/20 text-red-400' },
    warning: { icon: 'circle-exclamation', cls: 'border-earth-400/20 bg-earth-400/5', badge: 'bg-earth-400/10 border-earth-400/20 text-earth-400' },
    info: { icon: 'circle-info', cls: 'border-agrama-400/20 bg-agrama-400/5', badge: 'bg-agrama-400/10 border-agrama-400/20 text-agrama-400' },
    update: { icon: 'megaphone', cls: 'border-forest-400/20 bg-forest-400/5', badge: 'bg-forest-400/10 border-forest-400/20 text-forest-400' },
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-display">Alerts & Announcements</h1>
          <p className="text-slate-400 text-sm mt-0.5">Post alerts visible to all villagers</p>
        </div>
        <button onClick={() => setShowNew(true)} className="btn-primary"><i className="fas fa-plus" />New Alert</button>
      </div>

      {loading ? <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        : alerts.length === 0 ? <EmptyState icon="bell-slash" title="No alerts posted" action={<button onClick={() => setShowNew(true)} className="btn-primary mt-2">Post Alert</button>} />
        : (
          <div className="space-y-3">
            {alerts.map(a => { const c = typeConfig[a.type] || typeConfig.info; return (
              <div key={a._id} className={`card border ${c.cls}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <i className={`fas fa-${c.icon} text-xl mt-0.5 flex-shrink-0 ${c.badge.split(' ')[2]}`} />
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="font-bold text-white">{a.title}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${c.badge}`}>{a.type}</span>
                      </div>
                      <p className="text-slate-300 text-sm">{a.message}</p>
                      <p className="text-xs text-slate-500 mt-2">{new Date(a.createdAt).toLocaleString('en-IN')} · {a.postedBy}</p>
                    </div>
                  </div>
                  <button onClick={() => deactivate(a._id)} className="text-slate-500 hover:text-red-400 p-1 flex-shrink-0">
                    <i className="fas fa-trash text-sm" />
                  </button>
                </div>
              </div>
            );})}
          </div>
        )}

      <Modal open={showNew} onClose={() => setShowNew(false)} title="Post New Alert">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Alert Type</label>
            <div className="grid grid-cols-4 gap-2">
              {['emergency','warning','info','update'].map(t => (
                <button key={t} type="button" onClick={() => setForm(f => ({...f, type: t}))}
                  className={`py-2 rounded-xl text-xs font-semibold border capitalize transition-all
                    ${form.type === t ? 'bg-agrama-500/20 border-agrama-500/40 text-agrama-400' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div><label className="text-xs font-semibold text-slate-400 uppercase block mb-2">Title</label><input className="input" placeholder="Alert title" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} /></div>
          <div><label className="text-xs font-semibold text-slate-400 uppercase block mb-2">Message</label><textarea className="input resize-none" rows={4} placeholder="Alert message..." value={form.message} onChange={e => setForm(f => ({...f, message: e.target.value}))} /></div>
          <button onClick={submit} disabled={posting} className="btn-primary w-full">{posting ? 'Posting...' : <><i className="fas fa-bell" />Post Alert</>}</button>
        </div>
      </Modal>
    </div>
  );
}

// ─── RESOURCES PAGE ───────────────────────────────────────────────────────────
export function AdminResourcesPage() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const blank = { name:'', type:'Government', description:'', contactPhone:'', contactEmail:'', website:'', address:'' };
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);

  const fetch = () => adminGetResources().then(({ data }) => setResources(data.resources || [])).finally(() => setLoading(false));
  useEffect(() => { fetch(); }, []);

  const save = async () => {
    if (!form.name) return toast.error('Name required.');
    setSaving(true);
    try {
      if (editTarget) { await adminUpdateResource(editTarget, form); toast.success('Updated!'); }
      else { await adminCreateResource(form); toast.success('Resource added!'); }
      setShowNew(false); setEditTarget(null); setForm(blank); fetch();
    } catch { toast.error('Save failed.'); } finally { setSaving(false); }
  };

  const remove = async (id) => {
    try { await adminDeleteResource(id); toast.success('Removed.'); fetch(); }
    catch { toast.error('Failed.'); }
  };

  const typeColors = { Government:'text-agrama-400', NGO:'text-forest-400', Healthcare:'text-red-400', Education:'text-purple-400', Emergency:'text-earth-400' };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-display">Resources Management</h1>
          <p className="text-slate-400 text-sm mt-0.5">Govt & NGO services for villagers</p>
        </div>
        <button onClick={() => { setForm(blank); setEditTarget(null); setShowNew(true); }} className="btn-primary"><i className="fas fa-plus" />Add Resource</button>
      </div>

      {loading ? <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        : resources.length === 0 ? <EmptyState icon="building-columns" title="No resources yet" action={<button onClick={() => setShowNew(true)} className="btn-primary mt-2">Add Resource</button>} />
        : (
          <div className="grid md:grid-cols-2 gap-4">
            {resources.map(r => (
              <div key={r._id} className="card">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-white">{r.name}</h3>
                  <span className={`text-xs font-semibold ${typeColors[r.type]}`}>{r.type}</span>
                </div>
                {r.description && <p className="text-slate-400 text-sm mb-3">{r.description}</p>}
                <div className="flex flex-wrap gap-3 text-xs text-slate-400 mb-3">
                  {r.contactPhone && <span className="text-agrama-400"><i className="fas fa-phone mr-1" />{r.contactPhone}</span>}
                  {r.address && <span><i className="fas fa-map-pin mr-1" />{r.address}</span>}
                </div>
                <div className="flex gap-2 pt-3 border-t border-white/5">
                  <button onClick={() => { setForm({ name:r.name, type:r.type, description:r.description||'', contactPhone:r.contactPhone||'', contactEmail:r.contactEmail||'', website:r.website||'', address:r.address||'' }); setEditTarget(r._id); setShowNew(true); }} className="btn-secondary text-xs flex-1 py-2">
                    <i className="fas fa-pencil" />Edit
                  </button>
                  <button onClick={() => remove(r._id)} className="btn-danger text-xs flex-1 py-2">
                    <i className="fas fa-trash" />Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      <Modal open={showNew} onClose={() => setShowNew(false)} title={editTarget ? 'Edit Resource' : 'Add Resource'}>
        <div className="space-y-4">
          {[{ key:'name', label:'Name', ph:'e.g. Primary Health Centre' }, { key:'description', label:'Description', ph:'Brief description' }, { key:'contactPhone', label:'Phone', ph:'+91 XXXXX XXXXX' }, { key:'contactEmail', label:'Email', ph:'contact@example.com' }, { key:'website', label:'Website', ph:'https://...' }, { key:'address', label:'Address', ph:'Street, Village' }].map(f => (
            <div key={f.key}>
              <label className="text-xs font-semibold text-slate-400 uppercase block mb-1.5">{f.label}</label>
              <input className="input" placeholder={f.ph} value={form[f.key]} onChange={e => setForm(p => ({...p, [f.key]: e.target.value}))} />
            </div>
          ))}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase block mb-1.5">Type</label>
            <select className="input" value={form.type} onChange={e => setForm(p => ({...p, type: e.target.value}))}>
              {['Government','NGO','Healthcare','Education','Emergency'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <button onClick={save} disabled={saving} className="btn-primary w-full">{saving ? 'Saving...' : <><i className="fas fa-check" />{editTarget ? 'Update' : 'Add'} Resource</>}</button>
        </div>
      </Modal>
    </div>
  );
}

// ─── REPORTS PAGE ─────────────────────────────────────────────────────────────
export function AdminReportsPage() {
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    Promise.all([adminGetStats(), adminGetIssues({ limit: 100 })])
      .then(([sRes, iRes]) => { setStats(sRes.data); setIssues(iRes.data.issues || []); })
      .finally(() => setLoading(false));
  }, []);

  const exportCSV = () => {
    setExporting(true);
    const headers = ['Tracking ID', 'Name', 'Phone', 'Village', 'House No', 'Category', 'Title', 'Status', 'Priority', 'Department', 'Location', 'Date Submitted', 'Resolved At'];
    const rows = issues.map(i => [
      i.trackingId, i.userName, i.userPhone, i.villageName, i.houseNumber,
      i.category, `"${i.title}"`, i.status, i.priority, i.department,
      i.location?.address || '', new Date(i.createdAt).toLocaleDateString('en-IN'),
      i.resolvedAt ? new Date(i.resolvedAt).toLocaleDateString('en-IN') : ''
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `agrama_complaints_${new Date().toISOString().split('T')[0]}.csv`;
    a.click(); URL.revokeObjectURL(url);
    toast.success('CSV exported!');
    setExporting(false);
  };

  const exportJSON = () => {
    const data = { exportedAt: new Date().toISOString(), stats: stats?.stats, issues };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `agrama_report_${new Date().toISOString().split('T')[0]}.json`;
    a.click(); URL.revokeObjectURL(url);
    toast.success('JSON exported!');
  };

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Export Reports</h1>
        <p className="text-slate-400 text-sm mt-0.5">Download complaint data for official reporting</p>
      </div>

      {/* Summary before export */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { l:'Total Complaints', v: stats?.stats?.total, c:'text-white' },
          { l:'Resolved', v: stats?.stats?.resolved, c:'text-forest-400' },
          { l:'Pending', v: stats?.stats?.pending, c:'text-earth-400' },
          { l:'In Progress', v: stats?.stats?.inProgress, c:'text-agrama-400' },
        ].map(s => (
          <div key={s.l} className="card text-center">
            <p className={`text-2xl font-bold font-display ${s.c}`}>{s.v ?? 0}</p>
            <p className="text-xs text-slate-400 mt-0.5">{s.l}</p>
          </div>
        ))}
      </div>

      {/* Export options */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card border-agrama-500/20 bg-agrama-500/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-agrama-500/20 border border-agrama-500/30 flex items-center justify-center">
              <i className="fas fa-file-csv text-agrama-400 text-xl" />
            </div>
            <div>
              <p className="font-bold text-white">Export as CSV</p>
              <p className="text-slate-400 text-xs">Excel-compatible format</p>
            </div>
          </div>
          <p className="text-slate-400 text-sm mb-4">Includes: Tracking ID, citizen details, category, status, location, dates. Compatible with Excel, Google Sheets.</p>
          <button onClick={exportCSV} disabled={exporting} className="btn-primary w-full">
            <i className="fas fa-download" />Download CSV ({issues.length} records)
          </button>
        </div>

        <div className="card border-purple-500/20 bg-purple-500/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
              <i className="fas fa-file-code text-purple-400 text-xl" />
            </div>
            <div>
              <p className="font-bold text-white">Export as JSON</p>
              <p className="text-slate-400 text-xs">Full data with analytics</p>
            </div>
          </div>
          <p className="text-slate-400 text-sm mb-4">Includes all complaint data plus analytics summary. Useful for technical reporting and data analysis.</p>
          <button onClick={exportJSON} className="w-full py-3 rounded-xl bg-purple-500/20 border border-purple-500/30 text-purple-400 hover:bg-purple-500/30 transition-all font-semibold flex items-center justify-center gap-2">
            <i className="fas fa-download" />Download JSON
          </button>
        </div>
      </div>

      {/* Blockchain integrity report */}
      <div className={`card border ${stats?.blockchain?.valid ? 'border-forest-500/20 bg-forest-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
        <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
          <i className={`fas fa-link ${stats?.blockchain?.valid ? 'text-forest-400' : 'text-red-400'}`} />
          Blockchain Integrity Report
        </h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div><p className="text-slate-500 text-xs mb-1">Total Blocks</p><p className="text-white font-bold font-mono">{stats?.blockchain?.length}</p></div>
          <div><p className="text-slate-500 text-xs mb-1">Chain Status</p><p className={`font-bold ${stats?.blockchain?.valid ? 'text-forest-400' : 'text-red-400'}`}>{stats?.blockchain?.valid ? 'VALID ✓' : 'INVALID ✗'}</p></div>
          <div><p className="text-slate-500 text-xs mb-1">Latest Hash</p><p className="text-slate-400 font-mono text-xs truncate">{stats?.blockchain?.latestHash?.slice(0,24)}...</p></div>
        </div>
      </div>

      {/* Preview table */}
      <div className="card">
        <h3 className="font-semibold text-white mb-4 text-sm">Data Preview (first 10 records)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-white/10">
              {['Tracking ID','Citizen','Category','Status','Date'].map(h => (
                <th key={h} className="pb-3 text-left text-xs text-slate-500 font-semibold uppercase tracking-wider pr-4">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-white/5">
              {issues.slice(0,10).map(i => (
                <tr key={i._id} className="hover:bg-white/3">
                  <td className="py-3 pr-4 font-mono text-xs text-agrama-400">{i.trackingId}</td>
                  <td className="py-3 pr-4 text-slate-300">{i.userName}</td>
                  <td className="py-3 pr-4 text-slate-300">{i.category}</td>
                  <td className="py-3 pr-4"><span className={`text-xs font-medium ${i.status === 'Resolved' ? 'text-forest-400' : i.status === 'Pending' ? 'text-earth-400' : 'text-agrama-400'}`}>{i.status}</span></td>
                  <td className="py-3 text-slate-500 text-xs">{new Date(i.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
