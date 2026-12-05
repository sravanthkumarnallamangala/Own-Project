import { useDFA } from "@/context/DFAContext";
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Star } from "lucide-react";

export default function TransitionTable() {
  const { dfa } = useDFA();

  if (dfa.states.length === 0 || dfa.alphabet.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
        Define states and alphabet to see the transition table.
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="panel-header">Transition Table (δ)</div>
      <div className="flex-1 overflow-auto p-3">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-mono text-xs w-24">State</TableHead>
              {dfa.alphabet.map(sym => (
                <TableHead key={sym} className="font-mono text-xs text-center">
                  <Badge variant="secondary" className="font-mono">{sym}</Badge>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {dfa.states.map(state => (
              <TableRow key={state}>
                <TableCell className="font-mono text-xs font-medium">
                  <span className="flex items-center gap-1.5">
                    {state === dfa.startState && (
                      <ArrowRight className="h-3 w-3 text-warning shrink-0" />
                    )}
                    {dfa.acceptStates.includes(state) && (
                      <Star className="h-3 w-3 text-accent shrink-0" />
                    )}
                    {state}
                  </span>
                </TableCell>
                {dfa.alphabet.map(sym => {
                  const target = dfa.transitions[state]?.[sym];
                  return (
                    <TableCell key={sym} className="font-mono text-xs text-center">
                      {target ? (
                        <span className="text-foreground">{target}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="flex gap-3 mt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <ArrowRight className="h-3 w-3 text-warning" /> Start
          </span>
          <span className="flex items-center gap-1">
            <Star className="h-3 w-3 text-accent" /> Accept
          </span>
          <span>— = undefined</span>
        </div>
      </div>
    </div>
  );
}
