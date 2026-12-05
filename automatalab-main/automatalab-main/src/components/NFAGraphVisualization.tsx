import { useEffect, useRef, useState } from "react";
import cytoscape, { Core } from "cytoscape";
import { NFA, NFASimulationResult } from "@/lib/nfa-types";

function useIsDark() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains("dark")));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

interface Props {
  nfa: NFA;
  simulationResult: NFASimulationResult | null;
}

export default function NFAGraphVisualization({ nfa, simulationResult }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const isDark = useIsDark();

  useEffect(() => {
    if (!containerRef.current) return;

    const colors = isDark
      ? { nodeBg: "#8b5cf6", nodeBorder: "#a78bfa", nodeText: "#fff", acceptBg: "#10b981", acceptBorder: "#34d399", edgeLine: "#475569", edgeText: "#94a3b8", edgeTextBg: "#1e293b", startEdge: "#f59e0b" }
      : { nodeBg: "#8b5cf6", nodeBorder: "#7c3aed", nodeText: "#fff", acceptBg: "#10b981", acceptBorder: "#059669", edgeLine: "#94a3b8", edgeText: "#64748b", edgeTextBg: "#fff", startEdge: "#f59e0b" };

    const elements: cytoscape.ElementDefinition[] = [];

    for (const state of nfa.states) {
      elements.push({
        data: { id: state, label: state, isAccept: nfa.acceptStates.includes(state) },
      });
    }

    if (nfa.startState) {
      elements.push({ data: { id: "__start__", label: "" }, classes: "start-indicator" });
      elements.push({ data: { id: "__start_edge__", source: "__start__", target: nfa.startState, label: "" }, classes: "start-edge" });
    }

    // Merge edges by source-target pair
    const edgeMap = new Map<string, string[]>();
    for (const [from, syms] of Object.entries(nfa.transitions)) {
      for (const [sym, targets] of Object.entries(syms)) {
        for (const to of targets) {
          const key = `${from}→${to}`;
          if (!edgeMap.has(key)) edgeMap.set(key, []);
          edgeMap.get(key)!.push(sym);
        }
      }
    }

    for (const [key, syms] of edgeMap) {
      const [from, to] = key.split("→");
      elements.push({ data: { id: `edge-${from}-${to}`, source: from, target: to, label: syms.join(", ") } });
    }

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: [
        { selector: "node", style: { label: "data(label)", "text-valign": "center", "text-halign": "center", "font-family": "JetBrains Mono, monospace", "font-size": "13px", "font-weight": 600, width: 48, height: 48, "background-color": colors.nodeBg, color: colors.nodeText, "border-width": 2, "border-color": colors.nodeBorder } },
        { selector: "node[?isAccept]", style: { "border-width": 4, "border-color": colors.acceptBorder, "border-style": "double", "background-color": colors.acceptBg } },
        { selector: ".start-indicator", style: { width: 1, height: 1, "background-opacity": 0, "border-width": 0, label: "" } },
        { selector: "edge", style: { label: "data(label)", "font-family": "JetBrains Mono, monospace", "font-size": "11px", "curve-style": "bezier", "target-arrow-shape": "triangle", "arrow-scale": 1.2, width: 2, "line-color": colors.edgeLine, "target-arrow-color": colors.edgeLine, color: colors.edgeText, "text-background-color": colors.edgeTextBg, "text-background-opacity": 0.85, "text-background-padding": "3px", "text-rotation": "autorotate" } },
        { selector: ".start-edge", style: { width: 2, "line-color": colors.startEdge, "target-arrow-color": colors.startEdge } },
        { selector: ":loop", style: { "curve-style": "bezier", "loop-direction": "-45deg", "loop-sweep": "-90deg", "control-point-step-size": 60 } as any },
      ],
      layout: { name: "circle", padding: 60 },
      userZoomingEnabled: true,
      userPanningEnabled: true,
      boxSelectionEnabled: false,
    });

    // Highlight final states from simulation
    if (simulationResult) {
      const lastStates = simulationResult.paths[simulationResult.paths.length - 1] || [];
      for (const s of lastStates) {
        const node = cy.getElementById(s);
        if (node.length) {
          node.style({
            "background-color": simulationResult.accepted ? "#10b981" : "#ef4444",
            "border-color": simulationResult.accepted ? "#34d399" : "#f87171",
            "border-width": 4,
          });
        }
      }
    }

    cyRef.current = cy;
    return () => cy.destroy();
  }, [nfa, simulationResult, isDark]);

  return (
    <div className="h-full w-full flex flex-col">
      <div className="panel-header">NFA Visualization</div>
      <div ref={containerRef} className="flex-1 min-h-0" />
    </div>
  );
}
