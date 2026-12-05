import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { submitComplaint } from '../services/api';

const categories = [
  { value: 'Road Damage', label: 'Road Damage / Potholes', icon: 'road', dept: 'PWD (Roads)', color: 'text-orange-400' },
  { value: 'Water Leak', label: 'Water Leakage / Shortage', icon: 'tint', dept: 'Water Authority', color: 'text-blue-400' },
  { value: 'Garbage', label: 'Garbage / Sanitation', icon: 'trash', dept: 'Health & Sanitation', color: 'text-green-400' },
  { value: 'Street Light', label: 'Street Light Not Working', icon: 'lightbulb', dept: 'Electricity Board', color: 'text-yellow-400' },
  { value: 'Other', label: 'Other Issues', icon: 'ellipsis-h', dept: 'Panchayath Office', color: 'text-slate-400' },
];

export default function ReportPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', category: '', location: '', wardNumber: '', description: '' });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.category || !form.location || !form.description) {
      return toast.error('Please fill all required fields.');
    }
    setLoading(true);
    try {
      const { data } = await submitComplaint(form);
      setSuccess(data);
      toast.success('Complaint submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="card max-w-md w-full text-center animate-fade-up">
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-check-circle text-emerald-400 text-4xl" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Submitted Successfully!</h2>
          <p className="text-slate-400 mb-6 text-sm">Your complaint has been recorded and secured on blockchain.</p>

          <div className="bg-blue-600/10 border border-blue-500/20 rounded-xl p-4 mb-4">
            <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider font-mono">Tracking ID</p>
            <p className="text-2xl font-mono font-bold text-blue-400">{success.trackingId}</p>
          </div>

          <div className="bg-white/5 rounded-xl p-3 mb-6 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Assigned to</span>
              <span className="text-white font-medium">{success.department}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Blockchain secured</span>
              <span className="text-emerald-400 font-mono text-xs truncate ml-2 max-w-[180px]">{success.blockchainHash?.slice(0,20)}...</span>
            </div>
          </div>

          <p className="text-amber-400 text-xs mb-6 flex items-center justify-center gap-2">
            <i className="fas fa-exclamation-triangle" />
            Save your Tracking ID — you'll need it to check status.
          </p>

          <div className="flex gap-3">
            <button onClick={() => navigate('/track?id=' + success.trackingId)} className="btn-primary flex-1">
              <i className="fas fa-search mr-2" />Track Now
            </button>
            <button onClick={() => { setSuccess(null); setForm({ name:'',phone:'',email:'',category:'',location:'',wardNumber:'',description:'' }); }} className="btn-ghost flex-1 border border-white/10">
              New Report
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      {/* Hero */}
      <div className="text-center mb-10 animate-fade-up">
        <span className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 text-blue-400 text-xs font-mono px-4 py-1.5 rounded-full mb-4">
          <i className="fas fa-shield-alt" /> Blockchain-Secured | Transparent Governance
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-3 leading-tight">
          Report a Civic Issue
        </h1>
        <p className="text-slate-400 text-base md:text-lg max-w-xl mx-auto">
          Submit your complaint — it's automatically routed to the right department and permanently recorded on a blockchain ledger.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <div className="card animate-fade-up">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <i className="fas fa-file-alt text-blue-400" /> Complaint Form
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Full Name *</label>
                  <input className="input-field" placeholder="e.g. Arjun Kumar" value={form.name} onChange={e => set('name', e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Phone *</label>
                  <input className="input-field" placeholder="9876543210" value={form.phone} onChange={e => set('phone', e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email (optional)</label>
                <input className="input-field" type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Issue Category *</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {categories.map(cat => (
                    <button type="button" key={cat.value} onClick={() => set('category', cat.value)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-medium transition-all duration-200
                        ${form.category === cat.value
                          ? 'bg-blue-600/20 border-blue-500/50 text-white'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'}`}>
                      <i className={`fas fa-${cat.icon} text-lg ${form.category === cat.value ? cat.color : ''}`} />
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Location / Street *</label>
                  <input className="input-field" placeholder="Main Road, Near Temple" value={form.location} onChange={e => set('location', e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Ward Number</label>
                  <input className="input-field" placeholder="Ward No. 4" value={form.wardNumber} onChange={e => set('wardNumber', e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description *</label>
                <textarea className="input-field resize-none" rows={4} placeholder="Describe the issue in detail..." value={form.description} onChange={e => set('description', e.target.value)} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? <><i className="fas fa-spinner fa-spin" /> Submitting...</> : <><i className="fas fa-paper-plane" /> Submit Complaint</>}
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2 text-sm">
              <i className="fas fa-link text-blue-400" /> Blockchain Security
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">
              Every complaint is hashed using SHA-256 and added to an immutable chain. No record can be altered or deleted once submitted.
            </p>
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2.5">
              <i className="fas fa-check-circle text-emerald-400 text-sm" />
              <span className="text-emerald-400 text-xs font-medium">Tamper-proof ledger active</span>
            </div>
          </div>

          <div className="card">
            <h3 className="font-bold text-white mb-4 text-sm flex items-center gap-2">
              <i className="fas fa-route text-blue-400" /> Auto-Routing
            </h3>
            <div className="space-y-2">
              {categories.map(cat => (
                <div key={cat.value} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <span className="text-slate-400 text-xs flex items-center gap-2">
                    <i className={`fas fa-${cat.icon} ${cat.color} w-4`} />{cat.value}
                  </span>
                  <span className="text-xs font-semibold text-blue-400">{cat.dept}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="font-bold text-white mb-4 text-sm">How it Works</h3>
            {['Submit complaint with details', 'Get unique blockchain Tracking ID', 'Auto-routed to department', 'Track live status updates'].map((step, i) => (
              <div key={i} className="flex items-start gap-3 mb-3 last:mb-0">
                <span className="w-5 h-5 rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i+1}</span>
                <p className="text-slate-400 text-xs">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
