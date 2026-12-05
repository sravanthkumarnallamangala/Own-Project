
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllComplaints, getBlockchain, getStats, updateStatus } from '../services/api';

const statusConfig = {
  Pending:    { cls: 'status-pending',    icon: 'clock' },
  Processing: { cls: 'status-processing', icon: 'cog' },
  Resolved:   { cls: 'status-resolved',   icon: 'check-circle' },
  Rejected:   { cls: 'status-rejected',   icon: 'times-circle' },
};


function StatCard({ label, value, icon, color }) {
  return (
    <div className="glass-gradient p-6 rounded-3xl flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl ${color} bg-opacity-20 flex items-center justify-center flex-shrink-0 shadow-lg shadow-${color.slice(1)}-500/20`}>
        <i className={`fas fa-${icon} text-xl font-bold`} style={{color}} />
      </div>
      <div>
        <p className="text-3xl md:text-2xl font-black bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">{value ?? '—'}</p>
        <p className="text-sm text-slate-400 font-semibold uppercase tracking-wide">{label}</p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('complaints');
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [blockchain, setBlockchain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ status: '', category: '', page: 1 });
  const [updating, setUpdating] = useState({});
  const [selected, setSelected] = useState(null);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getAllComplaints(filter);
      setComplaints(data.complaints);
    } catch { toast.error('Failed to load complaints.'); }
    finally { setLoading(false); }
  }, [filter]);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await getStats();
      setStats(data);
    } catch {}
  }, []);

  const fetchBlockchain = useCallback(async () => {
    try {
      const { data } = await getBlockchain();
      setBlockchain(data);
    } catch {}
  }, []);

  useEffect(() => {
    if (!admin) { navigate('/admin/login'); return; }
    fetchComplaints();
    fetchStats();
  }, [admin, fetchComplaints, fetchStats]);

  useEffect(() => {
    if (tab === 'blockchain') fetchBlockchain();
  }, [tab, fetchBlockchain]);

  const handleStatusUpdate = async (trackingId, newStatus, note = '') => {
    setUpdating(u => ({ ...u, [trackingId]: true }));
    try {
      await updateStatus(trackingId, { status: newStatus, note });
      toast.success(`Status updated to ${newStatus}`);
      fetchComplaints();
      fetchStats();
      if (selected?.trackingId === trackingId) setSelected(p => ({ ...p, status: newStatus }));
    } catch { toast.error('Update failed.'); }
    finally { setUpdating(u => ({ ...u, [trackingId]: false })); }
  };

  if (!admin) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 animate-fade-up">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">Admin Dashboard</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            <i className="fas fa-user-shield mr-2 text-blue-400" />
            Logged in as <span className="text-white font-semibold">{admin.username}</span>
            <span className="ml-2 text-xs bg-blue-600/20 border border-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">{admin.role}</span>
          </p>
        </div>
        <button onClick={() => { logout(); navigate('/'); }} className="btn-ghost border border-white/10 text-red-400 hover:text-red-300 self-start md:self-auto text-sm">
          <i className="fas fa-sign-out-alt mr-2" />Logout
        </button>
      </div>

      {/* Stats */}

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total" value={stats.stats.total} icon="inbox" color="#3b82f6" />
          <StatCard label="Pending" value={stats.stats.pending} icon="clock" color="#f59e0b" />
          <StatCard label="Processing" value={stats.stats.processing} icon="spinner" color="#06b6d4" />
          <StatCard label="Resolved" value={stats.stats.resolved} icon="check-circle" color="#10b981" />
        </div>
      )}
      {stats && (
        <div className="glass p-8 rounded-3xl mb-8">
          <h3 className="text-xl font-black text-white mb-6 text-center">Category Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={stats.byCategory} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={80} minAngle={10}>
                {stats.byCategory.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={`hsl(${index * 80}, 70%, 55%)`} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}


      {stats && (
        <div className="grid md:grid-cols-2 gap-3 mb-6 animate-fade-up">
          <div className="card flex items-center gap-3">
            <i className={`fas fa-link text-2xl ${stats.blockchainValid ? 'text-emerald-400' : 'text-red-400'}`} />
            <div>
              <p className="text-white font-bold">Blockchain: {stats.blockchainLength} Blocks</p>
              <p className={`text-xs ${stats.blockchainValid ? 'text-emerald-400' : 'text-red-400'}`}>
                {stats.blockchainValid ? '✓ Chain integrity verified' : '✗ Chain may be compromised'}
              </p>
            </div>
          </div>
          <div className="card">
            <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider">By Category</p>
            <div className="flex flex-wrap gap-2">
              {stats.byCategory.map(c => (
                <span key={c._id} className="text-xs bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-slate-300">
                  {c._id}: <span className="font-bold text-white">{c.count}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-white/5 rounded-xl p-1 mb-6 w-fit animate-fade-up">
        {[['complaints','list','Complaints'],['blockchain','link','Blockchain']].map(([t,icon,label]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2
              ${tab === t ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:text-white'}`}>
            <i className={`fas fa-${icon}`} />{label}
          </button>
        ))}
      </div>

      {/* Complaints Tab */}
      {tab === 'complaints' && (
        <div className="animate-fade-up">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-4">
            <select value={filter.status} onChange={e => setFilter(f => ({...f, status: e.target.value, page: 1}))}
              className="input-field py-2 text-sm w-auto">
              <option value="">All Statuses</option>
              {['Pending','Processing','Resolved','Rejected'].map(s => <option key={s}>{s}</option>)}
            </select>
            <select value={filter.category} onChange={e => setFilter(f => ({...f, category: e.target.value, page: 1}))}
              className="input-field py-2 text-sm w-auto">
              <option value="">All Categories</option>
              {['Road Damage','Water Leak','Garbage','Street Light','Other'].map(c => <option key={c}>{c}</option>)}
            </select>
            <button onClick={fetchComplaints} className="btn-ghost border border-white/10 py-2 text-sm">
              <i className="fas fa-sync-alt mr-2" />Refresh
            </button>
          </div>

          {loading ? (
            <div className="card text-center py-16">
              <i className="fas fa-spinner fa-spin text-blue-400 text-3xl mb-3" />
              <p className="text-slate-400">Loading complaints...</p>
            </div>
          ) : complaints.length === 0 ? (
            <div className="card text-center py-16">
              <i className="fas fa-folder-open text-5xl text-slate-600 mb-4" />
              <p className="text-slate-400">No complaints found.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {complaints.map(c => {
                const cfg = statusConfig[c.status];
                return (
                  <div key={c._id} className="card hover:border-white/20 transition-all cursor-pointer"
                    onClick={() => setSelected(selected?.trackingId === c.trackingId ? null : c)}>
                    <div className="flex flex-col md:flex-row md:items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-mono text-sm font-bold text-blue-400">{c.trackingId}</span>
                          <span className={`status-pill px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cfg.cls} flex items-center gap-1`}>
                            <i className={`fas fa-${cfg.icon} text-[10px]`} />{c.status}
                          </span>
                        </div>
                        <p className="text-white font-semibold text-sm truncate">{c.category} — {c.department}</p>
                        <p className="text-slate-500 text-xs flex items-center gap-3 mt-0.5">
                          <span><i className="fas fa-user mr-1" />{c.name}</span>
                          <span><i className="fas fa-map-marker-alt mr-1" />{c.location}</span>
                          <span><i className="fas fa-calendar mr-1" />{new Date(c.createdAt).toLocaleDateString('en-IN')}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                        <select
                          onChange={e => e.target.value && handleStatusUpdate(c.trackingId, e.target.value)}
                          defaultValue=""
                          disabled={updating[c.trackingId]}
                          className="input-field py-1.5 text-xs w-auto">
                          <option value="" disabled>Update Status</option>
                          {['Pending','Processing','Resolved','Rejected'].map(s => <option key={s}>{s}</option>)}
                        </select>
                        {updating[c.trackingId] && <i className="fas fa-spinner fa-spin text-blue-400" />}
                      </div>
                    </div>

                    {/* Expanded details */}
                    {selected?.trackingId === c.trackingId && (
                      <div className="mt-4 pt-4 border-t border-white/10 animate-fade-up space-y-3">
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Description</p>
                          <p className="text-slate-300 text-sm">{c.description}</p>
                        </div>
                        <div className="flex flex-wrap gap-4 text-xs">
                          <div><p className="text-slate-500 mb-0.5">Phone</p><p className="text-white font-mono">{c.phone}</p></div>
                          {c.email && <div><p className="text-slate-500 mb-0.5">Email</p><p className="text-white">{c.email}</p></div>}
                          {c.wardNumber && <div><p className="text-slate-500 mb-0.5">Ward</p><p className="text-white">{c.wardNumber}</p></div>}
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 mb-2">Blockchain Hash</p>
                          <p className="font-mono text-emerald-400 text-xs break-all">{c.blockchainHash || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 mb-2">Update History</p>
                          {c.updates?.slice(0,3).map((u,i) => (
                            <p key={i} className="text-xs text-slate-400 py-1 border-b border-white/5 last:border-0">
                              <span className="text-white">{u.text}</span>
                              <span className="ml-2 text-slate-500 font-mono">{new Date(u.date).toLocaleString('en-IN')}</span>
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Blockchain Tab */}
      {tab === 'blockchain' && (
        <div className="animate-fade-up">
          {!blockchain ? (
            <div className="card text-center py-12">
              <i className="fas fa-spinner fa-spin text-blue-400 text-3xl mb-3" />
              <p className="text-slate-400">Loading chain...</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4 mb-4 p-4 card border-emerald-500/20 bg-emerald-500/5">
                <i className={`fas fa-${blockchain.isValid ? 'shield-alt text-emerald-400' : 'exclamation-triangle text-red-400'} text-2xl`} />
                <div>
                  <p className={`font-bold ${blockchain.isValid ? 'text-emerald-400' : 'text-red-400'}`}>
                    Chain {blockchain.isValid ? 'Valid' : 'INVALID'}
                  </p>
                  <p className="text-slate-400 text-xs">{blockchain.length} blocks · All complaint records immutably stored</p>
                </div>
              </div>
              <div className="space-y-3">
                {[...blockchain.chain].reverse().map((block, i) => (
                  <div key={block.index} className="card font-mono text-xs animate-chain">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-blue-400 font-bold">Block #{block.index}</span>
                      <span className="text-slate-500">{new Date(block.timestamp).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="grid md:grid-cols-2 gap-2 text-slate-400">
                      <div><span className="text-slate-500">Hash: </span><span className="text-emerald-400 break-all">{block.hash.slice(0,32)}...</span></div>
                      <div><span className="text-slate-500">Prev: </span><span className="text-slate-400 break-all">{block.previousHash.slice(0,20)}...</span></div>
                    </div>
                    {block.data?.trackingId && (
                      <div className="mt-2 pt-2 border-t border-white/5 text-slate-300">
                        <span className="text-slate-500">Record: </span>
                        {block.data.action === 'STATUS_UPDATE'
                          ? `Status → ${block.data.newStatus} for ${block.data.trackingId} by ${block.data.updatedBy}`
                          : `New complaint ${block.data.trackingId} — ${block.data.category} → ${block.data.department}`}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
