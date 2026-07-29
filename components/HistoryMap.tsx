"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, GeoJSON, Marker, Popup, useMap } from "react-leaflet";
import type { Feature, FeatureCollection } from "geojson";
import { divIcon } from "leaflet";
import type { Polity } from "@/lib/types";
import { colorForName } from "@/lib/historicalBasemaps";

interface HistoryMapProps {
  year: number;
  altHistoryRegions: FeatureCollection;
  divergencePoint?: { lat: number; lng: number; label: string } | null;
  onSelectPolity?: (polity: Polity) => void;
  showBorders?: boolean;
  showLabels?: boolean;
  showAltHistory?: boolean;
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
    background: #3A6DF0;
    box-shadow: 0 0 0 4px rgba(58,109,240,0.2), 0 0 12px rgba(58,109,240,0.6);
    border: 2px solid white;
  "></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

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
  showBorders = true,
  showLabels = false,
  showAltHistory = true,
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
      fillOpacity: 0.85 * opacity,
      weight: showBorders ? 1.5 : 0,
      color: "#FFFFFF",
      opacity: showBorders ? opacity : 0,
    };
  };

  const altStyle = (feature?: Feature) => {
    const color = (feature?.properties as { color?: string })?.color ?? "#D1A23E";
    return {
      fillColor: color,
      fillOpacity: 0.75,
      weight: 2.5,
      color: "#D1A23E",
      dashArray: "6 4",
      opacity: 1,
    };
  };

  const bindLabel = (feature: Feature, layer: any, name: string, sublabel?: string) => {
    if (showLabels) {
      layer.bindTooltip(sublabel ? `<strong>${name}</strong><br/>${sublabel}` : `<strong>${name}</strong>`, {
        permanent: true,
        direction: "center",
        className: "region-permanent-label",
      });
    } else {
      layer.bindTooltip(sublabel ? `<strong>${name}</strong><br/>${sublabel}` : `<strong>${name}</strong>`, {
        sticky: true,
      });
    }
  };

  return (
    <MapContainer
      center={[47.5, 3.0]}
      zoom={5}
      minZoom={3}
      maxZoom={8}
      scrollWheelZoom
      style={{ height: "100%", width: "100%", background: "#B9D4E0" }}
      attributionControl={false}
    >
      <StableView center={[47.5, 3.0]} />

      {snapshot && (
        <>
          <GeoJSON
            key={`before-${snapshot.before.year}-${showBorders}-${showLabels}`}
            data={snapshot.before.data}
            style={baseStyle(1 - snapshot.t)}
            onEachFeature={(feature, layer) => {
              const name =
                (feature.properties as any)?.NAME ??
                (feature.properties as any)?.name ??
                "Unknown region";
              bindLabel(feature, layer, name, `c. ${snapshot.before.year}`);
            }}
          />
          <GeoJSON
            key={`after-${snapshot.after.year}-${showBorders}-${showLabels}`}
            data={snapshot.after.data}
            style={baseStyle(snapshot.t)}
            onEachFeature={(feature, layer) => {
              const name =
                (feature.properties as any)?.NAME ??
                (feature.properties as any)?.name ??
                "Unknown region";
              bindLabel(feature, layer, name, `c. ${snapshot.after.year}`);
            }}
          />
        </>
      )}

      {showAltHistory && (
        <GeoJSON
          key={`alt-history-${showLabels}`}
          data={altHistoryRegions}
          style={altStyle}
          onEachFeature={(feature, layer) => {
            const props = feature.properties as Polity | undefined;
            if (!props) return;
            bindLabel(feature, layer, props.name, `${props.ruler} · simulated`);
            layer.on("click", () => {
              if (onSelectPolity) onSelectPolity(props);
            });
          }}
        />
      )}

      {divergencePoint && (
        <Marker position={[divergencePoint.lat, divergencePoint.lng]} icon={divergenceIcon}>
          <Popup>{divergencePoint.label}</Popup>
        </Marker>
      )}

      {loadError && (
        <div
          style={{
            position: "absolute",
            bottom: 76,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1000,
            background: "rgba(255,255,255,0.95)",
            color: "#A64B3C",
            padding: "6px 12px",
            borderRadius: 8,
            fontSize: 12,
            boxShadow: "0 4px 14px rgba(0,0,0,0.12)",
          }}
        >
          {loadError}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          bottom: 68,
          right: 12,
          zIndex: 1000,
          background: "rgba(255,255,255,0.75)",
          color: "#6B7A8C",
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
