import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { CategoryIcon, EmptyState, Spinner, StatusPill } from '../../components/common/UI';
import { getMyIssues, trackIssue } from '../../services/api';

const STATUSES = ['', 'Pending', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected'];
const CATS = ['', 'Water', 'Electricity', 'Roads', 'Health', 'Agriculture', 'Sanitation', 'Education', 'Other'];

export default function MyIssuesPage() {
  const nav = useNavigate();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ status: '', category: '' });
  const [trackId, setTrackId] = useState('');
  const [tracked, setTracked] = useState(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState('list'); // list | track

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const { data } = await getMyIssues(filter);
      setIssues(data.issues || []);
    } catch { toast.error('Failed to load issues.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchIssues(); }, [filter]);

  const handleTrack = async () => {
    if (!trackId.trim()) return;
    setTrackLoading(true); setTracked(null);
    try {
      const { data } = await trackIssue(trackId.trim().toUpperCase());
      setTracked(data);
    } catch (err) { toast.error(err.response?.data?.message || 'Not found.'); }
    finally { setTrackLoading(false); }
  };

  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="section-title">My Issues</h1>
          <p className="section-sub">Track your submitted complaints</p>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 bg-white/5 rounded-xl p-1 mb-5">
        {[['list', 'list-check', 'All Issues'], ['track', 'search', 'Track ID']].map(([t, icon, lbl]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all
              ${tab === t ? 'bg-agrama-500 text-white shadow-glow-sm' : 'text-slate-400 hover:text-white'}`}>
            <i className={`fas fa-${icon}`} />{lbl}
          </button>
        ))}
      </div>

      {tab === 'track' ? (
        <div>
          <div className="relative mb-5">
            <i className="fas fa-hashtag absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input className="input pl-9 pr-24 font-mono uppercase" placeholder="AGP-XXXXXX"
              value={trackId} onChange={e => setTrackId(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleTrack()} />
            <button onClick={handleTrack} disabled={trackLoading}
              className="absolute right-2 top-2 bottom-2 btn-primary px-4 text-sm rounded-lg">
              {trackLoading ? <i className="fas fa-spinner fa-spin" /> : 'Track'}
            </button>
          </div>

          {tracked && (
            <div className="space-y-3 animate-fade-up">
              <div className="card">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <CategoryIcon category={tracked.issue.category} />
                    <div>
                      <h3 className="font-bold text-white">{tracked.issue.title}</h3>
                      <p className="text-xs text-slate-500 font-mono">{tracked.issue.trackingId}</p>
                    </div>
                  </div>
                  <StatusPill status={tracked.issue.status} />
                </div>
                <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                  <div><p className="text-slate-500 text-xs mb-0.5">Department</p><p className="text-agrama-400 font-semibold">{tracked.issue.department}</p></div>
                  <div><p className="text-slate-500 text-xs mb-0.5">Priority</p><p className="text-white">{tracked.issue.priority}</p></div>
                </div>
                {tracked.blockchainVerified && (
                  <div className="flex items-center gap-2 p-2.5 bg-forest-500/10 border border-forest-500/20 rounded-lg">
                    <i className="fas fa-link text-forest-400 text-sm" />
                    <span className="text-forest-400 text-xs font-semibold">Blockchain Verified</span>
                    <span className="text-slate-500 text-xs font-mono ml-auto">{tracked.issue.blockchainHash?.slice(0,16)}...</span>
                  </div>
                )}
              </div>

              <div className="card">
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2 text-sm">
                  <i className="fas fa-timeline text-agrama-400" />Progress History
                </h3>
                <div className="relative pl-5 border-l border-white/10 ml-1 space-y-4">
                  {tracked.issue.updates?.map((u, i) => (
                    <div key={i} className="relative">
                      <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-agrama-500 border-2 border-night-950" />
                      <p className="text-white text-sm font-medium">{u.text}</p>
                      <p className="text-slate-500 text-xs mt-0.5 font-mono">{new Date(u.date).toLocaleString('en-IN')}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
            <select className="input py-2 text-sm min-w-fit" value={filter.status}
              onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}>
              {STATUSES.map(s => <option key={s} value={s}>{s || 'All Status'}</option>)}
            </select>
            <select className="input py-2 text-sm min-w-fit" value={filter.category}
              onChange={e => setFilter(f => ({ ...f, category: e.target.value }))}>
              {CATS.map(c => <option key={c} value={c}>{c || 'All Categories'}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><Spinner /></div>
          ) : issues.length === 0 ? (
            <EmptyState icon="inbox" title="No issues found" subtitle="Try changing filters or report a new issue"
              action={<button onClick={() => nav('/report')} className="btn-primary mt-2"><i className="fas fa-plus" />Report Issue</button>} />
          ) : (
            <div className="space-y-3">
              {issues.map(issue => (
                <div key={issue._id} onClick={() => setSelected(selected?._id === issue._id ? null : issue)}
                  className="card active:scale-[0.98] transition-transform cursor-pointer">
                  <div className="flex items-center gap-3">
                    <CategoryIcon category={issue.category} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-white font-semibold text-sm truncate">{issue.title}</p>
                        <StatusPill status={issue.status} />
                      </div>
                      <p className="text-slate-500 text-xs font-mono mt-0.5">{issue.trackingId} · {new Date(issue.createdAt).toLocaleDateString('en-IN')}</p>
                    </div>
                  </div>

                  {selected?._id === issue._id && (
                    <div className="mt-4 pt-4 border-t border-white/5 space-y-3 animate-fade-in">
                      <p className="text-slate-300 text-sm">{issue.description}</p>
                      <div className="flex flex-wrap gap-3 text-xs">
                        <span className="text-slate-400"><i className="fas fa-building-columns mr-1 text-agrama-400" />{issue.department}</span>
                        <span className="text-slate-400"><i className="fas fa-flag mr-1 text-earth-400" />{issue.priority}</span>
                        {issue.location?.address && <span className="text-slate-400"><i className="fas fa-map-pin mr-1 text-red-400" />{issue.location.address}</span>}
                      </div>
                      {issue.photos?.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto">
                          {issue.photos.map((p, i) => (
                            <img key={i} src={p.url} className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-white/10" alt="" />
                          ))}
                        </div>
                      )}
                      {issue.blockchainHash && (
                        <div className="flex items-center gap-2 p-2 bg-forest-500/10 border border-forest-500/20 rounded-lg">
                          <i className="fas fa-link text-forest-400 text-xs" />
                          <span className="text-forest-400 text-xs font-mono">{issue.blockchainHash.slice(0,28)}...</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
