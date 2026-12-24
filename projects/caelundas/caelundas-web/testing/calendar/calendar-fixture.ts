// The calendar the mocked API serves: a few weeks around March 2026 with a gap until late June, one New York observer, a tag tree.
// Tags carry their `_`-joined keys, such as `body_planet_mars`.

/**
 * A fixture event, with the tags it was given directly.
 */
export interface FixtureEvent {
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
  tagIds: readonly string[];
  timezone: string;
}

/**
 * One node of the tag tree; a root has no parent.
 */
export interface FixtureTag {
  /**
   * The other parents of a tag under several, as Venus is under Benefic too.
   */
  alsoParentIds?: readonly string[];
  /**
   * The menus that leave the tag out, as the tag's flags say; every menu offers it when absent.
   */
  hiddenFrom?: readonly ("default" | "filter" | "group" | "select" | "sort")[];
  id: string;
  name: string;
  parentId: null | string;
}

const NEW_YORK = {
  timezone: "America/New_York",
} as const;

export const FIXTURE_TAGS: readonly FixtureTag[] = [
  { id: "aspect", name: "Aspect", parentId: null },
  { id: "aspect_simple", name: "Simple", parentId: "aspect" },
  { id: "aspect_simple_major", name: "Major", parentId: "aspect_simple" },
  {
    id: "aspect_harmonic_harmonic-1_conjunct",
    name: "Conjunct",
    parentId: "aspect_simple_major",
  },
  {
    id: "aspect_harmonic_harmonic-4_square",
    name: "Square",
    parentId: "aspect_simple_major",
  },
  { id: "planetary", name: "Planetary", parentId: null },
  { id: "planetary_direction", name: "Direction", parentId: "planetary" },
  {
    id: "planetary_direction_retrograde",
    name: "Retrograde Period",
    parentId: "planetary_direction",
  },
  { hiddenFrom: ["default"], id: "body", name: "Body", parentId: null },
  { id: "body_luminary_sun", name: "Sun", parentId: "body" },
  { id: "body_planet_mercury", name: "Mercury", parentId: "body" },
  { id: "body_planet_venus", name: "Venus", parentId: "body" },
  { id: "body_planet_mars", name: "Mars", parentId: "body" },
  { id: "body_planet_saturn", name: "Saturn", parentId: "body" },
  { id: "sign", name: "Sign", parentId: null },
  { id: "sign_transit_full", name: "Transit", parentId: "sign" },
  { id: "sign_zodiac_aries", name: "Aries", parentId: "sign" },
  { id: "element", name: "Element", parentId: null },
  { id: "element_fire", name: "Fire", parentId: "element" },
];

export const FIXTURE_EVENTS: readonly FixtureEvent[] = [
  {
    end: "2026-03-20T19:32:00.000Z",
    id: "event-mercury-retrograde",
    name: "Mercury Retrograde",
    note: "Mercury appears to move backward through the zodiac",
    start: "2026-02-26T06:48:00.000Z",
    tagIds: ["planetary_direction_retrograde", "body_planet_mercury"],
    ...NEW_YORK,
  },
  {
    end: "2026-03-04T15:20:00.000Z",
    id: "event-mars-conjunct-venus",
    name: "Mars Conjunct Venus",
    note: "Mars and Venus meet at the same zodiacal longitude",
    start: "2026-03-04T15:20:00.000Z",
    tagIds: [
      "aspect_harmonic_harmonic-1_conjunct",
      "body_planet_mars",
      "body_planet_venus",
    ],
    ...NEW_YORK,
  },
  {
    end: "2026-03-20T14:46:00.000Z",
    id: "event-sun-ingress-aries",
    name: "Sun Ingress Aries",
    note: "The Sun enters Aries at the vernal equinox",
    start: "2026-03-20T14:46:00.000Z",
    tagIds: [
      "sign_transit_full",
      "body_luminary_sun",
      "sign_zodiac_aries",
      "element_fire",
    ],
    ...NEW_YORK,
  },
  {
    end: "2026-03-26T03:12:00.000Z",
    id: "event-venus-ingress-aries",
    name: "Venus Ingress Aries",
    note: "Venus enters Aries",
    start: "2026-03-26T03:12:00.000Z",
    tagIds: [
      "sign_transit_full",
      "body_planet_venus",
      "sign_zodiac_aries",
      "element_fire",
    ],
    ...NEW_YORK,
  },
  {
    end: "2026-04-10T22:05:00.000Z",
    id: "event-mars-square-saturn",
    name: "Mars Square Saturn",
    note: "Mars and Saturn stand ninety degrees apart",
    start: "2026-04-10T22:05:00.000Z",
    tagIds: [
      "aspect_harmonic_harmonic-4_square",
      "body_planet_mars",
      "body_planet_saturn",
    ],
    ...NEW_YORK,
  },
  {
    end: "2026-06-21T08:24:00.000Z",
    id: "event-sun-ingress-cancer",
    name: "Sun Ingress Cancer",
    note: "The Sun enters Cancer at the summer solstice",
    start: "2026-06-21T08:24:00.000Z",
    tagIds: ["sign_transit_full", "body_luminary_sun"],
    ...NEW_YORK,
  },
];
/**
 * A run of `count` instant events a minute apart from a UTC instant, named "Busy Event 1" onward, with no tag.
 */
export function createBusyEvents(start: string, count: number): FixtureEvent[] {
  const first = new Date(start).getTime();

  return Array.from({ length: count }, (_, index) => {
    const at = new Date(first + index * 60_000).toISOString();

    return {
      end: at,
      id: `event-busy-${String(index + 1)}`,
      name: `Busy Event ${String(index + 1)}`,
      note: "A busy moment",
      start: at,
      tagIds: [],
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
 * The tree with Venus and Mars each under two parents.
 */
export const DAG_FIXTURE_TAGS: readonly FixtureTag[] = [
  ...FIXTURE_TAGS.map((tag) =>
    tag.id === "body_planet_venus"
      ? { ...tag, alsoParentIds: ["body_planet_polarity_benefic"] }
      : tag.id === "body_planet_mars"
        ? { ...tag, alsoParentIds: ["body_planet_polarity_malefic"] }
        : tag,
  ),
  { id: "body_planet_polarity_benefic", name: "Benefic", parentId: "body" },
  { id: "body_planet_polarity_malefic", name: "Malefic", parentId: "body" },
];
