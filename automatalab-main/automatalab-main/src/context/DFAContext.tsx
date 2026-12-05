import React, { createContext, useContext, useState, useCallback } from "react";
import { DFA, DEFAULT_DFA, SimulationResult } from "@/lib/dfa-types";
import { simulateDFA } from "@/lib/dfa-engine";

interface DFAContextType {
  dfa: DFA;
  setDfa: React.Dispatch<React.SetStateAction<DFA>>;
  // State management
  addState: (name: string) => string | null;
  removeState: (name: string) => void;
  setStartState: (name: string) => void;
  toggleAcceptState: (name: string) => void;
  // Alphabet
  setAlphabet: (symbols: string[]) => void;
  // Transitions
  addTransition: (from: string, symbol: string, to: string) => string | null;
  removeTransition: (from: string, symbol: string) => void;
  // Simulation
  simulate: (input: string) => SimulationResult;
  simulationResult: SimulationResult | null;
  setSimulationResult: (r: SimulationResult | null) => void;
  activeStep: number;
  setActiveStep: (s: number) => void;
  // Reset
  loadExample: () => void;
  clearAll: () => void;
}

const DFAContext = createContext<DFAContextType | null>(null);

export function useDFA() {
  const ctx = useContext(DFAContext);
  if (!ctx) throw new Error("useDFA must be used within DFAProvider");
  return ctx;
}

export function DFAProvider({ children }: { children: React.ReactNode }) {
  const [dfa, setDfa] = useState<DFA>(DEFAULT_DFA);
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [activeStep, setActiveStep] = useState(-1);

  const addState = useCallback((name: string): string | null => {
    const trimmed = name.trim();
    if (!trimmed) return "State name cannot be empty.";
    if (dfa.states.includes(trimmed)) return `State "${trimmed}" already exists.`;
    setDfa(prev => ({
      ...prev,
      states: [...prev.states, trimmed],
      transitions: { ...prev.transitions, [trimmed]: {} },
      startState: prev.startState || trimmed,
    }));
    return null;
  }, [dfa.states]);

  const removeState = useCallback((name: string) => {
    setDfa(prev => {
      const states = prev.states.filter(s => s !== name);
      const acceptStates = prev.acceptStates.filter(s => s !== name);
      const transitions = { ...prev.transitions };
      delete transitions[name];
      for (const st of states) {
        if (transitions[st]) {
          const t = { ...transitions[st] };
          for (const sym of Object.keys(t)) {
            if (t[sym] === name) delete t[sym];
          }
          transitions[st] = t;
        }
      }
      return {
        ...prev,
        states,
        acceptStates,
        startState: prev.startState === name ? (states[0] || "") : prev.startState,
        transitions,
      };
    });
  }, []);

  const setStartState = useCallback((name: string) => {
    setDfa(prev => ({ ...prev, startState: name }));
  }, []);

  const toggleAcceptState = useCallback((name: string) => {
    setDfa(prev => ({
      ...prev,
      acceptStates: prev.acceptStates.includes(name)
        ? prev.acceptStates.filter(s => s !== name)
        : [...prev.acceptStates, name],
    }));
  }, []);

  const setAlphabet = useCallback((symbols: string[]) => {
    setDfa(prev => {
      // Remove transitions for symbols no longer in alphabet
      const transitions = { ...prev.transitions };
      for (const st of prev.states) {
        if (transitions[st]) {
          const t = { ...transitions[st] };
          for (const sym of Object.keys(t)) {
            if (!symbols.includes(sym)) delete t[sym];
          }
          transitions[st] = t;
        }
      }
      return { ...prev, alphabet: symbols, transitions };
    });
  }, []);

  const addTransition = useCallback((from: string, symbol: string, to: string): string | null => {
    if (!dfa.states.includes(from)) return `State "${from}" doesn't exist.`;
    if (!dfa.states.includes(to)) return `State "${to}" doesn't exist.`;
    if (!dfa.alphabet.includes(symbol)) return `Symbol "${symbol}" not in alphabet.`;
    if (dfa.transitions[from]?.[symbol])
      return `Transition δ(${from}, ${symbol}) already defined. Remove it first.`;
    setDfa(prev => ({
      ...prev,
      transitions: {
        ...prev.transitions,
        [from]: { ...prev.transitions[from], [symbol]: to },
      },
    }));
    return null;
  }, [dfa]);

  const removeTransition = useCallback((from: string, symbol: string) => {
    setDfa(prev => {
      const t = { ...prev.transitions[from] };
      delete t[symbol];
      return {
        ...prev,
        transitions: { ...prev.transitions, [from]: t },
      };
    });
  }, []);

  const simulate = useCallback((input: string): SimulationResult => {
    const result = simulateDFA(dfa, input);
    setSimulationResult(result);
    setActiveStep(-1);
    return result;
  }, [dfa]);

  const loadExample = useCallback(() => {
    setDfa(DEFAULT_DFA);
    setSimulationResult(null);
    setActiveStep(-1);
  }, []);

  const clearAll = useCallback(() => {
    setDfa({ alphabet: [], states: [], startState: "", acceptStates: [], transitions: {} });
    setSimulationResult(null);
    setActiveStep(-1);
  }, []);

  return (
    <DFAContext.Provider value={{
      dfa, setDfa,
      addState, removeState, setStartState, toggleAcceptState,
      setAlphabet, addTransition, removeTransition,
      simulate, simulationResult, setSimulationResult,
      activeStep, setActiveStep,
      loadExample, clearAll,
    }}>
      {children}
    </DFAContext.Provider>
  );
}
