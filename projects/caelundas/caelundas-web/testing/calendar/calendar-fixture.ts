// The calendar the mocked API serves: a few weeks around March 2026 with a gap until late June, one New York observer, flat attributes.
// A field, such as `body`, holds values keyed `<field>_<value>`, such as `body-mars`; nothing is deeper.

/**
 * A field, or one value of it, listed in rank order.
 */
export interface FixtureAttribute {
  /** The values a required filter starts on; not required without them. */
  defaultValues?: readonly string[];
  /**
   * Menus a test takes the attribute out of, beyond those its flags already do.
   */
  hiddenFrom?: readonly ("default" | "filter" | "group" | "select" | "sort")[];
  /**
   * The lucide icon the answer names, if any.
   */
  icon?: string;
  id: string;
  name: string;
  /**
   * A value's field; null for a field.
   */
  parentId: null | string;
  /**
   * A field's menu heading, or a value's section of its field's list.
   */
  section?: string;
}

/**
 * A fixture event, with the attributes it was given directly.
 */
export interface FixtureEvent {
  attributeIds: readonly string[];
  end: string;
  id: string;
  /**
   * The edges the API answers as null: ones past the ephemeris data.
   */
  isEndOpen?: boolean;
  isStartOpen?: boolean;
  name: string;
  note: string;
  start: string;
  timezone: string;
}

const NEW_YORK = {
  timezone: "America/New_York",
} as const;

export const FIXTURE_ATTRIBUTES: readonly FixtureAttribute[] = [
  {
    id: "event-type",
    name: "Event Type",
    parentId: null,
    section: "Event",
  },
  {
    id: "event-type-sign",
    name: "Sign",
    parentId: "event-type",
  },
  {
    id: "event-type-aspect",
    name: "Aspect",
    parentId: "event-type",
  },
  {
    id: "event-type-planetary",
    name: "Planetary",
    parentId: "event-type",
  },
  { id: "body", name: "Body", parentId: null, section: "Body" },
  { id: "body-sun", name: "Sun", parentId: "body", section: "Luminaries" },
  { id: "body-mercury", name: "Mercury", parentId: "body", section: "Planets" },
  { id: "body-venus", name: "Venus", parentId: "body", section: "Planets" },
  { id: "body-mars", name: "Mars", parentId: "body", section: "Planets" },
  { id: "body-saturn", name: "Saturn", parentId: "body", section: "Planets" },
  { id: "body-type", name: "Body Type", parentId: null, section: "Body" },
  { id: "body-type-luminary", name: "Luminary", parentId: "body-type" },
  { id: "body-type-planet", name: "Planet", parentId: "body-type" },
  {
    id: "body-polarity",
    name: "Body Polarity",
    parentId: null,
    section: "Body",
  },
  { id: "body-polarity-benefic", name: "Benefic", parentId: "body-polarity" },
  { id: "body-polarity-malefic", name: "Malefic", parentId: "body-polarity" },
  { id: "sign", name: "Sign", parentId: null, section: "Sign" },
  { id: "sign-aries", name: "Aries", parentId: "sign" },
  { id: "sign-cancer", name: "Cancer", parentId: "sign" },
  { id: "element", name: "Element", parentId: null, section: "Sign" },
  { id: "element-fire", name: "Fire", parentId: "element" },
  { id: "element-water", name: "Water", parentId: "element" },
  { id: "sign-portion", name: "Sign Portion", parentId: null, section: "Sign" },
  {
    id: "sign-portion-whole-sign",
    name: "Whole Sign",
    parentId: "sign-portion",
  },
  {
    id: "temporality",
    name: "Temporality",
    parentId: null,
    section: "Timing",
  },
  { id: "temporality-boundary", name: "Boundary", parentId: "temporality" },
  {
    id: "simple-aspect",
    name: "Simple Aspect",
    parentId: null,
    section: "Aspect",
  },
  {
    id: "simple-aspect-conjunction",
    name: "Conjunction",
    parentId: "simple-aspect",
    section: "Major",
  },
  {
    id: "simple-aspect-square",
    name: "Square",
    parentId: "simple-aspect",
    section: "Major",
  },
  { id: "direction", name: "Direction", parentId: null, section: "Planetary" },
  { id: "direction-retrograde", name: "Retrograde", parentId: "direction" },
];

export const FIXTURE_EVENTS: readonly FixtureEvent[] = [
  {
    attributeIds: [
      "event-type-planetary",
      "direction-retrograde",
      "body-mercury",
      "body-type-planet",
    ],
    end: "2026-03-20T19:32:00.000Z",
    id: "event-mercury-retrograde",
    name: "Mercury Retrograde",
    note: "Mercury appears to move backward through the zodiac",
    start: "2026-02-26T06:48:00.000Z",
    ...NEW_YORK,
  },
  {
    attributeIds: [
      "event-type-aspect",
      "simple-aspect-conjunction",
      "body-mars",
      "body-venus",
      "body-type-planet",
      "body-polarity-benefic",
      "body-polarity-malefic",
    ],
    end: "2026-03-04T15:20:00.000Z",
    id: "event-mars-conjunct-venus",
    name: "Mars Conjunct Venus",
    note: "Mars and Venus meet at the same zodiacal longitude",
    start: "2026-03-04T15:20:00.000Z",
    ...NEW_YORK,
  },
  {
    attributeIds: [
      "event-type-sign",
      "sign-portion-whole-sign",
      "body-sun",
      "body-type-luminary",
      "sign-aries",
      "element-fire",
    ],
    end: "2026-03-20T14:46:00.000Z",
    id: "event-sun-ingress-aries",
    name: "Sun Ingress Aries",
    note: "The Sun enters Aries at the vernal equinox",
    start: "2026-03-20T14:46:00.000Z",
    ...NEW_YORK,
  },
  {
    attributeIds: [
      "event-type-sign",
      "sign-portion-whole-sign",
      "body-venus",
      "body-type-planet",
      "body-polarity-benefic",
      "sign-aries",
      "element-fire",
    ],
    end: "2026-03-26T03:12:00.000Z",
    id: "event-venus-ingress-aries",
    name: "Venus Ingress Aries",
    note: "Venus enters Aries",
    start: "2026-03-26T03:12:00.000Z",
    ...NEW_YORK,
  },
  {
    attributeIds: [
      "event-type-aspect",
      "simple-aspect-square",
      "body-mars",
      "body-saturn",
      "body-type-planet",
      "body-polarity-malefic",
    ],
    end: "2026-04-10T22:05:00.000Z",
    id: "event-mars-square-saturn",
    name: "Mars Square Saturn",
    note: "Mars and Saturn stand ninety degrees apart",
    start: "2026-04-10T22:05:00.000Z",
    ...NEW_YORK,
  },
  {
    attributeIds: [
      "event-type-sign",
      "sign-portion-whole-sign",
      "body-sun",
      "body-type-luminary",
      "sign-cancer",
      "element-water",
    ],
    end: "2026-06-21T08:24:00.000Z",
    id: "event-sun-ingress-cancer",
    name: "Sun Ingress Cancer",
    note: "The Sun enters Cancer at the summer solstice",
    start: "2026-06-21T08:24:00.000Z",
    ...NEW_YORK,
  },
];
/**
 * A run of `count` instant events a minute apart from a UTC instant, named "Busy Event 1" onward, with no attribute.
 */
export function createBusyEvents(start: string, count: number): FixtureEvent[] {
  const first = new Date(start).getTime();

  return Array.from({ length: count }, (_, index) => {
    const at = new Date(first + index * 60_000).toISOString();

    return {
      attributeIds: [],
      end: at,
      id: `event-busy-${String(index + 1)}`,
      name: `Busy Event ${String(index + 1)}`,
      note: "A busy moment",
      start: at,
      ...NEW_YORK,
    };
  });
}

/** One event a day from an instant, so grouping by day makes more rows than a page holds. */
export function createDailyEvents(
  start: string,
  count: number,
): FixtureEvent[] {
  const first = new Date(start).getTime();

  return createBusyEvents(start, count).map((event, index) => {
    const at = new Date(first + index * 86_400_000).toISOString();

    return { ...event, end: at, start: at };
  });
}

/**
 * An event of Mars, its times New York's, where 05:00 UTC is midnight in winter.
 */
export function createMarsEvent(
  name: string,
  start: string,
  end: string,
): FixtureEvent {
  return {
    attributeIds: ["body-mars"],
    end,
    id: `event-${name}`,
    name,
    note: name,
    start,
    timezone: "America/New_York",
  };
}
