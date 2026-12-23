/**
 * Answers a recorded request with the reads the API takes now, put together in
 * the recorded form, so the recorded digests still hold.
 */

import { z } from "zod";

import type { GraphqlResponse } from "../events-application";

/** Sends one calendarEvents query. */
export type Ask = (
  variables: Record<string, unknown>,
) => Promise<GraphqlResponse>;

/** A request as recorded: what was asked, in the inputs of then. */
const recordedSchema = z.object({
  filtering: z.array(z.unknown()).optional(),
  grouping: z.array(z.array(z.string())).optional(),
  pagination: z.unknown().optional(),
  selection: z
    .array(
      z.object({
        column: z.string().optional(),
        days: z.boolean().optional(),
        metric: z.string().optional(),
        span: z.object({ first: z.string(), last: z.string() }).optional(),
        tag: z.string().optional(),
      }),
    )
    .default([]),
  sorting: z
    .array(
      z.object({
        metric: z.string().optional(),
        sortDirection: z.enum(["ASC", "DESC"]).optional(),
        sortKey: z.enum(["METRIC", "TAG"]),
        tag: z.string().optional(),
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
 * The answer of a recorded calendarEvents request: its page, the whole set's
 * values and each group's days and spans, each a read of its own. An error
 * answers as it is.
 */
export async function answerAsRecorded(
  variables: Record<string, unknown>,
  ask: Ask,
): Promise<unknown> {
  const recorded = recordedSchema.parse(variables);
  const { columns, metrics, tags } = split(recorded);
  const { filtering, grouping, pagination } = recorded;
  const [page, whole] = await Promise.all([
    ask({
      filtering,
      grouping,
      pagination,
      selection: [
        ...(grouping === undefined ? [] : metrics),
        ...columns,
        ...tags,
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
    ["values", rename(wholeSet, { columns: [], tags: [] })],
    [
      "groupPage",
      groupPage === null ? null : await toGroupPage(ask, recorded, groupPage),
    ],
    ["eventPage", eventPage],
  );

  return { calendarEvents: answered };
}

/** Each group's events per day, from the groups of both levels, by its key. */
async function askDays(
  ask: Ask,
  { filtering, grouping = [] }: Recorded,
): Promise<Map<null | string, RecordedValue[]>> {
  const pairs = await askGroups(ask, {
    filtering,
    grouping: [...grouping, ["during_day"]],
    selection: ["events"],
  });
  const days = new Map<null | string, RecordedValue[]>();

  for (const { levels, values } of pairs.toSorted((left, right) =>
    String(left.levels[1]?.key).localeCompare(String(right.levels[1]?.key)),
  )) {
    const key = levels[0]?.key ?? null;
    const day = levels[1]?.key?.slice("during_day_".length);

    // An event open at both edges, under no dates, has no day.
    if (day !== undefined) {
      days.set(key, [
        ...(days.get(key) ?? []),
        toRecorded(`day:${day.replaceAll("_", "-")}`, values[0]?.value ?? null),
      ]);
    }
  }

  return days;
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
  { columns, tags }: Readonly<{ columns: string[]; tags: string[] }>,
): RecordedValue[] {
  return (group?.values ?? []).map(({ field, value }) => {
    let metric = field === "total-duration" ? "duration" : field;

    if (columns.includes(field)) {
      metric = `column:${field}`;
    } else if (tags.includes(field)) {
      metric = `tag:${field}`;
    }

    return toRecorded(metric, value);
  });
}

/** What one recorded request selected, by kind. */
function split({ selection }: Recorded): {
  columns: string[];
  metrics: string[];
  spans: { first: string; last: string }[];
  tags: string[];
} {
  return {
    columns: selection.flatMap(({ column }) => column ?? []),
    metrics: selection.flatMap(({ metric }) =>
      metric === undefined ? [] : [METRIC_NAMES[metric] ?? metric],
    ),
    spans: selection.flatMap(({ span }) => span ?? []),
    tags: selection.flatMap(({ tag }) => tag ?? []),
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
  return sorting?.map(({ metric, sortDirection, tag }) => ({
    field: metric ?? tag ?? "group",
    order: sortDirection === "DESC" ? "DESCENDING" : "ASCENDING",
  }));
}
