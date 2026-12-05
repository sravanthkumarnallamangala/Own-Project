import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { submitIssue } from '../../services/api';

const CATEGORIES = [
  { value: 'Water', icon: 'tint', color: 'text-blue-400' },
  { value: 'Electricity', icon: 'bolt', color: 'text-yellow-400' },
  { value: 'Roads', icon: 'road', color: 'text-orange-400' },
  { value: 'Health', icon: 'heart-pulse', color: 'text-red-400' },
  { value: 'Agriculture', icon: 'seedling', color: 'text-green-400' },
  { value: 'Sanitation', icon: 'trash', color: 'text-teal-400' },
  { value: 'Education', icon: 'graduation-cap', color: 'text-purple-400' },
  { value: 'Other', icon: 'ellipsis-h', color: 'text-slate-400' },
];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export default function ReportPage() {
  const nav = useNavigate();
  const fileRef = useRef();
  const [form, setForm] = useState({ category: '', title: '', description: '', priority: 'Medium', address: '', landmark: '' });
  const [photos, setPhotos] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [location, setLocation] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);

  const handlePhotos = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setPhotos(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const removePhoto = (i) => {
    setPhotos(p => p.filter((_, idx) => idx !== i));
    setPreviews(p => p.filter((_, idx) => idx !== i));
  };

  const getLocation = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported.');
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => { setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setGeoLoading(false); toast.success('Location captured!'); },
      () => { setGeoLoading(false); toast.error('Could not get location. Please allow access.'); }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) return toast.error('Select a category.');
    if (!form.title.trim() || !form.description.trim()) return toast.error('Fill title and description.');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (location) { fd.append('latitude', location.lat); fd.append('longitude', location.lng); }
      photos.forEach(p => fd.append('photos', p));
      const { data } = await submitIssue(fd);
      setSuccess(data);
    } catch (err) { toast.error(err.response?.data?.message || 'Submission failed.'); }
    finally { setLoading(false); }
  };

  if (success) return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center animate-fade-up">
        <div className="w-20 h-20 rounded-3xl bg-forest-500/10 border border-forest-500/20 flex items-center justify-center mx-auto mb-5">
          <i className="fas fa-check-circle text-forest-400 text-4xl" />
        </div>
        <h2 className="text-2xl font-bold text-white font-display mb-2">Submitted!</h2>
        <p className="text-slate-400 text-sm mb-5">Your issue has been submitted and recorded on blockchain.</p>
        <div className="card mb-4">
          <p className="text-xs text-slate-400 mb-1">Tracking ID</p>
          <p className="text-2xl font-mono font-bold text-agrama-400">{success.trackingId}</p>
          <p className="text-xs text-slate-500 mt-2 flex items-center justify-center gap-1">
            <i className="fas fa-link text-forest-400" />Blockchain: {success.blockchainHash?.slice(0,24)}...
          </p>
        </div>
        <p className="text-xs text-earth-400 mb-5 flex items-center justify-center gap-1">
          <i className="fas fa-exclamation-triangle" />Save your Tracking ID
        </p>
        <div className="flex gap-3">
          <button onClick={() => nav('/my-issues')} className="btn-primary flex-1">View My Issues</button>
          <button onClick={() => { setSuccess(null); setForm({ category:'', title:'', description:'', priority:'Medium', address:'', landmark:'' }); setPhotos([]); setPreviews([]); setLocation(null); }} className="btn-secondary flex-1">New Report</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="px-4 pt-6 pb-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => nav(-1)} className="btn-icon"><i className="fas fa-arrow-left text-slate-400" /></button>
        <div>
          <h1 className="section-title">Report Issue</h1>
          <p className="section-sub">Submit with photo & location</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Category */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Category *</label>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map(c => (
              <button type="button" key={c.value} onClick={() => setForm(f => ({ ...f, category: c.value }))}
                className={`cat-chip py-3 ${form.category === c.value ? 'cat-chip-active' : 'cat-chip-idle'}`}>
                <i className={`fas fa-${c.icon} text-xl ${form.category === c.value ? c.color : ''}`} />
                <span className="text-[10px] leading-tight">{c.value}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Issue Title *</label>
          <input className="input" placeholder="Brief summary of the problem" value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description *</label>
          <textarea className="input resize-none" rows={4} placeholder="Describe the issue in detail..."
            value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        </div>

        {/* Priority */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Priority</label>
          <div className="flex gap-2">
            {PRIORITIES.map(p => (
              <button type="button" key={p} onClick={() => setForm(f => ({ ...f, priority: p }))}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all
                  ${form.priority === p
                    ? p === 'Critical' ? 'bg-red-500/20 border-red-500/40 text-red-400'
                      : p === 'High' ? 'bg-orange-500/20 border-orange-500/40 text-orange-400'
                      : p === 'Medium' ? 'bg-earth-400/20 border-earth-400/40 text-earth-400'
                      : 'bg-forest-500/20 border-forest-500/40 text-forest-400'
                    : 'bg-white/5 border-white/10 text-slate-400'}`}>
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Photos */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Photos (up to 5)</label>
          <div className="flex gap-2 flex-wrap">
            {previews.map((src, i) => (
              <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-white/10">
                <img src={src} className="w-full h-full object-cover" alt="" />
                <button type="button" onClick={() => removePhoto(i)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center">
                  <i className="fas fa-times" />
                </button>
              </div>
            ))}
            {previews.length < 5 && (
              <button type="button" onClick={() => fileRef.current.click()}
                className="w-20 h-20 rounded-xl border-2 border-dashed border-white/20 hover:border-agrama-400 flex flex-col items-center justify-center text-slate-500 hover:text-agrama-400 transition-all active:scale-95">
                <i className="fas fa-camera text-xl mb-1" />
                <span className="text-[10px]">Add Photo</span>
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple capture="environment" className="hidden" onChange={handlePhotos} />
        </div>

        {/* Location */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Location</label>
          <button type="button" onClick={getLocation} disabled={geoLoading}
            className={`w-full py-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all mb-3
              ${location ? 'bg-forest-500/10 border-forest-500/20 text-forest-400' : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'}`}>
            {geoLoading ? <><i className="fas fa-spinner fa-spin" />Getting location...</>
              : location ? <><i className="fas fa-location-dot" />Location captured ✓</>
              : <><i className="fas fa-crosshairs" />Capture Live Location</>}
          </button>
          <input className="input mb-2" placeholder="Street address / landmark" value={form.address}
            onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
          <input className="input" placeholder="Nearby landmark (optional)" value={form.landmark}
            onChange={e => setForm(f => ({ ...f, landmark: e.target.value }))} />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-base">
          {loading ? <><i className="fas fa-spinner fa-spin" />Submitting...</> : <><i className="fas fa-paper-plane" />Submit Issue</>}
        </button>
      </form>
    </div>
  );
}
