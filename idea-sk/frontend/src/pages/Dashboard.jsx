// src/pages/Dashboard.jsx
import { useApi } from "../hooks/useApi.js";
import { useAuth } from "../hooks/useAuth.js";
import { useEffect, useState } from "react";

function StatCard({ label, value, accent }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <p className="text-xs text-gray-500 uppercase tracking-widest">{label}</p>
      <p className={`text-3xl font-bold mt-2 ${accent}`}>{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user }              = useAuth();
  const { request, loading }  = useApi();
  const [projects, setProjects] = useState([]);
  const [tasks,    setTasks]    = useState([]);

  useEffect(() => {
    request("/projects").then((d) => d && setProjects(d.data));
    request("/tasks").then((d)    => d && setTasks(d.data));
  }, [request]);

  const done = tasks.filter((t) => t.completed).length;

  return (
    <div className="p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">
          Welcome back{user?.isAnonymous ? "" : `, ${user?.email}`}.
        </p>
      </div>

      {loading ? (
        <p className="text-gray-600 animate-pulse">Loading metrics…</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Total Projects" value={projects.length} accent="text-indigo-400" />
          <StatCard label="Total Tasks"    value={tasks.length}    accent="text-violet-400" />
          <StatCard label="Tasks Done"     value={done}            accent="text-emerald-400" />
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">
          Recent Projects
        </h3>
        {projects.length === 0 ? (
          <p className="text-gray-600 text-sm">No projects yet.</p>
        ) : (
          <div className="space-y-2">
            {projects.slice(0, 5).map((p) => (
              <div key={p.id} className="flex items-center justify-between bg-gray-900 border border-gray-800 rounded-lg px-4 py-3">
                <span className="text-sm text-gray-200 font-medium">{p.title}</span>
                <span className="text-xs text-gray-600">
                  {new Date(p.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
