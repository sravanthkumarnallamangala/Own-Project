import { DFA } from "./dfa-types";

export interface MinimizationStep {
  round: number;
  pairs: [string, string][];
  distinguished: [string, string][];
  reason: Record<string, string>; // "q0,q1" -> reason
}

export interface MinimizationResult {
  minimizedDFA: DFA;
  steps: MinimizationStep[];
  equivalenceClasses: string[][];
  stateMapping: Record<string, string>;
}

/** Minimize DFA using table-filling algorithm */
export function minimizeDFA(dfa: DFA): MinimizationResult {
  const steps: MinimizationStep[] = [];
  const n = dfa.states.length;
  
  // Table: distinguished[i][j] = true if states i,j are distinguishable
  const distinguished = new Map<string, boolean>();
  const reasons = new Map<string, string>();
  
  function pairKey(a: string, b: string): string {
    return [a, b].sort().join(",");
  }

  // All state pairs
  const allPairs: [string, string][] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      allPairs.push([dfa.states[i], dfa.states[j]]);
      distinguished.set(pairKey(dfa.states[i], dfa.states[j]), false);
    }
  }

  // Round 0: Mark pairs where one is accept and other is not
  const round0Distinguished: [string, string][] = [];
  for (const [a, b] of allPairs) {
    const aAccept = dfa.acceptStates.includes(a);
    const bAccept = dfa.acceptStates.includes(b);
    if (aAccept !== bAccept) {
      distinguished.set(pairKey(a, b), true);
      reasons.set(pairKey(a, b), `${aAccept ? a : b} ∈ F, ${aAccept ? b : a} ∉ F`);
      round0Distinguished.push([a, b]);
    }
  }

  steps.push({
    round: 0,
    pairs: [...allPairs],
    distinguished: round0Distinguished,
    reason: Object.fromEntries([...reasons]),
  });

  // Iterative rounds
  let changed = true;
  let round = 1;
  while (changed) {
    changed = false;
    const roundDistinguished: [string, string][] = [];
    const roundReasons: Record<string, string> = {};

    for (const [a, b] of allPairs) {
      const key = pairKey(a, b);
      if (distinguished.get(key)) continue;

      for (const sym of dfa.alphabet) {
        const targetA = dfa.transitions[a]?.[sym];
        const targetB = dfa.transitions[b]?.[sym];
        if (!targetA || !targetB) continue;
        if (targetA === targetB) continue;

        const targetKey = pairKey(targetA, targetB);
        if (distinguished.get(targetKey)) {
          distinguished.set(key, true);
          const reason = `δ(${a},${sym})=${targetA}, δ(${b},${sym})=${targetB} are distinguished`;
          reasons.set(key, reason);
          roundReasons[key] = reason;
          roundDistinguished.push([a, b]);
          changed = true;
          break;
        }
      }
    }

    if (roundDistinguished.length > 0) {
      steps.push({
        round,
        pairs: [...allPairs],
        distinguished: roundDistinguished,
        reason: roundReasons,
      });
    }
    round++;
  }

  // Build equivalence classes
  const visited = new Set<string>();
  const classes: string[][] = [];
  
  for (const state of dfa.states) {
    if (visited.has(state)) continue;
    const eqClass = [state];
    visited.add(state);
    
    for (const other of dfa.states) {
      if (visited.has(other)) continue;
      if (!distinguished.get(pairKey(state, other))) {
        eqClass.push(other);
        visited.add(other);
      }
    }
    classes.push(eqClass);
  }

  // Build minimized DFA
  const stateMapping: Record<string, string> = {};
  const newStates: string[] = [];
  
  for (let i = 0; i < classes.length; i++) {
    const name = classes[i].length === 1 ? classes[i][0] : `{${classes[i].join(",")}}`;
    newStates.push(name);
    for (const s of classes[i]) {
      stateMapping[s] = name;
    }
  }

  const newTransitions: Record<string, Record<string, string>> = {};
  const newAccept: string[] = [];
  let newStart = stateMapping[dfa.startState];

  for (const name of newStates) {
    newTransitions[name] = {};
    const representative = Object.keys(stateMapping).find(k => stateMapping[k] === name)!;
    
    if (dfa.acceptStates.includes(representative)) {
      newAccept.push(name);
    }

    for (const sym of dfa.alphabet) {
      const target = dfa.transitions[representative]?.[sym];
      if (target) {
        newTransitions[name][sym] = stateMapping[target];
      }
    }
  }

  return {
    minimizedDFA: {
      alphabet: [...dfa.alphabet],
      states: newStates,
      startState: newStart,
      acceptStates: newAccept,
      transitions: newTransitions,
    },
    steps,
    equivalenceClasses: classes,
    stateMapping,
  };
}
