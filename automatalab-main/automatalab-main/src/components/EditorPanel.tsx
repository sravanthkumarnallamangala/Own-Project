import { useState } from "react";
import { useDFA } from "@/context/DFAContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Star, Circle, ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function EditorPanel() {
  const {
    dfa, addState, removeState, setStartState, toggleAcceptState,
    setAlphabet, addTransition, removeTransition, loadExample, clearAll,
  } = useDFA();

  const [newState, setNewState] = useState("");
  const [alphabetInput, setAlphabetInput] = useState(dfa.alphabet.join(", "));
  const [transFrom, setTransFrom] = useState("");
  const [transSymbol, setTransSymbol] = useState("");
  const [transTo, setTransTo] = useState("");

  const handleAddState = () => {
    const err = addState(newState);
    if (err) { toast.error(err); return; }
    setNewState("");
  };

  const handleSetAlphabet = () => {
    const symbols = alphabetInput.split(",").map(s => s.trim()).filter(Boolean);
    if (symbols.length === 0) { toast.error("Enter at least one symbol."); return; }
    setAlphabet(symbols);
    toast.success(`Alphabet set: {${symbols.join(", ")}}`);
  };

  const handleAddTransition = () => {
    const err = addTransition(transFrom, transSymbol, transTo);
    if (err) { toast.error(err); return; }
    toast.success(`δ(${transFrom}, ${transSymbol}) → ${transTo}`);
    setTransSymbol("");
  };

  return (
    <div className="h-full flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="panel-header flex items-center justify-between">
        <span>Automaton Editor</span>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={loadExample} title="Load example">
            <Sparkles className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={clearAll} title="Clear all">
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="panel-body space-y-5 text-sm">
        {/* Alphabet */}
        <section>
          <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">
            Alphabet (Σ)
          </h3>
          <div className="flex gap-2">
            <Input
              value={alphabetInput}
              onChange={e => setAlphabetInput(e.target.value)}
              placeholder="a, b"
              className="font-mono text-sm"
            />
            <Button size="sm" onClick={handleSetAlphabet}>Set</Button>
          </div>
          {dfa.alphabet.length > 0 && (
            <div className="flex gap-1.5 mt-2 flex-wrap">
              {dfa.alphabet.map(sym => (
                <Badge key={sym} variant="secondary" className="font-mono">{sym}</Badge>
              ))}
            </div>
          )}
        </section>

        {/* States */}
        <section>
          <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">
            States (Q)
          </h3>
          <div className="flex gap-2 mb-2">
            <Input
              value={newState}
              onChange={e => setNewState(e.target.value)}
              placeholder="q0"
              className="font-mono text-sm"
              onKeyDown={e => e.key === "Enter" && handleAddState()}
            />
            <Button size="sm" onClick={handleAddState}>
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="space-y-1.5">
            {dfa.states.map(state => (
              <div key={state} className="flex items-center gap-2 px-2 py-1.5 rounded-md bg-secondary/50 group">
                <span className="font-mono font-medium flex-1">{state}</span>
                <button
                  onClick={() => setStartState(state)}
                  className={`p-1 rounded transition-colors ${
                    dfa.startState === state
                      ? "text-warning"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  title="Set as start state"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => toggleAcceptState(state)}
                  className={`p-1 rounded transition-colors ${
                    dfa.acceptStates.includes(state)
                      ? "text-accent"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  title="Toggle accept state"
                >
                  <Star className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => removeState(state)}
                  className="p-1 rounded text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete state"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          {dfa.states.length > 0 && (
            <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><ArrowRight className="h-3 w-3 text-warning" /> Start</span>
              <span className="flex items-center gap-1"><Star className="h-3 w-3 text-accent" /> Accept</span>
            </div>
          )}
        </section>

        {/* Transitions */}
        <section>
          <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">
            Transitions (δ)
          </h3>
          <div className="flex gap-1.5 mb-2">
            <select
              value={transFrom}
              onChange={e => setTransFrom(e.target.value)}
              className="flex-1 rounded-md border border-input bg-background px-2 py-1.5 text-sm font-mono"
            >
              <option value="">From</option>
              {dfa.states.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              value={transSymbol}
              onChange={e => setTransSymbol(e.target.value)}
              className="w-16 rounded-md border border-input bg-background px-2 py-1.5 text-sm font-mono"
            >
              <option value="">σ</option>
              {dfa.alphabet.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              value={transTo}
              onChange={e => setTransTo(e.target.value)}
              className="flex-1 rounded-md border border-input bg-background px-2 py-1.5 text-sm font-mono"
            >
              <option value="">To</option>
              {dfa.states.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <Button size="sm" onClick={handleAddTransition}>
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="space-y-1">
            {Object.entries(dfa.transitions).map(([from, syms]) =>
              Object.entries(syms).map(([sym, to]) => (
                <div key={`${from}-${sym}`} className="flex items-center gap-2 px-2 py-1 rounded bg-secondary/30 text-xs font-mono group">
                  <span className="flex-1">
                    δ({from}, {sym}) → {to}
                  </span>
                  <button
                    onClick={() => removeTransition(from, sym)}
                    className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
