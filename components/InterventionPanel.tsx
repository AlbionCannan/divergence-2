"use client";

import { useState } from "react";

interface InterventionPanelProps {
  divergenceYear: number;
  location: string;
  rawPrompt: string;
  interpretedStatement: string;
  isSimulating: boolean;
  onSimulate: (prompt: string) => void;
  onEditInterpretation: (text: string) => void;
}

export default function InterventionPanel({
  divergenceYear,
  location,
  rawPrompt,
  interpretedStatement,
  isSimulating,
  onSimulate,
  onEditInterpretation,
}: InterventionPanelProps) {
  const [draft, setDraft] = useState(rawPrompt);
  const [editingInterpretation, setEditingInterpretation] = useState(false);

  return (
    <aside className="flex w-80 shrink-0 flex-col gap-6 border-r border-ink-line bg-ink-rail p-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-brass/70">
          Divergence
        </p>
        <p className="mt-1 font-display text-2xl font-medium text-ivory">
          {divergenceYear} · {location}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="font-mono text-xs uppercase tracking-widest text-ivory/50">
          Your intervention
        </label>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          className="resize-none rounded-md border border-ink-line bg-ink-panel px-3 py-2 text-sm text-ivory placeholder:text-ivory/30 focus:border-brass focus:outline-none"
          placeholder="e.g. England decisively wins the Hundred Years' War"
        />
      </div>

      {interpretedStatement && (
        <div className="flex flex-col gap-2 rounded-md border border-brass-dim/40 bg-ink-panel/60 p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-widest text-brass/70">
              This means
            </span>
            <button
              onClick={() => setEditingInterpretation((v) => !v)}
              className="text-xs text-ivory/50 underline decoration-dotted hover:text-brass"
            >
              {editingInterpretation ? "done" : "edit"}
            </button>
          </div>
          {editingInterpretation ? (
            <textarea
              value={interpretedStatement}
              onChange={(e) => onEditInterpretation(e.target.value)}
              rows={5}
              className="resize-none rounded border border-ink-line bg-ink px-2 py-1 text-sm text-ivory focus:border-brass focus:outline-none"
            />
          ) : (
            <p className="text-sm leading-relaxed text-ivory/80">
              {interpretedStatement}
            </p>
          )}
        </div>
      )}

      <button
        onClick={() => onSimulate(draft)}
        disabled={isSimulating || draft.trim().length === 0}
        className="mt-auto rounded-md bg-brass px-4 py-2.5 font-medium text-ink transition hover:bg-brass-bright disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isSimulating ? "Simulating…" : "Simulate"}
      </button>
    </aside>
  );
}
