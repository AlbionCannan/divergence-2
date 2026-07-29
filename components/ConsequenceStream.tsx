"use client";

import type { ConsequenceEvent, Branch, Confidence } from "@/lib/types";

interface ConsequenceStreamProps {
  events: ConsequenceEvent[];
  branches: Branch[];
  currentYear: number;
  onSelectEvent?: (event: ConsequenceEvent) => void;
}

const confidenceBorder: Record<Confidence, string> = {
  high: "border-l-confidence-high",
  moderate: "border-l-confidence-moderate",
  low: "border-l-confidence-low",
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
    .sort((a, b) => b.year - a.year); // most recent first — rail reads top-down as "latest news"

  const topBranch = branches.slice().sort((a, b) => b.probability - a.probability)[0];

  return (
    <div className="absolute right-4 top-[72px] bottom-[76px] z-[500] w-64 overflow-y-auto">
      {visible.length === 0 && (
        <div className="rounded-xl bg-surface-card/90 p-3 text-xs text-muted shadow-lg backdrop-blur-md">
          Press play or scrub the timeline to see consequences unfold.
        </div>
      )}

      <div className="flex flex-col gap-2">
        {visible.map((event) => (
          <button
            key={event.id}
            onClick={() => onSelectEvent?.(event)}
            className={`rounded-lg border-l-[3px] bg-surface-card/95 p-2.5 text-left text-xs shadow-md backdrop-blur-md transition hover:shadow-lg ${confidenceBorder[event.confidence]}`}
          >
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[10px] font-bold text-accent">{event.year}</span>
              <span className="text-[9px] uppercase tracking-wide text-muted">
                {confidenceLabel[event.confidence]}
              </span>
            </div>
            <p className="mt-0.5 font-display text-[13px] font-bold text-ink">{event.title}</p>
          </button>
        ))}

        {topBranch && (
          <div className="mt-1 rounded-lg border-l-[3px] border-l-confidence-moderate bg-surface-card/95 p-2.5 text-xs shadow-md backdrop-blur-md">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[10px] font-bold text-confidence-moderate">
                {Math.round(topBranch.probability * 100)}%
              </span>
              <span className="text-[9px] uppercase tracking-wide text-muted">Most likely branch</span>
            </div>
            <p className="mt-0.5 font-display text-[13px] font-bold text-ink">{topBranch.label}</p>
          </div>
        )}
      </div>
    </div>
  );
}
