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

  return (
    <div className="absolute bottom-0 left-0 right-0 z-[500] flex h-[60px] items-center gap-4 bg-surface-card/90 px-5 backdrop-blur-md">
      <button
        onClick={onTogglePlay}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-white transition hover:bg-accent/90"
        aria-label={isPlaying ? "Pause simulation" : "Play simulation"}
      >
        {isPlaying ? (
          <svg width="12" height="12" viewBox="0 0 14 14" fill="currentColor">
            <rect x="2" y="1" width="3.5" height="12" />
            <rect x="8.5" y="1" width="3.5" height="12" />
          </svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 14 14" fill="currentColor">
            <path d="M2 1L13 7L2 13V1Z" />
          </svg>
        )}
      </button>

      <div className="relative flex-1">
        <div className="relative h-1 rounded-full bg-surface-line">
          <div className="absolute h-1 rounded-full bg-accent" style={{ width: `${progress}%` }} />
          <input
            type="range"
            min={startYear}
            max={endYear}
            value={currentYear}
            onChange={(e) => onScrub(Number(e.target.value))}
            className="absolute inset-0 h-1 w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:shadow-md"
          />
        </div>
      </div>

      <div className="w-14 shrink-0 text-right font-display text-base font-extrabold text-ink">
        {currentYear}
      </div>
    </div>
  );
}
