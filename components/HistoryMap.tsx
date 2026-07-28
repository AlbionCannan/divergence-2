"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, GeoJSON, Marker, Popup, useMap } from "react-leaflet";
import type { Feature, FeatureCollection } from "geojson";
import { divIcon } from "leaflet";
import type { Polity } from "@/lib/types";
import { colorForName } from "@/lib/historicalBasemaps";

interface HistoryMapProps {
  year: number;
  altHistoryRegions: FeatureCollection; // the simulated/divergent polities
  divergencePoint?: { lat: number; lng: number; label: string } | null;
  onSelectPolity?: (polity: Polity) => void;
}

interface SnapshotResponse {
  before: { year: number; data: FeatureCollection };
  after: { year: number; data: FeatureCollection };
  t: number;
}

const divergenceIcon = divIcon({
  className: "",
  html: `<div style="
    width: 14px;
    height: 14px;
    border-radius: 999px;
    background: #D4AF5C;
    box-shadow: 0 0 0 4px rgba(212,175,92,0.25), 0 0 12px rgba(212,175,92,0.8);
    border: 2px solid #14171F;
  "></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

// Keeps the map's view fixed even as GeoJSON layers are swapped underneath it.
function StableView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [map, center]);
  return null;
}

export default function HistoryMap({
  year,
  altHistoryRegions,
  divergencePoint,
  onSelectPolity,
}: HistoryMapProps) {
  const [snapshot, setSnapshot] = useState<SnapshotResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cacheRef = useRef<Map<number, SnapshotResponse>>(new Map());

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const cached = cacheRef.current.get(year);
      if (cached) {
        setSnapshot(cached);
        return;
      }
      try {
        const res = await fetch(`/api/historical-map?year=${year}`);
        if (!res.ok) throw new Error(await res.text());
        const data: SnapshotResponse = await res.json();
        cacheRef.current.set(year, data);
        setSnapshot(data);
        setLoadError(null);
      } catch (err) {
        console.error(err);
        setLoadError("Couldn't load the historical basemap for this year.");
      }
    }, 120);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [year]);

  const baseStyle = (opacity: number) => (feature?: Feature) => {
    const name =
      (feature?.properties as { NAME?: string; name?: string })?.NAME ??
      (feature?.properties as { name?: string })?.name ??
      "unknown";
    return {
      fillColor: colorForName(name),
      fillOpacity: 0.5 * opacity,
      weight: 0.75,
      color: "#14171F",
      opacity: 0.8 * opacity,
    };
  };

  // The alt-history overlay is drawn with a distinct gold-dashed treatment
  // so it always reads as "this is the simulated divergence", never
  // confusable with the real base map underneath it.
  const altStyle = (feature?: Feature) => {
    const color = (feature?.properties as { color?: string })?.color ?? "#B8933F";
    return {
      fillColor: color,
      fillOpacity: 0.65,
      weight: 2,
      color: "#D4AF5C",
      dashArray: "5 4",
      opacity: 0.95,
    };
  };

  return (
    <MapContainer
      center={[47.5, 3.0]}
      zoom={5}
      minZoom={3}
      maxZoom={8}
      scrollWheelZoom
      style={{ height: "100%", width: "100%", background: "#10131A" }}
      attributionControl={false}
    >
      <StableView center={[47.5, 3.0]} />

      {snapshot && (
        <>
          <GeoJSON
            key={`before-${snapshot.before.year}`}
            data={snapshot.before.data}
            style={baseStyle(1 - snapshot.t)}
            onEachFeature={(feature, layer) => {
              const name =
                (feature.properties as any)?.NAME ??
                (feature.properties as any)?.name ??
                "Unknown region";
              layer.bindTooltip(`<strong>${name}</strong><br/>c. ${snapshot.before.year}`, {
                sticky: true,
              });
            }}
          />
          <GeoJSON
            key={`after-${snapshot.after.year}`}
            data={snapshot.after.data}
            style={baseStyle(snapshot.t)}
            onEachFeature={(feature, layer) => {
              const name =
                (feature.properties as any)?.NAME ??
                (feature.properties as any)?.name ??
                "Unknown region";
              layer.bindTooltip(`<strong>${name}</strong><br/>c. ${snapshot.after.year}`, {
                sticky: true,
              });
            }}
          />
        </>
      )}

      <GeoJSON
        key="alt-history"
        data={altHistoryRegions}
        style={altStyle}
        onEachFeature={(feature, layer) => {
          const props = feature.properties as Polity | undefined;
          if (!props) return;
          layer.bindTooltip(
            `<strong>${props.name}</strong> <em>(simulated)</em><br/>${props.ruler} · House of ${props.dynasty}`,
            { sticky: true }
          );
          layer.on("click", () => {
            if (onSelectPolity) onSelectPolity(props);
          });
        }}
      />

      {divergencePoint && (
        <Marker position={[divergencePoint.lat, divergencePoint.lng]} icon={divergenceIcon}>
          <Popup>{divergencePoint.label}</Popup>
        </Marker>
      )}

      {loadError && (
        <div
          style={{
            position: "absolute",
            bottom: 12,
            left: 12,
            zIndex: 1000,
            background: "rgba(20,23,31,0.9)",
            color: "#A64B3C",
            padding: "6px 10px",
            borderRadius: 6,
            fontSize: 12,
          }}
        >
          {loadError}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          bottom: 8,
          right: 8,
          zIndex: 1000,
          background: "rgba(20,23,31,0.7)",
          color: "#6b7280",
          padding: "3px 8px",
          borderRadius: 4,
          fontSize: 10,
        }}
      >
        Base map: historical-basemaps (aourednik) · dashed regions are simulated
      </div>
    </MapContainer>
  );
}
