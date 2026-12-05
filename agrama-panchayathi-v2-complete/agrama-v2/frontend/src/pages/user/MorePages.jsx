import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { EmptyState, Modal, Spinner } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import { createForumPost, getForumPosts, getPublicAlerts, getPublicResources, likePost, registerVolunteer } from '../../services/api';

// ─── MORE (Hub) PAGE ─────────────────────────────────────────────────────────
export function MorePage() {
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const items = [
    { path: '/alerts', icon: 'bell', label: 'Emergency Alerts', color: 'text-red-400 bg-red-500/10 border-red-500/20' },
    { path: '/forum', icon: 'comments', label: 'Community Forum', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    { path: '/services', icon: 'building-columns', label: 'Govt Services', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
    { path: '/volunteer', icon: 'hands-helping', label: 'Volunteer', color: 'text-green-400 bg-green-500/10 border-green-500/20' },
    { path: '/feedback', icon: 'star', label: 'Feedback', color: 'text-earth-400 bg-earth-400/10 border-earth-400/20' },
    { path: '/info', icon: 'circle-info', label: 'Info & Guides', color: 'text-agrama-400 bg-agrama-500/10 border-agrama-500/20' },
  ];
  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="section-title">More</h1>
          <p className="section-sub">All features & settings</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-agrama-500/20 border border-agrama-500/30 flex items-center justify-center text-agrama-400 font-bold">
          {user.name[0]}
        </div>
      </div>

      {/* Profile card */}
      <div className="card mb-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-agrama-500 to-agrama-700 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
          {user.name[0]}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white">{user.name}</p>
          <p className="text-sm text-slate-400">{user.villageName} · House {user.houseNumber}</p>
          {user.isVolunteer && <span className="text-xs bg-green-500/10 border border-green-500/20 text-green-400 px-2 py-0.5 rounded-full">Volunteer</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        {items.map(i => (
          <button key={i.path} onClick={() => nav(i.path)}
            className={`card-sm flex items-center gap-3 active:scale-95 transition-transform text-left border ${i.color.split(' ')[1]} ${i.color.split(' ')[2]}`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${i.color.split(' ')[1]} border ${i.color.split(' ')[2]}`}>
              <i className={`fas fa-${i.icon} ${i.color.split(' ')[0]}`} />
            </div>
            <span className="text-white font-medium text-sm">{i.label}</span>
          </button>
        ))}
      </div>

      <button onClick={() => { logout(); nav('/'); }} className="btn-danger w-full py-3">
        <i className="fas fa-sign-out-alt" />Sign Out
      </button>
    </div>
  );
}

// ─── ALERTS PAGE ─────────────────────────────────────────────────────────────
export function AlertsPage() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublicAlerts(user.villageName).then(({ data }) => setAlerts(data.alerts || [])).finally(() => setLoading(false));
  }, []);

  const typeConfig = { emergency: { icon: 'triangle-exclamation', cls: 'border-red-500/30 bg-red-500/5', titleCls: 'text-red-400', iconCls: 'text-red-400' }, warning: { icon: 'circle-exclamation', cls: 'border-earth-400/30 bg-earth-400/5', titleCls: 'text-earth-400', iconCls: 'text-earth-400' }, info: { icon: 'circle-info', cls: 'border-agrama-400/30 bg-agrama-400/5', titleCls: 'text-agrama-400', iconCls: 'text-agrama-400' }, update: { icon: 'megaphone', cls: 'border-forest-400/30 bg-forest-400/5', titleCls: 'text-forest-400', iconCls: 'text-forest-400' } };

  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => nav(-1)} className="btn-icon"><i className="fas fa-arrow-left text-slate-400" /></button>
        <div><h1 className="section-title">Alerts</h1><p className="section-sub">Village announcements</p></div>
      </div>
      {loading ? <div className="flex justify-center py-16"><Spinner /></div>
        : alerts.length === 0 ? <EmptyState icon="bell-slash" title="No alerts" subtitle="All clear in your village!" />
        : <div className="space-y-3">
          {alerts.map(a => { const c = typeConfig[a.type] || typeConfig.info; return (
            <div key={a._id} className={`card border ${c.cls}`}>
              <div className="flex items-start gap-3">
                <i className={`fas fa-${c.icon} ${c.iconCls} text-lg mt-0.5 flex-shrink-0`} />
                <div>
                  <p className={`font-bold ${c.titleCls}`}>{a.title}</p>
                  <p className="text-slate-300 text-sm mt-1">{a.message}</p>
                  <p className="text-xs text-slate-500 mt-2 font-mono">{new Date(a.createdAt).toLocaleString('en-IN')} · {a.postedBy}</p>
                </div>
              </div>
            </div>
          );})}
        </div>}
    </div>
  );
}

// ─── FORUM PAGE ──────────────────────────────────────────────────────────────
export function ForumPage() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '', category: 'General' });
  const [posting, setPosting] = useState(false);

  const fetch = () => getForumPosts().then(({ data }) => setPosts(data.posts || [])).finally(() => setLoading(false));
  useEffect(() => { fetch(); }, []);

  const submit = async () => {
    if (!newPost.title || !newPost.content) return toast.error('Fill title and content.');
    setPosting(true);
    try { await createForumPost(newPost); toast.success('Posted!'); setShowNew(false); setNewPost({ title:'', content:'', category:'General' }); fetch(); }
    catch { toast.error('Failed to post.'); } finally { setPosting(false); }
  };

  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => nav(-1)} className="btn-icon"><i className="fas fa-arrow-left text-slate-400" /></button>
          <div><h1 className="section-title">Community Forum</h1><p className="section-sub">{user.villageName}</p></div>
        </div>
        <button onClick={() => setShowNew(true)} className="btn-primary text-sm py-2"><i className="fas fa-plus" />Post</button>
      </div>

      {loading ? <div className="flex justify-center py-16"><Spinner /></div>
        : posts.length === 0 ? <EmptyState icon="comments" title="No posts yet" subtitle="Start the conversation!" action={<button onClick={() => setShowNew(true)} className="btn-primary mt-2">Create Post</button>} />
        : <div className="space-y-3">
          {posts.map(p => (
            <div key={p._id} className="card">
              {p.isPinned && <div className="flex items-center gap-1.5 mb-2 text-earth-400 text-xs"><i className="fas fa-thumbtack" />Pinned</div>}
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-semibold text-white">{p.title}</h3>
                <span className="text-xs bg-white/5 border border-white/10 text-slate-400 px-2 py-0.5 rounded-full flex-shrink-0">{p.category}</span>
              </div>
              <p className="text-slate-400 text-sm line-clamp-2">{p.content}</p>
              <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/5">
                <button onClick={() => likePost(p._id).then(fetch)} className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-400 transition-colors">
                  <i className="fas fa-heart" />{p.likes}
                </button>
                <span className="flex items-center gap-1.5 text-xs text-slate-500"><i className="fas fa-reply" />{p.replies?.length || 0}</span>
                <span className="text-xs text-slate-600 ml-auto">{p.authorName} · {new Date(p.createdAt).toLocaleDateString('en-IN')}</span>
              </div>
            </div>
          ))}
        </div>}

      <Modal open={showNew} onClose={() => setShowNew(false)} title="New Post">
        <div className="space-y-4">
          <div><label className="text-xs text-slate-400 uppercase mb-1.5 block">Title</label><input className="input" placeholder="Post title" value={newPost.title} onChange={e => setNewPost(p => ({...p, title: e.target.value}))} /></div>
          <div><label className="text-xs text-slate-400 uppercase mb-1.5 block">Category</label>
            <select className="input" value={newPost.category} onChange={e => setNewPost(p => ({...p, category: e.target.value}))}>
              {['General','Problem','Solution','Announcement'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div><label className="text-xs text-slate-400 uppercase mb-1.5 block">Content</label><textarea className="input resize-none" rows={4} value={newPost.content} onChange={e => setNewPost(p => ({...p, content: e.target.value}))} /></div>
          <button onClick={submit} disabled={posting} className="btn-primary w-full">{posting ? 'Posting...' : 'Submit Post'}</button>
        </div>
      </Modal>
    </div>
  );
}

// ─── SERVICES PAGE ───────────────────────────────────────────────────────────
export function ServicesPage() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { getPublicResources(user.villageName).then(({ data }) => setResources(data.resources || [])).finally(() => setLoading(false)); }, []);
  const typeColors = { Government:'text-agrama-400', NGO:'text-forest-400', Healthcare:'text-red-400', Education:'text-purple-400', Emergency:'text-earth-400' };
  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => nav(-1)} className="btn-icon"><i className="fas fa-arrow-left text-slate-400" /></button>
        <div><h1 className="section-title">Services</h1><p className="section-sub">Govt & NGO resources</p></div>
      </div>
      {loading ? <div className="flex justify-center py-16"><Spinner /></div>
        : resources.length === 0 ? <EmptyState icon="building-columns" title="No resources yet" subtitle="Resources will appear here when added by admin" />
        : <div className="space-y-3">
          {resources.map(r => (
            <div key={r._id} className="card">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-white">{r.name}</h3>
                <span className={`text-xs font-medium ${typeColors[r.type]}`}>{r.type}</span>
              </div>
              {r.description && <p className="text-slate-400 text-sm mb-3">{r.description}</p>}
              <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                {r.contactPhone && <a href={`tel:${r.contactPhone}`} className="flex items-center gap-1 text-agrama-400 hover:text-agrama-300"><i className="fas fa-phone" />{r.contactPhone}</a>}
                {r.contactEmail && <a href={`mailto:${r.contactEmail}`} className="flex items-center gap-1 text-agrama-400"><i className="fas fa-envelope" />{r.contactEmail}</a>}
                {r.website && <a href={r.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-agrama-400"><i className="fas fa-globe" />Website</a>}
                {r.address && <span className="flex items-center gap-1"><i className="fas fa-map-pin" />{r.address}</span>}
              </div>
            </div>
          ))}
        </div>}
    </div>
  );
}

// ─── VOLUNTEER PAGE ───────────────────────────────────────────────────────────
export function VolunteerPage() {
  const { user, updateUser } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ skills: [] });
  const [loading, setLoading] = useState(false);
  const SKILLS = ['First Aid', 'Construction', 'Agriculture', 'IT Support', 'Teaching', 'Medical', 'Driving', 'Translation'];

  if (user.isVolunteer) return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => nav(-1)} className="btn-icon"><i className="fas fa-arrow-left text-slate-400" /></button>
        <h1 className="section-title">Volunteer</h1>
      </div>
      <div className="card text-center py-10">
        <i className="fas fa-hands-helping text-4xl text-forest-400 mb-3" />
        <h2 className="text-xl font-bold text-white font-display mb-2">You're a Volunteer!</h2>
        <p className="text-slate-400 text-sm">Thank you for contributing to {user.villageName}.</p>
        <div className="flex flex-wrap justify-center gap-2 mt-4">
          {user.volunteerSkills?.map(s => <span key={s} className="px-3 py-1 bg-forest-500/10 border border-forest-500/20 text-forest-400 text-xs rounded-full">{s}</span>)}
        </div>
      </div>
    </div>
  );

  const toggle = (skill) => setForm(f => ({ skills: f.skills.includes(skill) ? f.skills.filter(s => s !== skill) : [...f.skills, skill] }));
  const submit = async () => {
    setLoading(true);
    try {
      await registerVolunteer({ userId: user.id, name: user.name, phone: user.phone, villageName: user.villageName, skills: form.skills });
      updateUser({ isVolunteer: true, volunteerSkills: form.skills });
      toast.success('Registered as volunteer!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => nav(-1)} className="btn-icon"><i className="fas fa-arrow-left text-slate-400" /></button>
        <div><h1 className="section-title">Become a Volunteer</h1><p className="section-sub">Help your village</p></div>
      </div>
      <div className="card mb-5 bg-forest-500/5 border-forest-500/20">
        <i className="fas fa-hands-helping text-forest-400 text-2xl mb-3" />
        <p className="text-white font-semibold mb-1">Make a Difference</p>
        <p className="text-slate-400 text-sm">Volunteers help resolve issues faster and build stronger communities.</p>
      </div>
      <div className="card">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Your Skills</label>
        <div className="grid grid-cols-2 gap-2 mb-5">
          {SKILLS.map(s => (
            <button key={s} onClick={() => toggle(s)} type="button"
              className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-all active:scale-95
                ${form.skills.includes(s) ? 'bg-forest-500/20 border-forest-500/40 text-forest-400' : 'bg-white/5 border-white/10 text-slate-400'}`}>
              {s}
            </button>
          ))}
        </div>
        <button onClick={submit} disabled={loading || form.skills.length === 0} className="btn-success w-full py-3">
          {loading ? <><i className="fas fa-spinner fa-spin" />Registering...</> : <><i className="fas fa-check" />Register as Volunteer</>}
        </button>
      </div>
    </div>
  );
}

// ─── INFO PAGE ───────────────────────────────────────────────────────────────
export function InfoPage() {
  const nav = useNavigate();
  const faqs = [
    { q: 'How do I report an issue?', a: 'Tap the "+" button at the bottom to open the Report Issue form. Fill in the details and submit.' },
    { q: 'What is a Tracking ID?', a: 'A unique code (e.g., AGP-XYZ123) given after submission. Use it in "Track ID" to follow status.' },
    { q: 'How is my data secured?', a: 'Every submission is recorded on a SHA-256 blockchain — making records tamper-proof.' },
    { q: 'How long does resolution take?', a: 'Typically 3–14 days depending on issue type. Critical issues are prioritized.' },
    { q: 'Can I upload photos?', a: 'Yes! Up to 5 photos per issue. Photos help speed up resolution.' },
  ];
  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => nav(-1)} className="btn-icon"><i className="fas fa-arrow-left text-slate-400" /></button>
        <div><h1 className="section-title">Info & Guides</h1><p className="section-sub">How to use the portal</p></div>
      </div>
      <div className="space-y-3">
        {faqs.map((f, i) => (
          <div key={i} className="card">
            <p className="font-semibold text-white text-sm mb-1.5"><i className="fas fa-circle-question text-agrama-400 mr-2" />{f.q}</p>
            <p className="text-slate-400 text-sm pl-6">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── FEEDBACK PAGE ───────────────────────────────────────────────────────────
export function FeedbackPage() {
  const nav = useNavigate();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (!rating) return toast.error('Select a rating.');
    setLoading(true);
    setTimeout(() => { toast.success('Thank you for your feedback!'); nav(-1); setLoading(false); }, 1000);
  };
  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => nav(-1)} className="btn-icon"><i className="fas fa-arrow-left text-slate-400" /></button>
        <div><h1 className="section-title">Feedback</h1><p className="section-sub">Rate your experience</p></div>
      </div>
      <div className="card">
        <p className="font-semibold text-white mb-4">How would you rate our service?</p>
        <div className="flex justify-center gap-3 mb-5">
          {[1,2,3,4,5].map(s => (
            <button key={s} onClick={() => setRating(s)}
              className={`text-3xl transition-transform active:scale-90 ${s <= rating ? 'text-earth-400' : 'text-slate-600'}`}>
              <i className={`fas fa-star`} />
            </button>
          ))}
        </div>
        <textarea className="input resize-none mb-4" rows={4} placeholder="Share your thoughts..."
          value={comment} onChange={e => setComment(e.target.value)} />
        <button onClick={submit} disabled={loading} className="btn-primary w-full">
          {loading ? 'Submitting...' : <><i className="fas fa-paper-plane" />Submit Feedback</>}
        </button>
      </div>
    </div>
  );
}
