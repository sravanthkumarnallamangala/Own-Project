import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Filler, Legend, LinearScale, LineElement, PointElement, Title, Tooltip } from 'chart.js';
import { useEffect, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Spinner, StatCard } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import { adminGetStats } from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement, Filler);

const chartOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#fff', bodyColor: '#94a3b8', padding: 12, cornerRadius: 8 } },
  scales: { x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 11 } } }, y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 11 } } } }
};

export default function AdminDashboard() {
  const { admin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminGetStats().then(({ data }) => setStats(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;
  if (!stats) return null;

  const catColors = ['#38bdf8','#facc15','#fb923c','#f87171','#4ade80','#2dd4bf','#c084fc','#94a3b8'];

  const trendData = {
    labels: stats.trend?.map(t => t.date) || [],
    datasets: [{
      label: 'Issues', data: stats.trend?.map(t => t.count) || [],
      borderColor: '#0ea5e9', backgroundColor: 'rgba(14,165,233,0.1)',
      tension: 0.4, fill: true, pointBackgroundColor: '#0ea5e9', pointRadius: 4
    }]
  };

  const catData = {
    labels: stats.byCategory?.map(c => c._id) || [],
    datasets: [{ data: stats.byCategory?.map(c => c.count) || [], backgroundColor: catColors, borderWidth: 0, borderRadius: 8 }]
  };

  const statusData = {
    labels: stats.byStatus?.map(s => s._id) || [],
    datasets: [{
      data: stats.byStatus?.map(s => s.count) || [],
      backgroundColor: ['#fbbf24','#818cf8','#38bdf8','#4ade80','#f87171','#94a3b8'],
      borderWidth: 0
    }]
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-0.5">{admin.villageName} · {admin.panchayathArea}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon="inbox" label="Total Issues" value={stats.stats.total} color="agrama" />
        <StatCard icon="clock" label="Pending" value={stats.stats.pending} color="yellow" />
        <StatCard icon="cog" label="In Progress" value={stats.stats.inProgress} color="agrama" />
        <StatCard icon="check-circle" label="Resolved" value={stats.stats.resolved} color="green" />
      </div>

      {/* Blockchain status */}
      <div className={`card flex items-center gap-4 border ${stats.blockchain?.valid ? 'border-forest-500/20 bg-forest-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
        <div className={`w-12 h-12 rounded-xl border flex items-center justify-center flex-shrink-0 ${stats.blockchain?.valid ? 'bg-forest-500/10 border-forest-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
          <i className={`fas fa-link text-xl ${stats.blockchain?.valid ? 'text-forest-400' : 'text-red-400'}`} />
        </div>
        <div>
          <p className={`font-bold ${stats.blockchain?.valid ? 'text-forest-400' : 'text-red-400'}`}>
            Blockchain: {stats.blockchain?.length || 0} blocks · {stats.blockchain?.valid ? 'Chain Integrity Verified ✓' : 'Chain Invalid!'}
          </p>
          <p className="text-xs text-slate-400 font-mono mt-0.5">Latest: {stats.blockchain?.latestHash?.slice(0,32)}...</p>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Trend line */}
        <div className="md:col-span-2 card">
          <h3 className="font-semibold text-white mb-4 text-sm">Issues This Week</h3>
          <div style={{ height: 200 }}><Line data={trendData} options={chartOpts} /></div>
        </div>

        {/* Status doughnut */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4 text-sm">By Status</h3>
          <div style={{ height: 170 }}><Doughnut data={statusData} options={{ ...chartOpts, cutout: '65%', plugins: { ...chartOpts.plugins, legend: { display: true, position: 'bottom', labels: { color: '#64748b', font: { size: 10 }, padding: 8, boxWidth: 10 } } } }} /></div>
        </div>
      </div>

      {/* Category bar */}
      <div className="card">
        <h3 className="font-semibold text-white mb-4 text-sm">Issues by Category</h3>
        <div style={{ height: 200 }}>
          <Bar data={catData} options={{ ...chartOpts, plugins: { ...chartOpts.plugins, legend: { display: false } } }} />
        </div>
      </div>

      {/* Recent issues */}
      <div className="card">
        <h3 className="font-semibold text-white mb-4 text-sm">Recent Submissions</h3>
        <div className="space-y-3">
          {stats.recent?.map(r => (
            <div key={r._id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
              <span className="font-mono text-xs text-agrama-400 flex-shrink-0">{r.trackingId}</span>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm truncate">{r.title}</p>
                <p className="text-slate-500 text-xs">{r.userName} · {r.category}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold flex-shrink-0
                ${r.status === 'Resolved' ? 'bg-forest-500/10 border-forest-500/20 text-forest-400'
                  : r.status === 'Pending' ? 'bg-earth-400/10 border-earth-400/20 text-earth-400'
                  : 'bg-agrama-400/10 border-agrama-400/20 text-agrama-400'}`}>
                {r.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
