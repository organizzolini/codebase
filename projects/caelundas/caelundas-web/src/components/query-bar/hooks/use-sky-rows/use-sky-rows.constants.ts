import {
  BACKDROP_SLIDERS,
  BACKGROUND_COLORS,
  BOUNDARY_COLOR,
  BOUNDARY_SLIDERS,
  ECLIPTIC_COLOR,
  ECLIPTIC_SLIDERS,
  LINE_COLOR,
  LINE_SLIDERS,
  STAR_SLIDERS,
} from "./hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.constants";

import type { ConstellationRegion } from "../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { SkyOption } from "./use-sky-rows.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What only the sky behind a layout sets, beneath Backdrop. */
export const BACKDROP_OPTIONS: readonly SkyOption[] = BACKDROP_SLIDERS.map(
  (control) => ({
    control,
    kind: "slider" as const,
  }),
);

/** The gradient's rows, beneath Sky colors. */
export const BACKGROUND_OPTIONS: readonly SkyOption[] = BACKGROUND_COLORS.map(
  (control) => ({
    control,
    kind: "color" as const,
  }),
);

/** The borders' rows, beneath Boundaries. */
export const BOUNDARY_OPTIONS: readonly SkyOption[] = [
  { control: BOUNDARY_COLOR, kind: "color" },
  ...BOUNDARY_SLIDERS.map((control) => ({
    control,
    kind: "slider" as const,
  })),
];

/** The regions the constellations are listed by, in menu order. */
export const CONSTELLATION_REGIONS: readonly Readonly<{
  label: string;
  note: string;
  region: ConstellationRegion;
}>[] = [
  {
    label: "Zodiac",
    note: "The twelve zodiac constellations along the ecliptic.",
    region: "zodiac",
  },
  {
    label: "Northern sky",
    note: "Constellations north of +20° declination.",
    region: "northern",
  },
  {
    label: "Equatorial sky",
    note: "Constellations along the celestial equator.",
    region: "equatorial",
  },
  {
    label: "Southern sky",
    note: "Mid-southern constellations (-20° to -45°).",
    region: "southern",
  },
  {
    label: "South polar",
    note: "Deep southern constellations below -45°.",
    region: "south-polar",
  },
];

/** The line's rows, beneath Ecliptic. */
export const ECLIPTIC_OPTIONS: readonly SkyOption[] = [
  { control: ECLIPTIC_COLOR, kind: "color" },
  ...ECLIPTIC_SLIDERS.map((control) => ({ control, kind: "slider" as const })),
];

/** Starts a constellation's row value, before its name. */
export const FIGURE_PREFIX = "constellation:";

/** The figures' rows, beneath Lines. */
export const LINE_OPTIONS: readonly SkyOption[] = [
  { control: LINE_COLOR, kind: "color" },
  ...LINE_SLIDERS.map((control) => ({ control, kind: "slider" as const })),
];

/** Starts a region's row value, before its name. */
export const REGION_PREFIX = "branch:constellations-";

/** The rows beneath Stars. */
export const STAR_OPTIONS: readonly SkyOption[] = STAR_SLIDERS.map(
  (control) => ({
    control,
    kind: "slider" as const,
  }),
);

/**
 * What each row does, by the value of its row.
 */
export const SKY_DESCRIPTIONS: Readonly<Record<string, string>> = {
  "branch:pole": "Which pole is up, or in the middle behind a layout.",
  "branch:sky": "How the sky is drawn.",
  "pole:north":
    "North is up; behind a layout, the sky around the ecliptic's north pole.",
  "pole:south":
    "South is up; behind a layout, the sky around the ecliptic's south pole.",
  "sky:boundaries": "Draw the borders of the constellations.",
  "sky:lines": "Draw the lines joining each constellation's stars.",
  "sky:reset": "Put every skyfield setting back to its default.",
  "sky:visible": "Draw the skyfield behind the layout.",
  "skyfield.altBottom":
    "The altitude in the middle of the view, 90° at the pole.",
  "skyfield.bottom": "The color at the bottom of the sky.",
  "skyfield.boundaryColor": "The color of the constellations' borders.",
  "skyfield.boundaryOpacity": "How see-through the borders are.",
  "skyfield.boundaryWidth": "How thick the constellations' borders are.",
  "skyfield.eclipticColor": "The color of the ecliptic line.",
  "skyfield.eclipticOpacity": "How see-through the ecliptic line is.",
  "skyfield.eclipticWidth": "How thick the ecliptic line is.",
  "skyfield.lineColor": "The color of the figures' lines.",
  "skyfield.lineOpacity": "How see-through the figures' lines are.",
  "skyfield.lineWidth": "How thick the figures' lines are.",
  "skyfield.lon": "How far the sky is turned about its pole.",
  "skyfield.maxMag": "The dimmest stars drawn.",
  "skyfield.opacity": "How see-through the whole sky is.",
  "skyfield.pixelsPerSecond": "How fast the stars drift across the sky.",
  "skyfield.standardParallel":
    "How far from its middle line the map keeps shapes true; higher is taller for its width.",
  "skyfield.starScale": "How large the stars are drawn.",
  "skyfield.top": "The color at the top of the sky.",
  "skyfield.vFov": "How close the sky is drawn.",
};
