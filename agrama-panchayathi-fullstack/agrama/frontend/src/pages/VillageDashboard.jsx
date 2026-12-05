import { useEffect, useState } from 'react';

export default function VillageDashboard() {
  const [stats, setStats] = useState({ total: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data for village dashboard
    setTimeout(() => {
      setStats({ total: 23, pending: 8 });
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><i className="fas fa-spinner fa-spin text-5xl text-emerald-400" /></div>;

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <div className="flex-1">
            <h1 className="text-4xl font-black text-white mb-2">Village Dashboard</h1>
            <p className="text-xl text-slate-400">Ward Issues & Blockchain Records</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="glass-gradient p-8 rounded-3xl text-center">
            <div className="text-3xl font-black text-emerald-400 mb-2">{stats.total}</div>
            <div className="text-slate-400 uppercase text-sm font-mono tracking-wider">Total Issues</div>
          </div>
          <div className="glass-gradient p-8 rounded-3xl text-center">
            <div className="text-3xl font-black text-amber-400 mb-2">{stats.pending}</div>
            <div className="text-slate-400 uppercase text-sm font-mono tracking-wider">Pending</div>
          </div>
          <div className="glass-gradient p-8 rounded-3xl text-center">
            <div className="text-3xl font-black text-blue-400 mb-2">12</div>
            <div className="text-slate-400 uppercase text-sm font-mono tracking-wider">Processing</div>
          </div>
          <div className="glass-gradient p-8 rounded-3xl text-center">
            <div className="text-3xl font-black text-emerald-400 mb-2">3</div>
            <div className="text-slate-400 uppercase text-sm font-mono tracking-wider">Resolved</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="glass-gradient rounded-3xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Recent Ward Complaints</h2>
            <div className="space-y-4">
              {['AGP-ABC123', 'AGP-DEF456'].map((id) => (
                <div key={id} className="card p-6 hover:shadow-emerald-500/20 transition-all">
                  <div className="flex justify-between items-start mb-3">
                    <span className="font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full text-sm font-bold">Ward 5</span>
                    <span className="px-3 py-1 rounded-full text-xs status-processing">Processing</span>
                  </div>
                  <h3 className="font-bold text-white mb-2">{id}</h3>
                  <p className="text-slate-400 text-sm mb-4">Road damage reported near school</p>
                  <div className="flex gap-2">
                    <button className="btn-ghost px-4 py-2 text-sm">View</button>
                    <button className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-white rounded-xl text-sm font-medium shadow-md shadow-emerald-600/20">Update Status</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-gradient rounded-3xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Blockchain Verification</h2>
            <div className="space-y-4">
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6">
                <div className="text-sm text-emerald-400 font-mono mb-2">✓ Chain Valid</div>
                <div className="text-2xl font-black text-emerald-400 mb-2">15 blocks</div>
                <p className="text-slate-400 text-sm">Ward complaints secured</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
