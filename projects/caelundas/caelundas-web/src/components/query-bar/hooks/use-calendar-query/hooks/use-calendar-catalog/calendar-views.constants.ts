import type { FilterRule } from "../../../../../calendar-frame/events-api.types";
import type { ViewLink, ViewSearch } from "./use-calendar-catalog.types";

// 🔐 Private Constants

/** Boundary moments and stations omitted by span views. */
const WITHOUT_BOUNDARIES: FilterRule = {
  field: "temporality",
  operator: "IS_NONE_OF",
  values: ["temporality_boundary"],
};

// Negative on purpose: an aspect carries an attribute for each of its bodies, so an
// any-of rule naming Mars would keep Moon Conjunct Mars.
/** Aspects between the Sun and the planets only. */
const ONLY_SUN_AND_PLANETS: readonly FilterRule[] = [
  {
    field: "body-type",
    operator: "IS_NONE_OF",
    values: ["body-type_asteroid", "body-type_point"],
  },
  {
    field: "body",
    operator: "IS_NONE_OF",
    values: ["body_moon"],
  },
];

/** Parameters of the Signs view, which bare links open on. */
const SIGNS_SEARCH: ViewSearch = {
  filter: [
    {
      field: "event-subtype",
      operator: "IS_ANY_OF",
      values: ["event-subtype_sign-transit"],
    },
    {
      field: "sign-portion",
      operator: "IS_ANY_OF",
      values: ["sign-portion_whole"],
    },
    WITHOUT_BOUNDARIES,
  ],
  group: [["sign"], ["body"]],
  sort: [
    { field: "sign", order: "ASCENDING" },
    { field: "body", order: "ASCENDING" },
  ],
};

// 🔑 Public Constants

/** What the view search asks for. */
export const VIEW_PLACEHOLDER = "Search views...";

/** The view a bare link opens on, where offered. */
export const OPENING_VIEW_ID = "signs";

/** The views, in menu order. */
export const VIEWS: readonly ViewLink[] = [
  {
    description:
      "Every major, minor, specialty and declination aspect, by aspect, without the Moon, asteroids or points.",
    icon: "triangle",
    id: "aspects",
    name: "Aspects",
    search: {
      filter: [
        {
          field: "event-subtype",
          operator: "IS_ANY_OF",
          values: ["event-subtype_simple-aspect"],
        },
        ...ONLY_SUN_AND_PLANETS,
        WITHOUT_BOUNDARIES,
      ],
      group: [["simple-aspect"]],
      sort: [
        { field: "simple-aspect", order: "ASCENDING" },
        { field: "body", order: "ASCENDING" },
      ],
    },
  },
  {
    description:
      "Every aspect pattern, by pattern, without the Moon, asteroids or points.",
    icon: "shapes",
    id: "compound-aspects",
    name: "Compound Aspects",
    search: {
      filter: [
        {
          field: "event-subtype",
          operator: "IS_ANY_OF",
          values: ["event-subtype_compound-aspect"],
        },
        ...ONLY_SUN_AND_PLANETS,
        WITHOUT_BOUNDARIES,
      ],
      group: [["compound-aspect"]],
      sort: [
        { field: "compound-aspect", order: "ASCENDING" },
        { field: "body", order: "ASCENDING" },
      ],
    },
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
    search: {
      filter: [
        {
          field: "direction",
          operator: "IS_ANY_OF",
          values: ["direction"],
        },
        WITHOUT_BOUNDARIES,
      ],
      group: [["direction"]],
      sort: [{ field: "direction", order: "ASCENDING" }],
    },
  },
  {
    description:
      "The Sun's year: solstices, equinoxes, the points between them, its apsides, the seasons and the halves by light.",
    icon: "sun",
    id: "solar",
    name: "Solar",
    search: {
      filter: [
        {
          field: "event-subtype",
          operator: "IS_ANY_OF",
          values: ["event-subtype_solar-year", "event-subtype_solar-apsis"],
        },
        WITHOUT_BOUNDARIES,
      ],
      group: [["event-subtype"], ["year-division"]],
      sort: [
        { field: "event-subtype", order: "ASCENDING" },
        { field: "year-division", order: "ASCENDING" },
      ],
    },
  },
  {
    description: "The Sun's and Moon's days: rises, sets, and the twilights.",
    icon: "sunrise",
    id: "terrestrial",
    name: "Terrestrial",
    search: {
      filter: [
        {
          field: "event-subtype",
          operator: "IS_ANY_OF",
          values: [
            "event-subtype_solar-day",
            "event-subtype_lunar-day",
            "event-subtype_twilight",
          ],
        },
        WITHOUT_BOUNDARIES,
      ],
      group: [["event-subtype"]],
      sort: [{ field: "event-subtype", order: "ASCENDING" }],
    },
  },
  {
    description:
      "The Moon's month: its eight phases, and its perigee and apogee.",
    icon: "moon",
    id: "lunar",
    name: "Lunar",
    search: {
      filter: [
        {
          field: "event-subtype",
          operator: "IS_ANY_OF",
          values: ["event-subtype_lunar-phase", "event-subtype_lunar-apsis"],
        },
        WITHOUT_BOUNDARIES,
      ],
      group: [["event-subtype"]],
      sort: [{ field: "event-subtype", order: "ASCENDING" }],
    },
  },
  {
    description:
      "Mercury's, Venus's and Mars's synodic cycles, by stage: conjunction, rise and set, visibility, elongation, brightest, opposition.",
    icon: "refresh-cw",
    id: "synodic",
    name: "Synodic",
    search: {
      filter: [
        {
          field: "event-subtype",
          operator: "IS_ANY_OF",
          values: ["event-subtype_synodic-phase"],
        },
        WITHOUT_BOUNDARIES,
      ],
      group: [["synodic-stage"], ["body"]],
      sort: [
        { field: "synodic-stage", order: "ASCENDING" },
        { field: "body", order: "ASCENDING" },
      ],
    },
  },
  {
    description: "Solar and lunar eclipses, by kind, frame and phase.",
    icon: "eclipse",
    id: "eclipses",
    name: "Eclipses",
    search: {
      filter: [
        {
          field: "eclipse",
          operator: "IS_ANY_OF",
          values: ["eclipse"],
        },
        WITHOUT_BOUNDARIES,
      ],
      group: [["eclipse"]],
      sort: [{ field: "eclipse", order: "ASCENDING" }],
    },
  },
  {
    description: "Every event, with the default grouping and sort.",
    icon: "layers",
    id: "all-events",
    name: "All Events",
    search: { filter: [], group: undefined, sort: undefined },
  },
];
