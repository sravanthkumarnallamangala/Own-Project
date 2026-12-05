import L from 'leaflet';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { CategoryIcon, Spinner, StatusPill } from '../../components/common/UI';
import { getMapIssues } from '../../services/api';

// Custom marker icons by category
const getMarkerIcon = (category, status) => {
  const colors = {
    Water: '#38bdf8', Electricity: '#facc15', Roads: '#fb923c',
    Health: '#f87171', Agriculture: '#4ade80', Sanitation: '#2dd4bf',
    Education: '#c084fc', Other: '#94a3b8'
  };
  const color = colors[category] || '#94a3b8';
  const opacity = status === 'Resolved' ? '0.4' : '1';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="24" height="36">
    <ellipse cx="12" cy="34" rx="6" ry="2" fill="rgba(0,0,0,0.3)"/>
    <path d="M12 0C7.6 0 4 3.6 4 8c0 5.4 8 20 8 20s8-14.6 8-20c0-4.4-3.6-8-8-8z" fill="${color}" opacity="${opacity}"/>
    <circle cx="12" cy="8" r="4" fill="white" opacity="0.9"/>
  </svg>`;
  return L.divIcon({ html: svg, className: '', iconSize: [24, 36], iconAnchor: [12, 36], popupAnchor: [0, -36] });
};

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.setView(center, 14); }, [center]);
  return null;
}

export default function MapPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [userPos, setUserPos] = useState([10.924, 77.5624]); // default TN
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      p => setUserPos([p.coords.latitude, p.coords.longitude]),
      () => {}
    );
    getMapIssues().then(({ data }) => setIssues(data.issues || []))
      .catch(() => toast.error('Could not load map data.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter ? issues.filter(i => i.category === filter) : issues;
  const CATS = ['', 'Water', 'Electricity', 'Roads', 'Health', 'Agriculture', 'Sanitation', 'Education', 'Other'];

  return (
    <div className="px-4 pt-6 pb-4">
      <div className="mb-5">
        <h1 className="section-title">Issue Map</h1>
        <p className="section-sub">Geo-tagged issues in your village</p>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {CATS.map(c => (
          <button key={c} onClick={() => setFilter(c)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all
              ${filter === c ? 'bg-agrama-500 border-agrama-500 text-white' : 'bg-white/5 border-white/10 text-slate-400'}`}>
            {c || 'All'}
          </button>
        ))}
      </div>

      {/* Stats row */}
      <div className="flex gap-3 mb-4 overflow-x-auto">
        {[
          { label: 'Total', val: issues.length, color: 'text-white' },
          { label: 'Pending', val: issues.filter(i => i.status === 'Pending').length, color: 'text-earth-400' },
          { label: 'In Progress', val: issues.filter(i => i.status === 'In Progress').length, color: 'text-agrama-400' },
          { label: 'Resolved', val: issues.filter(i => i.status === 'Resolved').length, color: 'text-forest-400' },
        ].map(s => (
          <div key={s.label} className="card-sm flex-shrink-0 text-center min-w-[80px]">
            <p className={`text-lg font-bold font-display ${s.color}`}>{s.val}</p>
            <p className="text-[10px] text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : (
        <>
          {/* Map */}
          <div className="rounded-2xl overflow-hidden border border-white/10 mb-4" style={{ height: '340px' }}>
            <MapContainer center={userPos} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap'
              />
              <MapUpdater center={userPos} />
              {filtered.map(issue => {
                const [lng, lat] = issue.location?.coordinates || [0, 0];
                if (!lat || !lng) return null;
                return (
                  <Marker key={issue._id} position={[lat, lng]} icon={getMarkerIcon(issue.category, issue.status)}
                    eventHandlers={{ click: () => setSelected(issue) }}>
                    <Popup>
                      <div className="text-sm">
                        <p className="font-bold">{issue.title}</p>
                        <p className="text-slate-400 text-xs">{issue.category} · {issue.status}</p>
                        <p className="font-mono text-xs text-agrama-600">{issue.trackingId}</p>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>

          {/* Legend */}
          <div className="card-sm mb-4">
            <p className="text-xs text-slate-500 mb-2 font-semibold uppercase tracking-wider">Map Legend</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {[['Water','blue'],['Electricity','yellow'],['Roads','orange'],['Health','red'],['Agriculture','green']].map(([cat,_]) => (
                <div key={cat} className="flex items-center gap-1.5">
                  <CategoryIcon category={cat} size="sm" />
                  <span className="text-xs text-slate-400">{cat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Selected issue detail */}
          {selected && (
            <div className="card animate-fade-up">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <CategoryIcon category={selected.category} />
                  <div>
                    <p className="font-bold text-white text-sm">{selected.title}</p>
                    <p className="text-xs text-slate-500 font-mono">{selected.trackingId}</p>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="text-slate-500 hover:text-white p-1">
                  <i className="fas fa-times" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <StatusPill status={selected.status} />
                <span className="text-xs text-slate-400"><i className="fas fa-calendar mr-1" />{new Date(selected.createdAt).toLocaleDateString('en-IN')}</span>
              </div>
            </div>
          )}

          {/* Issues list */}
          <div className="mt-4 space-y-2">
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">{filtered.length} Issues</p>
            {filtered.slice(0, 10).map(issue => (
              <div key={issue._id} onClick={() => { setSelected(issue); const [lng,lat] = issue.location?.coordinates||[0,0]; if(lat&&lng) setUserPos([lat,lng]); }}
                className="card-sm flex items-center gap-3 cursor-pointer active:scale-[0.98] transition-transform">
                <CategoryIcon category={issue.category} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm truncate">{issue.title}</p>
                  <p className="text-xs text-slate-500 font-mono">{issue.trackingId}</p>
                </div>
                <StatusPill status={issue.status} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
