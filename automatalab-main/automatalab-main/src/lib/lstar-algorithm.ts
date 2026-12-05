import { DFA } from "./dfa-types";

export interface ObservationTable {
  S: string[];      // prefixes (rows)
  E: string[];      // suffixes (columns)
  SA: string[];     // S · alphabet (extended rows)
  T: Record<string, Record<string, boolean>>; // row -> suffix -> membership result
}

export type LStarQueryType = "membership" | "equivalence";

export interface LStarStep {
  type: LStarQueryType;
  query: string;
  result: boolean | string | null; // membership: bool, equivalence: true=correct, string=counterexample
  table: ObservationTable;
  description: string;
}

export interface LStarResult {
  steps: LStarStep[];
  learnedDFA: DFA;
  totalMembership: number;
  totalEquivalence: number;
}

/** Simulates L* algorithm against a target DFA (the oracle) */
export function runLStar(targetDFA: DFA): LStarResult {
  const alphabet = targetDFA.alphabet;
  const steps: LStarStep[] = [];
  let totalMembership = 0;
  let totalEquivalence = 0;

  // Oracle: membership query
  function membershipQuery(word: string): boolean {
    let state = targetDFA.startState;
    for (const ch of word) {
      state = targetDFA.transitions[state]?.[ch];
      if (!state) return false;
    }
    return targetDFA.acceptStates.includes(state);
  }

  // Initialize table
  let S = [""];        // epsilon
  let E = [""];        // epsilon
  let T: Record<string, Record<string, boolean>> = {};

  function row(s: string): string {
    return E.map(e => (T[s]?.[e] ? "1" : "0")).join("");
  }

  function getSA(): string[] {
    const sa: string[] = [];
    for (const s of S) {
      for (const a of alphabet) {
        const ext = s + a;
        if (!S.includes(ext) && !sa.includes(ext)) sa.push(ext);
      }
    }
    return sa;
  }

  function fillTable() {
    const allRows = [...S, ...getSA()];
    for (const s of allRows) {
      if (!T[s]) T[s] = {};
      for (const e of E) {
        if (T[s][e] === undefined) {
          const word = s + e;
          T[s][e] = membershipQuery(word);
          totalMembership++;
          steps.push({
            type: "membership",
            query: word || "ε",
            result: T[s][e],
            table: cloneTable(),
            description: `MQ("${word || "ε"}") = ${T[s][e] ? "+" : "−"}`,
          });
        }
      }
    }
  }

  function cloneTable(): ObservationTable {
    const clonedT: Record<string, Record<string, boolean>> = {};
    for (const [k, v] of Object.entries(T)) {
      clonedT[k] = { ...v };
    }
    return { S: [...S], E: [...E], SA: getSA(), T: clonedT };
  }

  function isClosed(): string | null {
    const sa = getSA();
    for (const t of sa) {
      const tRow = row(t);
      if (!S.some(s => row(s) === tRow)) return t;
    }
    return null;
  }

  function isConsistent(): { s1: string; s2: string; a: string; e: string } | null {
    for (let i = 0; i < S.length; i++) {
      for (let j = i + 1; j < S.length; j++) {
        if (row(S[i]) !== row(S[j])) continue;
        for (const a of alphabet) {
          const ext1 = S[i] + a;
          const ext2 = S[j] + a;
          if (row(ext1) !== row(ext2)) {
            for (const e of E) {
              if (T[ext1]?.[e] !== T[ext2]?.[e]) {
                return { s1: S[i], s2: S[j], a, e };
              }
            }
          }
        }
      }
    }
    return null;
  }

  function buildHypothesis(): DFA {
    const stateRows = new Map<string, string>();
    const states: string[] = [];
    
    for (const s of S) {
      const r = row(s);
      if (!stateRows.has(r)) {
        const name = `q${states.length}`;
        stateRows.set(r, name);
        states.push(name);
      }
    }

    const transitions: Record<string, Record<string, string>> = {};
    const acceptStates: string[] = [];
    let startState = stateRows.get(row(""))!;

    for (const s of S) {
      const sRow = row(s);
      const sName = stateRows.get(sRow)!;
      
      if (T[s]?.[""] === true && !acceptStates.includes(sName)) {
        acceptStates.push(sName);
      }

      if (!transitions[sName]) transitions[sName] = {};
      for (const a of alphabet) {
        const ext = s + a;
        const extRow = row(ext);
        const target = stateRows.get(extRow);
        if (target) transitions[sName][a] = target;
      }
    }

    return {
      alphabet: [...alphabet],
      states,
      startState,
      acceptStates,
      transitions,
    };
  }

  function equivalenceQuery(hypothesis: DFA): string | null {
    // Check strings up to a reasonable length
    const maxLen = targetDFA.states.length + 2;
    const queue = [""];
    const visited = new Set<string>([""]);

    while (queue.length > 0) {
      const word = queue.shift()!;
      
      // Check if hypothesis and target agree
      const hResult = simulateWord(hypothesis, word);
      const tResult = membershipQuery(word);
      // Don't count this as MQ in steps since it's part of EQ
      
      if (hResult !== tResult) return word;

      if (word.length < maxLen) {
        for (const a of alphabet) {
          const next = word + a;
          if (!visited.has(next)) {
            visited.add(next);
            queue.push(next);
          }
        }
      }
    }
    return null;
  }

  function simulateWord(dfa: DFA, word: string): boolean {
    let state = dfa.startState;
    for (const ch of word) {
      state = dfa.transitions[state]?.[ch];
      if (!state) return false;
    }
    return dfa.acceptStates.includes(state);
  }

  // Main L* loop
  fillTable();

  let maxIterations = 50;
  while (maxIterations-- > 0) {
    // Close table
    const unclosed = isClosed();
    if (unclosed) {
      S.push(unclosed);
      fillTable();
      continue;
    }

    // Make consistent
    const inconsistency = isConsistent();
    if (inconsistency) {
      const newSuffix = inconsistency.a + inconsistency.e;
      if (!E.includes(newSuffix)) {
        E.push(newSuffix);
        fillTable();
      }
      continue;
    }

    // Build hypothesis and check equivalence
    const hypothesis = buildHypothesis();
    totalEquivalence++;
    const counterexample = equivalenceQuery(hypothesis);

    if (counterexample === null) {
      steps.push({
        type: "equivalence",
        query: "Hypothesis",
        result: true,
        table: cloneTable(),
        description: `EQ: Hypothesis is CORRECT! Learned DFA with ${hypothesis.states.length} states.`,
      });
      return { steps, learnedDFA: hypothesis, totalMembership, totalEquivalence };
    }

    steps.push({
      type: "equivalence",
      query: "Hypothesis",
      result: counterexample,
      table: cloneTable(),
      description: `EQ: Counterexample "${counterexample || "ε"}" found. Adding prefixes.`,
    });

    // Add all prefixes of counterexample to S
    for (let i = 1; i <= counterexample.length; i++) {
      const prefix = counterexample.substring(0, i);
      if (!S.includes(prefix)) S.push(prefix);
    }
    fillTable();
  }

  return { steps, learnedDFA: buildHypothesis(), totalMembership, totalEquivalence };
}
