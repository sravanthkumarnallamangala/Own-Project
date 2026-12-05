import { useState, useCallback, useEffect, useRef } from "react";
import { NFA, DEFAULT_NFA, EPSILON, NFASimulationResult } from "@/lib/nfa-types";
import { simulateNFA, validateNFA, subsetConstruction, SubsetResult } from "@/lib/nfa-engine";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Star, ArrowRight, Play, RotateCcw, Sparkles, CheckCircle2, XCircle, GitBranch } from "lucide-react";
import { toast } from "sonner";
import { useDFA } from "@/context/DFAContext";
import NFAGraphVisualization from "./NFAGraphVisualization";

export default function NFAPanel() {
  const { setDfa } = useDFA();
  const [nfa, setNfa] = useState<NFA>(DEFAULT_NFA);
  const [inputString, setInputString] = useState("");
  const [simResult, setSimResult] = useState<NFASimulationResult | null>(null);
  const [subsetResult, setSubsetResult] = useState<SubsetResult | null>(null);
  const [currentSubsetStep, setCurrentSubsetStep] = useState(0);

  // Editor state
  const [newState, setNewState] = useState("");
  const [alphabetInput, setAlphabetInput] = useState(nfa.alphabet.join(", "));
  const [transFrom, setTransFrom] = useState("");
  const [transSymbol, setTransSymbol] = useState("");
  const [transTo, setTransTo] = useState("");

  const handleAddState = () => {
    const trimmed = newState.trim();
    if (!trimmed) { toast.error("State name empty"); return; }
    if (nfa.states.includes(trimmed)) { toast.error("State exists"); return; }
    setNfa(prev => ({
      ...prev,
      states: [...prev.states, trimmed],
      transitions: { ...prev.transitions, [trimmed]: {} },
      startState: prev.startState || trimmed,
    }));
    setNewState("");
  };

  const handleSetAlphabet = () => {
    const symbols = alphabetInput.split(",").map(s => s.trim()).filter(Boolean);
    if (symbols.length === 0) { toast.error("Enter at least one symbol."); return; }
    setNfa(prev => ({ ...prev, alphabet: symbols }));
    toast.success(`Alphabet: {${symbols.join(", ")}}`);
  };

  const handleAddTransition = () => {
    if (!transFrom || !transTo) { toast.error("Select states"); return; }
    if (!transSymbol) { toast.error("Select symbol"); return; }
    setNfa(prev => {
      const existing = prev.transitions[transFrom]?.[transSymbol] || [];
      if (existing.includes(transTo)) { toast.error("Transition exists"); return prev; }
      return {
        ...prev,
        transitions: {
          ...prev.transitions,
          [transFrom]: {
            ...prev.transitions[transFrom],
            [transSymbol]: [...existing, transTo],
          },
        },
      };
    });
    toast.success(`δ(${transFrom}, ${transSymbol}) → ${transTo}`);
  };

  const handleSimulate = () => {
    const errors = validateNFA(nfa);
    if (errors.length > 0) { toast.error(errors[0]); return; }
    const result = simulateNFA(nfa, inputString);
    setSimResult(result);
  };

  const handleSubsetConstruction = () => {
    const errors = validateNFA(nfa);
    if (errors.length > 0) { toast.error(errors[0]); return; }
    const result = subsetConstruction(nfa);
    setSubsetResult(result);
    setCurrentSubsetStep(0);
    toast.success(`Converted to DFA with ${result.dfa.states.length} states`);
  };

  const handleApplyDFA = () => {
    if (!subsetResult) return;
    setDfa(subsetResult.dfa);
    toast.success("Converted DFA loaded into editor!");
  };

  const handleLoadExample = () => {
    setNfa(DEFAULT_NFA);
    setAlphabetInput(DEFAULT_NFA.alphabet.join(", "));
    setSimResult(null);
    setSubsetResult(null);
  };

  return (
    <div className="flex h-full">
      {/* Left: NFA Editor */}
      <div className="w-72 border-r border-border shrink-0 bg-card overflow-y-auto">
        <div className="panel-header flex items-center justify-between">
          <span>NFA Editor</span>
          <Button variant="ghost" size="sm" onClick={handleLoadExample} title="Load example">
            <Sparkles className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="panel-body space-y-4 text-sm">
          {/* Alphabet */}
          <section>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">Alphabet (Σ)</h3>
            <div className="flex gap-2">
              <Input value={alphabetInput} onChange={e => setAlphabetInput(e.target.value)} placeholder="a, b" className="font-mono text-sm" />
              <Button size="sm" onClick={handleSetAlphabet}>Set</Button>
            </div>
          </section>

          {/* States */}
          <section>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">States (Q)</h3>
            <div className="flex gap-2 mb-2">
              <Input value={newState} onChange={e => setNewState(e.target.value)} placeholder="q0" className="font-mono text-sm" onKeyDown={e => e.key === "Enter" && handleAddState()} />
              <Button size="sm" onClick={handleAddState}><Plus className="h-3.5 w-3.5" /></Button>
            </div>
            <div className="space-y-1.5">
              {nfa.states.map(state => (
                <div key={state} className="flex items-center gap-2 px-2 py-1.5 rounded-md bg-secondary/50 group">
                  <span className="font-mono font-medium flex-1">{state}</span>
                  <button onClick={() => setNfa(p => ({ ...p, startState: state }))} className={`p-1 rounded transition-colors ${nfa.startState === state ? "text-warning" : "text-muted-foreground hover:text-foreground"}`}>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => setNfa(p => ({ ...p, acceptStates: p.acceptStates.includes(state) ? p.acceptStates.filter(s => s !== state) : [...p.acceptStates, state] }))} className={`p-1 rounded transition-colors ${nfa.acceptStates.includes(state) ? "text-accent" : "text-muted-foreground hover:text-foreground"}`}>
                    <Star className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => setNfa(p => { const s = p.states.filter(x => x !== state); const t = { ...p.transitions }; delete t[state]; return { ...p, states: s, transitions: t, startState: p.startState === state ? s[0] || "" : p.startState, acceptStates: p.acceptStates.filter(x => x !== state) }; })} className="p-1 rounded text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Transitions (with ε) */}
          <section>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">Transitions (δ)</h3>
            <div className="flex gap-1.5 mb-2">
              <select value={transFrom} onChange={e => setTransFrom(e.target.value)} className="flex-1 rounded-md border border-input bg-background px-2 py-1.5 text-sm font-mono">
                <option value="">From</option>
                {nfa.states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={transSymbol} onChange={e => setTransSymbol(e.target.value)} className="w-16 rounded-md border border-input bg-background px-2 py-1.5 text-sm font-mono">
                <option value="">σ</option>
                {nfa.alphabet.map(s => <option key={s} value={s}>{s}</option>)}
                <option value={EPSILON}>{EPSILON}</option>
              </select>
              <select value={transTo} onChange={e => setTransTo(e.target.value)} className="flex-1 rounded-md border border-input bg-background px-2 py-1.5 text-sm font-mono">
                <option value="">To</option>
                {nfa.states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <Button size="sm" onClick={handleAddTransition}><Plus className="h-3.5 w-3.5" /></Button>
            </div>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {Object.entries(nfa.transitions).map(([from, syms]) =>
                Object.entries(syms).map(([sym, targets]) =>
                  targets.map(to => (
                    <div key={`${from}-${sym}-${to}`} className="flex items-center gap-2 px-2 py-1 rounded bg-secondary/30 text-xs font-mono group">
                      <span className="flex-1">δ({from}, {sym}) → {to}</span>
                      <button onClick={() => setNfa(p => {
                        const newTargets = (p.transitions[from]?.[sym] || []).filter(t => t !== to);
                        const newSyms = { ...p.transitions[from] };
                        if (newTargets.length === 0) delete newSyms[sym];
                        else newSyms[sym] = newTargets;
                        return { ...p, transitions: { ...p.transitions, [from]: newSyms } };
                      })} className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))
                )
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Center: Graph */}
      <div className="flex-1 min-w-0 bg-background">
        <NFAGraphVisualization nfa={nfa} simulationResult={simResult} />
      </div>

      {/* Right: Simulation + Conversion */}
      <div className="w-80 border-l border-border shrink-0 bg-card overflow-y-auto">
        <div className="panel-header">NFA Simulation</div>
        <div className="panel-body space-y-4 text-sm">
          {/* Simulate */}
          <section>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">Input String</h3>
            <Input value={inputString} onChange={e => setInputString(e.target.value)} placeholder="e.g. ab" className="font-mono text-sm" />
            <div className="flex gap-2 mt-2">
              <Button size="sm" onClick={handleSimulate} className="gap-1.5">
                <Play className="h-3.5 w-3.5" /> Simulate
              </Button>
              <Button size="sm" variant="outline" onClick={() => setSimResult(null)} className="gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </Button>
            </div>
          </section>

          {simResult && (
            <div className={`p-3 rounded-lg flex items-center gap-2 font-semibold text-sm ${
              simResult.accepted
                ? "bg-success/10 text-success border border-success/20"
                : "bg-destructive/10 text-destructive border border-destructive/20"
            }`}>
              {simResult.accepted ? <><CheckCircle2 className="h-5 w-5" /> ACCEPTED</> : <><XCircle className="h-5 w-5" /> REJECTED</>}
            </div>
          )}

          {simResult && (
            <section>
              <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">State Sets</h4>
              <div className="space-y-1">
                {simResult.paths.map((states, i) => (
                  <div key={i} className="px-2 py-1 rounded bg-secondary/30 text-xs font-mono">
                    {i === 0 ? "Start" : `After '${simResult.inputString[i - 1]}'`}:{" "}
                    {"{"}{states.join(", ")}{"}"}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Subset Construction */}
          <section className="border-t border-border pt-4">
            <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">
              NFA → DFA Conversion
            </h3>
            <Button size="sm" variant="secondary" onClick={handleSubsetConstruction} className="gap-1.5 w-full">
              <GitBranch className="h-3.5 w-3.5" /> Subset Construction
            </Button>

            {subsetResult && (
              <div className="mt-3 space-y-3">
                <div className="flex gap-1 flex-wrap">
                  {subsetResult.steps.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentSubsetStep(i)}
                      className={`px-2 py-1 rounded text-xs font-mono ${
                        i === currentSubsetStep
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      }`}
                    >
                      {s.dfaState}
                    </button>
                  ))}
                </div>

                {subsetResult.steps[currentSubsetStep] && (
                  <div className="p-2 rounded bg-secondary/30 text-xs font-mono space-y-1">
                    <p className="font-bold">{subsetResult.steps[currentSubsetStep].dfaState} = {"{"}{subsetResult.steps[currentSubsetStep].nfaStates.join(", ")}{"}"}</p>
                    {subsetResult.steps[currentSubsetStep].isAccept && (
                      <Badge variant="secondary" className="text-[10px]">Accept</Badge>
                    )}
                    {Object.entries(subsetResult.steps[currentSubsetStep].transitions).map(([sym, t]) => (
                      <p key={sym} className="text-muted-foreground">
                        —{sym}→ {t.dfaState} = {"{"}{t.nfaStates.join(", ")}{"}"}
                      </p>
                    ))}
                  </div>
                )}

                <Button size="sm" variant="secondary" onClick={handleApplyDFA} className="gap-1.5 w-full">
                  <ArrowRight className="h-3.5 w-3.5" /> Load as DFA
                </Button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
