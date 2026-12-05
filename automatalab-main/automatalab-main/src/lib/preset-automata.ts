import { DFA } from "./dfa-types";
import { NFA } from "./nfa-types";

export interface PresetDFA {
  name: string;
  description: string;
  dfa: DFA;
}

export interface PresetNFA {
  name: string;
  description: string;
  nfa: NFA;
}

export const PRESET_DFAS: PresetDFA[] = [
  {
    name: "Ends with 'a'",
    description: "Accepts strings over {a,b} that end with 'a'",
    dfa: {
      alphabet: ["a", "b"],
      states: ["q0", "q1"],
      startState: "q0",
      acceptStates: ["q1"],
      transitions: {
        q0: { a: "q1", b: "q0" },
        q1: { a: "q1", b: "q0" },
      },
    },
  },
  {
    name: "Even number of a's",
    description: "Accepts strings with an even number of 'a's",
    dfa: {
      alphabet: ["a", "b"],
      states: ["q0", "q1"],
      startState: "q0",
      acceptStates: ["q0"],
      transitions: {
        q0: { a: "q1", b: "q0" },
        q1: { a: "q0", b: "q1" },
      },
    },
  },
  {
    name: "Contains 'ab'",
    description: "Accepts strings that contain substring 'ab'",
    dfa: {
      alphabet: ["a", "b"],
      states: ["q0", "q1", "q2"],
      startState: "q0",
      acceptStates: ["q2"],
      transitions: {
        q0: { a: "q1", b: "q0" },
        q1: { a: "q1", b: "q2" },
        q2: { a: "q2", b: "q2" },
      },
    },
  },
  {
    name: "Divisible by 3 (binary)",
    description: "Accepts binary strings whose decimal value is divisible by 3",
    dfa: {
      alphabet: ["0", "1"],
      states: ["q0", "q1", "q2"],
      startState: "q0",
      acceptStates: ["q0"],
      transitions: {
        q0: { "0": "q0", "1": "q1" },
        q1: { "0": "q2", "1": "q0" },
        q2: { "0": "q1", "1": "q2" },
      },
    },
  },
  {
    name: "Starts with 'a', ends with 'b'",
    description: "Accepts strings starting with 'a' and ending with 'b'",
    dfa: {
      alphabet: ["a", "b"],
      states: ["q0", "q1", "q2", "dead"],
      startState: "q0",
      acceptStates: ["q2"],
      transitions: {
        q0: { a: "q1", b: "dead" },
        q1: { a: "q1", b: "q2" },
        q2: { a: "q1", b: "q2" },
        dead: { a: "dead", b: "dead" },
      },
    },
  },
];

export const PRESET_NFAS: PresetNFA[] = [
  {
    name: "Ends with 'ab'",
    description: "NFA that accepts strings ending with 'ab'",
    nfa: {
      alphabet: ["a", "b"],
      states: ["q0", "q1", "q2"],
      startState: "q0",
      acceptStates: ["q2"],
      transitions: {
        q0: { a: ["q0", "q1"], b: ["q0"] },
        q1: { b: ["q2"] },
        q2: {},
      },
    },
  },
  {
    name: "Contains 'aa' or 'bb'",
    description: "NFA accepting strings with consecutive same letters",
    nfa: {
      alphabet: ["a", "b"],
      states: ["q0", "q1", "q2", "q3"],
      startState: "q0",
      acceptStates: ["q3"],
      transitions: {
        q0: { a: ["q0", "q1"], b: ["q0", "q2"] },
        q1: { a: ["q3"] },
        q2: { b: ["q3"] },
        q3: { a: ["q3"], b: ["q3"] },
      },
    },
  },
  {
    name: "ε-NFA: a*b*",
    description: "Epsilon-NFA accepting strings of a's followed by b's",
    nfa: {
      alphabet: ["a", "b"],
      states: ["q0", "q1"],
      startState: "q0",
      acceptStates: ["q1"],
      transitions: {
        q0: { a: ["q0"], "ε": ["q1"] },
        q1: { b: ["q1"] },
      },
    },
  },
];
