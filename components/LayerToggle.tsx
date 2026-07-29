"use client";

interface LayerToggleProps {
  showBorders: boolean;
  showLabels: boolean;
  showAltHistory: boolean;
  onToggleBorders: () => void;
  onToggleLabels: () => void;
  onToggleAltHistory: () => void;
}

export default function LayerToggle({
  showBorders,
  showLabels,
  showAltHistory,
  onToggleBorders,
  onToggleLabels,
  onToggleAltHistory,
}: LayerToggleProps) {
  const btnClass = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-[10px] font-bold transition ${
      active ? "bg-accent text-white" : "bg-surface text-ink hover:bg-surface-line"
    }`;

  return (
    <div className="absolute bottom-[76px] left-4 z-[500] flex gap-1.5 rounded-full bg-surface-card/90 p-1.5 shadow-md backdrop-blur-md">
      <button onClick={onToggleBorders} className={btnClass(showBorders)}>
        Borders
      </button>
      <button onClick={onToggleLabels} className={btnClass(showLabels)}>
        Labels
      </button>
      <button onClick={onToggleAltHistory} className={btnClass(showAltHistory)}>
        Alt-history
      </button>
    </div>
  );
}
