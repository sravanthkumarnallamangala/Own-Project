import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CategoryIcon, EmptyState, Modal, Spinner, StatusPill } from '../../components/common/UI';
import { adminGetIssues, adminUpdateStatus } from '../../services/api';

const STATUSES = ['', 'Pending', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected'];
const CATEGORIES = ['', 'Water', 'Electricity', 'Roads', 'Health', 'Agriculture', 'Sanitation', 'Education', 'Other'];

export default function AdminIssuesPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ status: '', category: '', search: '', page: 1 });
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState({});
  const [detailModal, setDetailModal] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: '', note: '' });

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminGetIssues(filter);
      setIssues(data.issues || []);
      setTotal(data.total || 0);
    } catch { toast.error('Failed to load issues.'); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleUpdate = async (trackingId) => {
    if (!updateForm.status) return toast.error('Select a status.');
    setUpdating(u => ({ ...u, [trackingId]: true }));
    try {
      await adminUpdateStatus(trackingId, updateForm);
      toast.success('Status updated!');
      setDetailModal(null);
      fetch();
    } catch { toast.error('Update failed.'); }
    finally { setUpdating(u => ({ ...u, [trackingId]: false })); }
  };

  const priorityColor = {
    Low: 'text-forest-400', Medium: 'text-earth-400', High: 'text-orange-400', Critical: 'text-red-400'
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Manage Issues</h1>
        <p className="text-slate-400 text-sm mt-0.5">{total} total complaints in your village</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
            <input className="input pl-10 py-2.5" placeholder="Search by ID, name, title..."
              value={filter.search} onChange={e => setFilter(f => ({ ...f, search: e.target.value, page: 1 }))} />
          </div>
          <select className="input py-2.5 md:w-40" value={filter.status}
            onChange={e => setFilter(f => ({ ...f, status: e.target.value, page: 1 }))}>
            {STATUSES.map(s => <option key={s} value={s}>{s || 'All Status'}</option>)}
          </select>
          <select className="input py-2.5 md:w-44" value={filter.category}
            onChange={e => setFilter(f => ({ ...f, category: e.target.value, page: 1 }))}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c || 'All Categories'}</option>)}
          </select>
          <button onClick={fetch} className="btn-secondary py-2.5 px-4">
            <i className="fas fa-sync-alt" />
          </button>
        </div>
      </div>

      {/* Table / Card list */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : issues.length === 0 ? (
        <EmptyState icon="folder-open" title="No issues found" subtitle="Try adjusting your filters" />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block card overflow-hidden p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  {['ID / User', 'Category', 'Issue', 'Priority', 'Status', 'Date', 'Action'].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {issues.map(issue => (
                  <tr key={issue._id} className="hover:bg-white/3 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-mono text-xs text-agrama-400 font-semibold">{issue.trackingId}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{issue.userName}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <CategoryIcon category={issue.category} size="sm" />
                        <span className="text-sm text-slate-300">{issue.category}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 max-w-[200px]">
                      <p className="text-sm text-white truncate">{issue.title}</p>
                      <p className="text-xs text-slate-500 truncate">{issue.location?.address || issue.location?.landmark || '—'}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold ${priorityColor[issue.priority]}`}>
                        <i className="fas fa-flag mr-1" />{issue.priority}
                      </span>
                    </td>
                    <td className="px-5 py-4"><StatusPill status={issue.status} /></td>
                    <td className="px-5 py-4">
                      <p className="text-xs text-slate-500">{new Date(issue.createdAt).toLocaleDateString('en-IN')}</p>
                    </td>
                    <td className="px-5 py-4">
                      <button onClick={() => { setDetailModal(issue); setUpdateForm({ status: issue.status, note: '' }); }}
                        className="btn-secondary text-xs py-1.5 px-3">
                        <i className="fas fa-pencil" />Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {issues.map(issue => (
              <div key={issue._id} className="card">
                <div className="flex items-start gap-3 mb-3">
                  <CategoryIcon category={issue.category} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-white font-semibold text-sm truncate">{issue.title}</p>
                      <StatusPill status={issue.status} />
                    </div>
                    <p className="text-xs text-agrama-400 font-mono">{issue.trackingId}</p>
                    <p className="text-xs text-slate-500">{issue.userName} · {new Date(issue.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold ${priorityColor[issue.priority]}`}>
                    <i className="fas fa-flag mr-1" />{issue.priority}
                  </span>
                  <button onClick={() => { setDetailModal(issue); setUpdateForm({ status: issue.status, note: '' }); }}
                    className="btn-secondary text-xs py-1.5 px-4">
                    <i className="fas fa-pencil" />Update Status
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Showing {issues.length} of {total}</p>
            <div className="flex gap-2">
              <button onClick={() => setFilter(f => ({ ...f, page: Math.max(1, f.page - 1) }))}
                disabled={filter.page === 1} className="btn-secondary text-sm py-2 px-4 disabled:opacity-40">
                <i className="fas fa-chevron-left" />
              </button>
              <span className="px-4 py-2 text-sm text-slate-400 bg-white/5 rounded-xl border border-white/10">
                Page {filter.page}
              </span>
              <button onClick={() => setFilter(f => ({ ...f, page: f.page + 1 }))}
                disabled={issues.length < 20} className="btn-secondary text-sm py-2 px-4 disabled:opacity-40">
                <i className="fas fa-chevron-right" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Detail / Update Modal */}
      <Modal open={!!detailModal} onClose={() => setDetailModal(null)} title={`Update: ${detailModal?.trackingId}`}>
        {detailModal && (
          <div className="space-y-4">
            {/* Issue summary */}
            <div className="p-4 bg-white/5 rounded-xl space-y-2">
              <div className="flex items-center gap-3">
                <CategoryIcon category={detailModal.category} size="sm" />
                <div>
                  <p className="text-white font-semibold">{detailModal.title}</p>
                  <p className="text-slate-400 text-xs">{detailModal.category} · {detailModal.department}</p>
                </div>
              </div>
              <p className="text-slate-300 text-sm">{detailModal.description}</p>
              {detailModal.location?.address && (
                <p className="text-xs text-slate-500"><i className="fas fa-map-pin mr-1 text-agrama-400" />{detailModal.location.address}</p>
              )}
              {detailModal.photos?.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pt-1">
                  {detailModal.photos.map((p, i) => (
                    <a key={i} href={p.url} target="_blank" rel="noreferrer">
                      <img src={p.url} className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-white/10" alt="" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Citizen info */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-slate-500 text-xs mb-1">Citizen</p>
                <p className="text-white font-medium">{detailModal.userName}</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-slate-500 text-xs mb-1">House No.</p>
                <p className="text-white font-mono font-medium">{detailModal.houseNumber}</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-slate-500 text-xs mb-1">Phone</p>
                <a href={`tel:${detailModal.userPhone}`} className="text-agrama-400 font-medium">{detailModal.userPhone}</a>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-slate-500 text-xs mb-1">Priority</p>
                <p className={`font-semibold ${priorityColor[detailModal.priority]}`}>{detailModal.priority}</p>
              </div>
            </div>

            {/* Blockchain hash */}
            {detailModal.blockchainHash && (
              <div className="p-3 bg-forest-500/5 border border-forest-500/20 rounded-xl flex items-center gap-2">
                <i className="fas fa-link text-forest-400 text-sm flex-shrink-0" />
                <p className="text-xs text-forest-400 font-mono break-all">{detailModal.blockchainHash}</p>
              </div>
            )}

            {/* Update controls */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">New Status</label>
              <div className="grid grid-cols-3 gap-2">
                {['Acknowledged','In Progress','Resolved','Rejected','Pending','Closed'].map(s => (
                  <button key={s} type="button" onClick={() => setUpdateForm(f => ({ ...f, status: s }))}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all
                      ${updateForm.status === s
                        ? s === 'Resolved' ? 'bg-forest-500/20 border-forest-500/40 text-forest-400'
                          : s === 'Rejected' ? 'bg-red-500/20 border-red-500/40 text-red-400'
                          : 'bg-agrama-500/20 border-agrama-500/40 text-agrama-400'
                        : 'bg-white/5 border-white/10 text-slate-400'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Admin Note (optional)</label>
              <textarea className="input resize-none" rows={3} placeholder="Add a note for the citizen..."
                value={updateForm.note} onChange={e => setUpdateForm(f => ({ ...f, note: e.target.value }))} />
            </div>

            <button onClick={() => handleUpdate(detailModal.trackingId)}
              disabled={updating[detailModal.trackingId] || !updateForm.status}
              className="btn-primary w-full py-3.5">
              {updating[detailModal.trackingId]
                ? <><i className="fas fa-spinner fa-spin" />Updating...</>
                : <><i className="fas fa-check" />Update Status</>}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
