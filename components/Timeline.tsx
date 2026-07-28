"use client";

interface TimelineProps {
  startYear: number;
  endYear: number;
  currentYear: number;
  isPlaying: boolean;
  onScrub: (year: number) => void;
  onTogglePlay: () => void;
}

export default function Timeline({
  startYear,
  endYear,
  currentYear,
  isPlaying,
  onScrub,
  onTogglePlay,
}: TimelineProps) {
  const span = endYear - startYear;
  const progress = ((currentYear - startYear) / span) * 100;

  // Century tick marks
  const ticks: number[] = [];
  for (let y = Math.ceil(startYear / 25) * 25; y <= endYear; y += 25) {
    ticks.push(y);
  }

  return (
    <div className="flex items-center gap-4 border-t border-ink-line bg-ink-rail px-6 py-4">
      <button
        onClick={onTogglePlay}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brass-dim bg-ink-panel text-brass transition hover:border-brass hover:text-brass-bright"
        aria-label={isPlaying ? "Pause simulation" : "Play simulation"}
      >
        {isPlaying ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <rect x="2" y="1" width="3.5" height="12" />
            <rect x="8.5" y="1" width="3.5" height="12" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <path d="M2 1L13 7L2 13V1Z" />
          </svg>
        )}
      </button>

      <div className="relative flex-1">
        <div className="relative h-1.5 rounded-full bg-ink-line">
          <div
            className="absolute h-1.5 rounded-full bg-brass"
            style={{ width: `${progress}%` }}
          />
          <input
            type="range"
            min={startYear}
            max={endYear}
            value={currentYear}
            onChange={(e) => onScrub(Number(e.target.value))}
            className="absolute inset-0 h-1.5 w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-ink [&::-webkit-slider-thumb]:bg-brass-bright"
          />
        </div>
        <div className="mt-2 flex justify-between text-xs font-mono text-ivory/40">
          {ticks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
      </div>

      <div className="w-16 shrink-0 text-right font-mono text-lg font-medium text-brass-bright">
        {currentYear}
      </div>
    </div>
  );
}
