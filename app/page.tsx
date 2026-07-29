"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { FeatureCollection } from "geojson";
import Timeline from "@/components/Timeline";
import InterventionPanel from "@/components/InterventionPanel";
import ConsequenceStream from "@/components/ConsequenceStream";
import LayerToggle from "@/components/LayerToggle";
import type { ConsequenceEvent, Branch, WorldState, Polity } from "@/lib/types";

import regionsData from "@/data/regions-1453.json";
import seed from "@/data/scenario-1453-england-wins.json";

const HistoryMap = dynamic(() => import("@/components/HistoryMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-ocean text-ink/40">
      Loading map…
    </div>
  ),
});

const DIVERGENCE_POINT = { lat: 44.85, lng: -0.0, label: "Castillon, 1453" };

export default function Home() {
  const [currentYear, setCurrentYear] = useState(seed.scenario.divergenceYear);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [interpretedStatement, setInterpretedStatement] = useState(
    seed.scenario.interpretedStatement
  );
  const [events, setEvents] = useState<ConsequenceEvent[]>(seed.events as ConsequenceEvent[]);
  const [branches, setBranches] = useState<Branch[]>(seed.branches as Branch[]);
  const [selectedPolity, setSelectedPolity] = useState<Polity | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [showBorders, setShowBorders] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [showAltHistory, setShowAltHistory] = useState(true);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentYear((y) => {
          if (y >= seed.scenario.simulationEnd) {
            setIsPlaying(false);
            return y;
          }
          return y + 1;
        });
      }, 150);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying]);

  async function handleSimulate(prompt: string) {
    setIsSimulating(true);
    setErrorMessage(null);
    try {
      const worldState: WorldState = {
        year: seed.scenario.divergenceYear,
        polities: (regionsData as FeatureCollection).features.map(
          (f) => f.properties as Polity
        ),
        events,
        branches,
      };

      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          worldState,
          divergenceYear: seed.scenario.divergenceYear,
          rawPrompt: prompt,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error ?? "Simulation failed.");
        return;
      }

      setInterpretedStatement(data.interpretedStatement);
      setEvents(
        data.newEvents.map((e: Omit<ConsequenceEvent, "id">, i: number) => ({
          ...e,
          id: `gen-${i}`,
        }))
      );
      setBranches(
        data.branches.map((b: Omit<Branch, "id">, i: number) => ({
          ...b,
          id: `gen-branch-${i}`,
        }))
      );
      setCurrentYear(seed.scenario.divergenceYear);
    } catch (err) {
      console.error(err);
      setErrorMessage("Could not reach the simulation service.");
    } finally {
      setIsSimulating(false);
    }
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden">
      <HistoryMap
        year={currentYear}
        altHistoryRegions={regionsData as FeatureCollection}
        divergencePoint={DIVERGENCE_POINT}
        onSelectPolity={setSelectedPolity}
        showBorders={showBorders}
        showLabels={showLabels}
        showAltHistory={showAltHistory}
      />

      <div className="absolute top-0 left-0 right-0 z-[500] flex h-14 items-center justify-between border-b border-surface-line/60 bg-surface-card/90 px-5 backdrop-blur-md">
        <div className="flex items-baseline gap-2.5">
          <h1 className="font-display text-base font-extrabold tracking-tight text-ink">
            Divergence
          </h1>
          <span className="hidden text-[11px] text-muted sm:inline">
            an interactive causal simulator for history
          </span>
        </div>
        <div className="rounded-full bg-accent-soft px-3 py-1.5 text-xs font-bold text-accent">
          {seed.scenario.divergenceYear} · {seed.scenario.divergenceLocation}
        </div>
      </div>

      {errorMessage && (
        <div className="absolute left-1/2 top-16 z-[500] -translate-x-1/2 rounded-lg bg-white px-4 py-2 text-sm text-confidence-low shadow-lg">
          {errorMessage}
        </div>
      )}

      <InterventionPanel
        divergenceYear={seed.scenario.divergenceYear}
        location={seed.scenario.divergenceLocation}
        rawPrompt={seed.scenario.rawPrompt}
        interpretedStatement={interpretedStatement}
        isSimulating={isSimulating}
        onSimulate={handleSimulate}
        onEditInterpretation={setInterpretedStatement}
      />

      <ConsequenceStream
        events={events}
        branches={branches}
        currentYear={currentYear}
        onSelectEvent={() => {}}
      />

      <LayerToggle
        showBorders={showBorders}
        showLabels={showLabels}
        showAltHistory={showAltHistory}
        onToggleBorders={() => setShowBorders((v) => !v)}
        onToggleLabels={() => setShowLabels((v) => !v)}
        onToggleAltHistory={() => setShowAltHistory((v) => !v)}
      />

      <Timeline
        startYear={seed.scenario.divergenceYear}
        endYear={seed.scenario.simulationEnd}
        currentYear={currentYear}
        isPlaying={isPlaying}
        onScrub={setCurrentYear}
        onTogglePlay={() => setIsPlaying((p) => !p)}
      />
    </main>
  );
}
