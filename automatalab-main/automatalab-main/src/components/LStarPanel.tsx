import { useState, useMemo } from "react";
import { runLStar, LStarStep } from "@/lib/lstar-algorithm";
import { PRESET_DFAS } from "@/lib/preset-automata";
import { DFA } from "@/lib/dfa-types";
import { useDFA } from "@/context/DFAContext";
import { Button } from "@/components/ui/button";
import { Play, SkipForward, RotateCcw, BookOpen, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { validateDFA } from "@/lib/dfa-engine";

export default function LStarPanel() {
  const { dfa, setDfa } = useDFA();
  const [result, setResult] = useState<ReturnType<typeof runLStar> | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [targetDFA, setTargetDFA] = useState<DFA | null>(null);

  const handleRunOnCurrent = () => {
    const errors = validateDFA(dfa);
    if (errors.length > 0) {
      toast.error("DFA must be valid to use as oracle: " + errors[0]);
      return;
    }
    setTargetDFA(dfa);
    const res = runLStar(dfa);
    setResult(res);
    setCurrentStep(0);
    toast.success(`L* completed: ${res.totalMembership} MQs, ${res.totalEquivalence} EQs`);
  };

  const handleRunOnPreset = (preset: typeof PRESET_DFAS[0]) => {
    setTargetDFA(preset.dfa);
    const res = runLStar(preset.dfa);
    setResult(res);
    setCurrentStep(0);
    toast.success(`L* on "${preset.name}": ${res.totalMembership} MQs, ${res.totalEquivalence} EQs`);
  };

  const handleApplyLearned = () => {
    if (!result) return;
    setDfa(result.learnedDFA);
    toast.success("Learned DFA loaded into editor!");
  };

  const handleReset = () => {
    setResult(null);
    setCurrentStep(0);
    setTargetDFA(null);
  };

  const step = result?.steps[currentStep];

  return (
    <div className="h-full flex flex-col overflow-y-auto">
      <div className="panel-header">L* Algorithm</div>
      <div className="panel-body space-y-4 text-sm">
        <p className="text-xs text-muted-foreground">
          Angluin's L* learns an unknown regular language using membership and equivalence queries against an oracle.
        </p>

        {/* Target selection */}
        {!result && (
          <div className="space-y-3">
            <Button size="sm" onClick={handleRunOnCurrent} className="gap-1.5 w-full">
              <Play className="h-3.5 w-3.5" /> Learn Current DFA
            </Button>
            
            <div>
              <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Or pick a target:</h4>
              <div className="space-y-1">
                {PRESET_DFAS.slice(0, 3).map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleRunOnPreset(p)}
                    className="w-full text-left px-3 py-2 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <span className="font-medium text-xs">{p.name}</span>
                    <p className="text-[10px] text-muted-foreground">{p.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step-by-step view */}
        {result && (
          <div className="space-y-4">
            {/* Controls */}
            <div className="flex gap-2 flex-wrap">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
              >
                ← Prev
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setCurrentStep(Math.min(result.steps.length - 1, currentStep + 1))}
                disabled={currentStep >= result.steps.length - 1}
              >
                Next →
              </Button>
              <Button size="sm" variant="outline" onClick={handleReset} className="gap-1">
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </Button>
            </div>

            {/* Progress */}
            <div className="text-xs text-muted-foreground">
              Step {currentStep + 1} / {result.steps.length} · 
              MQs: {result.totalMembership} · EQs: {result.totalEquivalence}
            </div>

            {/* Current step */}
            {step && (
              <div className={`p-3 rounded-lg border text-xs ${
                step.type === "membership"
                  ? "bg-primary/5 border-primary/20"
                  : step.result === true
                    ? "bg-success/10 border-success/20"
                    : "bg-warning/10 border-warning/20"
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                    step.type === "membership"
                      ? "bg-primary/20 text-primary"
                      : "bg-warning/20 text-warning"
                  }`}>
                    {step.type === "membership" ? "MQ" : "EQ"}
                  </span>
                  <span className="font-mono">{step.query}</span>
                </div>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            )}

            {/* Observation Table */}
            {step && (
              <section>
                <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                  Observation Table
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs font-mono border-collapse">
                    <thead>
                      <tr>
                        <th className="border border-border px-2 py-1 bg-secondary/50 text-left">T</th>
                        {step.table.E.map((e, i) => (
                          <th key={i} className="border border-border px-2 py-1 bg-secondary/50">
                            {e || "ε"}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {step.table.S.map((s, i) => (
                        <tr key={`s-${i}`} className="bg-primary/5">
                          <td className="border border-border px-2 py-1 font-bold">{s || "ε"}</td>
                          {step.table.E.map((e, j) => (
                            <td key={j} className={`border border-border px-2 py-1 text-center ${
                              step.table.T[s]?.[e] ? "text-success font-bold" : "text-destructive"
                            }`}>
                              {step.table.T[s]?.[e] ? "+" : "−"}
                            </td>
                          ))}
                        </tr>
                      ))}
                      {/* Separator */}
                      <tr>
                        <td colSpan={step.table.E.length + 1} className="border-t-2 border-border h-0.5"></td>
                      </tr>
                      {step.table.SA.map((s, i) => (
                        <tr key={`sa-${i}`}>
                          <td className="border border-border px-2 py-1 text-muted-foreground">{s || "ε"}</td>
                          {step.table.E.map((e, j) => (
                            <td key={j} className={`border border-border px-2 py-1 text-center ${
                              step.table.T[s]?.[e] ? "text-success" : "text-destructive"
                            }`}>
                              {step.table.T[s]?.[e] !== undefined ? (step.table.T[s][e] ? "+" : "−") : "?"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Result */}
            {currentStep === result.steps.length - 1 && (
              <div className="space-y-2">
                <div className="p-3 rounded-lg bg-success/10 border border-success/20 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-success" />
                  <span className="text-xs font-semibold text-success">
                    DFA learned with {result.learnedDFA.states.length} states
                  </span>
                </div>
                <Button size="sm" variant="secondary" onClick={handleApplyLearned} className="gap-1.5 w-full">
                  <ArrowRight className="h-3.5 w-3.5" /> Load Learned DFA
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
