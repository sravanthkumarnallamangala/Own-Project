// src/pages/Projects.jsx
import { useEffect, useState } from "react";
import { useApi } from "../hooks/useApi.js";

export default function Projects() {
  const { request, loading } = useApi();
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", tags: "" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    request("/projects").then((d) => d && setProjects(d.data));
  }, [request]);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    const tags = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
    const result = await request("/projects", {
      method: "POST",
      body: JSON.stringify({ title: form.title, description: form.description, tags }),
    });
    if (result) {
      setProjects((prev) => [result.data, ...prev]);
      setForm({ title: "", description: "", tags: "" });
    }
    setCreating(false);
  }

  async function handleDelete(id) {
    const ok = await request(`/projects/${id}`, { method: "DELETE" });
    if (ok) setProjects((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="p-8 space-y-8">
      <h2 className="text-2xl font-bold text-white">Projects</h2>

      {/* Create form */}
      <form onSubmit={handleCreate} className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">New Project</h3>
        <input
          required
          placeholder="Project title"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
        />
        <textarea
          rows={3}
          placeholder="Description (optional)"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 resize-none"
        />
        <input
          placeholder="Tags (comma-separated)"
          value={form.tags}
          onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={creating}
          className="bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
        >
          {creating ? "Creating…" : "Create Project"}
        </button>
      </form>

      {/* List */}
      {loading ? (
        <p className="text-gray-600 animate-pulse">Loading projects…</p>
      ) : projects.length === 0 ? (
        <p className="text-gray-600 text-sm">No projects yet. Create one above!</p>
      ) : (
        <div className="space-y-3">
          {projects.map((p) => (
            <div key={p.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold">{p.title}</p>
                {p.description && (
                  <p className="text-gray-500 text-sm mt-1 line-clamp-2">{p.description}</p>
                )}
                {p.tags?.length > 0 && (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {p.tags.map((tag) => (
                      <span key={tag} className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full px-2.5 py-0.5">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => handleDelete(p.id)}
                className="text-gray-600 hover:text-red-400 transition-colors text-lg leading-none"
                title="Delete project"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
