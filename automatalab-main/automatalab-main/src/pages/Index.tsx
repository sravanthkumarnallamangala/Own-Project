import { useState } from "react";
import { DFAProvider } from "@/context/DFAContext";
import EditorPanel from "@/components/EditorPanel";
import GraphVisualization from "@/components/GraphVisualization";
import SimulationPanel from "@/components/SimulationPanel";
import MinimizationPanel from "@/components/MinimizationPanel";
import LStarPanel from "@/components/LStarPanel";
import NFAPanel from "@/components/NFAPanel";
import PresetPanel from "@/components/PresetPanel";
import { ThemeToggle } from "@/components/ThemeToggle";

type Tab = "dfa" | "nfa" | "minimize" | "lstar" | "presets";

const TABS: { id: Tab; label: string }[] = [
  { id: "dfa", label: "DFA" },
  { id: "nfa", label: "NFA" },
  { id: "minimize", label: "Minimize" },
  { id: "lstar", label: "L*" },
  { id: "presets", label: "Examples" },
];

const Index = () => {
  const [activeTab, setActiveTab] = useState<Tab>("dfa");

  return (
    <DFAProvider>
      <div className="h-screen flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-12 border-b border-border flex items-center px-4 gap-3 shrink-0" style={{ background: "hsl(var(--panel-header))" }}>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-mono font-bold text-xs">FA</span>
            </div>
            <h1 className="font-semibold text-sm tracking-tight">Automata Learning Simulator</h1>
          </div>

          {/* Tab Navigation */}
          <nav className="flex items-center gap-1 ml-6">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-mono">
              {activeTab === "nfa" ? "NFA — Nondeterministic Finite Automaton" :
               activeTab === "minimize" ? "DFA Minimization — Table-Filling" :
               activeTab === "lstar" ? "L* — Angluin's Learning Algorithm" :
               activeTab === "presets" ? "Example Automata" :
               "DFA — Deterministic Finite Automaton"}
            </span>
            <ThemeToggle />
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 flex min-h-0">
          {activeTab === "dfa" && (
            <>
              <aside className="w-72 border-r border-border shrink-0 bg-card">
                <EditorPanel />
              </aside>
              <main className="flex-1 min-w-0 bg-background">
                <GraphVisualization />
              </main>
              <aside className="w-80 border-l border-border shrink-0 bg-card">
                <SimulationPanel />
              </aside>
            </>
          )}

          {activeTab === "nfa" && (
            <main className="flex-1 min-w-0">
              <NFAPanel />
            </main>
          )}

          {activeTab === "minimize" && (
            <>
              <aside className="w-72 border-r border-border shrink-0 bg-card">
                <EditorPanel />
              </aside>
              <main className="flex-1 min-w-0 bg-background">
                <GraphVisualization />
              </main>
              <aside className="w-80 border-l border-border shrink-0 bg-card">
                <MinimizationPanel />
              </aside>
            </>
          )}

          {activeTab === "lstar" && (
            <>
              <aside className="w-72 border-r border-border shrink-0 bg-card">
                <EditorPanel />
              </aside>
              <main className="flex-1 min-w-0 bg-background">
                <GraphVisualization />
              </main>
              <aside className="w-96 border-l border-border shrink-0 bg-card">
                <LStarPanel />
              </aside>
            </>
          )}

          {activeTab === "presets" && (
            <>
              <aside className="w-80 border-r border-border shrink-0 bg-card">
                <PresetPanel />
              </aside>
              <main className="flex-1 min-w-0 bg-background">
                <GraphVisualization />
              </main>
              <aside className="w-80 border-l border-border shrink-0 bg-card">
                <SimulationPanel />
              </aside>
            </>
          )}
        </div>
      </div>
    </DFAProvider>
  );
};

export default Index;
