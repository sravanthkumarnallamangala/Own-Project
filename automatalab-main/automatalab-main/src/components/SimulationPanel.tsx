import { useState, useCallback, useEffect, useRef } from "react";
import { useDFA } from "@/context/DFAContext";
import { validateDFA } from "@/lib/dfa-engine";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, SkipForward, RotateCcw, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function SimulationPanel() {
  const { dfa, simulate, simulationResult, setSimulationResult, activeStep, setActiveStep } = useDFA();
  const [inputString, setInputString] = useState("");
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const activeStepRef = useRef(activeStep);
  activeStepRef.current = activeStep;

  const validateAndSimulate = useCallback((input: string) => {
    const errors = validateDFA(dfa);
    if (errors.length > 0) {
      toast.error(errors[0]);
      return null;
    }
    for (const ch of input) {
      if (!dfa.alphabet.includes(ch)) {
        toast.error(`Symbol "${ch}" is not in alphabet {${dfa.alphabet.join(", ")}}`);
        return null;
      }
    }
    return simulate(input);
  }, [dfa, simulate]);

  const handleRun = () => {
    const result = validateAndSimulate(inputString);
    if (result) setActiveStep(result.steps.length);
  };

  const handleStepStart = useCallback(() => {
    const result = validateAndSimulate(inputString);
    if (result) setActiveStep(0);
    return result;
  }, [validateAndSimulate, inputString, setActiveStep]);

  const handleNextStep = () => {
    if (!simulationResult) return;
    if (activeStep < simulationResult.steps.length) {
      setActiveStep(activeStep + 1);
    }
  };

  const handleReset = () => {
    setSimulationResult(null);
    setActiveStep(-1);
    setIsAutoPlaying(false);
  };

  const handleAutoPlay = useCallback(() => {
    if (!simulationResult) {
      const result = handleStepStart();
      if (!result) return;
    } else {
      setActiveStep(0);
    }
    setIsAutoPlaying(true);
  }, [simulationResult, handleStepStart, setActiveStep]);

  useEffect(() => {
    if (!isAutoPlaying || !simulationResult) return;
    if (activeStepRef.current >= simulationResult.steps.length) {
      setIsAutoPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setActiveStep(activeStepRef.current + 1);
    }, 800);
    return () => clearTimeout(timer);
  }, [isAutoPlaying, activeStep, simulationResult, setActiveStep]);

  const isStepMode = simulationResult && activeStep >= 0 && activeStep < simulationResult.steps.length;
  const isDone = simulationResult && activeStep >= simulationResult.steps.length;

  return (
    <div className="h-full flex flex-col overflow-y-auto">
      <div className="panel-header">Simulation</div>
      <div className="panel-body space-y-4 text-sm">
        {/* Input */}
        <section>
          <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">
            Input String
          </h3>
          <Input
            value={inputString}
            onChange={e => setInputString(e.target.value)}
            placeholder="e.g. abba"
            className="font-mono text-sm"
          />
          {dfa.alphabet.length > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              Σ = {"{"}{dfa.alphabet.join(", ")}{"}"}
            </p>
          )}
        </section>

        {/* Controls */}
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" onClick={handleRun} className="gap-1.5">
            <Play className="h-3.5 w-3.5" /> Run
          </Button>
          <Button size="sm" variant="secondary" onClick={handleAutoPlay} className="gap-1.5">
            <Play className="h-3.5 w-3.5" /> Animate
          </Button>
          <Button size="sm" variant="secondary" onClick={handleNextStep} disabled={!isStepMode} className="gap-1.5">
            <SkipForward className="h-3.5 w-3.5" /> Step
          </Button>
          <Button size="sm" variant="outline" onClick={handleReset} className="gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
        </div>

        {/* Step Display */}
        {simulationResult && (
          <section className="space-y-3">
            {isStepMode && simulationResult.steps[activeStep] && (
              <div className="p-3 rounded-lg bg-warning/10 border border-warning/20">
                <p className="text-xs text-muted-foreground mb-1">
                  Step {activeStep + 1} of {simulationResult.steps.length}
                </p>
                <p className="font-mono font-medium">
                  {simulationResult.steps[activeStep].currentState}
                  {" "}—<span className="text-warning">{simulationResult.steps[activeStep].symbol}</span>→{" "}
                  {simulationResult.steps[activeStep].nextState}
                </p>
              </div>
            )}

            <div>
              <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">Path</h4>
              <div className="simulation-path bg-secondary/50 p-3 rounded-lg">
                {simulationResult.path.map((state, i) => (
                  <span key={i}>
                    <span className={`${
                      activeStep >= 0 && i <= activeStep ? "text-warning font-bold" : ""
                    } ${i === simulationResult.path.length - 1 && isDone
                      ? (simulationResult.accepted ? "result-accepted" : "result-rejected")
                      : ""
                    }`}>
                      {state}
                    </span>
                    {i < simulationResult.path.length - 1 && (
                      <span className="text-muted-foreground"> → </span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            {isDone && (
              <div className={`p-3 rounded-lg flex items-center gap-2 font-semibold ${
                simulationResult.accepted
                  ? "bg-success/10 text-success border border-success/20"
                  : "bg-destructive/10 text-destructive border border-destructive/20"
              }`}>
                {simulationResult.accepted
                  ? <><CheckCircle2 className="h-5 w-5" /> ACCEPTED</>
                  : <><XCircle className="h-5 w-5" /> REJECTED</>
                }
                <span className="ml-auto text-sm font-mono font-normal">
                  Final: {simulationResult.finalState}
                </span>
              </div>
            )}

            <div>
              <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">Steps</h4>
              <div className="space-y-1">
                {simulationResult.steps.map((step, i) => (
                  <div key={i} className={`text-xs font-mono px-2 py-1 rounded transition-colors ${
                    i === activeStep ? "bg-warning/15 text-warning font-bold" :
                    i < activeStep ? "text-muted-foreground" : "text-muted-foreground/50"
                  }`}>
                    Step {i + 1}: {step.currentState} —{step.symbol}→ {step.nextState}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {!simulationResult && dfa.states.length > 0 && (
          <section>
            <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Quick Test</h4>
            <div className="flex flex-wrap gap-1.5">
              {["", "a", "b", "ab", "ba", "aba", "abb", "abba", "aab"].map(s => (
                <button
                  key={s}
                  onClick={() => setInputString(s)}
                  className="px-2 py-1 rounded bg-secondary text-xs font-mono hover:bg-secondary/80 transition-colors"
                >
                  {s || "ε"}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
