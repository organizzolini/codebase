import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { Attribute, CalendarEvent } from "@codebase/caelundas-db";
import { allowAnalyticalQueries } from "@codebase/persistence/testing";

import {
  seedComparison,
  seedDays,
} from "../../../../../../../testing/comparison/fixture";
import { listGroupRequests } from "../../../../../../../testing/comparison/group-requests";
import { toFiltering } from "../../../../../../../testing/comparison/query";
import {
  answerAsRecorded,
  toRecordedKeys,
} from "../../../../../../../testing/comparison/reads";
import {
  listAttributesRequests,
  listCalendarEventsRequests,
} from "../../../../../../../testing/comparison/requests";
import {
  CURRENT_READ,
  DATABASE_TIMEOUT_MILLISECONDS,
  startEventsApplication,
} from "../../../../../../../testing/events-application";
import { toExternalKey } from "../../../../../attributes/attributes.utilities";
import { EventsService } from "../../../../events.service";

import { CalendarEventsReadService } from "./calendar-events-read.service";

import type { ComparisonRequest } from "../../../../../../../testing/comparison/requests";
import type {
  EventsApplication,
  GraphqlResponse,
} from "../../../../../../../testing/events-application";
import type { EventsStatement } from "../../../events-query/events-query.types";

/** Queries the recorded requests run at once, where the API runs one. */
const QUERIES_AT_ONCE = 4;

/**
 * A digest of every answer, recorded from the in-memory implementation at
 * `a6a7c71ecf`, with its covered-duration fix for nested events, and every read
 * in New York's zone.
 * Sorts by name are recorded from the statement, which orders by code point.
 * With `RECORD_ANSWERS` set, the answers are written to {@link RECORDED}.
 */
const ANSWERS = new URL(
  "../../../../../../../testing/comparison/answers.json",
  import.meta.url,
);

/** Where the answers are written, ignored by git. */
const RECORDED = new URL(
  "../../../../../../../../../../dist/caelundas-api-answers.json",
  import.meta.url,
);

const CALENDAR_EVENTS = `
  query ($query: QueryInput!, $metrics: [String!]) {
    calendarEvents(query: $query, metrics: $metrics) {
      timezone
      groupPage { totalCount pageInfo { count limit: size page } nodes { facets { key label } values { field value } } }
      eventPage { totalCount pageInfo { count limit: size page } nodes { name start end durationMinutes startLocalDay startLocalHour note timezone attributes { id name path depth slug } } }
    }
  }
`;

const CALENDAR_EVENTS_BY_PATH = CALENDAR_EVENTS.replace(
  "($query: QueryInput!,",
  "($query: QueryInput!, $paths: [[String!]!]!,",
).replace(
  "calendarEvents(query: $query,",
  "calendarEventsByPath(query: $query, paths: $paths,",
);

const ATTRIBUTES = `
  query ($filtering: FilteringInput) {
    attributes(filtering: $filtering) { attributes { slug count } }
  }
`;

/** The groups of a grouped answer. */
const groupsSchema = z.object({
  calendarEvents: z.object({
    groupPage: z.object({
      nodes: z.array(
        z.object({
          facets: z.array(z.object({ key: z.string().nullable() })),
          values: z.array(z.object({ field: z.string(), value: z.number() })),
        }),
      ),
      totalCount: z.number(),
    }),
  }),
});

/** The events of an ungrouped answer. */
const eventsSchema = z.object({
  calendarEvents: z.object({
    eventPage: z.object({ nodes: z.array(z.object({ start: z.string() })) }),
  }),
});

type GroupAnswer = z.infer<
  typeof groupsSchema
>["calendarEvents"]["groupPage"]["nodes"][number];

/** A condition node. */
function on(field: string, operator: string, ...values: string[]): unknown {
  return { condition: { field, operator, values } };
}

/** A query of one page holding everything. */
function query(parts: Record<string, unknown>): Record<string, unknown> {
  return { pagination: { page: 1, size: 1000 }, ...parts };
}

/** Rounds every number, so floating sums compare equal. */
function round(_key: string, value: unknown): unknown {
  // Nudged off the halves, which float sums fall on either side of.
  return typeof value === "number"
    ? Math.round(value * 1e4 + 1e-3) / 1e4
    : value;
}

/**
 * calendarEvents and attributes over the analytical tables answer as the in-memory
 * code did over Postgres, for windows from a month to a century.
 */
describe(CalendarEventsReadService, { timeout: 600_000 }, () => {
  let application: EventsApplication;
  let requests: (ComparisonRequest & { document?: string })[];
  let attributes: Awaited<ReturnType<typeof seedComparison>>;
  let seeded: Promise<unknown> | undefined;

  /** March of the year only {@link seedDays} writes in. */
  const window = on("date", "BETWEEN", "2102-03-01", "2102-03-31");

  /** Answers a recorded request with the reads it takes now. */
  async function answerRequest(
    name: string,
    variables: Record<string, unknown>,
    read: (
      document: string,
      variables: Record<string, unknown>,
    ) => Promise<GraphqlResponse>,
  ): Promise<unknown> {
    if (!name.startsWith("attributes ")) {
      return answerAsRecorded(variables, async (asked) =>
        read(CALENDAR_EVENTS, asked),
      );
    }

    const body = await read(ATTRIBUTES, {
      filtering: toFiltering((variables as { filtering?: unknown }).filtering),
    });

    return body.errors ?? body.data;
  }

  /** The groups a grouped read answers. */
  async function readGroups(
    variables: Record<string, unknown>,
  ): Promise<GroupAnswer[]> {
    const body = await application.query(CALENDAR_EVENTS, variables);

    return groupsSchema.parse(body.data).calendarEvents.groupPage.nodes;
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    attributes = await seedComparison(application.database);
    const catalog = await application.query("{ metrics { metrics { slug } } }");
    const { metrics } = (
      catalog.data as { metrics: { metrics: { slug: string }[] } }
    ).metrics;
    requests = [
      ...listCalendarEventsRequests(metrics.map(({ slug }) => slug)),
      ...listGroupRequests(),
      ...listAttributesRequests(),
    ];
  }, DATABASE_TIMEOUT_MILLISECONDS * 3);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("covers the time of nested events once", async () => {
    expect.hasAssertions();

    const body = await application.query(CALENDAR_EVENTS, {
      metrics: ["covered-duration"],
      query: query({
        filtering: {
          root: on("date", "BETWEEN", "2100-01-01", "2100-01-01"),
        },
      }),
    });

    expect(body.data?.["calendarEvents"]).toMatchObject({
      groupPage: { nodes: [{ values: [{ value: 600 }] }] },
    });
  });

  // Mars and Moon share events, and no body holds any in 1700.
  it.each<[string, Record<string, unknown>, string[][], string[]?]>([
    [
      "groups, each metric of theirs over its own days",
      { grouping: { facets: ["body", "month"] } },
      [["body/body-mars"], ["body/body-moon"], ["body/other"]],
      ["events", "covered-percent", "covered-duration", "average-duration"],
    ],
    [
      "groups of time keys, one with nothing",
      {
        grouping: { facets: ["month", "body", "sign"] },
        selecting: { attributes: ["start", "harmonic"] },
        sorting: { facets: [{ field: "harmonic", order: "DESCENDING" }] },
      },
      [["month/month-2026-03"], ["month/month-1700-01"], ["month/other"]],
      ["events", "covered-percent", "unique-attributes"],
    ],
    [
      "a second page, past the last of some",
      {
        grouping: { facets: ["body", "month"] },
        pagination: { page: 3, size: 5 },
        sorting: { facets: [{ field: "events", order: "DESCENDING" }] },
      },
      [["body/body-moon"], ["body/other"], ["body/body-mars"]],
    ],
    [
      "events two levels deep",
      {
        grouping: { facets: ["body", "year"] },
        pagination: { page: 1, size: 800 },
      },
      [
        ["body/body-mars", "year/year-2026"],
        ["body/body-moon", "year/year-2026"],
        ["body/body-moon", "year/year-1700"],
        ["body/other", "year/year-1999"],
      ],
    ],
    [
      "a second page of events, sorted",
      {
        filtering: { root: on("hour", "BETWEEN", "0", "20") },
        grouping: { facets: ["body"] },
        pagination: { page: 2, size: 7 },
        selecting: { attributes: ["name", "body"] },
        sorting: { facets: [{ field: "body", order: "DESCENDING" }] },
      },
      [["body/body-mars"], ["body/body-moon"], ["body/other"]],
    ],
    [
      "whole sets, one of no event",
      {
        filtering: { root: on("date", "BETWEEN", "2026-01-01", "2026-06-30") },
        grouping: { facets: ["month"] },
      },
      [["month/month-2026-03"], ["month/month-1700-01"]],
      ["events", "covered-percent", "average-duration", "unique-attributes"],
    ],
    [
      "whole sets over their own days",
      { grouping: { facets: ["end-month"] } },
      [["end-month/end-month-2026-03"], ["end-month/end-month-1700-01"]],
      ["events", "covered-percent", "first-start"],
    ],
  ])(
    "answers the paths of %s as each alone, in one statement",
    async (_name, parts, paths, metrics) => {
      expect.hasAssertions();

      const alone = await Promise.all(
        paths.map(async (path) =>
          application.query(CALENDAR_EVENTS, {
            metrics,
            query: query({ ...parts, path }),
          }),
        ),
      );
      const statements = vi.spyOn(
        application.database.module.get(EventsService, { strict: false }),
        "query",
      );
      const together = await application.query(CALENDAR_EVENTS_BY_PATH, {
        metrics,
        paths,
        query: query(parts),
      });

      expect(statements).toHaveBeenCalledTimes(1);

      statements.mockRestore();

      expect(alone[0]?.errors).toBeUndefined();
      expect(together.errors).toBeUndefined();
      expect(together.data?.["calendarEventsByPath"]).toStrictEqual(
        alone.map(({ data }) => data?.["calendarEvents"]),
      );
    },
  );

  it("refuses paths no one statement answers", async () => {
    expect.hasAssertions();

    const refuse = async (
      paths: string[][],
      parts: Record<string, unknown> = {},
    ): Promise<unknown> => {
      const body = await application.query(CALENDAR_EVENTS_BY_PATH, {
        paths,
        query: query({ grouping: { facets: ["body", "month"] }, ...parts }),
      });

      return body.errors?.[0]?.message;
    };

    await expect(refuse([])).resolves.toMatch(/1 to 32 paths/u);
    await expect(refuse([["body/other"], []])).resolves.toMatch(
      /equally deep/u,
    );
    await expect(refuse([["body/other"], ["body/other"]])).resolves.toMatch(
      /must differ/u,
    );
    await expect(refuse([[]], { path: [] })).resolves.toMatch(/not both/u);
    await expect(refuse([["month/other"]])).resolves.toMatch(
      /not a heading of facet 1/u,
    );
  });

  it("refuses a day the calendar has none of", async () => {
    expect.hasAssertions();

    const body = await application.query(CALENDAR_EVENTS, {
      metrics: ["events"],
      query: query({
        filtering: { root: on("date", "BETWEEN", "2026-02-30", "2026-13-01") },
      }),
    });

    expect(body.errors).toStrictEqual([
      { message: "BETWEEN's values must be all numbers or all calendar days." },
    ]);
  });

  it("answers every request as the in-memory code did, one statement a read and no names", async () => {
    expect.hasAssertions();

    const events = application.database.module.get(EventsService, {
      strict: false,
    });
    const statements = new Map<string, number>();
    const run = events.query.bind(events);
    const spy = vi
      .spyOn(events, "query")
      .mockImplementation(
        async <Row extends object>(asked: EventsStatement) => {
          const read = CURRENT_READ.getStore() ?? "";
          statements.set(read, (statements.get(read) ?? 0) + 1);

          return run<Row>(asked);
        },
      );
    // Only a read of a column of every event, such as its name, builds one.
    const columnReads = vi.spyOn(
      application.database.repository(CalendarEvent),
      "createQueryBuilder",
    );
    const stored = await application.database.repository(Attribute).find();
    // The start and end rows are no stored attribute, nor is their heading.
    const keys = new Map(
      ["root_event", ...stored.map(({ key }) => key)].map((key) => [
        toExternalKey(key),
        key,
      ]),
    );
    const reads = new Map<string, Promise<GraphqlResponse>>();
    // Many requests share a read, which is sent once.
    const read = async (
      document: string,
      variables: Record<string, unknown>,
    ): Promise<GraphqlResponse> => {
      const asked = JSON.stringify([document, variables]);
      const sent =
        reads.get(asked) ??
        application.query(document, variables, `read ${reads.size}`);
      reads.set(asked, sent);

      return sent;
    };
    const restoreQueries = allowAnalyticalQueries(QUERIES_AT_ONCE);
    let answered: [name: string, answer: string][];

    try {
      answered = await Promise.all(
        requests.map(async ([name, variables]) => {
          const answer = await answerRequest(name, variables, read);

          return [name, JSON.stringify(toRecordedKeys(answer, keys), round)];
        }),
      );
    } finally {
      restoreQueries();
      spy.mockRestore();
    }

    const digests = Object.fromEntries(
      answered.map(([name, answer]) => [
        name,
        // A number, which the spell check passes over.
        createHash("sha256").update(answer).digest().readUIntBE(0, 6),
      ]),
    );

    if (process.env["RECORD_ANSWERS"] !== undefined) {
      const answers = Object.fromEntries(
        answered.map(([name, answer]) => [name, JSON.parse(answer)]),
      );
      await mkdir(new URL(".", RECORDED), { recursive: true });
      await writeFile(RECORDED, JSON.stringify({ answers, digests }));
    }

    const bodies = await Promise.all(reads.values());
    const counts = bodies.flatMap(({ errors }, index) =>
      errors === undefined ? [statements.get(`read ${index}`)] : [],
    );

    expect(digests).toStrictEqual(JSON.parse(await readFile(ANSWERS, "utf8")));
    expect(columnReads).not.toHaveBeenCalled();
    expect(counts.length).toBeGreaterThan(200);
    expect(counts.filter((count) => count !== 1)).toStrictEqual([]);
  });

  it("sorts by the name the last ingest read, not a later rename", async () => {
    expect.hasAssertions();

    const events = application.database.repository(CalendarEvent);
    const read = async (): Promise<string[]> => {
      const body = await application.query(CALENDAR_EVENTS, {
        query: query({
          sorting: { facets: [{ field: "name", order: "ASCENDING" }] },
        }),
      });

      return eventsSchema
        .parse(body.data)
        .calendarEvents.eventPage.nodes.map(({ start }) => start);
    };
    const before = await read();
    const { id, name } = await events.findOneByOrFail({
      name: "Mars Retrograde",
    });

    await events.update({ id }, { name: "zz renamed" });
    const after = await read();
    await events.update({ id }, { name });

    expect(after).toStrictEqual(before);
  });

  // Its events sit in their own year, so no answer above reads them.
  it.each(["body", "simple-aspect", "month", "end-month"])(
    "counts the days of each %s group by grouping by day too, as opening it does",
    async (facet) => {
      expect.hasAssertions();

      seeded ??= seedDays(application.database, attributes);
      await seeded;

      const read = async (
        grouping: string[],
        path: string[] = [],
      ): Promise<GroupAnswer[]> =>
        readGroups({
          metrics: ["events"],
          query: query({
            filtering: { root: window },
            grouping: { facets: grouping },
            path,
          }),
        });

      const groups = await read([facet]);
      const pairs = await read([facet, "day"]);

      expect(groups.length).toBeGreaterThan(0);

      for (const { facets: heading } of groups) {
        const key = heading[0]?.key ?? null;
        const opened = await read(
          [facet, "day"],
          [`${facet}/${key ?? "other"}`],
        );

        expect(
          pairs
            .filter((pair) => pair.facets[0]?.key === key)
            .map((pair) => [pair.facets[1]?.key, pair.values]),
        ).toStrictEqual(opened.map((day) => [day.facets[0]?.key, day.values]));
      }
    },
  );
});
