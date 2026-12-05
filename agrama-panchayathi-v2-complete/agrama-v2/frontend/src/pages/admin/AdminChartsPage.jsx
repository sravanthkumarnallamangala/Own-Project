import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Filler, Legend, LinearScale, LineElement, PointElement, RadialLinearScale, Title, Tooltip } from 'chart.js';
import { useEffect, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Spinner } from '../../components/common/UI';
import { adminGetStats } from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement, Filler, RadialLinearScale);

const base = {
  plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#fff', bodyColor: '#94a3b8', padding: 12, cornerRadius: 8 } },
  responsive: true, maintainAspectRatio: false,
};
const scaleOpts = { x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 11 } } }, y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 11 } }, beginAtZero: true } };

export default function AdminChartsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminGetStats().then(({ data }) => setStats(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;
  if (!stats) return null;

  const catColors = ['#38bdf8','#facc15','#fb923c','#f87171','#4ade80','#2dd4bf','#c084fc','#94a3b8'];
  const statusColors = { Pending:'#fbbf24', Acknowledged:'#818cf8', 'In Progress':'#38bdf8', Resolved:'#4ade80', Rejected:'#f87171', Closed:'#94a3b8' };

  const trendData = {
    labels: stats.trend?.map(t => t.date),
    datasets: [{
      label: 'Issues Submitted', data: stats.trend?.map(t => t.count),
      borderColor: '#0ea5e9', backgroundColor: 'rgba(14,165,233,0.1)',
      tension: 0.4, fill: true, pointBackgroundColor: '#0ea5e9', pointRadius: 5, pointHoverRadius: 7
    }]
  };

  const catBarData = {
    labels: stats.byCategory?.map(c => c._id),
    datasets: [{
      label: 'Issues', data: stats.byCategory?.map(c => c.count),
      backgroundColor: catColors, borderRadius: 8, borderSkipped: false
    }]
  };

  const statusDoughnut = {
    labels: stats.byStatus?.map(s => s._id),
    datasets: [{
      data: stats.byStatus?.map(s => s.count),
      backgroundColor: stats.byStatus?.map(s => statusColors[s._id] || '#94a3b8'),
      borderWidth: 0, hoverOffset: 6
    }]
  };

  const resolutionRate = stats.stats.total > 0 ? Math.round((stats.stats.resolved / stats.stats.total) * 100) : 0;
  const pendingRate = stats.stats.total > 0 ? Math.round((stats.stats.pending / stats.stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Analytics & Charts</h1>
        <p className="text-slate-400 text-sm mt-0.5">Real-time insights on village complaints</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Resolution Rate', value: `${resolutionRate}%`, icon: 'trophy', color: 'text-forest-400', bg: 'bg-forest-500/10 border-forest-500/20' },
          { label: 'Pending Rate', value: `${pendingRate}%`, icon: 'clock-rotate-left', color: 'text-earth-400', bg: 'bg-earth-400/10 border-earth-400/20' },
          { label: 'Total Issues', value: stats.stats.total, icon: 'inbox', color: 'text-agrama-400', bg: 'bg-agrama-500/10 border-agrama-500/20' },
          { label: 'Blockchain Blocks', value: stats.blockchain?.length, icon: 'link', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
        ].map(k => (
          <div key={k.label} className={`card border ${k.bg}`}>
            <div className={`text-2xl font-bold font-display ${k.color} mb-1`}>{k.value}</div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <i className={`fas fa-${k.icon} ${k.color}`} />{k.label}
            </div>
          </div>
        ))}
      </div>

      {/* 7-day trend */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-white">7-Day Submission Trend</h3>
            <p className="text-xs text-slate-500 mt-0.5">Daily complaint submissions</p>
          </div>
          <span className="text-xs bg-agrama-500/10 border border-agrama-500/20 text-agrama-400 px-3 py-1 rounded-full">Last 7 Days</span>
        </div>
        <div style={{ height: 220 }}><Line data={trendData} options={{ ...base, scales: scaleOpts }} /></div>
      </div>

      {/* Category + Status row */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-semibold text-white mb-1">Issues by Category</h3>
          <p className="text-xs text-slate-500 mb-4">Distribution across issue types</p>
          <div style={{ height: 220 }}>
            <Bar data={catBarData} options={{ ...base, scales: scaleOpts, plugins: { ...base.plugins } }} />
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-white mb-1">Status Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Current complaint statuses</p>
          <div style={{ height: 180 }}>
            <Doughnut data={statusDoughnut} options={{ ...base, cutout: '60%', plugins: { ...base.plugins, legend: { display: true, position: 'bottom', labels: { color: '#64748b', font: { size: 10 }, padding: 10, boxWidth: 10 } } } }} />
          </div>
          {/* Legend */}
          <div className="flex flex-wrap gap-2 mt-3 justify-center">
            {stats.byStatus?.map((s, i) => (
              <div key={s._id} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: statusColors[s._id] || '#94a3b8' }} />
                <span className="text-xs text-slate-400">{s._id}: <span className="text-white font-semibold">{s.count}</span></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category breakdown cards */}
      <div className="card">
        <h3 className="font-semibold text-white mb-4">Category Breakdown</h3>
        <div className="space-y-3">
          {stats.byCategory?.sort((a, b) => b.count - a.count).map((c, i) => {
            const pct = stats.stats.total > 0 ? Math.round((c.count / stats.stats.total) * 100) : 0;
            return (
              <div key={c._id}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-slate-300">{c._id}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{c.count}</span>
                    <span className="text-xs text-slate-500">{pct}%</span>
                  </div>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, backgroundColor: catColors[i % catColors.length] }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
