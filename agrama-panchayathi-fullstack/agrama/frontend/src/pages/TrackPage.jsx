import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { trackComplaint } from '../services/api';

const statusConfig = {
  Pending:    { cls: 'status-pending',    icon: 'clock',          label: 'Pending' },
  Processing: { cls: 'status-processing', icon: 'cog fa-spin',    label: 'In Progress' },
  Resolved:   { cls: 'status-resolved',   icon: 'check-circle',   label: 'Resolved' },
  Rejected:   { cls: 'status-rejected',   icon: 'times-circle',   label: 'Rejected' },
};

const categoryIcons = { 'Road Damage':'road','Water Leak':'tint','Garbage':'trash','Street Light':'lightbulb','Other':'ellipsis-h' };

export default function TrackPage() {
  const [params] = useSearchParams();
  const [id, setId] = useState(params.get('id') || '');
  const [loading, setLoading] = useState(false);
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e?.preventDefault();
    if (!id.trim()) return toast.error('Please enter a Tracking ID.');
    setLoading(true); setError(''); setComplaint(null);
    try {
      const { data } = await trackComplaint(id.trim());
      setComplaint(data.complaint);
    } catch (err) {
      setError(err.response?.data?.message || 'No complaint found with this ID.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.get('id')) handleTrack();
  }, []);

  const cfg = complaint ? statusConfig[complaint.status] : null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 md:py-12">
      <div className="text-center mb-10 animate-fade-up">
        <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3">Track Your Complaint</h1>
        <p className="text-slate-400 text-sm">Enter the Tracking ID you received after submission.</p>
      </div>

      <form onSubmit={handleTrack} className="relative mb-8 animate-fade-up">
        <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          className="w-full pl-11 pr-36 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-lg font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all"
          placeholder="AGP-ABC123"
          value={id}
          onChange={e => setId(e.target.value.toUpperCase())}
        />
        <button type="submit" disabled={loading} className="absolute right-2 top-2 bottom-2 btn-primary px-8 disabled:opacity-60">
          {loading ? <i className="fas fa-spinner fa-spin" /> : 'Track'}
        </button>
      </form>

      {error && (
        <div className="card border-red-500/20 bg-red-500/5 text-center animate-fade-up">
          <i className="fas fa-exclamation-circle text-red-400 text-3xl mb-3" />
          <p className="text-red-400 font-semibold">{error}</p>
          <p className="text-slate-500 text-sm mt-1">Check the ID and try again.</p>
        </div>
      )}

      {complaint && (
        <div className="space-y-4 animate-fade-up">
          {/* Header Card */}
          <div className="card">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <i className={`fas fa-${categoryIcons[complaint.category] || 'file'} text-blue-400 text-xl`} />
                </div>
                <div>
                  <h2 className="font-bold text-white text-lg">{complaint.category}</h2>
                  <p className="text-slate-400 text-xs font-mono">{complaint.trackingId} · {new Date(complaint.createdAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}</p>
                </div>
              </div>
              <span className={`status-pill px-4 py-1.5 rounded-full text-sm font-semibold border ${cfg.cls} flex items-center gap-2 w-fit`}>
                <i className={`fas fa-${cfg.icon}`} />{cfg.label}
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="card">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Assigned Department</p>
              <p className="text-blue-400 font-bold">{complaint.department}</p>
            </div>
            <div className="card">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Location</p>
              <p className="text-white font-medium flex items-center gap-2">
                <i className="fas fa-map-marker-alt text-blue-400 text-xs" />{complaint.location}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="card">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Description</p>
            <p className="text-slate-300 text-sm leading-relaxed">{complaint.description}</p>
          </div>

          {/* Blockchain Verification */}
          <div className={`card ${complaint.blockchainVerified ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
            <div className="flex items-center gap-3 mb-2">
              <i className={`fas fa-${complaint.blockchainVerified ? 'shield-alt text-emerald-400' : 'exclamation-triangle text-red-400'} text-xl`} />
              <div>
                <p className={`font-bold ${complaint.blockchainVerified ? 'text-emerald-400' : 'text-red-400'}`}>
                  {complaint.blockchainVerified ? 'Blockchain Verified' : 'Verification Pending'}
                </p>
                <p className="text-xs text-slate-500 font-mono break-all">{complaint.blockchainHash || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Progress Timeline */}
          <div className="card">
            <h3 className="font-bold text-white mb-5 flex items-center gap-2">
              <i className="fas fa-history text-blue-400" /> Progress Timeline
            </h3>
            <div className="relative ml-3">
              <div className="absolute left-0 top-0 bottom-0 w-px bg-white/10" />
              {complaint.updates.map((u, i) => (
                <div key={i} className="relative pl-7 pb-5 last:pb-0">
                  <div className="absolute left-[-5px] top-1 w-2.5 h-2.5 rounded-full bg-blue-500 border-2 border-gov-dark" />
                  <p className="text-sm text-white font-medium">{u.text}</p>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">
                    {new Date(u.date).toLocaleString('en-IN')}
                    {u.updatedBy && u.updatedBy !== 'System' && <span className="ml-2 text-blue-400">· {u.updatedBy}</span>}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
