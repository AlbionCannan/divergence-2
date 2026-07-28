"use client";

import type { ConsequenceEvent, Branch, Confidence } from "@/lib/types";

interface ConsequenceStreamProps {
  events: ConsequenceEvent[];
  branches: Branch[];
  currentYear: number;
  onSelectEvent?: (event: ConsequenceEvent) => void;
}

const confidenceColor: Record<Confidence, string> = {
  high: "bg-confidence-high",
  moderate: "bg-confidence-moderate",
  low: "bg-confidence-low",
};

const confidenceLabel: Record<Confidence, string> = {
  high: "High confidence",
  moderate: "Plausible",
  low: "Speculative",
};

export default function ConsequenceStream({
  events,
  branches,
  currentYear,
  onSelectEvent,
}: ConsequenceStreamProps) {
  const visible = events
    .filter((e) => e.year <= currentYear)
    .sort((a, b) => a.year - b.year);

  return (
    <aside className="flex w-96 shrink-0 flex-col border-l border-ink-line bg-ink-rail">
      <div className="border-b border-ink-line px-6 py-4">
        <p className="font-mono text-xs uppercase tracking-widest text-brass/70">
          Consequence stream
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {visible.length === 0 && (
          <p className="text-sm text-ivory/40">
            No consequences yet — press play or scrub forward.
          </p>
        )}

        <div className="relative flex flex-col">
          {/* the connecting thread */}
          <div
            className="absolute bottom-4 left-[7px] top-4 w-px bg-gradient-to-b from-brass/70 via-brass/30 to-transparent"
            aria-hidden
          />

          {visible.map((event) => (
            <button
              key={event.id}
              onClick={() => onSelectEvent?.(event)}
              className="group relative flex gap-4 pb-6 text-left last:pb-0"
            >
              <div className="relative mt-1.5 flex shrink-0 flex-col items-center">
                <span
                  className={`h-3.5 w-3.5 rounded-full ring-4 ring-ink-rail ${confidenceColor[event.confidence]}`}
                />
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-xs text-brass-bright">
                    {event.year}
                  </span>
                  <span
                    className={`text-[10px] font-medium uppercase tracking-wide text-ivory/40`}
                  >
                    {confidenceLabel[event.confidence]}
                  </span>
                </div>
                <p className="mt-0.5 font-display text-base font-medium text-ivory group-hover:text-brass-bright">
                  {event.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ivory/60">
                  {event.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {branches.length > 0 && (
        <div className="border-t border-ink-line px-6 py-4">
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-brass/70">
            Branching futures
          </p>
          <div className="flex flex-col gap-2">
            {branches
              .slice()
              .sort((a, b) => b.probability - a.probability)
              .map((branch) => (
                <div key={branch.id} className="rounded-md bg-ink-panel/60 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-ivory">
                      {branch.label}
                    </span>
                    <span className="font-mono text-xs text-brass-bright">
                      {Math.round(branch.probability * 100)}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ivory/50">
                    {branch.summary}
                  </p>
                </div>
              ))}
          </div>
        </div>
      )}
    </aside>
  );
}
