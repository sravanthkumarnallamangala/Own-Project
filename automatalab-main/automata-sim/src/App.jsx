import { useEffect, useMemo, useRef, useState } from "react";

// ─────────────────────────────────────────────
// CONSTANTS & HELPERS
// ─────────────────────────────────────────────
const ROUTES = ["/", "/editor", "/simulate", "/3d-view", "/ai-helper", "/quiz", "/dashboard", "/collab", "/teacher"];

const PALETTE = {
  bg: "#050a14",
  surface: "rgba(10,20,40,0.85)",
  border: "rgba(0,200,255,0.18)",
  accent: "#00c8ff",
  accent2: "#7c3aed",
  accent3: "#10b981",
  warn: "#f59e0b",
  danger: "#ef4444",
  text: "#e2f4ff",
  muted: "#6b8aaa",
};

function uid() { return Math.random().toString(36).slice(2, 8); }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// ─────────────────────────────────────────────
// GLOBAL STYLES (injected once)
// ─────────────────────────────────────────────
function GlobalStyles() {
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Inter:wght@300;400;500;600&display=swap');
      *{box-sizing:border-box;margin:0;padding:0}
      body{background:${PALETTE.bg};color:${PALETTE.text};font-family:'Inter',sans-serif;overflow-x:hidden}
      ::-webkit-scrollbar{width:6px;height:6px}
      ::-webkit-scrollbar-track{background:rgba(0,0,0,0.3)}
      ::-webkit-scrollbar-thumb{background:${PALETTE.accent};border-radius:3px}
      .orbitron{font-family:'Orbitron',monospace}
      .mono{font-family:'Space Mono',monospace}
      @keyframes pulse-glow{0%,100%{box-shadow:0 0 8px ${PALETTE.accent}44}50%{box-shadow:0 0 24px ${PALETTE.accent}88,0 0 48px ${PALETTE.accent}33}}
      @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
      @keyframes scanline{0%{transform:translateY(-100%)}100%{transform:translateY(100vh)}}
      @keyframes spin-slow{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
      @keyframes fadeIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
      @keyframes ripple{0%{transform:scale(0);opacity:0.6}100%{transform:scale(2.5);opacity:0}}
      @keyframes dash{to{stroke-dashoffset:0}}
      @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
      .fade-in{animation:fadeIn 0.4s ease both}
      .glow-box{animation:pulse-glow 2s ease infinite}
      .float-anim{animation:float 3s ease-in-out infinite}
      .btn-primary{background:linear-gradient(135deg,${PALETTE.accent},${PALETTE.accent2});border:none;color:#fff;padding:10px 22px;border-radius:8px;cursor:pointer;font-weight:600;font-size:14px;transition:all 0.2s;letter-spacing:0.5px}
      .btn-primary:hover{transform:translateY(-2px);box-shadow:0 8px 24px ${PALETTE.accent}44}
      .btn-secondary{background:rgba(0,200,255,0.08);border:1px solid ${PALETTE.border};color:${PALETTE.accent};padding:8px 18px;border-radius:8px;cursor:pointer;font-size:13px;transition:all 0.2s}
      .btn-secondary:hover{background:rgba(0,200,255,0.15);border-color:${PALETTE.accent}}
      .btn-danger{background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.4);color:${PALETTE.danger};padding:8px 18px;border-radius:8px;cursor:pointer;font-size:13px;transition:all 0.2s}
      .btn-danger:hover{background:rgba(239,68,68,0.25)}
      .glass{background:${PALETTE.surface};backdrop-filter:blur(20px);border:1px solid ${PALETTE.border};border-radius:16px}
      .input-field{background:rgba(0,200,255,0.05);border:1px solid ${PALETTE.border};color:${PALETTE.text};padding:10px 14px;border-radius:8px;font-size:14px;outline:none;transition:all 0.2s;font-family:'Inter',sans-serif;width:100%}
      .input-field:focus{border-color:${PALETTE.accent};box-shadow:0 0 0 3px ${PALETTE.accent}22}
      .tag{display:inline-flex;align-items:center;gap:4px;background:rgba(0,200,255,0.12);border:1px solid rgba(0,200,255,0.3);color:${PALETTE.accent};padding:2px 10px;border-radius:20px;font-size:11px;font-weight:600;letter-spacing:0.5px}
      .grid-bg{background-image:linear-gradient(rgba(0,200,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,200,255,0.04) 1px,transparent 1px);background-size:40px 40px}
      canvas{display:block}
      select.input-field option{background:#0a1428}
      .tooltip{position:relative}
      .tooltip:hover::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);background:#1a2a4a;border:1px solid ${PALETTE.border};color:${PALETTE.text};font-size:11px;padding:4px 10px;border-radius:6px;white-space:nowrap;pointer-events:none;z-index:999}
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);
  return null;
}

// ─────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────
const NAV_ITEMS = [
  { path: "/", icon: "⬡", label: "Home" },
  { path: "/editor", icon: "✏️", label: "Editor" },
  { path: "/simulate", icon: "▶", label: "Simulate" },
  { path: "/3d-view", icon: "◈", label: "3D View" },
  { path: "/ai-helper", icon: "✦", label: "AI Helper" },
  { path: "/quiz", icon: "🎮", label: "Quiz" },
  { path: "/dashboard", icon: "◉", label: "Dashboard" },
  { path: "/collab", icon: "⟳", label: "Collab" },
  { path: "/teacher", icon: "◆", label: "Teacher" },
];

function Navbar({ route, setRoute }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
        background: "rgba(5,10,20,0.92)", backdropFilter: "blur(20px)",
        borderBottom: `1px solid ${PALETTE.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 24px", height: 60,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => setRoute("/")}>
          <div style={{
            width: 36, height: 36, background: `linear-gradient(135deg,${PALETTE.accent},${PALETTE.accent2})`,
            borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, fontWeight: 900, boxShadow: `0 0 16px ${PALETTE.accent}44`,
          }}>∿</div>
          <span className="orbitron" style={{ fontSize: 14, fontWeight: 700, letterSpacing: 1, color: PALETTE.accent }}>
            NEXTGEN AUTOMATA
          </span>
        </div>

        {/* Desktop nav */}
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          {NAV_ITEMS.map(n => (
            <button key={n.path} onClick={() => setRoute(n.path)} style={{
              background: route === n.path ? `rgba(0,200,255,0.12)` : "transparent",
              border: route === n.path ? `1px solid ${PALETTE.accent}44` : "1px solid transparent",
              color: route === n.path ? PALETTE.accent : PALETTE.muted,
              padding: "6px 14px", borderRadius: 8, cursor: "pointer",
              fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 5,
              transition: "all 0.2s",
            }}>
              <span style={{ fontSize: 13 }}>{n.icon}</span>
              <span style={{ display: window.innerWidth < 900 ? "none" : "inline" }}>{n.label}</span>
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: `linear-gradient(135deg,${PALETTE.accent2},${PALETTE.accent})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, cursor: "pointer", boxShadow: `0 0 12px ${PALETTE.accent2}55`,
          }}>U</div>
        </div>
      </nav>
    </>
  );
}

// ─────────────────────────────────────────────
// HOME PAGE
// ─────────────────────────────────────────────
function HomePage({ setRoute }) {
  const features = [
    { icon: "✏️", title: "Automata Editor", desc: "Drag-and-drop DFA/NFA/ε-NFA builder with visual canvas", path: "/editor" },
    { icon: "▶", title: "Simulation Engine", desc: "Step-by-step string execution with state highlighting", path: "/simulate" },
    { icon: "◈", title: "3D Visualization", desc: "Three.js powered 3D automata with animated traversal", path: "/3d-view" },
    { icon: "✦", title: "AI Assistant", desc: "Claude-powered analysis, conversion & natural language DFA generation", path: "/ai-helper" },
    { icon: "🎮", title: "Quiz & Challenges", desc: "Gamified learning with leaderboards and timed challenges", path: "/quiz" },
    { icon: "◉", title: "Analytics Dashboard", desc: "Complexity metrics, transition graphs & performance stats", path: "/dashboard" },
    { icon: "⟳", title: "Live Collaboration", desc: "Real-time multi-user automata editing via WebSockets", path: "/collab" },
    { icon: "◆", title: "Teacher Mode", desc: "Assignments, auto-grading, student progress tracking", path: "/teacher" },
  ];

  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick(x => x + 1), 80); return () => clearInterval(t); }, []);

  // Animated background automata
  const nodes = useMemo(() => [
    { x: 15, y: 30 }, { x: 45, y: 20 }, { x: 75, y: 35 }, { x: 85, y: 65 },
    { x: 55, y: 75 }, { x: 25, y: 70 }, { x: 60, y: 45 },
  ], []);
  const edges = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,6],[6,3],[6,4]];
  const activeEdge = tick % edges.length;

  return (
    <div className="grid-bg" style={{ minHeight: "100vh", paddingTop: 60 }}>
      {/* Hero */}
      <div style={{ position: "relative", overflow: "hidden", padding: "80px 24px 60px", textAlign: "center" }}>
        {/* BG automata */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.12, pointerEvents: "none" }} viewBox="0 0 100 100" preserveAspectRatio="none">
          {edges.map(([a, b], i) => (
            <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y}
              stroke={i === activeEdge ? PALETTE.accent : "#335577"} strokeWidth={i === activeEdge ? 0.5 : 0.25}
              style={{ transition: "stroke 0.3s" }} />
          ))}
          {nodes.map((n, i) => (
            <circle key={i} cx={n.x} cy={n.y} r={i === 0 || i === 4 ? 2.5 : 1.8}
              fill={i === 4 ? PALETTE.accent3 : i === 0 ? PALETTE.accent : "#1a3a5a"}
              stroke={i === 0 || i === 4 ? PALETTE.accent : "#335577"} strokeWidth={0.5} />
          ))}
        </svg>

        <div className="fade-in" style={{ position: "relative" }}>
          <div className="tag" style={{ marginBottom: 20, display: "inline-flex" }}>
            ✦ AI-POWERED · BLOCKCHAIN-READY · REALTIME
          </div>
          <h1 className="orbitron" style={{
            fontSize: "clamp(32px,6vw,72px)", fontWeight: 900, lineHeight: 1.1,
            background: `linear-gradient(135deg,#fff 0%,${PALETTE.accent} 40%,${PALETTE.accent2} 100%)`,
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            marginBottom: 20,
          }}>
            NEXTGEN<br/>AUTOMATA<br/>SIMULATOR
          </h1>
          <p style={{ fontSize: 18, color: PALETTE.muted, maxWidth: 520, margin: "0 auto 32px", lineHeight: 1.7 }}>
            The most advanced DFA · NFA · ε-NFA platform for students, educators, and researchers.
            Build, simulate, visualize, and learn — powered by AI.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn-primary" onClick={() => setRoute("/editor")} style={{ fontSize: 16, padding: "14px 32px" }}>
              Launch Editor →
            </button>
            <button className="btn-secondary" onClick={() => setRoute("/ai-helper")} style={{ fontSize: 15, padding: "14px 28px" }}>
              ✦ AI Assistant
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div style={{ display: "flex", gap: 32, justifyContent: "center", marginTop: 60, flexWrap: "wrap" }}>
          {[["∞", "Automata Types"], ["AI", "Powered Analysis"], ["3D", "Visualization"], ["RT", "Collaboration"]].map(([v, l]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div className="orbitron" style={{ fontSize: 28, fontWeight: 900, color: PALETTE.accent }}>{v}</div>
              <div style={{ fontSize: 12, color: PALETTE.muted, marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Feature grid */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px 80px" }}>
        <h2 className="orbitron" style={{ fontSize: 22, textAlign: "center", marginBottom: 40, color: PALETTE.accent }}>
          PLATFORM MODULES
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 20 }}>
          {features.map((f, i) => (
            <div key={f.path} className="glass fade-in" style={{ padding: 24, cursor: "pointer", transition: "all 0.3s", animationDelay: `${i * 60}ms` }}
              onClick={() => setRoute(f.path)}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.borderColor = PALETTE.accent; e.currentTarget.style.boxShadow = `0 16px 40px ${PALETTE.accent}22`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderColor = ""; e.currentTarget.style.boxShadow = ""; }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, color: PALETTE.text }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: PALETTE.muted, lineHeight: 1.6 }}>{f.desc}</p>
              <div style={{ marginTop: 16, fontSize: 12, color: PALETTE.accent, fontWeight: 600 }}>Explore →</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// AUTOMATA ENGINE
// ─────────────────────────────────────────────
function createState(id, x, y, label) {
  return { id, x, y, label: label || `q${id}`, isStart: false, isAccept: false };
}
function createTransition(from, to, symbol) {
  return { id: uid(), from, to, symbol };
}

// Simulate DFA/NFA on input string
function simulateDFA(states, transitions, startId, acceptIds, input) {
  if (!startId) return { accepted: false, path: [], reason: "No start state" };
  const path = [startId];
  let cur = startId;
  for (const ch of input) {
    const t = transitions.find(t => t.from === cur && t.symbol === ch);
    if (!t) return { accepted: false, path, reason: `No transition from ${cur} on '${ch}'` };
    cur = t.to;
    path.push(cur);
  }
  const accepted = acceptIds.includes(cur);
  return { accepted, path, reason: accepted ? "Accepted ✓" : "Rejected — not in accept state" };
}

// ─────────────────────────────────────────────
// CANVAS EDITOR
// ─────────────────────────────────────────────
function AutomataCanvas({ states, setStates, transitions, setTransitions, selectedState, setSelectedState, mode, setMode }) {
  const canvasRef = useRef(null);
  const svgRef = useRef(null);
  const dragging = useRef(null);
  const connectFrom = useRef(null);
  const [hovered, setHovered] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panning = useRef(false);
  const panStart = useRef({ x: 0, y: 0 });
  const [editingLabel, setEditingLabel] = useState(null);
  const [labelValue, setLabelValue] = useState("");

  const R = 28;

  function svgCoords(e) {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left - pan.x) / zoom,
      y: (e.clientY - rect.top - pan.y) / zoom,
    };
  }

  function onSvgMouseDown(e) {
    if (e.target === svgRef.current || e.target.tagName === "rect") {
      if (mode === "add") {
        const { x, y } = svgCoords(e);
        const id = uid();
        setStates(s => [...s, createState(id, x, y)]);
        setSelectedState(id);
      } else if (mode === "select") {
        panning.current = true;
        panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
        setSelectedState(null);
      }
    }
  }

  function onStateMouseDown(e, id) {
    e.stopPropagation();
    if (mode === "connect") {
      if (!connectFrom.current) {
        connectFrom.current = id;
        setSelectedState(id);
      } else {
        const sym = prompt("Transition symbol (or ε for epsilon):", "0") || "ε";
        setTransitions(t => [...t, createTransition(connectFrom.current, id, sym)]);
        connectFrom.current = null;
        setSelectedState(null);
      }
    } else if (mode === "delete") {
      setStates(s => s.filter(s => s.id !== id));
      setTransitions(t => t.filter(t => t.from !== id && t.to !== id));
      if (selectedState === id) setSelectedState(null);
    } else {
      dragging.current = id;
      setSelectedState(id);
    }
  }

  function onSvgMouseMove(e) {
    setMousePos(svgCoords(e));
    if (dragging.current) {
      const { x, y } = svgCoords(e);
      setStates(s => s.map(st => st.id === dragging.current ? { ...st, x, y } : st));
    }
    if (panning.current) {
      setPan({ x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y });
    }
  }

  function onSvgMouseUp() {
    dragging.current = null;
    panning.current = false;
  }

  function onWheel(e) {
    e.preventDefault();
    setZoom(z => clamp(z - e.deltaY * 0.001, 0.3, 3));
  }

  function getTransitionPath(t) {
    const from = states.find(s => s.id === t.from);
    const to = states.find(s => s.id === t.to);
    if (!from || !to) return "";
    if (t.from === t.to) {
      // Self-loop
      const cx = from.x;
      const cy = from.y - R - 20;
      return `M ${from.x - 10} ${from.y - R} A 20 20 0 1 1 ${from.x + 10} ${from.y - R}`;
    }
    // Check if reverse transition exists (curve)
    const rev = transitions.find(tr => tr.from === t.to && tr.to === t.from && tr.id !== t.id);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const mx = (from.x + to.x) / 2;
    const my = (from.y + to.y) / 2;
    const curve = rev ? 40 : 0;
    const px = -dy / dist * curve;
    const py = dx / dist * curve;
    return `M ${from.x + dx / dist * R} ${from.y + dy / dist * R} Q ${mx + px} ${my + py} ${to.x - dx / dist * R} ${to.y - dy / dist * R}`;
  }

  function getMidpoint(t) {
    const from = states.find(s => s.id === t.from);
    const to = states.find(s => s.id === t.to);
    if (!from || !to) return { x: 0, y: 0 };
    if (t.from === t.to) return { x: from.x, y: from.y - R - 40 };
    const rev = transitions.find(tr => tr.from === t.to && tr.to === t.from && tr.id !== t.id);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const mx = (from.x + to.x) / 2;
    const my = (from.y + to.y) / 2;
    const curve = rev ? 40 : 0;
    return { x: mx - dy / dist * curve, y: my + dx / dist * curve };
  }

  function getArrowHead(t) {
    const from = states.find(s => s.id === t.from);
    const to = states.find(s => s.id === t.to);
    if (!from || !to) return { x: 0, y: 0, angle: 0 };
    if (t.from === t.to) return { x: to.x + R, y: to.y - 8, angle: 90 };
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const rev = transitions.find(tr => tr.from === t.to && tr.to === t.from && tr.id !== t.id);
    const curve = rev ? 40 : 0;
    const mx = (from.x + to.x) / 2;
    const my = (from.y + to.y) / 2;
    const px = -dy / dist * curve;
    const py = dx / dist * curve;
    const qx = mx + px, qy = my + py;
    const ex = to.x - dx / dist * R, ey = to.y - dy / dist * R;
    const ax = ex - qx, ay = ey - qy;
    const angle = Math.atan2(ay, ax) * 180 / Math.PI;
    return { x: ex, y: ey, angle };
  }

  return (
    <svg ref={svgRef} style={{ width: "100%", height: "100%", cursor: mode === "add" ? "crosshair" : mode === "delete" ? "not-allowed" : "default" }}
      onMouseDown={onSvgMouseDown} onMouseMove={onSvgMouseMove} onMouseUp={onSvgMouseUp}
      onWheel={onWheel}>
      <defs>
        <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill={PALETTE.accent} />
        </marker>
        <marker id="arr-accept" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill={PALETTE.accent3} />
        </marker>
        <marker id="arr-active" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill={PALETTE.warn} />
        </marker>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="bg-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0a1428" />
          <stop offset="100%" stopColor="#050a14" />
        </radialGradient>
      </defs>

      <rect width="100%" height="100%" fill="url(#bg-grad)" />

      <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>
        {/* Grid dots */}
        {Array.from({ length: 30 }, (_, i) => Array.from({ length: 20 }, (_, j) => (
          <circle key={`${i}-${j}`} cx={i * 50} cy={j * 50} r={1} fill="rgba(0,200,255,0.06)" />
        )))}

        {/* Connect line preview */}
        {connectFrom.current && mode === "connect" && (() => {
          const from = states.find(s => s.id === connectFrom.current);
          if (!from) return null;
          return <line x1={from.x} y1={from.y} x2={mousePos.x} y2={mousePos.y} stroke={PALETTE.accent} strokeWidth={1.5} strokeDasharray="6,4" opacity={0.7} />;
        })()}

        {/* Transitions */}
        {transitions.map(t => {
          const mid = getMidpoint(t);
          const arrow = getArrowHead(t);
          const path = getTransitionPath(t);
          return (
            <g key={t.id}>
              <path d={path} fill="none" stroke={PALETTE.accent} strokeWidth={1.5}
                markerEnd="url(#arr)" opacity={0.7} />
              <text x={mid.x} y={mid.y - 6} textAnchor="middle" fontSize={11}
                fill={PALETTE.warn} fontFamily="Space Mono" fontWeight="700"
                style={{ userSelect: "none" }}>{t.symbol}</text>
            </g>
          );
        })}

        {/* States */}
        {states.map(s => (
          <g key={s.id} style={{ cursor: mode === "delete" ? "not-allowed" : "move" }}
            onMouseDown={e => onStateMouseDown(e, s.id)}
            onMouseEnter={() => setHovered(s.id)}
            onMouseLeave={() => setHovered(null)}>
            {s.isStart && (
              <polygon points={`${s.x - R - 30},${s.y} ${s.x - R - 12},${s.y - 10} ${s.x - R - 12},${s.y + 10}`}
                fill={PALETTE.accent} opacity={0.8} />
            )}
            {s.isAccept && (
              <circle cx={s.x} cy={s.y} r={R + 6} fill="none" stroke={PALETTE.accent3} strokeWidth={1.5} opacity={0.7} />
            )}
            <circle cx={s.x} cy={s.y} r={R}
              fill={selectedState === s.id ? "rgba(0,200,255,0.25)" : s.isAccept ? "rgba(16,185,129,0.15)" : "rgba(10,20,40,0.9)"}
              stroke={selectedState === s.id ? PALETTE.accent : s.isAccept ? PALETTE.accent3 : s.isStart ? PALETTE.warn : "rgba(0,200,255,0.4)"}
              strokeWidth={selectedState === s.id ? 2.5 : 1.5}
              filter={selectedState === s.id || hovered === s.id ? "url(#glow)" : ""}
              style={{ transition: "all 0.2s" }} />
            <text x={s.x} y={s.y + 1} textAnchor="middle" dominantBaseline="middle"
              fontSize={11} fontWeight="700" fill={PALETTE.text} fontFamily="Space Mono"
              style={{ userSelect: "none", pointerEvents: "none" }}>{s.label}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

// ─────────────────────────────────────────────
// EDITOR PAGE
// ─────────────────────────────────────────────
function EditorPage({ automata, setAutomata }) {
  const { states, setStates, transitions, setTransitions } = automata;
  const [selectedState, setSelectedState] = useState(null);
  const [mode, setMode] = useState("select");
  const [showPanel, setShowPanel] = useState(true);

  const selected = states.find(s => s.id === selectedState);

  function updateState(id, patch) {
    setStates(ss => ss.map(s => s.id === id ? { ...s, ...patch } : s));
  }

  function deleteSelected() {
    if (!selectedState) return;
    setStates(ss => ss.filter(s => s.id !== selectedState));
    setTransitions(ts => ts.filter(t => t.from !== selectedState && t.to !== selectedState));
    setSelectedState(null);
  }

  function deleteTransition(id) {
    setTransitions(ts => ts.filter(t => t.id !== id));
  }

  function clearAll() {
    if (confirm("Clear all states and transitions?")) {
      setStates([]); setTransitions([]); setSelectedState(null);
    }
  }

  function loadExample(type) {
    if (type === "dfa01") {
      const q0 = { id: "q0", x: 150, y: 200, label: "q0", isStart: true, isAccept: false };
      const q1 = { id: "q1", x: 350, y: 200, label: "q1", isStart: false, isAccept: false };
      const q2 = { id: "q2", x: 550, y: 200, label: "q2", isStart: false, isAccept: true };
      setStates([q0, q1, q2]);
      setTransitions([
        createTransition("q0", "q0", "0"), createTransition("q0", "q1", "1"),
        createTransition("q1", "q2", "0"), createTransition("q1", "q1", "1"),
        createTransition("q2", "q2", "0"), createTransition("q2", "q2", "1"),
      ]);
    } else if (type === "even0") {
      const q0 = { id: "q0", x: 200, y: 200, label: "q0", isStart: true, isAccept: true };
      const q1 = { id: "q1", x: 450, y: 200, label: "q1", isStart: false, isAccept: false };
      setStates([q0, q1]);
      setTransitions([
        createTransition("q0", "q1", "0"), createTransition("q1", "q0", "0"),
        createTransition("q0", "q0", "1"), createTransition("q1", "q1", "1"),
      ]);
    }
  }

  const MODES = [
    { id: "select", icon: "↖", tip: "Select & Drag" },
    { id: "add", icon: "+", tip: "Add State" },
    { id: "connect", icon: "→", tip: "Connect States" },
    { id: "delete", icon: "✕", tip: "Delete" },
  ];

  return (
    <div style={{ display: "flex", height: "calc(100vh - 60px)", marginTop: 60, overflow: "hidden" }}>
      {/* Toolbar */}
      <div className="glass" style={{ width: 56, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "12px 8px", borderRadius: 0, borderRight: `1px solid ${PALETTE.border}`, borderTop: "none", borderBottom: "none", borderLeft: "none" }}>
        {MODES.map(m => (
          <button key={m.id} className="tooltip" data-tip={m.tip} onClick={() => setMode(m.id)} style={{
            width: 40, height: 40, borderRadius: 8,
            background: mode === m.id ? `rgba(0,200,255,0.2)` : "transparent",
            border: mode === m.id ? `1px solid ${PALETTE.accent}` : `1px solid transparent`,
            color: mode === m.id ? PALETTE.accent : PALETTE.muted,
            cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
          }}>{m.icon}</button>
        ))}
        <div style={{ flex: 1 }} />
        <button className="tooltip" data-tip="Clear All" onClick={clearAll} style={{ width: 40, height: 40, borderRadius: 8, background: "transparent", border: `1px solid transparent`, color: PALETTE.danger, cursor: "pointer", fontSize: 16 }}>⊘</button>
      </div>

      {/* Canvas */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <AutomataCanvas states={states} setStates={setStates} transitions={transitions} setTransitions={setTransitions}
          selectedState={selectedState} setSelectedState={setSelectedState} mode={mode} setMode={setMode} />

        {/* Hint */}
        <div className="mono" style={{ position: "absolute", bottom: 16, left: 16, fontSize: 11, color: PALETTE.muted, background: "rgba(5,10,20,0.7)", padding: "4px 10px", borderRadius: 6, backdropFilter: "blur(8px)" }}>
          Mode: <span style={{ color: PALETTE.accent }}>{mode.toUpperCase()}</span> · States: {states.length} · Transitions: {transitions.length}
        </div>

        {/* Examples */}
        <div style={{ position: "absolute", top: 16, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 8 }}>
          <button className="btn-secondary" style={{ fontSize: 11 }} onClick={() => loadExample("dfa01")}>Load: Ends with 0</button>
          <button className="btn-secondary" style={{ fontSize: 11 }} onClick={() => loadExample("even0")}>Load: Even 0s</button>
        </div>
      </div>

      {/* Properties panel */}
      {showPanel && (
        <div className="glass" style={{ width: 260, overflowY: "auto", padding: 20, borderRadius: 0, borderLeft: `1px solid ${PALETTE.border}`, borderTop: "none", borderBottom: "none", borderRight: "none" }}>
          <h3 className="orbitron" style={{ fontSize: 12, color: PALETTE.accent, marginBottom: 16, letterSpacing: 1 }}>PROPERTIES</h3>

          {selected ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 11, color: PALETTE.muted, display: "block", marginBottom: 6 }}>STATE LABEL</label>
                <input className="input-field" value={selected.label}
                  onChange={e => updateState(selected.id, { label: e.target.value })} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13 }}>
                  <input type="checkbox" checked={selected.isStart} onChange={e => {
                    setStates(ss => ss.map(s => s.id === selected.id ? { ...s, isStart: true } : { ...s, isStart: false }));
                  }} /> <span>Start State</span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13 }}>
                  <input type="checkbox" checked={selected.isAccept} onChange={e => updateState(selected.id, { isAccept: e.target.checked })} />
                  <span>Accept State</span>
                </label>
              </div>
              <button className="btn-danger" style={{ fontSize: 12 }} onClick={deleteSelected}>Delete State</button>
            </div>
          ) : (
            <p style={{ fontSize: 12, color: PALETTE.muted }}>Click a state to edit its properties.</p>
          )}

          <div style={{ marginTop: 24, borderTop: `1px solid ${PALETTE.border}`, paddingTop: 16 }}>
            <h4 style={{ fontSize: 11, color: PALETTE.muted, marginBottom: 12, letterSpacing: 1 }}>TRANSITIONS</h4>
            {transitions.length === 0 ? (
              <p style={{ fontSize: 12, color: PALETTE.muted }}>No transitions yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {transitions.map(t => {
                  const f = states.find(s => s.id === t.from);
                  const to = states.find(s => s.id === t.to);
                  return (
                    <div key={t.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(0,200,255,0.05)", padding: "6px 10px", borderRadius: 6, fontSize: 12 }}>
                      <span className="mono" style={{ color: PALETTE.text }}>{f?.label} <span style={{ color: PALETTE.warn }}>–{t.symbol}→</span> {to?.label}</span>
                      <button onClick={() => deleteTransition(t.id)} style={{ background: "none", border: "none", color: PALETTE.danger, cursor: "pointer", fontSize: 14, lineHeight: 1 }}>✕</button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// SIMULATE PAGE
// ─────────────────────────────────────────────
function SimulatePage({ automata }) {
  const { states, transitions } = automata;
  const [input, setInput] = useState("01");
  const [result, setResult] = useState(null);
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(600);

  const startId = states.find(s => s.isStart)?.id;
  const acceptIds = states.filter(s => s.isAccept).map(s => s.id);

  function runSimulation() {
    const res = simulateDFA(states, transitions, startId, acceptIds, input);
    setResult(res);
    setStep(0);
  }

  function stepForward() {
    if (!result) return;
    setStep(s => Math.min(s + 1, result.path.length - 1));
  }

  function stepBack() {
    setStep(s => Math.max(s - 1, 0));
  }

  useEffect(() => {
    if (!running || !result) return;
    if (step >= result.path.length - 1) { setRunning(false); return; }
    const t = setTimeout(() => setStep(s => s + 1), speed);
    return () => clearTimeout(t);
  }, [running, step, result, speed]);

  const currentStateId = result?.path[step];
  const activeTransIdx = step > 0 && result ? step - 1 : -1;

  // Get the transition taken at activeTransIdx
  const activeTrans = activeTransIdx >= 0 && result ? (() => {
    const from = result.path[activeTransIdx];
    const to = result.path[activeTransIdx + 1];
    const sym = input[activeTransIdx];
    return transitions.find(t => t.from === from && t.to === to && t.symbol === sym);
  })() : null;

  return (
    <div style={{ display: "flex", gap: 24, padding: "80px 24px 24px", height: "100vh", overflow: "hidden" }}>
      {/* Control panel */}
      <div style={{ width: 320, display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="glass" style={{ padding: 20 }}>
          <h2 className="orbitron" style={{ fontSize: 14, color: PALETTE.accent, marginBottom: 20, letterSpacing: 1 }}>SIMULATION ENGINE</h2>

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, color: PALETTE.muted, display: "block", marginBottom: 6 }}>INPUT STRING</label>
            <input className="input-field mono" value={input} onChange={e => { setInput(e.target.value); setResult(null); setStep(-1); setRunning(false); }} placeholder="Enter binary string..." />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, color: PALETTE.muted, display: "block", marginBottom: 6 }}>SPEED: {speed}ms</label>
            <input type="range" min={100} max={1500} step={100} value={speed} onChange={e => setSpeed(+e.target.value)}
              style={{ width: "100%", accentColor: PALETTE.accent }} />
          </div>

          <button className="btn-primary" style={{ width: "100%", marginBottom: 10 }} onClick={runSimulation}
            disabled={!startId || states.length === 0}>
            ▶ Run Simulation
          </button>

          {result && (
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-secondary" style={{ flex: 1, fontSize: 12 }} onClick={stepBack} disabled={step <= 0}>◀ Step</button>
              <button className="btn-secondary" style={{ flex: 1, fontSize: 12 }} onClick={() => setRunning(r => !r)}>
                {running ? "⏸ Pause" : "▶ Play"}
              </button>
              <button className="btn-secondary" style={{ flex: 1, fontSize: 12 }} onClick={stepForward} disabled={step >= (result?.path.length - 1)}>Step ▶</button>
            </div>
          )}
        </div>

        {/* Result */}
        {result && (
          <div className="glass fade-in" style={{ padding: 20 }}>
            <div style={{
              textAlign: "center", padding: "16px 0",
              borderBottom: `1px solid ${PALETTE.border}`, marginBottom: 16,
            }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>{result.accepted ? "✅" : "❌"}</div>
              <div className="orbitron" style={{ fontSize: 16, color: result.accepted ? PALETTE.accent3 : PALETTE.danger }}>
                {result.accepted ? "ACCEPTED" : "REJECTED"}
              </div>
              <div style={{ fontSize: 12, color: PALETTE.muted, marginTop: 6 }}>{result.reason}</div>
            </div>

            <div>
              <label style={{ fontSize: 11, color: PALETTE.muted, display: "block", marginBottom: 8 }}>EXECUTION PATH</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center" }}>
                {result.path.map((sid, i) => {
                  const st = states.find(s => s.id === sid);
                  return (
                    <span key={i} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <span style={{
                        background: i === step ? PALETTE.accent : "rgba(0,200,255,0.1)",
                        border: `1px solid ${i === step ? PALETTE.accent : PALETTE.border}`,
                        color: i === step ? "#000" : PALETTE.text,
                        padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: i === step ? 700 : 400,
                        fontFamily: "Space Mono",
                        transition: "all 0.3s",
                      }}>{st?.label || sid}</span>
                      {i < result.path.length - 1 && (
                        <span style={{ fontSize: 11, color: PALETTE.warn }}>–{input[i]}→</span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {states.length === 0 && (
          <div className="glass" style={{ padding: 20, textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📝</div>
            <p style={{ fontSize: 13, color: PALETTE.muted }}>Build an automaton in the Editor first, then simulate here.</p>
          </div>
        )}
      </div>

      {/* Canvas */}
      <div className="glass" style={{ flex: 1, overflow: "hidden", borderRadius: 16 }}>
        <AutomataCanvas
          states={states.map(s => ({
            ...s,
            _active: s.id === currentStateId,
          }))}
          setStates={() => {}}
          transitions={transitions.map(t => ({
            ...t,
            _active: activeTrans?.id === t.id,
          }))}
          setTransitions={() => {}}
          selectedState={currentStateId}
          setSelectedState={() => {}}
          mode="select"
          setMode={() => {}}
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// 3D VIEW (Canvas-based)
// ─────────────────────────────────────────────
function ThreeDView({ automata }) {
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const { states, transitions } = automata;
  const [rotating, setRotating] = useState(true);
  const angRef = useRef(0);
  const [simInput, setSimInput] = useState("01");
  const [simPath, setSimPath] = useState([]);
  const [simStep, setSimStep] = useState(-1);
  const [animating, setAnimating] = useState(false);

  const startId = states.find(s => s.isStart)?.id;
  const acceptIds = states.filter(s => s.isAccept).map(s => s.id);

  function startAnim() {
    const res = simulateDFA(states, transitions, startId, acceptIds, simInput);
    setSimPath(res.path);
    setSimStep(0);
    setAnimating(true);
  }

  useEffect(() => {
    if (!animating) return;
    if (simStep >= simPath.length - 1) { setAnimating(false); return; }
    const t = setTimeout(() => setSimStep(s => s + 1), 700);
    return () => clearTimeout(t);
  }, [animating, simStep, simPath]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    function resize() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    // Arrange states in 3D sphere layout
    const n = states.length;
    const positions3D = states.map((_, i) => {
      if (n === 0) return { x: 0, y: 0, z: 0 };
      const phi = Math.acos(1 - 2 * (i + 0.5) / n);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 160;
      return { x: r * Math.sin(phi) * Math.cos(theta), y: r * Math.sin(phi) * Math.sin(theta), z: r * Math.cos(phi) };
    });

    function project(x, y, z, ang) {
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const rx = x * cosA - z * sinA;
      const rz = x * sinA + z * cosA;
      const fov = 400;
      const scale = fov / (fov + rz + 200);
      const cx = canvas.width / 2 + rx * scale;
      const cy = canvas.height / 2 + y * scale;
      return { x: cx, y: cy, scale };
    }

    function draw() {
      const ang = angRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background
      const grad = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) / 2);
      grad.addColorStop(0, "#0a1428");
      grad.addColorStop(1, "#050a14");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid lines
      ctx.strokeStyle = "rgba(0,200,255,0.04)";
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 40) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke(); }
      for (let i = 0; i < canvas.height; i += 40) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke(); }

      const projected = positions3D.map(p => project(p.x, p.y, p.z, ang));

      // Draw transitions
      transitions.forEach(t => {
        const fi = states.findIndex(s => s.id === t.from);
        const ti = states.findIndex(s => s.id === t.to);
        if (fi < 0 || ti < 0) return;
        const fp = projected[fi], tp = projected[ti];
        const isActive = simPath[simStep] === t.to && simPath[simStep - 1] === t.from;
        const avgDepth = (positions3D[fi].z + positions3D[ti].z) / 2;
        const alpha = 0.3 + 0.5 * ((avgDepth + 200) / 400);

        ctx.beginPath();
        ctx.moveTo(fp.x, fp.y);
        if (t.from === t.to) {
          ctx.arc(fp.x, fp.y - 30 * fp.scale, 18 * fp.scale, 0, Math.PI * 1.8);
        } else {
          const mx = (fp.x + tp.x) / 2, my = (fp.y + tp.y) / 2 - 20;
          ctx.quadraticCurveTo(mx, my, tp.x, tp.y);
        }
        ctx.strokeStyle = isActive ? `rgba(245,158,11,${alpha})` : `rgba(0,200,255,${alpha * 0.5})`;
        ctx.lineWidth = isActive ? 2.5 : 1;
        ctx.stroke();

        // Arrow head
        const dx = tp.x - fp.x, dy = tp.y - fp.y;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const ux = dx / len, uy = dy / len;
        const ax = tp.x - ux * 18 * tp.scale, ay = tp.y - uy * 18 * tp.scale;
        ctx.beginPath();
        ctx.moveTo(ax + uy * 5, ay - ux * 5);
        ctx.lineTo(tp.x - ux * 16 * tp.scale, tp.y - uy * 16 * tp.scale);
        ctx.lineTo(ax - uy * 5, ay + ux * 5);
        ctx.fillStyle = isActive ? `rgba(245,158,11,${alpha})` : `rgba(0,200,255,${alpha * 0.5})`;
        ctx.fill();

        // Symbol
        const symX = (fp.x + tp.x) / 2, symY = (fp.y + tp.y) / 2 - 16;
        ctx.fillStyle = `rgba(245,158,11,${alpha})`;
        ctx.font = `bold ${11 * Math.max(fp.scale, tp.scale)}px Space Mono`;
        ctx.textAlign = "center";
        ctx.fillText(t.symbol, symX, symY);
      });

      // Draw states
      const sorted = [...states.map((s, i) => ({ s, i }))].sort((a, b) => positions3D[a.i].z - positions3D[b.i].z);
      sorted.forEach(({ s, i }) => {
        const p = projected[i];
        const r = 22 * p.scale;
        const isCurrentSim = simPath[simStep] === s.id;
        const depth = (positions3D[i].z + 200) / 400;

        // Glow for active state
        if (isCurrentSim) {
          const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.5);
          grd.addColorStop(0, "rgba(245,158,11,0.4)");
          grd.addColorStop(1, "rgba(245,158,11,0)");
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Accept ring
        if (s.isAccept) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, r + 5, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(16,185,129,${0.3 + depth * 0.5})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Main sphere (gradient)
        const sphGrad = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
        const baseColor = isCurrentSim ? "245,158,11" : s.isAccept ? "16,185,129" : s.isStart ? "0,200,255" : "30,80,140";
        sphGrad.addColorStop(0, `rgba(${baseColor},${0.9})`);
        sphGrad.addColorStop(1, `rgba(${baseColor},${0.3 + depth * 0.4})`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = sphGrad;
        ctx.fill();
        ctx.strokeStyle = `rgba(${baseColor},0.8)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Label
        ctx.fillStyle = "#fff";
        ctx.font = `bold ${10 * p.scale}px Space Mono`;
        ctx.textAlign = "center";
        ctx.fillText(s.label, p.x, p.y + 4 * p.scale);
      });

      if (rotating) angRef.current += 0.008;
      frameRef.current = requestAnimationFrame(draw);
    }

    frameRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [states, transitions, rotating, simPath, simStep]);

  return (
    <div style={{ height: "calc(100vh - 60px)", marginTop: 60, position: "relative", overflow: "hidden" }}>
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />

      {/* Controls overlay */}
      <div className="glass" style={{ position: "absolute", top: 20, left: 20, padding: 16, minWidth: 220 }}>
        <h3 className="orbitron" style={{ fontSize: 12, color: PALETTE.accent, marginBottom: 14, letterSpacing: 1 }}>3D VISUALIZATION</h3>
        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, marginBottom: 12 }}>
          <input type="checkbox" checked={rotating} onChange={e => setRotating(e.target.checked)} />
          <span>Auto-Rotate</span>
        </label>
        <div style={{ marginBottom: 8 }}>
          <label style={{ fontSize: 11, color: PALETTE.muted, display: "block", marginBottom: 6 }}>ANIMATE STRING</label>
          <input className="input-field mono" value={simInput} onChange={e => setSimInput(e.target.value)} style={{ marginBottom: 8 }} />
          <button className="btn-primary" style={{ width: "100%", fontSize: 12 }} onClick={startAnim}>▶ Animate Traversal</button>
        </div>
        {simStep >= 0 && (
          <div style={{ marginTop: 10, fontSize: 12, color: PALETTE.muted }}>
            Step {simStep + 1}/{simPath.length} · State: <span style={{ color: PALETTE.warn }}>{states.find(s => s.id === simPath[simStep])?.label}</span>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="glass" style={{ position: "absolute", bottom: 20, right: 20, padding: 14 }}>
        {[["●", PALETTE.accent, "Start"], ["●", PALETTE.accent3, "Accept"], ["●", PALETTE.warn, "Active"], ["●", "#1e508c", "Normal"]].map(([ic, col, lab]) => (
          <div key={lab} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, marginBottom: 4 }}>
            <span style={{ color: col }}>{ic}</span> <span style={{ color: PALETTE.muted }}>{lab}</span>
          </div>
        ))}
      </div>

      {states.length === 0 && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="glass" style={{ padding: 32, textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>◈</div>
            <div className="orbitron" style={{ color: PALETTE.accent, fontSize: 16 }}>NO AUTOMATON LOADED</div>
            <div style={{ color: PALETTE.muted, fontSize: 13, marginTop: 8 }}>Build one in the Editor first.</div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// AI HELPER PAGE
// ─────────────────────────────────────────────
function AIHelperPage({ automata, setAutomata }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I'm your AI Automata Assistant powered by Claude. I can:\n\n• **Explain** your automaton in plain language\n• **Detect** unreachable/dead states\n• **Suggest** missing transitions\n• **Convert** natural language → DFA\n• **Analyze** your automaton's properties\n\nTry asking: *\"Explain my automaton\"* or *\"Create a DFA for strings ending with 01\"*" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const { states, transitions, setStates, setTransitions } = automata;

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  function buildSystemPrompt() {
    const automataDesc = states.length > 0 ? `
Current automaton:
- States: ${states.map(s => `${s.label}${s.isStart ? "(start)" : ""}${s.isAccept ? "(accept)" : ""}`).join(", ")}
- Transitions: ${transitions.map(t => {
  const f = states.find(s => s.id === t.from)?.label;
  const to = states.find(s => s.id === t.to)?.label;
  return `${f} --${t.symbol}--> ${to}`;
}).join(", ")}
` : "No automaton loaded yet.";

    return `You are an expert Finite Automata AI assistant integrated into the NextGen Automata Simulator. ${automataDesc}

When asked to create a DFA/NFA, output a JSON block like:
\`\`\`json
{"type":"automaton","states":[{"id":"q0","label":"q0","isStart":true,"isAccept":false,"x":150,"y":200}],"transitions":[{"from":"q0","to":"q1","symbol":"0"}]}
\`\`\`

Be educational, precise, and helpful. Explain formal language theory concepts clearly. Format responses with markdown.`;
  }

  async function sendMessage() {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const history = [...messages, userMsg].map(m => ({ role: m.role, content: m.content }));
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: buildSystemPrompt(),
          messages: history,
        }),
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "Sorry, I couldn't process that.";

      // Parse automaton if present
      const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[1]);
          if (parsed.type === "automaton") {
            setStates(parsed.states);
            setTransitions(parsed.transitions.map(t => ({ ...t, id: uid() })));
          }
        } catch (_) {}
      }

      setMessages(m => [...m, { role: "assistant", content: text }]);
    } catch (e) {
      setMessages(m => [...m, { role: "assistant", content: `⚠️ API Error: ${e.message}` }]);
    }
    setLoading(false);
  }

  function renderContent(text) {
    // Simple markdown renderer
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, `<code style="background:rgba(0,200,255,0.1);padding:1px 5px;border-radius:3px;font-family:Space Mono;font-size:12px">$1</code>`)
      .replace(/```[\s\S]*?```/g, m => `<pre style="background:rgba(0,0,0,0.4);padding:12px;border-radius:8px;font-size:11px;font-family:Space Mono;overflow-x:auto;border:1px solid ${PALETTE.border};margin:8px 0">${m.replace(/```\w*\n?/g, "").replace(/```/g, "")}</pre>`)
      .replace(/\n/g, '<br/>');
  }

  const QUICK = [
    "Explain my automaton",
    "Find unreachable states",
    "Create DFA for strings ending with 01",
    "Suggest missing transitions",
    "What language does this accept?",
    "Convert this to regular expression",
  ];

  return (
    <div style={{ display: "flex", height: "calc(100vh - 60px)", marginTop: 60, overflow: "hidden" }}>
      {/* Sidebar */}
      <div className="glass" style={{ width: 220, padding: 16, borderRadius: 0, borderRight: `1px solid ${PALETTE.border}`, borderTop: "none", borderBottom: "none", borderLeft: "none", overflow: "auto" }}>
        <h3 className="orbitron" style={{ fontSize: 11, color: PALETTE.accent, marginBottom: 14, letterSpacing: 1 }}>QUICK PROMPTS</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {QUICK.map(q => (
            <button key={q} onClick={() => setInput(q)} style={{
              background: "rgba(0,200,255,0.05)", border: `1px solid ${PALETTE.border}`,
              color: PALETTE.text, padding: "8px 12px", borderRadius: 8, cursor: "pointer",
              fontSize: 11, textAlign: "left", transition: "all 0.2s", lineHeight: 1.4,
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = PALETTE.accent}
              onMouseLeave={e => e.currentTarget.style.borderColor = PALETTE.border}>
              {q}
            </button>
          ))}
        </div>

        <div style={{ marginTop: 20, borderTop: `1px solid ${PALETTE.border}`, paddingTop: 16 }}>
          <div style={{ fontSize: 11, color: PALETTE.muted, marginBottom: 8 }}>CURRENT AUTOMATON</div>
          <div style={{ fontSize: 12, color: PALETTE.text }}>{states.length} states · {transitions.length} transitions</div>
          {states.filter(s => s.isStart).map(s => <div key={s.id} style={{ fontSize: 11, color: PALETTE.accent }}>Start: {s.label}</div>)}
          {states.filter(s => s.isAccept).map(s => <div key={s.id} style={{ fontSize: 11, color: PALETTE.accent3 }}>Accept: {s.label}</div>)}
        </div>
      </div>

      {/* Chat */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: "flex", gap: 12, justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
              {m.role === "assistant" && (
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg,${PALETTE.accent},${PALETTE.accent2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0, boxShadow: `0 0 12px ${PALETTE.accent}44` }}>✦</div>
              )}
              <div style={{
                maxWidth: "75%", padding: "12px 16px", borderRadius: m.role === "user" ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
                background: m.role === "user" ? `linear-gradient(135deg,${PALETTE.accent2},${PALETTE.accent})` : PALETTE.surface,
                border: m.role === "user" ? "none" : `1px solid ${PALETTE.border}`,
                fontSize: 13, lineHeight: 1.7, color: PALETTE.text,
              }} dangerouslySetInnerHTML={{ __html: renderContent(m.content) }} />
              {m.role === "user" && (
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: PALETTE.accent2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>U</div>
              )}
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg,${PALETTE.accent},${PALETTE.accent2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>✦</div>
              <div style={{ display: "flex", gap: 4 }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: PALETTE.accent, animation: `blink 1.2s ${i * 0.4}s infinite` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding: "16px 24px", borderTop: `1px solid ${PALETTE.border}`, display: "flex", gap: 10 }}>
          <input className="input-field" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
            placeholder="Ask about your automaton, request DFA generation, or get analysis..." style={{ flex: 1 }} />
          <button className="btn-primary" onClick={sendMessage} disabled={loading || !input.trim()} style={{ flexShrink: 0 }}>
            {loading ? "..." : "Send →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// QUIZ PAGE
// ─────────────────────────────────────────────
const CHALLENGES = [
  {
    id: 1, title: "Ends with '01'", difficulty: "Easy", points: 100,
    description: "Create a DFA that accepts all binary strings ending with '01'.",
    testCases: [
      { input: "01", expected: true }, { input: "001", expected: true }, { input: "101", expected: true },
      { input: "0", expected: false }, { input: "10", expected: false }, { input: "1", expected: false },
    ],
  },
  {
    id: 2, title: "Even number of 0s", difficulty: "Easy", points: 120,
    description: "Create a DFA that accepts binary strings with an even number of 0s.",
    testCases: [
      { input: "", expected: true }, { input: "00", expected: true }, { input: "1", expected: true },
      { input: "0", expected: false }, { input: "000", expected: false }, { input: "010", expected: false },
    ],
  },
  {
    id: 3, title: "Contains '101'", difficulty: "Medium", points: 200,
    description: "Design a DFA accepting binary strings that contain '101' as a substring.",
    testCases: [
      { input: "101", expected: true }, { input: "0101", expected: true }, { input: "10100", expected: true },
      { input: "100", expected: false }, { input: "111", expected: false }, { input: "010", expected: false },
    ],
  },
  {
    id: 4, title: "Starts & ends same", difficulty: "Hard", points: 350,
    description: "Create a DFA over {a,b} that accepts strings starting and ending with the same character.",
    testCases: [
      { input: "a", expected: true }, { input: "aba", expected: true }, { input: "b", expected: true },
      { input: "ab", expected: false }, { input: "ba", expected: false }, { input: "abba", expected: true },
    ],
  },
];

function QuizPage({ automata }) {
  const { states, transitions } = automata;
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState([]);
  const [leaderboard] = useState([
    { name: "Alice", score: 820 }, { name: "Bob", score: 650 }, { name: "Carol", score: 540 },
    { name: "You", score: score }, { name: "Dave", score: 320 },
  ]);

  const startId = states.find(s => s.isStart)?.id;
  const acceptIds = states.filter(s => s.isAccept).map(s => s.id);

  function testChallenge(ch) {
    if (!startId) { setResult({ success: false, msg: "Load the automaton in the Editor first!" }); return; }
    let passed = 0;
    const details = ch.testCases.map(tc => {
      const r = simulateDFA(states, transitions, startId, acceptIds, tc.input);
      const ok = r.accepted === tc.expected;
      if (ok) passed++;
      return { ...tc, result: r.accepted, ok };
    });
    const success = passed === ch.testCases.length;
    if (success && !completed.includes(ch.id)) {
      setScore(s => s + ch.points);
      setCompleted(c => [...c, ch.id]);
    }
    setResult({ success, passed, total: ch.testCases.length, details });
  }

  const sortedLB = [...leaderboard].sort((a, b) => b.score - a.score);

  return (
    <div style={{ padding: "80px 24px 24px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 className="orbitron" style={{ fontSize: 24, color: PALETTE.accent, marginBottom: 8 }}>CHALLENGE MODE</h1>
          <p style={{ color: PALETTE.muted, fontSize: 14 }}>Build automata in the Editor, then test them against challenges.</p>
        </div>
        <div className="glass" style={{ padding: "16px 24px", textAlign: "center" }}>
          <div className="orbitron" style={{ fontSize: 32, color: PALETTE.warn }}>{score}</div>
          <div style={{ fontSize: 12, color: PALETTE.muted }}>YOUR SCORE</div>
          <div style={{ fontSize: 11, color: PALETTE.accent3, marginTop: 4 }}>{completed.length}/{CHALLENGES.length} completed</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 24 }}>
        {/* Challenges */}
        <div>
          <div style={{ display: "grid", gap: 16 }}>
            {CHALLENGES.map(ch => (
              <div key={ch.id} className="glass" style={{
                padding: 20, cursor: "pointer", transition: "all 0.3s",
                borderColor: selected?.id === ch.id ? PALETTE.accent : completed.includes(ch.id) ? PALETTE.accent3 : PALETTE.border,
              }}
                onClick={() => { setSelected(ch); setResult(null); }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      {completed.includes(ch.id) && <span style={{ color: PALETTE.accent3 }}>✓</span>}
                      <h3 style={{ fontSize: 15, fontWeight: 700 }}>{ch.title}</h3>
                    </div>
                    <p style={{ fontSize: 13, color: PALETTE.muted }}>{ch.description}</p>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 16 }}>
                    <div style={{ fontSize: 11, color: ch.difficulty === "Easy" ? PALETTE.accent3 : ch.difficulty === "Medium" ? PALETTE.warn : PALETTE.danger, fontWeight: 700, marginBottom: 4 }}>{ch.difficulty}</div>
                    <div className="orbitron" style={{ fontSize: 18, color: PALETTE.warn }}>{ch.points}pt</div>
                  </div>
                </div>

                {selected?.id === ch.id && (
                  <div style={{ marginTop: 14, borderTop: `1px solid ${PALETTE.border}`, paddingTop: 14 }}>
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 11, color: PALETTE.muted, marginBottom: 8 }}>TEST CASES</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {ch.testCases.map((tc, i) => (
                          <div key={i} style={{
                            background: result ? (result.details[i].ok ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)") : "rgba(0,200,255,0.05)",
                            border: `1px solid ${result ? (result.details[i].ok ? PALETTE.accent3 : PALETTE.danger) : PALETTE.border}`,
                            padding: "4px 10px", borderRadius: 6, fontSize: 11, fontFamily: "Space Mono",
                          }}>
                            <span style={{ color: PALETTE.muted }}>"{tc.input || "ε"}"</span>
                            <span style={{ color: tc.expected ? PALETTE.accent3 : PALETTE.danger, marginLeft: 4 }}>→ {tc.expected ? "✓" : "✗"}</span>
                            {result && <span style={{ marginLeft: 4 }}>{result.details[i].ok ? "✅" : "❌"}</span>}
                          </div>
                        ))}
                      </div>
                    </div>

                    <button className="btn-primary" onClick={e => { e.stopPropagation(); testChallenge(ch); }}>
                      ▶ Test My Automaton
                    </button>

                    {result && (
                      <div style={{ marginTop: 12, padding: "12px 16px", borderRadius: 8, background: result.success ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${result.success ? PALETTE.accent3 : PALETTE.danger}` }}>
                        <div className="orbitron" style={{ fontSize: 14, color: result.success ? PALETTE.accent3 : PALETTE.danger }}>
                          {result.success ? "🎉 CHALLENGE COMPLETE!" : `⚠ ${result.passed}/${result.total} TESTS PASSED`}
                        </div>
                        {result.msg && <div style={{ fontSize: 12, color: PALETTE.muted, marginTop: 4 }}>{result.msg}</div>}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard */}
        <div>
          <div className="glass" style={{ padding: 20 }}>
            <h3 className="orbitron" style={{ fontSize: 12, color: PALETTE.accent, marginBottom: 16, letterSpacing: 1 }}>🏆 LEADERBOARD</h3>
            {sortedLB.map((entry, i) => (
              <div key={entry.name} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "10px 12px", borderRadius: 8, marginBottom: 6,
                background: entry.name === "You" ? "rgba(0,200,255,0.1)" : "rgba(0,200,255,0.03)",
                border: `1px solid ${entry.name === "You" ? PALETTE.accent : PALETTE.border}`,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 16 }}>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`}</span>
                  <span style={{ fontSize: 13, fontWeight: entry.name === "You" ? 700 : 400, color: entry.name === "You" ? PALETTE.accent : PALETTE.text }}>{entry.name}</span>
                </div>
                <span className="orbitron" style={{ fontSize: 14, color: PALETTE.warn }}>{entry.name === "You" ? score : entry.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// DASHBOARD PAGE
// ─────────────────────────────────────────────
function DashboardPage({ automata }) {
  const { states, transitions } = automata;
  const canvasRef = useRef(null);

  // Metrics
  const startStates = states.filter(s => s.isStart).length;
  const acceptStates = states.filter(s => s.isAccept).length;
  const deadStates = states.filter(s => {
    const hasOut = transitions.some(t => t.from === s.id);
    const hasIn = transitions.some(t => t.to === s.id);
    return !hasOut && !s.isAccept;
  });
  const unreachable = states.filter(s => {
    if (s.isStart) return false;
    const visited = new Set();
    const queue = [states.find(st => st.isStart)?.id].filter(Boolean);
    while (queue.length) {
      const cur = queue.shift();
      if (visited.has(cur)) continue;
      visited.add(cur);
      transitions.filter(t => t.from === cur).forEach(t => queue.push(t.to));
    }
    return !visited.has(s.id);
  });

  const symbolFreq = {};
  transitions.forEach(t => { symbolFreq[t.symbol] = (symbolFreq[t.symbol] || 0) + 1; });

  // Draw transition density chart
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || states.length === 0) return;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const W = canvas.width, H = canvas.height;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0a1428";
    ctx.fillRect(0, 0, W, H);

    // Draw density heatmap (state pairs)
    const n = Math.min(states.length, 8);
    const cellW = (W - 60) / n;
    const cellH = (H - 60) / n;

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const count = transitions.filter(t => t.from === states[i]?.id && t.to === states[j]?.id).length;
        const alpha = Math.min(count / 3, 1);
        ctx.fillStyle = `rgba(0,200,255,${alpha * 0.8})`;
        ctx.fillRect(60 + j * cellW, 10 + i * cellH, cellW - 2, cellH - 2);
        if (count > 0) {
          ctx.fillStyle = "#fff";
          ctx.font = "11px Space Mono";
          ctx.textAlign = "center";
          ctx.fillText(count, 60 + j * cellW + cellW / 2, 10 + i * cellH + cellH / 2 + 4);
        }
      }
      ctx.fillStyle = "#6b8aaa";
      ctx.font = "10px Space Mono";
      ctx.textAlign = "right";
      ctx.fillText(states[i]?.label, 54, 10 + i * cellH + cellH / 2 + 4);
      ctx.textAlign = "center";
      ctx.fillText(states[i]?.label, 60 + i * cellW + cellW / 2, H - 4);
    }
  }, [states, transitions]);

  const stats = [
    { label: "Total States", value: states.length, color: PALETTE.accent },
    { label: "Transitions", value: transitions.length, color: PALETTE.accent2 },
    { label: "Accept States", value: acceptStates, color: PALETTE.accent3 },
    { label: "Dead States", value: deadStates.length, color: PALETTE.danger },
    { label: "Unreachable", value: unreachable.length, color: PALETTE.warn },
    { label: "Symbols", value: Object.keys(symbolFreq).length, color: PALETTE.muted },
  ];

  return (
    <div style={{ padding: "80px 24px 24px", maxWidth: 1200, margin: "0 auto" }}>
      <h1 className="orbitron" style={{ fontSize: 24, color: PALETTE.accent, marginBottom: 8 }}>ANALYTICS DASHBOARD</h1>
      <p style={{ color: PALETTE.muted, marginBottom: 32, fontSize: 14 }}>Real-time metrics and complexity analysis for your automaton.</p>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 16, marginBottom: 32 }}>
        {stats.map(s => (
          <div key={s.label} className="glass" style={{ padding: "20px 16px", textAlign: "center" }}>
            <div className="orbitron" style={{ fontSize: 36, color: s.color, marginBottom: 6 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: PALETTE.muted, letterSpacing: 0.5 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Heatmap */}
        <div className="glass" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14, marginBottom: 16, color: PALETTE.text }}>Transition Density Heatmap</h3>
          <canvas ref={canvasRef} style={{ width: "100%", height: 220 }} />
          {states.length === 0 && <div style={{ textAlign: "center", color: PALETTE.muted, fontSize: 13, padding: 40 }}>No data — build automaton first</div>}
        </div>

        {/* Symbol frequency */}
        <div className="glass" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14, marginBottom: 16, color: PALETTE.text }}>Symbol Frequency</h3>
          {Object.keys(symbolFreq).length === 0 ? (
            <div style={{ textAlign: "center", color: PALETTE.muted, fontSize: 13, padding: 40 }}>No transitions yet</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {Object.entries(symbolFreq).sort((a, b) => b[1] - a[1]).map(([sym, cnt]) => (
                <div key={sym}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 13 }}>
                    <span className="mono" style={{ color: PALETTE.warn }}>'{sym}'</span>
                    <span style={{ color: PALETTE.muted }}>{cnt} uses</span>
                  </div>
                  <div style={{ height: 6, background: "rgba(0,200,255,0.1)", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(cnt / Math.max(...Object.values(symbolFreq))) * 100}%`, background: `linear-gradient(90deg,${PALETTE.accent},${PALETTE.accent2})`, borderRadius: 3, transition: "width 0.6s ease" }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* State analysis */}
        <div className="glass" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14, marginBottom: 16, color: PALETTE.text }}>State Analysis</h3>
          {states.length === 0 ? <div style={{ color: PALETTE.muted, fontSize: 13 }}>No states loaded.</div> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {states.map(s => {
                const outDeg = transitions.filter(t => t.from === s.id).length;
                const inDeg = transitions.filter(t => t.to === s.id).length;
                const isDead = !s.isAccept && outDeg === 0;
                const isUnreach = unreachable.includes(s);
                return (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: 8, background: "rgba(0,200,255,0.04)", border: `1px solid ${PALETTE.border}`, fontSize: 12 }}>
                    <span className="mono" style={{ color: PALETTE.text, fontWeight: 700 }}>{s.label}</span>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      {s.isStart && <span className="tag">START</span>}
                      {s.isAccept && <span className="tag" style={{ color: PALETTE.accent3, borderColor: PALETTE.accent3, background: "rgba(16,185,129,0.1)" }}>ACCEPT</span>}
                      {isDead && <span className="tag" style={{ color: PALETTE.danger, borderColor: PALETTE.danger, background: "rgba(239,68,68,0.1)" }}>DEAD</span>}
                      {isUnreach && <span className="tag" style={{ color: PALETTE.warn, borderColor: PALETTE.warn, background: "rgba(245,158,11,0.1)" }}>UNREACHABLE</span>}
                      <span style={{ color: PALETTE.muted }}>in:{inDeg} out:{outDeg}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* DFA completeness */}
        <div className="glass" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14, marginBottom: 16, color: PALETTE.text }}>Automaton Health</h3>
          {(() => {
            const checks = [
              { label: "Has start state", ok: startStates === 1 },
              { label: "Has accept state(s)", ok: acceptStates > 0 },
              { label: "No unreachable states", ok: unreachable.length === 0 },
              { label: "No dead states", ok: deadStates.length === 0 },
              { label: "Has transitions", ok: transitions.length > 0 },
              { label: "Connected", ok: states.length > 0 && transitions.length >= states.length - 1 },
            ];
            const score = checks.filter(c => c.ok).length;
            return (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                  <div className="orbitron" style={{ fontSize: 32, color: score >= 5 ? PALETTE.accent3 : score >= 3 ? PALETTE.warn : PALETTE.danger }}>{Math.round(score / checks.length * 100)}%</div>
                  <div style={{ fontSize: 13, color: PALETTE.muted }}>Health Score</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {checks.map(c => (
                    <div key={c.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                      <span style={{ color: c.ok ? PALETTE.accent3 : PALETTE.danger }}>{c.ok ? "✓" : "✗"}</span>
                      <span style={{ color: c.ok ? PALETTE.text : PALETTE.muted }}>{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// COLLAB PAGE
// ─────────────────────────────────────────────
function CollabPage({ automata }) {
  const [users] = useState([
    { name: "Alice", color: "#00c8ff", cursor: { x: 340, y: 210 }, active: true },
    { name: "Bob", color: "#7c3aed", cursor: { x: 180, y: 320 }, active: true },
    { name: "Carol", color: "#10b981", cursor: { x: 520, y: 160 }, active: false },
  ]);
  const [roomId] = useState("room-" + Math.random().toString(36).slice(2, 8));
  const [msgs, setMsgs] = useState([
    { user: "Alice", text: "Let's build the DFA for 'ends with 01'!", color: "#00c8ff", time: "14:32" },
    { user: "Bob", text: "Sure! I'll add the start state.", color: "#7c3aed", time: "14:33" },
  ]);
  const [chatInput, setChatInput] = useState("");

  function sendChat() {
    if (!chatInput.trim()) return;
    setMsgs(m => [...m, { user: "You", text: chatInput, color: PALETTE.accent2, time: new Date().toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" }) }]);
    setChatInput("");
  }

  return (
    <div style={{ padding: "80px 24px 24px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 className="orbitron" style={{ fontSize: 24, color: PALETTE.accent, marginBottom: 8 }}>LIVE COLLABORATION</h1>
          <p style={{ color: PALETTE.muted, fontSize: 14 }}>Real-time multi-user automata editing (WebSocket-powered).</p>
        </div>
        <div className="glass" style={{ padding: "12px 20px", display: "flex", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 11, color: PALETTE.muted }}>ROOM ID</div>
            <div className="mono" style={{ fontSize: 14, color: PALETTE.accent }}>{roomId}</div>
          </div>
          <button className="btn-secondary" style={{ fontSize: 12 }} onClick={() => navigator.clipboard?.writeText(roomId)}>Copy Link</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 24 }}>
        {/* Shared canvas */}
        <div className="glass" style={{ padding: 0, overflow: "hidden", borderRadius: 16, position: "relative", minHeight: 450 }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "10px 16px", background: "rgba(5,10,20,0.8)", borderBottom: `1px solid ${PALETTE.border}`, display: "flex", gap: 10, alignItems: "center", zIndex: 10 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: PALETTE.accent3, animation: "blink 1.5s infinite" }} />
            <span style={{ fontSize: 12, color: PALETTE.accent3, fontWeight: 600 }}>LIVE</span>
            <span style={{ fontSize: 12, color: PALETTE.muted }}>· 3 users connected</span>
          </div>
          <div style={{ paddingTop: 44, height: "100%" }}>
            <AutomataCanvas states={automata.states} setStates={automata.setStates}
              transitions={automata.transitions} setTransitions={automata.setTransitions}
              selectedState={null} setSelectedState={() => {}} mode="select" setMode={() => {}} />
          </div>
          {/* Cursors */}
          {users.map(u => (
            <div key={u.name} style={{ position: "absolute", left: u.cursor.x, top: u.cursor.y + 44, pointerEvents: "none" }}>
              <div style={{ fontSize: 16 }}>↖</div>
              <div style={{ background: u.color, color: "#000", fontSize: 10, padding: "2px 6px", borderRadius: 4, fontWeight: 700, marginTop: -6 }}>{u.name}</div>
            </div>
          ))}
        </div>

        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Users */}
          <div className="glass" style={{ padding: 16 }}>
            <h3 style={{ fontSize: 12, color: PALETTE.muted, letterSpacing: 1, marginBottom: 12 }}>COLLABORATORS</h3>
            {users.map(u => (
              <div key={u.name} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: u.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#000" }}>{u.name[0]}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
                  <div style={{ fontSize: 11, color: u.active ? PALETTE.accent3 : PALETTE.muted }}>{u.active ? "● Active" : "○ Idle"}</div>
                </div>
              </div>
            ))}
            <button className="btn-secondary" style={{ width: "100%", fontSize: 12, marginTop: 8 }}>Invite +</button>
          </div>

          {/* Chat */}
          <div className="glass" style={{ padding: 16, flex: 1, display: "flex", flexDirection: "column" }}>
            <h3 style={{ fontSize: 12, color: PALETTE.muted, letterSpacing: 1, marginBottom: 12 }}>TEAM CHAT</h3>
            <div style={{ flex: 1, overflowY: "auto", marginBottom: 10, display: "flex", flexDirection: "column", gap: 8 }}>
              {msgs.map((m, i) => (
                <div key={i}>
                  <div style={{ display: "flex", gap: 6, alignItems: "baseline" }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: m.color }}>{m.user}</span>
                    <span style={{ fontSize: 10, color: PALETTE.muted }}>{m.time}</span>
                  </div>
                  <div style={{ fontSize: 12, color: PALETTE.text, marginTop: 2 }}>{m.text}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <input className="input-field" value={chatInput} onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendChat()} placeholder="Message..." style={{ fontSize: 12 }} />
              <button className="btn-primary" style={{ fontSize: 12, padding: "8px 12px" }} onClick={sendChat}>→</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// TEACHER PAGE
// ─────────────────────────────────────────────
function TeacherPage() {
  const [assignments] = useState([
    { id: 1, title: "Lab 1: Basic DFA", due: "2024-12-20", submitted: 18, total: 24, avgScore: 82 },
    { id: 2, title: "Lab 2: NFA Construction", due: "2024-12-27", submitted: 12, total: 24, avgScore: 71 },
    { id: 3, title: "Final Project: ε-NFA", due: "2025-01-10", submitted: 3, total: 24, avgScore: 90 },
  ]);
  const [students] = useState([
    { name: "Alice Chen", progress: 95, score: 920, status: "Excellent" },
    { name: "Bob Smith", progress: 78, score: 740, status: "Good" },
    { name: "Carol Davis", progress: 62, score: 580, status: "Needs Help" },
    { name: "Dave Wilson", progress: 88, score: 840, status: "Good" },
    { name: "Eve Johnson", progress: 45, score: 410, status: "At Risk" },
  ]);
  const [tab, setTab] = useState("assignments");

  return (
    <div style={{ padding: "80px 24px 24px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 className="orbitron" style={{ fontSize: 24, color: PALETTE.accent, marginBottom: 8 }}>TEACHER MODE</h1>
          <p style={{ color: PALETTE.muted, fontSize: 14 }}>Manage assignments, grade submissions, and track student progress.</p>
        </div>
        <button className="btn-primary">+ New Assignment</button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 32 }}>
        {[
          { label: "Students", value: 24, color: PALETTE.accent },
          { label: "Active Assignments", value: 3, color: PALETTE.accent2 },
          { label: "Avg. Score", value: "81%", color: PALETTE.accent3 },
          { label: "At Risk", value: 2, color: PALETTE.danger },
        ].map(s => (
          <div key={s.label} className="glass" style={{ padding: 20, textAlign: "center" }}>
            <div className="orbitron" style={{ fontSize: 32, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: PALETTE.muted, marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["assignments", "students", "analytics"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: "8px 20px", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13,
            background: tab === t ? `rgba(0,200,255,0.15)` : "transparent",
            border: `1px solid ${tab === t ? PALETTE.accent : PALETTE.border}`,
            color: tab === t ? PALETTE.accent : PALETTE.muted, transition: "all 0.2s",
          }}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      {tab === "assignments" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {assignments.map(a => (
            <div key={a.id} className="glass" style={{ padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{a.title}</h3>
                  <div style={{ fontSize: 12, color: PALETTE.muted }}>Due: {a.due}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn-secondary" style={{ fontSize: 12 }}>Grade</button>
                  <button className="btn-secondary" style={{ fontSize: 12 }}>View</button>
                </div>
              </div>
              <div style={{ display: "flex", gap: 24 }}>
                <div>
                  <div style={{ fontSize: 11, color: PALETTE.muted, marginBottom: 4 }}>SUBMISSIONS</div>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>{a.submitted}<span style={{ fontSize: 13, color: PALETTE.muted }}>/{a.total}</span></div>
                  <div style={{ height: 4, background: "rgba(0,200,255,0.1)", borderRadius: 2, marginTop: 6, width: 120 }}>
                    <div style={{ height: "100%", width: `${a.submitted / a.total * 100}%`, background: PALETTE.accent, borderRadius: 2 }} />
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: PALETTE.muted, marginBottom: 4 }}>AVG SCORE</div>
                  <div className="orbitron" style={{ fontSize: 20, color: a.avgScore >= 80 ? PALETTE.accent3 : PALETTE.warn }}>{a.avgScore}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "students" && (
        <div className="glass" style={{ overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${PALETTE.border}` }}>
                {["Student", "Progress", "Score", "Status", "Actions"].map(h => (
                  <th key={h} style={{ padding: "14px 20px", textAlign: "left", fontSize: 11, color: PALETTE.muted, letterSpacing: 0.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${PALETTE.border}33` }}>
                  <td style={{ padding: "14px 20px", fontSize: 13, fontWeight: 600 }}>{s.name}</td>
                  <td style={{ padding: "14px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ flex: 1, height: 6, background: "rgba(0,200,255,0.1)", borderRadius: 3 }}>
                        <div style={{ height: "100%", width: `${s.progress}%`, background: `linear-gradient(90deg,${PALETTE.accent},${PALETTE.accent2})`, borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 12, color: PALETTE.muted }}>{s.progress}%</span>
                    </div>
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <span className="orbitron" style={{ fontSize: 14, color: PALETTE.warn }}>{s.score}</span>
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <span className="tag" style={{
                      color: s.status === "Excellent" ? PALETTE.accent3 : s.status === "At Risk" ? PALETTE.danger : s.status === "Needs Help" ? PALETTE.warn : PALETTE.accent,
                      borderColor: s.status === "Excellent" ? PALETTE.accent3 : s.status === "At Risk" ? PALETTE.danger : PALETTE.warn,
                    }}>{s.status}</span>
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <button className="btn-secondary" style={{ fontSize: 11 }}>View Profile</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "analytics" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {students.map(s => (
            <div key={s.name} className="glass" style={{ padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ fontWeight: 700 }}>{s.name}</div>
                <span className="orbitron" style={{ color: PALETTE.warn }}>{s.score}pts</span>
              </div>
              <div style={{ height: 8, background: "rgba(0,200,255,0.1)", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${s.progress}%`, background: `linear-gradient(90deg,${PALETTE.accent},${PALETTE.accent2})`, borderRadius: 4, transition: "width 1s ease" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12, color: PALETTE.muted }}>
                <span>Progress: {s.progress}%</span>
                <span style={{ color: s.status === "At Risk" ? PALETTE.danger : PALETTE.accent3 }}>{s.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// APP ROOT
// ─────────────────────────────────────────────
export default function App() {
  const [route, setRoute] = useState("/");

  // Shared automaton state
  const [states, setStates] = useState([]);
  const [transitions, setTransitions] = useState([]);

  const automata = { states, setStates, transitions, setTransitions };

  function navigate(path) {
    setRoute(path);
    window.scrollTo(0, 0);
  }

  const pages = {
    "/": <HomePage setRoute={navigate} />,
    "/editor": <EditorPage automata={automata} setAutomata={automata} />,
    "/simulate": <SimulatePage automata={automata} />,
    "/3d-view": <ThreeDView automata={automata} />,
    "/ai-helper": <AIHelperPage automata={automata} setAutomata={automata} />,
    "/quiz": <QuizPage automata={automata} />,
    "/dashboard": <DashboardPage automata={automata} />,
    "/collab": <CollabPage automata={automata} />,
    "/teacher": <TeacherPage />,
  };

  return (
    <>
      <GlobalStyles />
      <Navbar route={route} setRoute={navigate} />
      <div className="fade-in" key={route}>
        {pages[route] || <HomePage setRoute={navigate} />}
      </div>
    </>
  );
}
