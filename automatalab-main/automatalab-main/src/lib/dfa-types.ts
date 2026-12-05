/** Core DFA data types */

export interface DFA {
  alphabet: string[];
  states: string[];
  startState: string;
  acceptStates: string[];
  transitions: Record<string, Record<string, string>>;
}

export interface SimulationStep {
  stepIndex: number;
  currentState: string;
  symbol: string;
  nextState: string;
}

export interface SimulationResult {
  accepted: boolean;
  path: string[];
  steps: SimulationStep[];
  finalState: string;
  inputString: string;
}

export const DEFAULT_DFA: DFA = {
  alphabet: ["a", "b"],
  states: ["q0", "q1"],
  startState: "q0",
  acceptStates: ["q1"],
  transitions: {
    q0: { a: "q1", b: "q0" },
    q1: { a: "q1", b: "q0" },
  },
};

export function createEmptyDFA(): DFA {
  return {
    alphabet: [],
    states: [],
    startState: "",
    acceptStates: [],
    transitions: {},
  };
}
