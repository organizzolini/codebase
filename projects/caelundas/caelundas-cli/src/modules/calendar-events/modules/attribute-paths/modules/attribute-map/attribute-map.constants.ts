import { eclipseTypeLabelByType } from "../../../../../perfective/modules/eclipses/eclipses.constants";

import { eventSubtype, named, none, renamed } from "./attribute-map.utilities";

import type { AttributePath } from "../../../attributes/attributes.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The kinds of eclipse, as the eclipse detector tags them. */
export const ECLIPSE_TYPE_NAMES = Object.values(eclipseTypeLabelByType);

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
    ...eventSubtype({ "Daily Lunar Cycle": "Lunar Day" }),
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
    ...eventSubtype({ "Daily Solar Cycle": "Solar Day" }),
    ...named("Solar Day", ["Solar Nadir", "Solar Zenith", "Sunrise", "Sunset"]),
  },
  Direction: {
    ...eventSubtype({ Direction: "Direction" }),
    ...renamed("Station", {
      Direct: "Stations Prograde",
      Retrograde: "Stations Retrograde",
    }),
  },
  Directs: {
    Directs: [
      ["Event Subtype", "Direction"],
      ["Direction", "Prograde"],
    ],
  },
  Eclipse: {
    ...eventSubtype({ Eclipse: "Eclipse" }),
    ...renamed("Eclipse", { Lunar: "Lunar Eclipse", Solar: "Solar Eclipse" }),
    ...named("Eclipse Type", ECLIPSE_TYPE_NAMES),
    ...named("Eclipse Stage", ["Beginning", "Ending", "Maximum"]),
    ...renamed("Eclipse Frame", {
      Geocentric: "Geocentric",
      "Topocentric Visibility": "Topocentric",
    }),
  },
  Ingress: eventSubtype({ Ingress: "Sign Transit" }),
  "Lunar Apsides": {
    ...eventSubtype({ "Lunar Apsides": "Lunar Apsis" }),
    ...named("Lunar Apsis", ["Advancing", "Apogee", "Perigee", "Retreating"]),
  },
  "Planetary Phase": eventSubtype({ "Planetary Phase": "Synodic Phase" }),
  Retrogrades: {
    Retrogrades: [
      ["Event Subtype", "Direction"],
      ["Direction", "Retrograde"],
    ],
  },
  Twilight: {
    ...none(["Evening", "Morning", "Twilight"]),
    ...Object.fromEntries(
      ["Daylight", "Night"].map((name): [string, readonly AttributePath[]] => [
        name,
        [
          ["Event Subtype", "Solar Day"],
          ["Solar Day", name],
        ],
      ]),
    ),
    ...Object.fromEntries(
      [
        "Astronomical Dawn",
        "Astronomical Dusk",
        "Astronomical Twilight",
        "Civil Dawn",
        "Civil Dusk",
        "Nautical Dawn",
        "Nautical Dusk",
        "Nautical Twilight",
      ].map((name): [string, readonly AttributePath[]] => [
        name,
        [
          ["Event Subtype", "Twilight"],
          ["Twilight", name],
        ],
      ]),
    ),
  },
} satisfies Record<string, Record<string, readonly AttributePath[]>>;
