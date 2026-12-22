/**
 * The Aspects month view as production recorded it when Postgres was killed:
 * its requests, and synthetic events enough to reproduce that.
 */

import { DataSource } from "typeorm";

import { refreshTagViews } from "../events-application";
import { tagRepository } from "../tags/tag-repository";

import type { Tag } from "@codebase/caelundas-db";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** The fragments every recorded request selects. */
const FRAGMENTS = `fragment MetricValueFields on MetricValue {
  metric
  previous
  value
}

fragment PageInfoFields on NumberedPageInfo {
  count
  limit
  page
}

fragment CalendarGroupFields on CalendarGroup {
  key
  label
  values {
    ...MetricValueFields
  }
}

fragment EventTagFields on CalendarEventTag {
  depth
  id
  name
  path
}

fragment CalendarEventFields on CalendarEvent {
  note
  durationMinutes
  end
  id
  start
  startLocalDay
  startLocalHour
  name
  timezone
  tags {
    ...EventTagFields
  }
}

fragment CalendarEventsResultFields on CalendarEventsResult {
  timezone
  values {
    ...MetricValueFields
  }
  groupPage {
    totalCount
    pageInfo {
      ...PageInfoFields
    }
    nodes {
      ...CalendarGroupFields
    }
  }
  eventPage {
    totalCount
    pageInfo {
      ...PageInfoFields
    }
    nodes {
      ...CalendarEventFields
    }
  }
}`;

/** The filter the whole view applies. */
const VIEW_FILTER = [
  {
    "field": "date",
    "operator": "BETWEEN",
    "values": [
      "2026-11-23",
      "2027-01-15"
    ]
  },
  {
    "field": "aspect",
    "operator": "IS_ANY_OF",
    "values": [
      "aspect_simple",
      "aspect_compound"
    ]
  },
  {
    "field": "body",
    "operator": "IS_NONE_OF",
    "values": [
      "body_luminary_moon",
      "body_asteroid_ceres",
      "body_asteroid_pallas",
      "body_asteroid_juno",
      "body_asteroid_vesta",
      "body_asteroid_chiron",
      "body_point_lilith",
      "body_point_north-lunar-node",
      "body_point_lunar-apogee"
    ]
  },
  {
    "field": "temporality",
    "operator": "IS_NONE_OF",
    "values": [
      "temporality_perfective_boundary"
    ]
  }
];

/** The tags of the view's day-count requests, one alias each. */
export const DAY_TAGS = [
  "aspect_compound_triple_t-square",
  "aspect_compound_triple_yod",
  "aspect_harmonic_harmonic-4_square",
  "aspect_harmonic_harmonic-2_opposite",
  "aspect_harmonic_harmonic-8_semisquare",
  "aspect_harmonic_harmonic-8_sesquiquadrate",
  "aspect_compound_quadruple_butterfly",
  "aspect_harmonic_harmonic-6_sextile",
  "aspect_harmonic_harmonic-3_trine",
  "aspect_harmonic_harmonic-12_semisextile",
  "aspect_harmonic_harmonic-10_decile",
  "aspect_harmonic_harmonic-9_novile",
  "aspect_harmonic_harmonic-5_quintile",
  "aspect_harmonic_harmonic-10_tredecile",
  "aspect_harmonic_harmonic-5_biquintile",
  "aspect_compound_quadruple_cradle",
  "aspect_harmonic_harmonic-1_conjunct",
  "aspect_harmonic_harmonic-12_quincunx",
  "aspect_harmonic_harmonic-11_undecile",
  "aspect_harmonic_harmonic-7_septile"
];

/** The tags the view groups by. */
export const GROUP_TAGS = [
  "aspect_harmonic_harmonic-1_conjunct",
  "aspect_harmonic_harmonic-6_sextile",
  "aspect_harmonic_harmonic-4_square",
  "aspect_harmonic_harmonic-3_trine",
  "aspect_harmonic_harmonic-2_opposite",
  "aspect_harmonic_harmonic-12_semisextile",
  "aspect_harmonic_harmonic-8_semisquare",
  "aspect_harmonic_harmonic-8_sesquiquadrate",
  "aspect_harmonic_harmonic-12_quincunx",
  "aspect_harmonic_harmonic-11_undecile",
  "aspect_harmonic_harmonic-10_decile",
  "aspect_harmonic_harmonic-9_novile",
  "aspect_harmonic_harmonic-7_septile",
  "aspect_harmonic_harmonic-5_quintile",
  "aspect_harmonic_harmonic-10_tredecile",
  "aspect_harmonic_harmonic-5_biquintile",
  "aspect_compound_triple_grand-trine",
  "aspect_compound_triple_hammer",
  "aspect_compound_triple_t-square",
  "aspect_compound_triple_yod",
  "aspect_compound_quadruple_boomerang",
  "aspect_compound_quadruple_butterfly",
  "aspect_compound_quadruple_cradle",
  "aspect_compound_quadruple_grand-cross",
  "aspect_compound_quadruple_hourglass",
  "aspect_compound_quadruple_kite",
  "aspect_compound_quadruple_mystic-rectangle",
  "aspect_compound_quintuple_pentagram",
  "aspect_compound_sextuple_hexagram",
  "aspect_compound_stellium_3-body",
  "aspect_compound_stellium_4-body",
  "aspect_compound_stellium_5-body",
  "aspect_compound_stellium_6-body",
  "aspect_compound_stellium_7-body",
  "aspect_compound_stellium_8-body",
  "aspect_compound_stellium_9-body",
  "aspect_compound_stellium_10-body",
  "aspect_compound_stellium_11-body",
  "aspect_compound_stellium_12-body"
];

/** The first and last day of each week the view lists events of. */
const WEEKS = [
  [
    "2026-11-29",
    "2026-12-05"
  ],
  [
    "2026-12-06",
    "2026-12-12"
  ],
  [
    "2026-12-13",
    "2026-12-19"
  ],
  [
    "2026-12-20",
    "2026-12-26"
  ],
  [
    "2026-12-27",
    "2027-01-02"
  ]
];


/** The planets the generated events are between. */
const PLANETS = [
  "sun",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
].map((planet) => `body_planet_${planet}`);

/** The bodies and boundary the view's filter leaves out. */
const LEFT_OUT = VIEW_FILTER.flatMap((item) =>
  item.operator === "IS_NONE_OF" ? item.values : [],
);

/** One request, as the web app posts it. */
export interface RecordedRequest {
  readonly document: string;
  readonly variables: Record<string, unknown>;
}

/** The old web build's request: one day count for each tag, twenty aliases. */
export function dayCountsRequest(): RecordedRequest {
  return toRequest(
    DAY_TAGS.map((tag) => ({
      filtering: [...VIEW_FILTER, { operator: "IS_ANY_OF", values: [tag] }],
      grouping: [["during_day"]],
      pagination: { limit: 100, page: 1 },
      selection: [{ metric: "events" }],
    })),
  );
}

/** The view's groups and weekly events; `days` adds each group's day counts. */
export function groupsRequest({ days }: { days: boolean }): RecordedRequest {
  const sorting = ["aspect", "body"].map((tag) => ({
    sortDirection: "ASC",
    sortKey: "TAG",
    tag,
  }));
  const pagination = { limit: 500, page: 1 };
  const weeks = WEEKS.map((week) => ({
    combinator: "AND",
    items: week.map((day) => ({
      field: "date",
      operator: "BETWEEN",
      values: [day, day],
    })),
  }));

  return toRequest([
    {
      filtering: VIEW_FILTER,
      grouping: [GROUP_TAGS],
      pagination,
      selection: [{ metric: "events" }, ...(days ? [{ days: true }] : [])],
      sorting,
    },
    {
      filtering: [...VIEW_FILTER, { combinator: "OR", items: weeks }],
      pagination,
      sorting,
    },
  ]);
}

/** One `calendarEvents` alias for each set of arguments, as the web app writes it. */
function toRequest(
  calls: readonly Record<string, unknown>[],
): RecordedRequest {
  const types: Record<string, string> = {
    filtering: "[FilterItemInput!]",
    grouping: "[[String!]!]",
    pagination: "PaginationInput",
    selection: "[SelectionItemInput!]",
    sorting: "[SortLevelInput!]",
  };
  const order = [
    "filtering",
    "grouping",
    "sorting",
    "selection",
    "pagination",
  ];
  const declarations: string[] = [];
  const aliases: string[] = [];
  const variables: Record<string, unknown> = {};

  for (const [index, call] of calls.entries()) {
    const names = order.filter((name) => name in call);

    for (const name of names) {
      declarations.push(`$${name}${index}: ${types[name]}`);
      variables[`${name}${index}`] = call[name];
    }

    const given = names.map((name) => `${name}: $${name}${index}`);
    aliases.push(
      `  c${index}: calendarEvents(${given.join(", ")}) {\n    ...CalendarEventsResultFields\n  }`,
    );
  }

  return {
    document: `query CalendarEvents(${declarations.join(", ")}) {\n${aliases.join("\n")}\n}\n\n${FRAGMENTS}`,
    variables,
  };
}

/**
 * Seeds the view's tags, then `count` events across thirty years, each linked to
 * an aspect, two planets and a temporality, some to what the filter leaves out.
 */
export async function seedMonthView(
  database: DatabaseTestingModule,
  count: number,
): Promise<void> {
  // Its own connections, closed after, so none of the API's holds this memory.
  const seeder = await new DataSource(
    database.dataSource.options,
  ).initialize();

  try {
    const ids = await saveTags(seeder);
    const id = (key: string): string => ids.get(key)?.id ?? "";
    const leaves = DAY_TAGS.map((key) => id(key));
    const parents = DAY_TAGS.map((key) =>
      id(
        key.startsWith("aspect_compound") ? "aspect_compound" : "aspect_simple",
      ),
    );
    const event = `cast('00000000-0000-7000-8000-' || lpad(cast(i as text), 12, '0') as uuid)`;

    await seeder.query(
      `insert into calendar_events (id, name, note, start, "end", timezone, latitude, longitude)
       select ${event}, 'Event ' || i, 'A generated event', s, s + (i % 48) * interval '1 hour', 'America/New_York', 40.7128, -74.006
       from generate_series(1, $1::int) as i,
       lateral (select timestamptz '2000-01-01Z' + i * (interval '30 years' / $1::int) as s) as moment`,
      [count],
    );
    await seeder.query(
      `insert into calendar_event_tags (calendar_event_id, tag_id)
       select ${event}, tag
       from generate_series(1, $1::int) as i, lateral unnest(array[
         ($2::uuid[])[1 + i % 20],
         ($3::uuid[])[1 + i % 20],
         ($4::uuid[])[1 + i % 8],
         ($4::uuid[])[1 + (i + 3) % 8],
         case when i % 11 = 1 then $5::uuid else $6::uuid end,
         case when i % 9 = 0 then $7::uuid end
       ]) as tag
       where tag is not null`,
      [
        count,
        leaves,
        parents,
        PLANETS.map((key) => id(key)),
        id("temporality_perfective_boundary"),
        id("temporality_progressive"),
        id("body_luminary_moon"),
      ],
    );
    await refreshTagViews({ ...database, dataSource: seeder });
    await seeder.query("vacuum analyze calendar_events, calendar_event_tags");
  } finally {
    await seeder.destroy();
  }
}

/** Saves every tag the requests name, with the tags above each, by key. */
async function saveTags(dataSource: DataSource): Promise<Map<string, Tag>> {
  const tags = tagRepository(dataSource);
  const saved = new Map<string, Tag>();
  const keys = [
    "aspect_simple",
    "temporality_progressive",
    ...GROUP_TAGS,
    ...LEFT_OUT,
    ...PLANETS,
  ];

  for (const key of keys) {
    const slugs = key.split("_");

    for (const [depth, slug] of slugs.entries()) {
      const path = slugs.slice(0, depth + 1).join("_");

      if (!saved.has(path)) {
        const parent = saved.get(slugs.slice(0, depth).join("_"));
        saved.set(path, await tags.save({ name: slug, parent, slug }));
      }
    }
  }

  return saved;
}
