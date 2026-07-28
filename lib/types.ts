// Structural types for Divergence's world-state model.
// These are the shapes passed into and out of the simulation/AI layer —
// the LLM proposes consequences, but it always reads and writes THIS
// structure rather than free-form prose, so state can't silently drift
// between simulated years.

export type Confidence = "high" | "moderate" | "low";

export interface Polity {
  id: string;
  name: string;
  ruler: string;
  dynasty: string;
  color: string;
}

export interface ConsequenceEvent {
  id: string;
  year: number;
  title: string;
  description: string;
  confidence: Confidence;
  affectedPolities: string[]; // polity ids
  causedBy: string[]; // ids of prior ConsequenceEvents, or "divergence" for the root
}

export interface Branch {
  id: string;
  label: string;
  probability: number; // 0-1
  summary: string;
}

export interface Scenario {
  id: string;
  divergenceYear: number;
  divergenceLocation: string;
  rawPrompt: string;
  interpretedStatement: string; // the disambiguated version shown back to the user
  simulationEnd: number;
}

export interface WorldState {
  year: number;
  polities: Polity[];
  events: ConsequenceEvent[];
  branches: Branch[];
}
