import { eclipseTypeLabelByType } from "../../../../../perfective/modules/eclipses/eclipses.constants";

import { eventType, named, none, renamed } from "./attribute-map.utilities";

import type { AttributePath } from "../../../attributes/attributes.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The kinds of eclipse, as the eclipse detector tags them. */
export const ECLIPSE_TYPE_NAMES = Object.values(eclipseTypeLabelByType);

/** The Earth, where its turning, orbit, distance or shadow makes the event; one only seen from it is not its own. */
export const EARTH_PATHS: readonly AttributePath[] = [
  ["Body", "Earth"],
  ["Body Type", "Planet"],
];

/** Raw tags with one meaning everywhere that name no body, sign or focal body. */
export const SHARED_ATTRIBUTE_MAP: Readonly<
  Record<string, readonly AttributePath[]>
> = {
  // Markers that tell no event apart, or only pick the context map.
  ...none(["Astronomy", "Astrology", "Decan", "Ingress", "Lunar", "Peak"]),
  ...none(["Boundary", "Solar"]),
  ...named("Sign Portion", ["First Decan", "Second Decan", "Third Decan"]),
  ...renamed("Sign Portion", {
    "After Peak": "Second Half",
    "Before Peak": "First Half",
  }),
};

/** Raw tags whose meaning depends on event kind, by the raw tag naming that kind; the maps built from bodies, aspects and the solar year are added by `AttributeMapService`. */
export const CONTEXT_ATTRIBUTE_MAPS = {
  "Daily Lunar Cycle": {
    ...eventType("Daily Lunar Cycle", "Terrestrial", EARTH_PATHS),
    ...named("Lunar Day", [
      "Lunar Nadir",
      "Lunar Zenith",
      "Moon Down",
      "Moon Up",
      "Moonrise",
      "Moonset",
    ]),
  },
  "Daily Solar Cycle": {
    ...eventType("Daily Solar Cycle", "Terrestrial", EARTH_PATHS),
    ...named("Solar Day", ["Solar Nadir", "Solar Zenith", "Sunrise", "Sunset"]),
  },
  Direction: {
    ...eventType("Direction", "Planetary"),
    // The direction a station turns to; its Temporality tells it from the span.
    ...renamed("Direction", { Direct: "Prograde", Retrograde: "Retrograde" }),
  },
  Directs: {
    Directs: [
      ["Event Type", "Planetary"],
      ["Direction", "Prograde"],
    ],
  },
  Eclipse: {
    ...eventType("Eclipse", "Eclipse", EARTH_PATHS),
    // `AttributePathsService` joins these with Solar or Lunar.
    ...none(ECLIPSE_TYPE_NAMES),
    ...named("Eclipse Stage", ["Beginning", "Ending", "Maximum"]),
    ...renamed("Eclipse Viewpoint", {
      Geocentric: "Geocentric",
      "Topocentric Visibility": "Topocentric",
    }),
  },
  Ingress: eventType("Ingress", "Sign"),
  "Lunar Apsides": {
    ...eventType("Lunar Apsides", "Lunar", EARTH_PATHS),
    ...named("Lunar Apsides", ["Advancing", "Apogee", "Perigee", "Retreating"]),
  },
  "Planetary Phase": eventType("Planetary Phase", "Planetary"),
  Retrogrades: {
    Retrogrades: [
      ["Event Type", "Planetary"],
      ["Direction", "Retrograde"],
    ],
  },
  Twilight: {
    ...none(["Evening", "Morning"]),
    ...eventType("Twilight", "Terrestrial", EARTH_PATHS),
    ...named("Solar Day", ["Daylight", "Night"]),
    ...named("Twilight", [
      "Astronomical Dawn",
      "Astronomical Dusk",
      "Astronomical Twilight",
      "Civil Dawn",
      "Civil Dusk",
      "Nautical Dawn",
      "Nautical Dusk",
      "Nautical Twilight",
    ]),
  },
} satisfies Record<string, Record<string, readonly AttributePath[]>>;
