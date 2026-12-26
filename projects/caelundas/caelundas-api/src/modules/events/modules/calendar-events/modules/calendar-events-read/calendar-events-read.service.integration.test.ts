import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { Attribute, CalendarEvent } from "@codebase/caelundas-db";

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
      groupPage { totalCount pageInfo { count limit: size page } nodes { levels { key label } values { field value } } }
      eventPage { totalCount pageInfo { count limit: size page } nodes { name start end durationMinutes startLocalDay startLocalHour note timezone attributes { id name path depth slug } } }
    }
  }
`;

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
          levels: z.array(z.object({ key: z.string().nullable() })),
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

  /** Sends one read, noting its answer. */
  async function sendRead(
    variables: Record<string, unknown>,
    reads: GraphqlResponse[],
  ): Promise<GraphqlResponse> {
    const body = await application.query(CALENDAR_EVENTS, variables);
    reads.push(body);

    return body;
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
    const statements = vi.spyOn(events, "query");
    // Only a read of a column of every event, such as its name, builds one.
    const columnReads = vi.spyOn(
      application.database.repository(CalendarEvent),
      "createQueryBuilder",
    );
    const counts: [name: string, sent: number, expected: number][] = [];
    const digests: Record<string, number> = {};
    const answers: Record<string, unknown> = {};
    const stored = await application.database.repository(Attribute).find();
    // The start and end rows are no stored attribute, nor is their heading.
    const keys = new Map(
      ["root_event", ...stored.map(({ key }) => key)].map((key) => [
        toExternalKey(key),
        key,
      ]),
    );

    for (const [name, variables] of requests) {
      statements.mockClear();
      const reads: GraphqlResponse[] = [];
      let answered: unknown;

      if (name.startsWith("attributes ")) {
        const body = await application.query(ATTRIBUTES, {
          filtering: toFiltering(
            (variables as { filtering?: unknown }).filtering,
          ),
        });
        answered = body.errors ?? body.data;
      } else {
        answered = await answerAsRecorded(variables, async (read) =>
          sendRead(read, reads),
        );
      }

      const answer = JSON.stringify(toRecordedKeys(answered, keys), round);
      answers[name] = JSON.parse(answer);
      // A number, which the spell check passes over.
      digests[name] = createHash("sha256")
        .update(answer)
        .digest()
        .readUIntBE(0, 6);

      if (!reads.some(({ errors }) => errors !== undefined)) {
        const expected = name.startsWith("attributes ") ? 1 : reads.length;
        counts.push([name, statements.mock.calls.length, expected]);
      }
    }

    statements.mockRestore();

    if (process.env["RECORD_ANSWERS"] !== undefined) {
      await mkdir(new URL(".", RECORDED), { recursive: true });
      await writeFile(RECORDED, JSON.stringify({ answers, digests }));
    }

    expect(digests).toStrictEqual(JSON.parse(await readFile(ANSWERS, "utf8")));
    expect(columnReads).not.toHaveBeenCalled();
    expect(counts.length).toBeGreaterThan(200);
    expect(
      counts.filter(([, sent, expected]) => sent !== expected),
    ).toStrictEqual([]);
  });

  it("sorts by the name the last ingest read, not a later rename", async () => {
    expect.hasAssertions();

    const events = application.database.repository(CalendarEvent);
    const read = async (): Promise<string[]> => {
      const body = await application.query(CALENDAR_EVENTS, {
        query: query({
          sorting: { levels: [{ field: "name", order: "ASCENDING" }] },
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
    async (level) => {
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
            grouping: { levels: grouping },
            path,
          }),
        });

      const groups = await read([level]);
      const pairs = await read([level, "day"]);

      expect(groups.length).toBeGreaterThan(0);

      for (const { levels: heading } of groups) {
        const key = heading[0]?.key ?? null;
        const opened = await read(
          [level, "day"],
          [`${level}/${key ?? "other"}`],
        );

        expect(
          pairs
            .filter((pair) => pair.levels[0]?.key === key)
            .map((pair) => [pair.levels[1]?.key, pair.values]),
        ).toStrictEqual(opened.map((day) => [day.levels[0]?.key, day.values]));
      }
    },
  );
});
