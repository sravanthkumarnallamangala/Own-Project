import { useEffect, useRef, useCallback, useState } from "react";
import cytoscape, { Core } from "cytoscape";
import { useDFA } from "@/context/DFAContext";
import TransitionTable from "@/components/TransitionTable";
import { TableProperties, GitGraph } from "lucide-react";

function useIsDark() {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

export default function GraphVisualization() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const { dfa, simulationResult, activeStep } = useDFA();
  const isDark = useIsDark();
  const [showTable, setShowTable] = useState(false);

  const getHighlightedEdge = useCallback(() => {
    if (!simulationResult || activeStep < 0 || activeStep >= simulationResult.steps.length)
      return null;
    const step = simulationResult.steps[activeStep];
    return { from: step.currentState, symbol: step.symbol, to: step.nextState };
  }, [simulationResult, activeStep]);

  const getHighlightedNode = useCallback(() => {
    if (!simulationResult) return null;
    if (activeStep < 0) return null;
    if (activeStep >= simulationResult.steps.length)
      return simulationResult.finalState;
    return simulationResult.steps[activeStep].nextState;
  }, [simulationResult, activeStep]);

  useEffect(() => {
    if (!containerRef.current) return;

    // Theme-aware colors
    const colors = isDark
      ? {
          nodeBg: "#3b82f6",
          nodeBorder: "#60a5fa",
          nodeText: "#ffffff",
          acceptBg: "#10b981",
          acceptBorder: "#34d399",
          edgeLine: "#475569",
          edgeArrow: "#475569",
          edgeText: "#94a3b8",
          edgeTextBg: "#1e293b",
          startEdge: "#f59e0b",
          highlightBg: "#f59e0b",
          highlightBorder: "#fbbf24",
          highlightEdge: "#f59e0b",
          acceptedBg: "#10b981",
          acceptedBorder: "#34d399",
          rejectedBg: "#ef4444",
          rejectedBorder: "#f87171",
        }
      : {
          nodeBg: "#3b82f6",
          nodeBorder: "#2563eb",
          nodeText: "#ffffff",
          acceptBg: "#10b981",
          acceptBorder: "#059669",
          edgeLine: "#94a3b8",
          edgeArrow: "#94a3b8",
          edgeText: "#64748b",
          edgeTextBg: "#ffffff",
          startEdge: "#f59e0b",
          highlightBg: "#f59e0b",
          highlightBorder: "#d97706",
          highlightEdge: "#f59e0b",
          acceptedBg: "#10b981",
          acceptedBorder: "#059669",
          rejectedBg: "#ef4444",
          rejectedBorder: "#dc2626",
        };

    const elements: cytoscape.ElementDefinition[] = [];

    for (const state of dfa.states) {
      elements.push({
        data: {
          id: state,
          label: state,
          isStart: state === dfa.startState,
          isAccept: dfa.acceptStates.includes(state),
        },
      });
    }

    if (dfa.startState) {
      elements.push({
        data: { id: "__start__", label: "" },
        classes: "start-indicator",
      });
      elements.push({
        data: { id: "__start_edge__", source: "__start__", target: dfa.startState, label: "" },
        classes: "start-edge",
      });
    }

    const edgeMap = new Map<string, string[]>();
    for (const [from, syms] of Object.entries(dfa.transitions)) {
      for (const [sym, to] of Object.entries(syms)) {
        const key = `${from}→${to}`;
        if (!edgeMap.has(key)) edgeMap.set(key, []);
        edgeMap.get(key)!.push(sym);
      }
    }

    for (const [key, syms] of edgeMap) {
      const [from, to] = key.split("→");
      elements.push({
        data: {
          id: `edge-${from}-${to}`,
          source: from,
          target: to,
          label: syms.join(", "),
        },
      });
    }

    const highlightedNode = getHighlightedNode();
    const highlightedEdge = getHighlightedEdge();

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: [
        {
          selector: "node",
          style: {
            label: "data(label)",
            "text-valign": "center",
            "text-halign": "center",
            "font-family": "JetBrains Mono, monospace",
            "font-size": "13px",
            "font-weight": 600,
            width: 48,
            height: 48,
            "background-color": colors.nodeBg,
            color: colors.nodeText,
            "border-width": 2,
            "border-color": colors.nodeBorder,
            "text-outline-width": 0,
          },
        },
        {
          selector: "node[?isAccept]",
          style: {
            "border-width": 4,
            "border-color": colors.acceptBorder,
            "border-style": "double",
            "background-color": colors.acceptBg,
          },
        },
        {
          selector: ".start-indicator",
          style: {
            width: 1,
            height: 1,
            "background-opacity": 0,
            "border-width": 0,
            label: "",
          },
        },
        {
          selector: "edge",
          style: {
            label: "data(label)",
            "font-family": "JetBrains Mono, monospace",
            "font-size": "11px",
            "font-weight": 500,
            "curve-style": "bezier",
            "target-arrow-shape": "triangle",
            "arrow-scale": 1.2,
            width: 2,
            "line-color": colors.edgeLine,
            "target-arrow-color": colors.edgeArrow,
            color: colors.edgeText,
            "text-background-color": colors.edgeTextBg,
            "text-background-opacity": 0.85,
            "text-background-padding": "3px",
            "text-rotation": "autorotate",
          },
        },
        {
          selector: ".start-edge",
          style: {
            width: 2,
            "line-color": colors.startEdge,
            "target-arrow-color": colors.startEdge,
            "target-arrow-shape": "triangle",
          },
        },
        {
          selector: ":loop",
          style: {
            "curve-style": "bezier",
            "loop-direction": "-45deg",
            "loop-sweep": "-90deg",
            "control-point-step-size": 60,
          } as any,
        },
        {
          selector: ".highlighted-node",
          style: {
            "background-color": colors.highlightBg,
            "border-color": colors.highlightBorder,
            "border-width": 3,
          },
        },
        {
          selector: ".highlighted-edge",
          style: {
            "line-color": colors.highlightEdge,
            "target-arrow-color": colors.highlightEdge,
            width: 3.5,
            color: colors.highlightEdge,
          },
        },
        {
          selector: ".result-accepted",
          style: {
            "background-color": colors.acceptedBg,
            "border-color": colors.acceptedBorder,
            "border-width": 4,
          },
        },
        {
          selector: ".result-rejected",
          style: {
            "background-color": colors.rejectedBg,
            "border-color": colors.rejectedBorder,
            "border-width": 3,
          },
        },
      ],
      layout: {
        name: "circle",
        padding: 60,
      },
      userZoomingEnabled: true,
      userPanningEnabled: true,
      boxSelectionEnabled: false,
    });

    if (highlightedNode) {
      const node = cy.getElementById(highlightedNode);
      if (node.length) node.addClass("highlighted-node");
    }

    if (highlightedEdge) {
      const edgeId = `edge-${highlightedEdge.from}-${highlightedEdge.to}`;
      const edge = cy.getElementById(edgeId);
      if (edge.length) edge.addClass("highlighted-edge");
    }

    if (simulationResult && activeStep >= simulationResult.steps.length) {
      const finalNode = cy.getElementById(simulationResult.finalState);
      if (finalNode.length) {
        finalNode.addClass(simulationResult.accepted ? "result-accepted" : "result-rejected");
      }
    }

    cyRef.current = cy;

    return () => {
      cy.destroy();
    };
  }, [dfa, simulationResult, activeStep, isDark, getHighlightedNode, getHighlightedEdge]);

  return (
    <div className="h-full w-full flex flex-col">
      <div className="panel-header flex items-center justify-between">
        <span>DFA Visualization</span>
        <div className="flex gap-1">
          <button
            onClick={() => setShowTable(false)}
            className={`p-1 rounded transition-colors ${!showTable ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            title="Graph view"
          >
            <GitGraph className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setShowTable(true)}
            className={`p-1 rounded transition-colors ${showTable ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            title="Table view"
          >
            <TableProperties className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {showTable && (
        <div className="flex-1 min-h-0 overflow-auto">
          <TransitionTable />
        </div>
      )}
      <div ref={containerRef} className={`flex-1 min-h-0 ${showTable ? "hidden" : ""}`} />
    </div>
  );
}
