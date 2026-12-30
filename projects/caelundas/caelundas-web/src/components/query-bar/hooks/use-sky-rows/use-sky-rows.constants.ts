import {
  ANGLE_SLIDERS,
  BACKGROUND_COLORS,
  BOUNDARY_COLOR,
  BOUNDARY_SLIDERS,
  ECLIPTIC_COLOR,
  ECLIPTIC_SLIDERS,
  LINE_COLOR,
  LINE_SLIDERS,
  STAR_SLIDERS,
} from "./hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.constants";

import type { SkyBranch, SkyOption } from "./use-sky-rows.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The figure choices the sky can draw, each named. */
export const CONSTELLATION_CHOICES = [
  { label: "All", value: "all", words: ["all"] },
  { label: "Zodiac", value: "zodiac", words: ["zodiac"] },
  { label: "None", value: "none", words: [] },
] as const;

/** The lines rows, then the boundaries rows, beneath Constellations. */
export const CONSTELLATION_OPTIONS: readonly SkyOption[] = [
  { kind: "checkbox", label: "Show constellation lines", value: "sky:lines" },
  { control: LINE_COLOR, kind: "color" },
  ...LINE_SLIDERS.map((control) => ({ control, kind: "slider" as const })),
  {
    kind: "checkbox",
    label: "Show constellation boundaries",
    value: "sky:boundaries",
  },
  { control: BOUNDARY_COLOR, kind: "color" },
  ...BOUNDARY_SLIDERS.map((control) => ({
    control,
    kind: "slider" as const,
  })),
];

/** The value of each of those rows. */
export const CONSTELLATION_OPTION_VALUES: ReadonlySet<string> = new Set(
  CONSTELLATION_OPTIONS.map((option) =>
    option.kind === "checkbox" ? option.value : option.control.key,
  ),
);

/**
 * The branches of settings beneath Skyfield, each option by its control.
 */
export const SKY_BRANCHES: readonly SkyBranch[] = [
  {
    label: "Ecliptic",
    options: [
      { kind: "checkbox", label: "Show the ecliptic", value: "sky:ecliptic" },
      { control: ECLIPTIC_COLOR, kind: "color" },
      ...ECLIPTIC_SLIDERS.map((control) => ({
        control,
        kind: "slider" as const,
      })),
    ],
    value: "branch:ecliptic",
  },
  {
    label: "Stars",
    options: STAR_SLIDERS.map((control) => ({
      control,
      kind: "slider" as const,
    })),
    value: "branch:stars",
  },
  {
    label: "Angles",
    options: ANGLE_SLIDERS.map((control) => ({
      control,
      kind: "slider" as const,
    })),
    value: "branch:angles",
  },
  {
    label: "Background",
    options: BACKGROUND_COLORS.map((control) => ({
      control,
      kind: "color" as const,
    })),
    value: "branch:background",
  },
];

/**
 * What each row does, by the value of its row.
 */
export const SKY_DESCRIPTIONS: Readonly<Record<string, string>> = {
  "branch:angles": "Where and how wide the sky is viewed.",
  "branch:background": "The colors the sky fades between.",
  "branch:constellations":
    "The figures drawn, with their lines and boundaries.",
  "branch:ecliptic": "The path of the sun across the sky.",
  "branch:others": "Figures outside the zodiac.",
  "branch:pole": "Which half of the sky is in the middle.",
  "branch:projection": "How the sky is flattened onto the screen.",
  "branch:sky": "The skyfield drawn behind the calendar.",
  "branch:stars": "How the stars are drawn.",
  "branch:zodiac": "The figures of the twelve signs.",
  "constellations:all": "Draw every figure.",
  "constellations:none": "Draw no figures.",
  "constellations:zodiac": "Draw only the zodiac figures.",
  "pole:north": "The sky around the north celestial pole.",
  "pole:south": "The sky around the south celestial pole.",
  "sky:boundaries": "Draw the borders of the constellations.",
  "sky:ecliptic": "Draw the sun's path across the sky.",
  "sky:lines": "Draw the lines joining each constellation's stars.",
  "sky:reset": "Put every skyfield setting back to its default.",
  "sky:visible": "Draw the skyfield behind the calendar.",
  "skyfield.altBottom":
    "The lowest altitude shown, or declination on an unrolled map.",
  "skyfield.bottom": "The color at the bottom of the sky.",
  "skyfield.boundaryColor": "The color of the constellations' borders.",
  "skyfield.boundaryOpacity": "How see-through the borders are.",
  "skyfield.boundaryWidth": "How thick the constellations' borders are.",
  "skyfield.eclipticColor": "The color of the ecliptic line.",
  "skyfield.eclipticOpacity": "How see-through the ecliptic line is.",
  "skyfield.eclipticWidth": "How thick the ecliptic line is.",
  "skyfield.lat":
    "The latitude the sky is viewed from. At 0° no sky is drawn around a pole.",
  "skyfield.lineColor": "The color of the figures' lines.",
  "skyfield.lineOpacity": "How see-through the figures' lines are.",
  "skyfield.lineWidth": "How thick the figures' lines are.",
  "skyfield.lon": "The longitude the sky is viewed from.",
  "skyfield.maxMag": "The dimmest stars drawn.",
  "skyfield.opacity": "How see-through the whole sky is.",
  "skyfield.pixelsPerSecond": "How fast the stars drift across the sky.",
  "skyfield.standardParallel":
    "The declination the grid keeps shapes true at; higher is narrower.",
  "skyfield.starScale": "How large the stars are drawn.",
  "skyfield.top": "The color at the top of the sky.",
  "skyfield.vFov": "How much of the sky fits the height of the view.",
};
