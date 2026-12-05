import { NFA, EPSILON, NFASimulationResult } from "./nfa-types";
import { DFA } from "./dfa-types";

/** Compute epsilon closure of a set of states */
export function epsilonClosure(nfa: NFA, states: Set<string>): Set<string> {
  const closure = new Set(states);
  const stack = [...states];
  while (stack.length > 0) {
    const current = stack.pop()!;
    const epsTargets = nfa.transitions[current]?.[EPSILON] || [];
    for (const t of epsTargets) {
      if (!closure.has(t)) {
        closure.add(t);
        stack.push(t);
      }
    }
  }
  return closure;
}

/** Move: given a set of states and a symbol, return the set of reachable states */
export function move(nfa: NFA, states: Set<string>, symbol: string): Set<string> {
  const result = new Set<string>();
  for (const s of states) {
    const targets = nfa.transitions[s]?.[symbol] || [];
    for (const t of targets) result.add(t);
  }
  return result;
}

/** Simulate NFA on input */
export function simulateNFA(nfa: NFA, input: string): NFASimulationResult {
  let currentStates = epsilonClosure(nfa, new Set([nfa.startState]));
  const paths: string[][] = [[...currentStates]];

  for (const symbol of input) {
    const moved = move(nfa, currentStates, symbol);
    currentStates = epsilonClosure(nfa, moved);
    paths.push([...currentStates]);
  }

  const finalStates = [...currentStates];
  const accepted = finalStates.some(s => nfa.acceptStates.includes(s));

  return { accepted, paths, finalStates, inputString: input };
}

/** Validate NFA */
export function validateNFA(nfa: NFA): string[] {
  const errors: string[] = [];
  if (nfa.states.length === 0) errors.push("No states defined.");
  if (!nfa.startState) errors.push("No start state selected.");
  if (nfa.alphabet.length === 0) errors.push("Alphabet is empty.");
  if (nfa.startState && !nfa.states.includes(nfa.startState))
    errors.push(`Start state "${nfa.startState}" not in states.`);
  for (const s of nfa.acceptStates) {
    if (!nfa.states.includes(s)) errors.push(`Accept state "${s}" not in states.`);
  }
  return errors;
}

/** Subset Construction: NFA → DFA */
export interface SubsetStep {
  dfaState: string;
  nfaStates: string[];
  transitions: Record<string, { nfaStates: string[]; dfaState: string }>;
  isAccept: boolean;
}

export interface SubsetResult {
  dfa: DFA;
  steps: SubsetStep[];
  stateMapping: Record<string, string[]>;
}

export function subsetConstruction(nfa: NFA): SubsetResult {
  const steps: SubsetStep[] = [];
  const stateMapping: Record<string, string[]> = {};
  
  const startClosure = epsilonClosure(nfa, new Set([nfa.startState]));
  const startKey = stateKey(startClosure);
  
  const dfaStates: string[] = [];
  const dfaAccept: string[] = [];
  const dfaTransitions: Record<string, Record<string, string>> = {};
  
  const unmarked: Set<string>[] = [startClosure];
  const marked = new Map<string, Set<string>>();
  let stateCounter = 0;

  function stateKey(s: Set<string>): string {
    return [...s].sort().join(",");
  }

  function getOrCreateName(s: Set<string>): string {
    const key = stateKey(s);
    for (const [name, states] of Object.entries(stateMapping)) {
      if (stateKey(new Set(states)) === key) return name;
    }
    const name = `D${stateCounter++}`;
    stateMapping[name] = [...s].sort();
    dfaStates.push(name);
    dfaTransitions[name] = {};
    if ([...s].some(st => nfa.acceptStates.includes(st))) {
      dfaAccept.push(name);
    }
    return name;
  }

  const startName = getOrCreateName(startClosure);
  marked.set(stateKey(startClosure), startClosure);

  const queue: { name: string; states: Set<string> }[] = [
    { name: startName, states: startClosure },
  ];

  while (queue.length > 0) {
    const { name, states } = queue.shift()!;
    const stepTransitions: Record<string, { nfaStates: string[]; dfaState: string }> = {};

    for (const sym of nfa.alphabet) {
      const moved = move(nfa, states, sym);
      const closed = epsilonClosure(nfa, moved);
      if (closed.size === 0) continue;

      const key = stateKey(closed);
      const targetName = getOrCreateName(closed);
      dfaTransitions[name][sym] = targetName;
      stepTransitions[sym] = { nfaStates: [...closed].sort(), dfaState: targetName };

      if (!marked.has(key)) {
        marked.set(key, closed);
        queue.push({ name: targetName, states: closed });
      }
    }

    steps.push({
      dfaState: name,
      nfaStates: [...states].sort(),
      transitions: stepTransitions,
      isAccept: dfaAccept.includes(name),
    });
  }

  return {
    dfa: {
      alphabet: [...nfa.alphabet],
      states: dfaStates,
      startState: startName,
      acceptStates: dfaAccept,
      transitions: dfaTransitions,
    },
    steps,
    stateMapping,
  };
}
