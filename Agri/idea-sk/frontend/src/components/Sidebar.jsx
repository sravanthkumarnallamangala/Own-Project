// src/components/Sidebar.jsx
import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

const links = [
  { to: "/",        label: "Dashboard",  icon: "⬡" },
  { to: "/projects",label: "Projects",   icon: "◈" },
  { to: "/tasks",   label: "Tasks",      icon: "◎" },
  { to: "/contact", label: "Contact",    icon: "◉" },
];

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="w-64 min-h-screen bg-gray-950 border-r border-gray-800 flex flex-col">
      {/* Logo */}
      <div className="px-6 py-8 border-b border-gray-800">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          idea<span className="text-indigo-400">—sk</span>
        </h1>
        <p className="text-xs text-gray-500 mt-1">Idea Management Platform</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`
            }
          >
            <span className="text-lg">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Identity */}
      <div className="px-6 py-4 border-t border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
            <span className="text-xs text-indigo-400">
              {user?.isAnonymous ? "A" : user?.email?.[0]?.toUpperCase() || "?"}
            </span>
          </div>
          <div>
            <p className="text-xs text-gray-300 font-medium">
              {user?.isAnonymous ? "Anonymous User" : user?.email}
            </p>
            <p className="text-[10px] text-gray-600 font-mono truncate w-36">
              {user?.uid?.slice(0, 16)}…
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
