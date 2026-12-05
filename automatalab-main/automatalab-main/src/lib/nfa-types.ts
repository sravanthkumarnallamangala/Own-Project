/** NFA data types */

export const EPSILON = "ε";

export interface NFA {
  alphabet: string[];
  states: string[];
  startState: string;
  acceptStates: string[];
  transitions: Record<string, Record<string, string[]>>; // state -> symbol -> [states]
}

export interface NFASimulationResult {
  accepted: boolean;
  paths: string[][];
  finalStates: string[];
  inputString: string;
}

export const DEFAULT_NFA: NFA = {
  alphabet: ["a", "b"],
  states: ["q0", "q1", "q2"],
  startState: "q0",
  acceptStates: ["q2"],
  transitions: {
    q0: { a: ["q0", "q1"], b: ["q0"] },
    q1: { b: ["q2"] },
    q2: {},
  },
};

export function createEmptyNFA(): NFA {
  return {
    alphabet: [],
    states: [],
    startState: "",
    acceptStates: [],
    transitions: {},
  };
}
