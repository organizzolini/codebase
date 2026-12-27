/**
 * The Aspects month view as production recorded it when Postgres was killed:
 * its requests, and synthetic events enough to reproduce that.
 */

import { DataSource } from "typeorm";

import { postgresDataSourceOptions } from "@codebase/persistence";

import { toExternalKey } from "../../src/modules/attributes/attributes.utilities";
import { attributeRepository } from "../attributes/attribute-repository";
import { refreshAttributeViews } from "../events-application";

import type { Attribute } from "@codebase/caelundas-db";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** The fragments every recorded request selects. */
const FRAGMENTS = `fragment MetricValueFields on MetricValue {
  field
  value
}

fragment PageInfoFields on NumberedPageInfo {
  count
  size
  page
}

fragment CalendarGroupFields on CalendarGroup {
  levels {
    key
    label
  }
  values {
    ...MetricValueFields
  }
}

fragment EventAttributeFields on CalendarEventAttribute {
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
  attributes {
    ...EventAttributeFields
  }
}

fragment CalendarEventsResultFields on CalendarEventsResult {
  timezone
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
    field: "date",
    operator: "BETWEEN",
    values: ["2026-11-23", "2027-01-15"],
  },
  {
    field: "event-subtype",
    operator: "IS_ANY_OF",
    values: ["event-subtype_simple-aspect", "event-subtype_compound-aspect"],
  },
  {
    field: "body",
    operator: "IS_NONE_OF",
    values: [
      "body_moon",
      "body_ceres",
      "body_pallas",
      "body_juno",
      "body_vesta",
      "body_chiron",
      "body_lilith",
      "body_north-lunar-node",
      "body_lunar-apogee",
    ],
  },
  {
    field: "temporality",
    operator: "IS_NONE_OF",
    values: ["temporality_boundary"],
  },
];

/** The attributes of the view's day-count requests, one alias each. */
export const DAY_ATTRIBUTES = [
  "compound-aspect_t-square",
  "compound-aspect_yod",
  "simple-aspect_square",
  "simple-aspect_opposite",
  "simple-aspect_semisquare",
  "simple-aspect_sesquiquadrate",
  "compound-aspect_butterfly",
  "simple-aspect_sextile",
  "simple-aspect_trine",
  "simple-aspect_semisextile",
  "simple-aspect_decile",
  "simple-aspect_novile",
  "simple-aspect_quintile",
  "simple-aspect_tredecile",
  "simple-aspect_biquintile",
  "compound-aspect_cradle",
  "simple-aspect_conjunct",
  "simple-aspect_quincunx",
  "simple-aspect_undecile",
  "simple-aspect_septile",
];

/** The attributes the view groups by. */
export const GROUP_ATTRIBUTES = [
  "simple-aspect_conjunct",
  "simple-aspect_sextile",
  "simple-aspect_square",
  "simple-aspect_trine",
  "simple-aspect_opposite",
  "simple-aspect_semisextile",
  "simple-aspect_semisquare",
  "simple-aspect_sesquiquadrate",
  "simple-aspect_quincunx",
  "simple-aspect_undecile",
  "simple-aspect_decile",
  "simple-aspect_novile",
  "simple-aspect_septile",
  "simple-aspect_quintile",
  "simple-aspect_tredecile",
  "simple-aspect_biquintile",
  "compound-aspect_grand-trine",
  "compound-aspect_hammer",
  "compound-aspect_t-square",
  "compound-aspect_yod",
  "compound-aspect_boomerang",
  "compound-aspect_butterfly",
  "compound-aspect_cradle",
  "compound-aspect_grand-cross",
  "compound-aspect_hourglass",
  "compound-aspect_kite",
  "compound-aspect_mystic-rectangle",
  "compound-aspect_pentagram",
  "compound-aspect_hexagram",
  "compound-aspect_stellium",
  "compound-size_3-bodies",
  "compound-size_4-bodies",
  "compound-size_5-bodies",
  "compound-size_6-bodies",
  "compound-size_7-bodies",
  "compound-size_8-bodies",
  "compound-size_9-bodies",
  "compound-size_10-bodies",
  "compound-size_11-bodies",
  "compound-size_12-bodies",
];

/** The attributes the view's groups are of, a level holding one. */
const GROUP_FIELDS = ["simple-aspect", "compound-aspect", "compound-size"];

/** A condition node. */
function on(field: string, operator: string, values: string[]): unknown {
  return { condition: { field, operator, values } };
}

/** The view's filter in the shared query, with any further conditions. */
function toViewFiltering(...further: unknown[]): unknown {
  const asked = VIEW_FILTER.map((item) => {
    const isDate = item.field === "date";
    const node = on(
      item.field,
      isDate ? "BETWEEN" : "IS",
      isDate ? item.values : item.values.map((value) => toExternalKey(value)),
    );

    return item.operator === "IS_NONE_OF" ? { not: node } : node;
  });

  return { root: { and: [...asked, ...further] } };
}

/** The first and last day of each week the view lists events of. */
const WEEKS = [
  ["2026-11-29", "2026-12-05"],
  ["2026-12-06", "2026-12-12"],
  ["2026-12-13", "2026-12-19"],
  ["2026-12-20", "2026-12-26"],
  ["2026-12-27", "2027-01-02"],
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
].map((planet) => `body_${planet}`);

/** The bodies and boundary the view's filter leaves out. */
const LEFT_OUT = VIEW_FILTER.flatMap((item) =>
  item.operator === "IS_NONE_OF" ? item.values : [],
);

/** One request, as the web app posts it. */
export interface RecordedRequest {
  readonly document: string;
  readonly variables: Record<string, unknown>;
}

/** The old web build's request: one day count for each attribute, twenty aliases. */
export function dayCountsRequest(): RecordedRequest {
  return toRequest(
    DAY_ATTRIBUTES.map((attribute) => {
      const [field = ""] = attribute.split("_");
      const further = on(toExternalKey(field), "IS", [
        toExternalKey(attribute),
      ]);

      return {
        metrics: ["events"],
        query: {
          filtering: toViewFiltering(further),
          grouping: { levels: ["day"] },
          pagination: { page: 1, size: 100 },
        },
      };
    }),
  );
}

/**
 * The view's reads: its groups, then its groups by day, a request for each
 * attribute, then each week bar's events, those running through both its days.
 */
export function monthViewRequests(): RecordedRequest[] {
  const sorting = {
    levels: ["simple-aspect", "body"].map((field) => ({
      field,
      order: "ASCENDING",
    })),
  };
  const toGroups = (
    pagination: { page: number; size: number },
    ...levels: string[]
  ): Record<string, unknown>[] =>
    GROUP_FIELDS.map((field) => ({
      metrics: ["events"],
      query: {
        filtering: toViewFiltering(),
        grouping: { levels: [field, ...levels] },
        pagination,
        sorting,
      },
    }));
  const bars = WEEKS.map((week) => ({
    query: {
      filtering: toViewFiltering(
        ...week.map((day) => on("date", "BETWEEN", [day, day])),
      ),
      pagination: { page: 1, size: 500 },
      sorting,
    },
  }));

  return [
    ...toGroups({ page: 1, size: 500 }),
    ...toGroups({ page: 1, size: 1000 }, "day"),
    ...bars,
  ].map((call) => toRequest([call]));
}

/**
 * Seeds the view's attributes, then `count` events across thirty years, each linked to
 * an aspect, two planets and a temporality, some to what the filter leaves out.
 */
export async function seedMonthView(
  database: DatabaseTestingModule,
  count: number,
): Promise<void> {
  // Its own connections, closed after, so none of the API's holds this memory.
  const seeder = await new DataSource(database.dataSource.options).initialize();

  try {
    const ids = await saveAttributes(seeder);
    const id = (key: string): string => ids.get(key)?.id ?? "";
    const leaves = DAY_ATTRIBUTES.map((key) => id(key));
    const parents = DAY_ATTRIBUTES.map((key) =>
      id(
        key.startsWith("compound")
          ? "event-subtype_compound-aspect"
          : "event-subtype_simple-aspect",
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
    await insertUnchecked(
      database,
      `insert into caelundas.calendar_event_attributes (calendar_event_id, attribute_id)
       select ${event}, attribute
       from generate_series(1, $1::int) as i, lateral unnest(array[
         ($2::uuid[])[1 + i % 20],
         ($3::uuid[])[1 + i % 20],
         ($4::uuid[])[1 + i % 8],
         ($4::uuid[])[1 + (i + 3) % 8],
         case when i % 11 = 1 then $5::uuid else $6::uuid end,
         case when i % 9 = 0 then $7::uuid end
       ]) as attribute
       where attribute is not null`,
      [
        count,
        leaves,
        parents,
        PLANETS.map((key) => id(key)),
        id("temporality_boundary"),
        id("temporality_progressive"),
        id("body_moon"),
      ],
    );
    await refreshAttributeViews({ ...database, dataSource: seeder });
    await seeder.query(
      "vacuum analyze calendar_events, calendar_event_attributes",
    );
  } finally {
    await seeder.destroy();
  }
}

/**
 * Runs an insert without checking its foreign keys, which took most of the
 * seeding's time. Only the admin login may.
 */
async function insertUnchecked(
  { container }: DatabaseTestingModule,
  sql: string,
  parameters: unknown[],
): Promise<void> {
  const { password, username } = container.admin;
  const admin = await new DataSource({
    ...postgresDataSourceOptions(
      { ...container.connection, password, username },
      { entities: [], migrations: [] },
    ),
    extra: { options: "-c session_replication_role=replica" },
  }).initialize();

  try {
    await admin.query(sql, parameters);
  } finally {
    await admin.destroy();
  }
}

/** Saves every value the requests name, with its field, by key. */
async function saveAttributes(
  dataSource: DataSource,
): Promise<Map<string, Attribute>> {
  const attributes = attributeRepository(dataSource);
  const saved = new Map<string, Attribute>();
  const keys = [
    "event-subtype_simple-aspect",
    "event-subtype_compound-aspect",
    "temporality_progressive",
    ...GROUP_ATTRIBUTES,
    ...LEFT_OUT,
    ...PLANETS,
  ];

  for (const key of keys) {
    const [field = "", slug = ""] = key.split("_");
    const parent =
      saved.get(field) ?? (await attributes.save({ name: field, slug: field }));
    saved.set(field, parent);

    if (!saved.has(key)) {
      saved.set(key, await attributes.save({ name: slug, parent, slug }));
    }
  }

  return saved;
}

/** One `calendarEvents` alias for each set of arguments, as the web app writes it. */
function toRequest(calls: readonly Record<string, unknown>[]): RecordedRequest {
  const types: Record<string, string> = {
    metrics: "[String!]",
    query: "QueryInput!",
  };
  const declarations: string[] = [];
  const aliases: string[] = [];
  const variables: Record<string, unknown> = {};

  for (const [index, call] of calls.entries()) {
    const names = Object.keys(types).filter((name) => name in call);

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
