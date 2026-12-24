import { EMPTY_EVENT_FILTER } from "../../../filter-strip/hooks/use-filter-query/event-filters.constants";

import { keepKinds, keepValues, toViewSearch } from "./view-strip.utilities";

import type { EventFilterRule } from "../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { ViewSearch } from "../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import type { ViewLink } from "./view-strip.types";

// 🔐 Private Constants

/** Aspects without asteroids and points; a rule per field they are in. */
const ONLY_SUN_AND_PLANETS: readonly EventFilterRule[] = [
  {
    id: "view-aspects-omit-body-types",
    operator: "is_none_of",
    path: ["tag:body-type"],
    type: "rule",
    value: ["body-type_asteroid", "body-type_point"],
  },
  {
    id: "view-aspects-omit-moon",
    operator: "is_none_of",
    path: ["tag:body"],
    type: "rule",
    value: ["body_moon"],
  },
];

/** Parameters of the Signs view, which bare links open on. */
const SIGNS_SEARCH: ViewSearch = toViewSearch(
  "signs",
  [
    keepKinds("sign-transit"),
    keepValues("sign-portion", ["sign-portion_whole"]),
  ],
  ["sign", "body"],
);

// 🔑 Public Constants

export const TITLE = "View";

/** What the view search asks for. */
export const SEARCH_PLACEHOLDER = "Search views...";

export const ALL_EVENTS_ID = "all-events";

export const CUSTOM_ID = "custom";

/** The view a link with no filter, group or sort opens on. */
export const OPENING_VIEW_ID = "signs";

/** Parameters a link with no filter, group or sort opens on. */
export const OPENING_VIEW_SEARCH: ViewSearch = SIGNS_SEARCH;

/** The icon of the facet while the link matches no view. */
export const CUSTOM_VIEW_ICON = "pencil-ruler";

/** The views, in menu order. */
export const VIEWS: readonly ViewLink[] = [
  {
    description:
      "Every major, minor, specialty and declination aspect, by aspect, without the Moon, asteroids or points.",
    icon: "triangle",
    id: "aspects",
    name: "Aspects",
    search: toViewSearch(
      "aspects",
      [keepKinds("simple-aspect"), ...ONLY_SUN_AND_PLANETS],
      { group: ["simple-aspect"], sort: ["simple-aspect", "body"] },
    ),
  },
  {
    description:
      "Every aspect pattern, by pattern, without the Moon, asteroids or points.",
    icon: "shapes",
    id: "compound-aspects",
    name: "Compound Aspects",
    search: toViewSearch(
      "compound-aspects",
      [keepKinds("compound-aspect"), ...ONLY_SUN_AND_PLANETS],
      { group: ["compound-aspect"], sort: ["compound-aspect", "body"] },
    ),
  },
  {
    description: "Which sign each body is in: its whole stay there.",
    icon: "stars",
    id: OPENING_VIEW_ID,
    name: "Signs",
    search: SIGNS_SEARCH,
  },
  {
    description:
      "The retrograde and direct periods of each planet, without the stations that bound them.",
    icon: "undo-2",
    id: "retrogrades",
    name: "Retrogrades",
    search: toViewSearch(
      "retrogrades",
      [keepValues("direction", ["direction"])],
      ["direction"],
    ),
  },
  {
    description:
      "The Sun's year: solstices, equinoxes, the points between them, its apsides, the seasons and the halves by light.",
    icon: "sun",
    id: "solar",
    name: "Solar",
    search: toViewSearch(
      "solar",
      [keepKinds("solar-year", "solar-apsis")],
      ["event-type", "year-division"],
    ),
  },
  {
    description: "The Sun's and Moon's days: rises, sets, and the twilights.",
    icon: "sunrise",
    id: "terrestrial",
    name: "Terrestrial",
    search: toViewSearch(
      "terrestrial",
      [keepKinds("solar-day", "lunar-day", "twilight")],
      ["event-type"],
    ),
  },
  {
    description:
      "The Moon's month: its eight phases, and its perigee and apogee.",
    icon: "moon",
    id: "lunar",
    name: "Lunar",
    search: toViewSearch(
      "lunar",
      [keepKinds("lunar-phase", "lunar-apsis")],
      ["event-type"],
    ),
  },
  {
    description:
      "Mercury's, Venus's and Mars's synodic cycles, by stage: conjunction, rise and set, visibility, elongation, brightest, opposition.",
    icon: "refresh-cw",
    id: "synodic",
    name: "Synodic",
    search: toViewSearch(
      "synodic",
      [keepKinds("synodic-phase")],
      ["synodic-stage", "body"],
    ),
  },
  {
    description: "Solar and lunar eclipses, by kind, frame and phase.",
    icon: "eclipse",
    id: "eclipses",
    name: "Eclipses",
    search: toViewSearch(
      "eclipses",
      [keepValues("eclipse", ["eclipse"])],
      ["eclipse"],
    ),
  },
  {
    description: "Every event, with the default grouping and sort.",
    icon: "layers",
    id: ALL_EVENTS_ID,
    name: "All Events",
    search: {
      filter: EMPTY_EVENT_FILTER,
      group: undefined,
      sort: undefined,
    },
  },
];
