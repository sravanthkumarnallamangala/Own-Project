// src/pages/Tasks.jsx
import { useEffect, useState } from "react";
import { useApi } from "../hooks/useApi.js";

const priorities = ["low", "medium", "high"];
const priorityColors = { low: "text-emerald-400", medium: "text-yellow-400", high: "text-red-400" };

export default function Tasks() {
  const { request, loading } = useApi();
  const [tasks,    setTasks]    = useState([]);
  const [form,     setForm]     = useState({ title: "", priority: "medium" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    request("/tasks").then((d) => d && setTasks(d.data));
  }, [request]);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    const result = await request("/tasks", {
      method: "POST",
      body: JSON.stringify(form),
    });
    if (result) {
      setTasks((prev) => [result.data, ...prev]);
      setForm({ title: "", priority: "medium" });
    }
    setCreating(false);
  }

  async function toggleComplete(task) {
    const result = await request(`/tasks/${task.id}`, {
      method: "PATCH",
      body: JSON.stringify({ completed: !task.completed }),
    });
    if (result) {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t))
      );
    }
  }

  async function handleDelete(id) {
    await request(`/tasks/${id}`, { method: "DELETE" });
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="p-8 space-y-8">
      <h2 className="text-2xl font-bold text-white">Tasks</h2>

      <form onSubmit={handleCreate} className="bg-gray-900 border border-gray-800 rounded-xl p-6 flex gap-3 flex-wrap">
        <input
          required
          placeholder="New task…"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          className="flex-1 min-w-[200px] bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
        />
        <select
          value={form.priority}
          onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-indigo-500"
        >
          {priorities.map((p) => (
            <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={creating}
          className="bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
        >
          {creating ? "Adding…" : "Add Task"}
        </button>
      </form>

      {loading ? (
        <p className="text-gray-600 animate-pulse">Loading tasks…</p>
      ) : tasks.length === 0 ? (
        <p className="text-gray-600 text-sm">No tasks yet.</p>
      ) : (
        <div className="space-y-2">
          {tasks.map((t) => (
            <div
              key={t.id}
              className={`flex items-center gap-3 bg-gray-900 border border-gray-800 rounded-lg px-4 py-3 transition-opacity ${t.completed ? "opacity-50" : ""}`}
            >
              <button
                onClick={() => toggleComplete(t)}
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  t.completed ? "bg-indigo-500 border-indigo-500" : "border-gray-600 hover:border-indigo-400"
                }`}
              >
                {t.completed && <span className="text-white text-xs">✓</span>}
              </button>
              <span className={`flex-1 text-sm ${t.completed ? "line-through text-gray-600" : "text-gray-200"}`}>
                {t.title}
              </span>
              <span className={`text-xs font-medium ${priorityColors[t.priority]}`}>
                {t.priority}
              </span>
              <button
                onClick={() => handleDelete(t.id)}
                className="text-gray-700 hover:text-red-400 transition-colors"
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
