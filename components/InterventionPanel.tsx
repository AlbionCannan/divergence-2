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
  const [expanded, setExpanded] = useState(false);
  const [editingInterpretation, setEditingInterpretation] = useState(false);

  return (
    <div className="absolute left-4 top-[72px] z-[500] w-72 rounded-xl bg-surface-card/95 p-4 text-sm text-ink shadow-lg backdrop-blur-md">
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
        {divergenceYear} · {location}
      </p>
      <p className="mt-0.5 font-display text-base font-extrabold leading-snug">
        {rawPrompt}
      </p>

      {expanded ? (
        <>
          <div className="mt-3 flex flex-col gap-2">
            <label className="font-mono text-[10px] uppercase tracking-widest text-muted">
              Your intervention
            </label>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              className="resize-none rounded-lg border border-surface-line bg-white px-2.5 py-2 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
              placeholder="e.g. England decisively wins the Hundred Years' War"
            />
          </div>

          {interpretedStatement && (
            <div className="mt-3 flex flex-col gap-1.5 rounded-lg border border-surface-line bg-accent-soft/60 p-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-accent">
                  This means
                </span>
                <button
                  onClick={() => setEditingInterpretation((v) => !v)}
                  className="text-[10px] text-muted underline decoration-dotted hover:text-accent"
                >
                  {editingInterpretation ? "done" : "edit"}
                </button>
              </div>
              {editingInterpretation ? (
                <textarea
                  value={interpretedStatement}
                  onChange={(e) => onEditInterpretation(e.target.value)}
                  rows={4}
                  className="resize-none rounded border border-surface-line bg-white px-2 py-1 text-xs text-ink focus:border-accent focus:outline-none"
                />
              ) : (
                <p className="text-xs leading-relaxed text-ink/80">{interpretedStatement}</p>
              )}
            </div>
          )}

          <button
            onClick={() => onSimulate(draft)}
            disabled={isSimulating || draft.trim().length === 0}
            className="mt-3 w-full rounded-lg bg-accent px-3 py-2 text-xs font-bold text-white transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSimulating ? "Simulating…" : "Simulate →"}
          </button>
        </>
      ) : (
        <button
          onClick={() => setExpanded(true)}
          className="mt-2 text-xs font-semibold text-accent hover:underline"
        >
          Edit intervention →
        </button>
      )}
    </div>
  );
}
