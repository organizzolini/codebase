import { Shapes, Smile } from "lucide-react";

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

import type { CalendarSymbols } from "../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { DisplayBranch, DisplayOption } from "./use-display-strip.types";
import type { LucideIcon } from "lucide-react";

// 🔐 Private Constants

// 🔑 Public Constants

export const DISPLAY_MENU_TITLE = "Display";

/** What the display search asks for. */
export const DISPLAY_PLACEHOLDER = "Search displays...";

/** The comparison row while grouped by dates: disabled, with its reason. */
export const COMPARE_UNAVAILABLE = {
  description:
    "Not available while grouped by dates: the period before has different ones.",
  disabled: true,
} as const;

/** The icon and name of each symbol set. */
export const SYMBOL_CHOICES: Readonly<
  Record<CalendarSymbols, { icon: LucideIcon; label: string }>
> = {
  emojis: { icon: Smile, label: "Emojis" },
  glyphs: { icon: Shapes, label: "Glyphs" },
};

/** The figure choices the sky can draw, each named. */
export const CONSTELLATION_CHOICES = [
  { label: "All", value: "all", words: ["all"] },
  { label: "Zodiac", value: "zodiac", words: ["zodiac"] },
  { label: "None", value: "none", words: [] },
] as const;

/** The lines rows, then the boundaries rows, beneath Constellations. */
export const CONSTELLATION_OPTIONS: readonly DisplayOption[] = [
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
export const SKY_BRANCHES: readonly DisplayBranch[] = [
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
export const DISPLAY_DESCRIPTIONS: Readonly<Record<string, string>> = {
  "branch:angles": "Where and how wide the sky is viewed.",
  "branch:background": "The colors the sky fades between.",
  "branch:constellations":
    "Which constellation figures the skyfield draws, and how their lines and boundaries are drawn.",
  "branch:ecliptic": "The path of the sun across the sky.",
  "branch:others": "Figures outside the zodiac.",
  "branch:sky": "The skyfield drawn behind the calendar.",
  "branch:stars": "How the stars are drawn.",
  "branch:zodiac": "The figures of the twelve signs.",
  colors: "Color events by their first group.",
  compare: "Show each metric's change from the period before.",
  "constellations:all": "Draw every figure.",
  "constellations:none": "Draw no figures.",
  "constellations:zodiac": "Draw only the zodiac figures.",
  "sky:boundaries": "Draw the borders of the constellations.",
  "sky:ecliptic": "Draw the sun's path across the sky.",
  "sky:lines": "Draw the lines joining each constellation's stars.",
  "sky:reset": "Put every skyfield setting back to its default.",
  "sky:visible": "Draw the skyfield behind the calendar.",
  "skyfield.altBottom": "The lowest altitude shown above the horizon.",
  "skyfield.bottom": "The color at the bottom of the sky.",
  "skyfield.boundaryColor": "The color of the constellations' borders.",
  "skyfield.boundaryOpacity":
    "How see-through the constellations' borders are.",
  "skyfield.boundaryWidth": "How thick the constellations' borders are.",
  "skyfield.eclipticColor": "The color of the ecliptic line.",
  "skyfield.eclipticOpacity": "How see-through the ecliptic line is.",
  "skyfield.eclipticWidth": "How thick the ecliptic line is.",
  "skyfield.lat": "The latitude the sky is viewed from.",
  "skyfield.lineColor": "The color of the figures' lines.",
  "skyfield.lineOpacity": "How see-through the figures' lines are.",
  "skyfield.lineWidth": "How thick the figures' lines are.",
  "skyfield.lon": "The longitude the sky is viewed from.",
  "skyfield.maxMag": "The dimmest stars drawn.",
  "skyfield.opacity": "How see-through the whole sky is.",
  "skyfield.pixelsPerSecond": "How fast the stars drift across the sky.",
  "skyfield.starScale": "How large the stars are drawn.",
  "skyfield.top": "The color at the top of the sky.",
  "skyfield.vFov": "How much of the sky fits the height of the view.",
  symbols: "How bodies and signs are drawn.",
};
