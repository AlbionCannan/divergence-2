# Divergence — project instructions for Claude Code

## What this is

An interactive causal simulator for history. The user picks a moment, proposes
a counterfactual ("England wins the Hundred Years' War"), and watches the
consequences propagate forward on a map with an inspectable causal chain —
not a static "what if" essay, and not a chatbot with a map bolted on.

The core loop: **change history → watch consequences propagate → understand why.**

Current scope (do not expand without discussion): Western Europe, 1453–1550,
one flagship scenario (England wins in 1453). This is deliberate. See
"Guardrails" below before adding regions, eras, or open-ended prompting.

## Architecture rules

1. **The LLM proposes, the app disposes.** The model (`lib/anthropic.ts`)
   never writes directly into app state. It returns JSON validated against
   the zod schema in `interventionSchema`. If validation fails, reject the
   response — do not attempt to auto-repair malformed output by guessing
   at the model's intent.

2. **State is explicit, not conversational.** Every simulated year is a
   `WorldState` object (`lib/types.ts`), not something implied by chat
   history. If you add multi-step/iterative simulation (year-by-year agent
   loops), pass the full current `WorldState` back into every call. Never
   rely on the model "remembering" a previous turn.

3. **Fact vs. inference must stay visually distinguishable.** Every
   `ConsequenceEvent` carries a `confidence` level. Do not remove this or
   collapse it into plain narrative text — the whole pitch of this product
   over a static alt-history essay is that uncertainty is visible and
   inspectable, not smoothed over.

4. **The base map is real historical geometry, fetched live — not a
   placeholder anymore.** `lib/historicalBasemaps.ts` +
   `app/api/historical-map/route.ts` pull actual border snapshots from the
   open `aourednik/historical-basemaps` dataset
   (github.com/aourednik/historical-basemaps) for whichever year the
   timeline sits on, and crossfade between the two nearest available
   snapshot years (currently 1300/1400/1492/1500/1530/1600/1650/1700) to
   animate smoothly instead of jump-cutting. That crossfade is a
   stylization, not a literal geometric morph — don't present it as more
   precise than it is, and historical borders were frequently contested,
   feudal rather than national, or claimed-vs-administered differently —
   this dataset simplifies that, same as any small-scale historical atlas
   would. `data/regions-1453.json` is now only the **alt-history overlay**:
   the handful of polities a scenario actually diverges (England, French
   France, Burgundy, etc.), drawn on top of the real base map with a
   distinct gold-dashed style so simulated territory is never visually
   confused with the real historical record underneath it. If you extend
   the simulated period, verify new snapshot years actually exist in the
   dataset before adding them to `AVAILABLE_YEARS` — don't assume. Keep the
   on-map attribution credit visible; it's an open, volunteer-maintained
   dataset and several other public apps rely on the same courtesy.

## Basemap strategy

The map now renders a real, live tile basemap (CartoDB Dark Matter — free,
no API key, already tonally close to the ink/brass palette) via
`components/HistoryMap.tsx`. This basemap always shows present-day (2026)
geography — it is the anchor we work backward from, not something that
changes per year.

The plan going forward:
- Historical polity borders (`data/regions-1453.json` and future years)
  render as a translucent GeoJSON overlay *on top of* this basemap, not as
  a replacement for it. That's why polity fill opacity was dropped to 0.32
  and given a brass stroke — they should read as a historical layer over
  the real map, not as opaque shapes floating on black.
- As the timeline scrubs backward from 2026, the intent is to fade the
  modern basemap's political detail down (CartoDB's tiles don't literally
  change by year, so "backward" motion comes from the GeoJSON overlay
  taking over more of the visual weight — borders becoming more prominent,
  modern country lines becoming less relevant) rather than trying to swap
  basemap tiles per year, which no free provider supports.
- If a genuinely different look is wanted later (e.g. an aged-paper /
  parchment aesthetic instead of a dark modern map), swap the single
  `BASEMAP_URL` constant in `HistoryMap.tsx` — don't restructure the
  component around it.
- `showBasemap` prop exists on `HistoryMap` so the basemap can be toggled
  off later if a fully-illustrated/parchment mode is built as an alternate
  view.

## Historical & product guardrails

- **Do not implement open-ended arbitrary-year prompting yet.** "England
  wins in 1453" is a bounded, well-documented divergence. "What if Rome
  never existed" asks the model to reconstruct two thousand years of
  downstream history with no scaffolding — that produces confident-sounding
  fabrication, not simulation. If asked to generalize the prompt input,
  push back and suggest constraining it to the modeled window first
  (see phased plan below).
- **Never let the model silently resolve ambiguity in the user's prompt.**
  The `interpretedStatement` step exists specifically so assumptions are
  shown and editable, not buried. Don't remove or auto-accept this step.
- **Every generated consequence must cite which existing polities it
  affects**, using ids already present in `WorldState.polities`. Do not let
  the model invent new states, rulers, or technologies that aren't
  plausible given the current year and world state.

## Phased build order (don't skip ahead)

1. **Concept demonstrator** (current phase) — one hand-authored scenario,
   polished UI, real interactivity. `data/scenario-1453-england-wins.json`
   is the seed/fallback for this phase.
2. **Constrained scenario engine** — ~10 curated divergence points, still
   within 1300–1700 Europe.
3. **Open counterfactual prompting** — user-authored interventions, but
   still bounded to the modeled period/region.
4. **Broader historical world** — new regions/eras added deliberately, one
   at a time, each validated against real sources before shipping.
5. **Collaborative alternate worlds** — publishing, forking, shared
   universes. Out of scope until 1–4 are solid.

Do not jump to a later phase because it seems easy to bolt on — each phase
assumes the discipline of the previous one is already working.

## Conventions

- **Stack**: Next.js (App Router) + TypeScript + Tailwind, deployed on
  Vercel. React-Leaflet for the map (chosen over MapLibre — see below).
- **Why Leaflet, not MapLibre/Mapbox GL**: the map here is stylized
  political regions as GeoJSON polygons that need to be recolored/reshaped
  per year, not a photorealistic raster/vector basemap. Leaflet + SVG
  overlays is the simpler, more appropriate tool for that; only reach for
  a WebGL renderer (Mapbox GL / deck.gl) if/when you're animating large
  numbers of individual unit markers and Leaflet's SVG layer becomes the
  bottleneck.
- **Design tokens** live in `tailwind.config.ts` (`ink`, `parchment`,
  `brass`, `confidence.*`, `ivory`). Don't introduce ad hoc hex values in
  components — extend the token set deliberately if a new color is
  genuinely needed.
- **API keys** are server-side only (`ANTHROPIC_API_KEY` in `.env.local`,
  read in `lib/anthropic.ts` via `route.ts`). Never call the Anthropic API
  directly from a client component.

## Suggested subagents (if you split this into Claude Code subagents)

- **map-agent** — Leaflet, GeoJSON, region styling, timeline-driven
  border transitions.
- **simulation-agent** — world-state transitions, event dependency graph,
  branch probability logic.
- **historical-data-agent** — sourcing and encoding rulers, borders,
  alliances, populations for new regions/eras; responsible for flagging
  when geometry is placeholder vs. sourced.
- **ai-integration-agent** — prompt design in `lib/anthropic.ts`, schema
  validation, handling model refusals/malformed output gracefully.
- **validation-agent** — contradiction checking, scenario regression
  tests, rejecting impossible state transitions (e.g., a ruler acting
  after their death year).

## Local dev

```bash
npm install
cp .env.example .env.local   # then add your real ANTHROPIC_API_KEY
npm run dev
```

The app works without an API key — it falls back to the pre-authored
`scenario-1453-england-wins.json` chain and surfaces a visible message
explaining why live simulation isn't running, rather than failing silently.
