/**
 * Answers a recorded request with the reads the API takes now, put together in
 * the recorded form, so the recorded digests still hold.
 */

import { z } from "zod";

import { toExternalKey } from "../../src/modules/attributes/attributes.utilities";

import type { GraphqlResponse } from "../events-application";

/** Sends one calendarEvents query. */
export type Ask = (
  variables: Record<string, unknown>,
) => Promise<GraphqlResponse>;

/** A time key as the API writes it now. */
const TIME_KEY =
  /^(end-)?(day|week|month|year|decade|century|weekday|hour)-\d[\d-]*$/u;

/** One filter item as recorded: a rule, or a group of items. */
const itemSchema = z.looseObject({
  field: z.string().optional(),
  get items() {
    return z.array(itemSchema).optional();
  },
  operator: z.string().optional(),
  values: z.array(z.string()).optional(),
});

/** An answer as JSON holds it. */
const jsonSchema = z.json();

/** A recorded filter with its keys as the API takes them now. */
export function toAskedFiltering(filtering: unknown): undefined | unknown[] {
  return z
    .array(itemSchema)
    .optional()
    .parse(filtering)
    ?.map((item): unknown => {
      const { field, items, operator, values } = item;

      if (items !== undefined) {
        return { ...item, items: toAskedFiltering(items) };
      }

      return {
        ...item,
        ...(field === undefined ? {} : { field: toExternalKey(field) }),
        ...(operator?.startsWith("IS_")
          ? { values: values?.map((value) => toExternalKey(value)) }
          : {}),
      };
    });
}

/**
 * An answer with every key written as it was recorded, by `keys` of the stored
 * form by the one asked.
 */
export function toRecordedKeys(
  answer: unknown,
  keys: ReadonlyMap<string, string>,
): unknown {
  const toStored = (key: string): string =>
    TIME_KEY.test(key) ? key.replaceAll("-", "_") : (keys.get(key) ?? key);
  const walk = (value: z.infer<typeof jsonSchema>): unknown => {
    if (Array.isArray(value)) return value.map((item) => walk(item));
    if (typeof value !== "object" || value === null) return value;

    const isRow = "count" in value;

    return Object.fromEntries(
      Object.entries(value).map(([name, held]) => {
        if (typeof held !== "string") return [name, walk(held)];
        if (name === "metric") {
          return [name, held.replace(/(?<=^attribute:).+/u, toStored)];
        }

        const isKey = name === "key" || name === "id";

        return [
          name,
          isKey || (isRow && name === "slug") ? toStored(held) : held,
        ];
      }),
    );
  };

  const written = JSON.stringify(answer);

  return walk(jsonSchema.parse(JSON.parse(written)));
}

/** A request as recorded: what was asked, in the inputs of then. */
const recordedSchema = z.object({
  filtering: z.array(z.unknown()).optional(),
  grouping: z.array(z.array(z.string())).optional(),
  pagination: z.unknown().optional(),
  selection: z
    .array(
      z.object({
        attribute: z.string().optional(),
        column: z.string().optional(),
        days: z.boolean().optional(),
        metric: z.string().optional(),
        span: z.object({ first: z.string(), last: z.string() }).optional(),
      }),
    )
    .default([]),
  sorting: z
    .array(
      z.object({
        attribute: z.string().optional(),
        metric: z.string().optional(),
        sortDirection: z.enum(["ASC", "DESC"]).optional(),
        sortKey: z.enum(["METRIC", "ATTRIBUTE"]),
      }),
    )
    .optional(),
});

/** A group as the API answers it now. */
const groupSchema = z.object({
  levels: z.array(z.object({ key: z.string().nullable(), label: z.string() })),
  values: z.array(
    z.object({ field: z.string(), value: z.number().nullable() }),
  ),
});

/** An answer as the API gives it now. */
const answerSchema = z.object({
  calendarEvents: z.object({
    eventPage: z.unknown(),
    groupPage: z
      .object({
        nodes: z.array(groupSchema),
        pageInfo: z.unknown(),
        totalCount: z.number(),
      })
      .nullable(),
    timezone: z.string(),
  }),
});

/** The part of an answer read here. */
type Answer = z.infer<typeof answerSchema>["calendarEvents"];

/** One group of an answer. */
type Group = z.infer<typeof groupSchema>;

/** One recorded request. */
type Recorded = z.infer<typeof recordedSchema>;

/** One value in the recorded form. */
type RecordedValue = Record<string, unknown>;

/** The pages a read of every group pages through. */
const PAGE_SIZE = 1000;

/** An object of the entries in the order the digests were taken over. */
function ordered(
  ...entries: (readonly [string, unknown])[]
): Record<string, unknown> {
  return Object.fromEntries(entries);
}

/** A value in the recorded form. */
function toRecorded(metric: string, value: null | number): RecordedValue {
  return ordered(["metric", metric], ["value", value], ["previous", null]);
}

/** The name a metric is now asked by: the column took `duration`. */
const METRIC_NAMES: Readonly<Record<string, string>> = {
  duration: "total-duration",
};

/**
 * A recorded request's answer: page, values, days and spans, each read
 * separately. Errors pass through.
 */
export async function answerAsRecorded(
  variables: Record<string, unknown>,
  ask: Ask,
): Promise<unknown> {
  const recorded = toAsked(recordedSchema.parse(variables));
  const { attributes, columns, metrics } = split(recorded);
  const { filtering, grouping, pagination } = recorded;
  const [page, whole] = await Promise.all([
    ask({
      filtering,
      grouping,
      pagination,
      selection: [
        ...(grouping === undefined ? [] : metrics),
        ...columns,
        ...attributes,
      ],
      sorting: toSorting(recorded),
    }),
    metrics.length === 0 ? null : ask({ filtering, selection: metrics }),
  ]);
  const errors = page.errors ?? whole?.errors;

  if (errors !== undefined) {
    return errors;
  }

  const { eventPage, groupPage, timezone } = answerSchema.parse(
    page.data,
  ).calendarEvents;
  const [wholeSet] =
    whole === null
      ? []
      : (answerSchema.parse(whole.data).calendarEvents.groupPage?.nodes ?? []);

  const answered = ordered(
    ["timezone", timezone],
    ["values", rename(wholeSet, { attributes: [], columns: [] })],
    [
      "groupPage",
      groupPage === null ? null : await toGroupPage(ask, recorded, groupPage),
    ],
    ["eventPage", eventPage],
  );

  return { calendarEvents: answered };
}

/** The first and last day of the date rule the read counts days within. */
const windowSchema = z
  .array(
    z.object({ field: z.string().optional(), values: z.array(z.string()) }),
  )
  .transform((rules) =>
    z
      .tuple([z.string(), z.string()])
      .parse(rules.find(({ field }) => field === "date")?.values),
  );

/** Each group's events per day: those started by it, less those ended before. */
async function askDays(
  ask: Ask,
  recorded: Recorded,
): Promise<Map<null | string, RecordedValue[]>> {
  const [first, last] = windowSchema.parse(recorded.filtering);
  const [starts, ends] = await Promise.all([
    askEdge(ask, recorded, "day"),
    askEdge(ask, recorded, "end-day"),
  ]);
  const days = new Map<null | string, RecordedValue[]>();
  const total = (
    edges: readonly [string, number][],
    counts: (day: string) => boolean,
  ): number =>
    edges.reduce((sum, [day, value]) => sum + (counts(day) ? value : 0), 0);

  for (const [key, started] of starts) {
    for (
      let time = Date.parse(first);
      time <= Date.parse(last);
      time += 86_400_000
    ) {
      const day = new Date(time).toISOString().slice(0, 10);
      const count =
        total(started, (start) => start <= day) -
        total(ends.get(key) ?? [], (end) => end < day);

      if (count > 0) {
        days.set(key, [
          ...(days.get(key) ?? []),
          toRecorded(`day:${day}`, count),
        ]);
      }
    }
  }

  return days;
}

/** Each group's day keys of one edge, with the events at each. */
async function askEdge(
  ask: Ask,
  { filtering, grouping = [] }: Recorded,
  level: "day" | "end-day",
): Promise<Map<null | string, [string, number][]>> {
  const pairs = await askGroups(ask, {
    filtering,
    grouping: [...grouping, [level]],
    selection: ["events"],
  });
  const edges = new Map<null | string, [string, number][]>();

  for (const { levels, values } of pairs) {
    const key = levels[0]?.key ?? null;
    // An open edge is before every day as a start, after every day as an end.
    const day =
      levels[1]?.key?.slice(level.length + 1) ??
      (level === "day" ? "" : "9999-99-99");

    edges.set(key, [...(edges.get(key) ?? []), [day, values[0]?.value ?? 0]]);
  }

  return edges;
}

/** Every group of a grouped read, a page at a time. */
async function askGroups(
  ask: Ask,
  variables: Record<string, unknown>,
): Promise<Group[]> {
  const groups: Group[] = [];

  for (let page = 1; ; page += 1) {
    const body = await ask({
      ...variables,
      pagination: { page, size: PAGE_SIZE },
    });
    const { groupPage } = answerSchema.parse(body.data).calendarEvents;

    groups.push(...(groupPage?.nodes ?? []));

    if (groups.length >= (groupPage?.totalCount ?? 0)) {
      return groups;
    }
  }
}

/** Each span's events per group: a read filtered to what runs through it. */
async function askSpans(
  ask: Ask,
  { filtering = [], grouping }: Recorded,
  spans: readonly Readonly<{ first: string; last: string }>[],
): Promise<{ counts: Map<null | string, null | number>; metric: string }[]> {
  return Promise.all(
    spans.map(async (span) => {
      const through = [span.first, span.last].map((day) => ({
        field: "date",
        operator: "BETWEEN",
        values: [day, day],
      }));
      const groups = await askGroups(ask, {
        filtering: [...filtering, ...through],
        grouping,
        selection: ["events"],
      });

      return {
        counts: new Map(
          groups.map(({ levels, values }) => [
            levels[0]?.key ?? null,
            values[0]?.value ?? null,
          ]),
        ),
        metric: `span:${span.first}:${span.last}`,
      };
    }),
  );
}

/** A group's values under the names they were recorded by. */
function rename(
  group: Group | undefined,
  {
    attributes,
    columns,
  }: Readonly<{ attributes: string[]; columns: string[] }>,
): RecordedValue[] {
  return (group?.values ?? []).map(({ field, value }) => {
    let metric = field === "total-duration" ? "duration" : field;

    if (columns.includes(field)) {
      metric = `column:${field}`;
    } else if (attributes.includes(field)) {
      metric = `attribute:${field}`;
    }

    return toRecorded(metric, value);
  });
}

/** What one recorded request selected, by kind. */
function split({ selection }: Recorded): {
  attributes: string[];
  columns: string[];
  metrics: string[];
  spans: { first: string; last: string }[];
} {
  return {
    attributes: selection.flatMap(({ attribute }) => attribute ?? []),
    columns: selection.flatMap(({ column }) => column ?? []),
    metrics: selection.flatMap(({ metric }) =>
      metric === undefined ? [] : [METRIC_NAMES[metric] ?? metric],
    ),
    spans: selection.flatMap(({ span }) => span ?? []),
  };
}

/** A recorded request with its keys as the API takes them now. */
function toAsked(recorded: Recorded): Recorded {
  const { filtering, grouping, selection, sorting } = recorded;

  return {
    ...recorded,
    filtering: toAskedFiltering(filtering),
    grouping: grouping?.map((level) =>
      level.map((entry) => toExternalKey(entry)),
    ),
    selection: selection.map((item) =>
      item.attribute === undefined
        ? item
        : { ...item, attribute: toExternalKey(item.attribute) },
    ),
    sorting: sorting?.map((level) =>
      level.attribute === undefined
        ? level
        : { ...level, attribute: toExternalKey(level.attribute) },
    ),
  };
}

/** The recorded form of a page of groups: a key each, with days and spans. */
async function toGroupPage(
  ask: Ask,
  recorded: Recorded,
  page: NonNullable<Answer["groupPage"]>,
): Promise<unknown> {
  const selected = split(recorded);
  const [spans, days] = await Promise.all([
    askSpans(ask, recorded, selected.spans),
    recorded.selection.some((item) => item.days === true)
      ? askDays(ask, recorded)
      : new Map<null | string, RecordedValue[]>(),
  ]);
  const nodes = page.nodes.map((group) => {
    const key = group.levels[0]?.key ?? null;
    const values = [
      ...rename(group, selected),
      ...spans.map(({ counts, metric }) =>
        toRecorded(metric, counts.get(key) ?? 0),
      ),
      ...(days.get(key) ?? []),
    ];

    return ordered(
      ["key", key],
      ["label", group.levels[0]?.label],
      ["values", values],
    );
  });

  return ordered(
    ["totalCount", page.totalCount],
    ["pageInfo", page.pageInfo],
    ["nodes", nodes],
  );
}

/** The recorded sort in the fields and orders the API reads now. */
function toSorting({ sorting }: Recorded): unknown {
  return sorting?.map(({ attribute, metric, sortDirection }) => ({
    field: metric ?? attribute ?? "group",
    order: sortDirection === "DESC" ? "DESCENDING" : "ASCENDING",
  }));
}
