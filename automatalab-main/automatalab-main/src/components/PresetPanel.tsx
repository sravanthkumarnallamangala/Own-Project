import { useDFA } from "@/context/DFAContext";
import { PRESET_DFAS, PRESET_NFAS } from "@/lib/preset-automata";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";

interface Props {
  onLoadNFA?: (nfa: typeof PRESET_NFAS[0]) => void;
}

export default function PresetPanel({ onLoadNFA }: Props) {
  const { setDfa } = useDFA();

  return (
    <div className="h-full flex flex-col overflow-y-auto">
      <div className="panel-header flex items-center gap-2">
        <Sparkles className="h-4 w-4" /> Example Automata
      </div>
      <div className="panel-body space-y-5 text-sm">
        <section>
          <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">DFA Examples</h3>
          <div className="space-y-2">
            {PRESET_DFAS.map((p, i) => (
              <button
                key={i}
                onClick={() => {
                  setDfa(p.dfa);
                  toast.success(`Loaded: ${p.name}`);
                }}
                className="w-full text-left px-3 py-2.5 rounded-lg bg-secondary/50 hover:bg-secondary border border-transparent hover:border-border transition-all"
              >
                <span className="font-medium text-xs">{p.name}</span>
                <p className="text-[10px] text-muted-foreground mt-0.5">{p.description}</p>
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-mono">
                    Q={p.dfa.states.length}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-accent/10 text-accent text-[10px] font-mono">
                    Σ={"{"}{p.dfa.alphabet.join(",")}{"}"}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">NFA Examples</h3>
          <div className="space-y-2">
            {PRESET_NFAS.map((p, i) => (
              <button
                key={i}
                onClick={() => {
                  onLoadNFA?.(p);
                  toast.success(`Loaded NFA: ${p.name}`);
                }}
                className="w-full text-left px-3 py-2.5 rounded-lg bg-secondary/50 hover:bg-secondary border border-transparent hover:border-border transition-all"
              >
                <span className="font-medium text-xs">{p.name}</span>
                <p className="text-[10px] text-muted-foreground mt-0.5">{p.description}</p>
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  <span className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-500 text-[10px] font-mono">
                    NFA · Q={p.nfa.states.length}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
