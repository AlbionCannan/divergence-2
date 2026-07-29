import type { FeatureCollection, Feature, Geometry } from "geojson";

// Real historical boundary snapshots, sourced from the open
// aourednik/historical-basemaps project (github.com/aourednik/historical-basemaps).
// Data is released for open reuse; several public apps are built on it.
// It's necessarily approximate for medieval borders — see CLAUDE.md.
const BASE_URL =
  "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/";

// Snapshot years that exist in the dataset, restricted to the span this
// app actually simulates (late medieval / early modern Europe). Extend
// this list if you extend the simulated period — verify the year exists
// in the dataset first (check the repo's geojson/ folder or index.json).
export const AVAILABLE_YEARS = [1300, 1400, 1492, 1500, 1530, 1600, 1650, 1700];

function yearToFilename(year: number): string {
  return `world_${year}`;
}

/** Finds the two snapshot years bracketing `year`, and how far between them
 * `year` sits (0 = exactly at `before`, 1 = exactly at `after`). Used to
 * crossfade two real snapshots into a smooth "living map" transition rather
 * than jump-cutting between discrete years. */
export function bracketingYears(year: number): {
  before: number;
  after: number;
  t: number;
} {
  const years = AVAILABLE_YEARS;
  if (year <= years[0]) return { before: years[0], after: years[0], t: 0 };
  if (year >= years[years.length - 1]) {
    const last = years[years.length - 1];
    return { before: last, after: last, t: 0 };
  }
  for (let i = 0; i < years.length - 1; i++) {
    const a = years[i];
    const b = years[i + 1];
    if (year >= a && year <= b) {
      const t = (year - a) / (b - a);
      return { before: a, after: b, t };
    }
  }
  return { before: years[0], after: years[0], t: 0 };
}

// Roughly Western/Central Europe + the Mediterranean rim — enough to cover
// every region this app's scenarios touch. Cropping to this bbox cuts the
// (whole-world) source files down to a fraction of their size before they
// ever reach the client.
export const EUROPE_BBOX = { minLon: -12, minLat: 33, maxLon: 42, maxLat: 61 };

function bboxOfGeometry(geom: Geometry): [number, number, number, number] | null {
  let minLon = Infinity,
    minLat = Infinity,
    maxLon = -Infinity,
    maxLat = -Infinity;

  const visit = (coords: any) => {
    if (typeof coords[0] === "number") {
      const [lon, lat] = coords as [number, number];
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    } else {
      coords.forEach(visit);
    }
  };

  if (!("coordinates" in geom)) return null;
  visit((geom as any).coordinates);
  if (minLon === Infinity) return null;
  return [minLon, minLat, maxLon, maxLat];
}

function intersectsBbox(
  geom: Geometry,
  bbox: { minLon: number; minLat: number; maxLon: number; maxLat: number }
): boolean {
  const gb = bboxOfGeometry(geom);
  if (!gb) return false;
  const [minLon, minLat, maxLon, maxLat] = gb;
  return !(
    maxLon < bbox.minLon ||
    minLon > bbox.maxLon ||
    maxLat < bbox.minLat ||
    minLat > bbox.maxLat
  );
}

export function cropToBbox(
  fc: FeatureCollection,
  bbox: { minLon: number; minLat: number; maxLon: number; maxLat: number }
): FeatureCollection {
  return {
    type: "FeatureCollection",
    features: fc.features.filter(
      (f: Feature) => f.geometry && intersectsBbox(f.geometry, bbox)
    ),
  };
}

export async function fetchSnapshot(year: number): Promise<FeatureCollection> {
  const url = `${BASE_URL}${yearToFilename(year)}.geojson`;
  const res = await fetch(url, {
    // Border data for a given year never changes at runtime, so cache hard.
    next: { revalidate: 60 * 60 * 24 * 30 },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch historical snapshot for ${year}: ${res.status}`);
  }
  return res.json();
}

/** Deterministic, aesthetically-constrained color for a named historical
 * polity — hashes the name into one of a curated palette rather than a full
 * hue wheel, so the base map reads as "one considered illustration" instead
 * of a default GIS rainbow choropleth. */
const BASE_MAP_PALETTE = [
  "#3E6E9E", // slate blue
  "#7A9C6E", // moss green
  "#D1A23E", // ochre gold
  "#5C7A8A", // teal-grey
  "#3E8C8C", // teal
  "#B8933F", // brass gold
  "#9C5A4A", // brick
  "#7A5C9E", // muted violet
  "#5C6B7A", // slate
  "#8A6E5A", // umber
  "#4A7A6E", // pine
  "#8A7A3E", // olive gold
];

export function colorForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(hash) % BASE_MAP_PALETTE.length;
  return BASE_MAP_PALETTE[idx];
}
