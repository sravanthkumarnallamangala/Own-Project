import { useState } from "react";
import { useDFA } from "@/context/DFAContext";
import { minimizeDFA, MinimizationResult } from "@/lib/dfa-minimization";
import { validateDFA } from "@/lib/dfa-engine";
import { Button } from "@/components/ui/button";
import { Minimize2, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function MinimizationPanel() {
  const { dfa, setDfa } = useDFA();
  const [result, setResult] = useState<MinimizationResult | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const handleMinimize = () => {
    const errors = validateDFA(dfa);
    if (errors.length > 0) {
      toast.error(errors[0]);
      return;
    }
    const res = minimizeDFA(dfa);
    setResult(res);
    setCurrentStep(0);
  };

  const handleApply = () => {
    if (!result) return;
    setDfa(result.minimizedDFA);
    setResult(null);
    toast.success("Minimized DFA applied!");
  };

  return (
    <div className="h-full flex flex-col overflow-y-auto">
      <div className="panel-header">DFA Minimization</div>
      <div className="panel-body space-y-4 text-sm">
        <p className="text-xs text-muted-foreground">
          Uses the table-filling algorithm to find equivalent states and merge them.
        </p>
        
        <Button size="sm" onClick={handleMinimize} className="gap-1.5 w-full">
          <Minimize2 className="h-3.5 w-3.5" /> Minimize Current DFA
        </Button>

        {result && (
          <div className="space-y-4">
            {/* Steps */}
            <section>
              <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                Table-Filling Steps
              </h4>
              <div className="flex gap-1 mb-2 flex-wrap">
                {result.steps.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentStep(i)}
                    className={`px-2 py-1 rounded text-xs font-mono transition-colors ${
                      i === currentStep
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    R{result.steps[i].round}
                  </button>
                ))}
              </div>

              {result.steps[currentStep] && (
                <div className="space-y-2">
                  <p className="text-xs font-medium">
                    Round {result.steps[currentStep].round}: Distinguished {result.steps[currentStep].distinguished.length} pair(s)
                  </p>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {result.steps[currentStep].distinguished.map(([a, b], i) => (
                      <div key={i} className="flex items-center gap-2 px-2 py-1 rounded bg-destructive/10 text-xs font-mono">
                        <span className="text-destructive">✗</span>
                        <span>({a}, {b})</span>
                        <span className="text-muted-foreground ml-auto text-[10px] max-w-[150px] truncate">
                          {result.steps[currentStep].reason[`${[a, b].sort().join(",")}`]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Equivalence Classes */}
            <section>
              <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                Equivalence Classes
              </h4>
              <div className="space-y-1">
                {result.equivalenceClasses.map((cls, i) => (
                  <div key={i} className="px-2 py-1.5 rounded bg-accent/10 text-xs font-mono">
                    {"{"}{cls.join(", ")}{"}"}
                    {cls.length > 1 && (
                      <span className="text-accent ml-2">→ merged</span>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Result Summary */}
            <section className="p-3 rounded-lg bg-success/10 border border-success/20">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span className="font-semibold text-success text-xs">Minimized</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {dfa.states.length} states → {result.minimizedDFA.states.length} states
              </p>
            </section>

            <Button size="sm" variant="secondary" onClick={handleApply} className="gap-1.5 w-full">
              <ArrowRight className="h-3.5 w-3.5" /> Apply Minimized DFA
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
