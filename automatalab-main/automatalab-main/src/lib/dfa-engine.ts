import { DFA, SimulationResult, SimulationStep } from "./dfa-types";

/** Validate a DFA configuration and return error messages */
export function validateDFA(dfa: DFA): string[] {
  const errors: string[] = [];

  if (dfa.alphabet.length === 0) errors.push("Alphabet is empty.");
  if (dfa.states.length === 0) errors.push("No states defined.");
  if (!dfa.startState) errors.push("No start state selected.");
  if (!dfa.states.includes(dfa.startState) && dfa.startState)
    errors.push(`Start state "${dfa.startState}" is not in the states list.`);
  for (const s of dfa.acceptStates) {
    if (!dfa.states.includes(s))
      errors.push(`Accept state "${s}" is not in the states list.`);
  }

  // Check completeness of transitions
  for (const state of dfa.states) {
    for (const sym of dfa.alphabet) {
      const target = dfa.transitions[state]?.[sym];
      if (!target) {
        errors.push(`Missing transition: δ(${state}, ${sym})`);
      } else if (!dfa.states.includes(target)) {
        errors.push(`Transition δ(${state}, ${sym}) → "${target}" targets unknown state.`);
      }
    }
  }

  return errors;
}

/** Simulate a DFA on input string */
export function simulateDFA(dfa: DFA, input: string): SimulationResult {
  const steps: SimulationStep[] = [];
  const path: string[] = [dfa.startState];
  let current = dfa.startState;

  for (let i = 0; i < input.length; i++) {
    const symbol = input[i];
    const next = dfa.transitions[current]?.[symbol];

    if (!next) {
      // Dead — no transition
      return {
        accepted: false,
        path,
        steps,
        finalState: current,
        inputString: input,
      };
    }

    steps.push({
      stepIndex: i,
      currentState: current,
      symbol,
      nextState: next,
    });

    current = next;
    path.push(current);
  }

  return {
    accepted: dfa.acceptStates.includes(current),
    path,
    steps,
    finalState: current,
    inputString: input,
  };
}

/** Validate that a transition doesn't already exist */
export function validateTransition(
  dfa: DFA,
  fromState: string,
  symbol: string,
  toState: string
): string | null {
  if (!dfa.states.includes(fromState)) return `State "${fromState}" doesn't exist.`;
  if (!dfa.states.includes(toState)) return `State "${toState}" doesn't exist.`;
  if (!dfa.alphabet.includes(symbol)) return `Symbol "${symbol}" not in alphabet.`;
  if (dfa.transitions[fromState]?.[symbol])
    return `Transition δ(${fromState}, ${symbol}) already defined.`;
  return null;
}
