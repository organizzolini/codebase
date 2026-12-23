import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { CalendarEvent } from "@codebase/caelundas-db";

import {
  seedComparison,
  seedDays,
  seedDiamond,
} from "../../../../../../../testing/comparison/fixture";
import { listGroupRequests } from "../../../../../../../testing/comparison/group-requests";
import {
  listCalendarEventsRequests,
  listTagsRequests,
  toVariables,
} from "../../../../../../../testing/comparison/requests";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startEventsApplication,
} from "../../../../../../../testing/events-application";
import { EventsService } from "../../../../events.service";

import { CalendarEventsReadService } from "./calendar-events-read.service";

import type { ComparisonRequest } from "../../../../../../../testing/comparison/requests";
import type { EventsApplication } from "../../../../../../../testing/events-application";

/**
 * A digest of every answer, recorded from the in-memory implementation at
 * `a6a7c71ecf`, with its covered-duration fix for nested events, and every read
 * in the dataset's most common zone.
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
  query ($filtering: [FilterItemInput!], $grouping: [[String!]!], $sorting: [SortLevelInput!], $selection: [SelectionItemInput!], $pagination: PaginationInput) {
    calendarEvents(filtering: $filtering, grouping: $grouping, sorting: $sorting, selection: $selection, pagination: $pagination) {
      timezone
      values { metric value previous }
      groupPage { totalCount pageInfo { count limit: size page } nodes { key label values { metric value previous } } }
      eventPage { totalCount pageInfo { count limit: size page } nodes { name start end durationMinutes startLocalDay startLocalHour note timezone tags { id name path depth slug } } }
    }
  }
`;

const TAGS = `
  query ($filtering: [FilterItemInput!]) {
    tags(filtering: $filtering) { id name slug values { id name path count depth } }
  }
`;

/** The groups of a grouped answer. */
const groupsSchema = z.object({
  calendarEvents: z.object({
    groupPage: z.object({
      nodes: z.array(
        z.object({
          key: z.string().nullable(),
          values: z.array(
            z.object({
              metric: z.string(),
              previous: z.number().nullable(),
              value: z.number(),
            }),
          ),
        }),
      ),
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

/** What a request's selection asks beside its page. */
const askedSchema = z.object({
  grouping: z.array(z.unknown()).optional(),
  selection: z
    .array(
      z.object({
        days: z.boolean().optional(),
        metric: z.string().optional(),
        span: z.unknown().optional(),
      }),
    )
    .default([]),
});

/**
 * The statements a calendarEvents request reads: the zone, the page, the whole
 * set's values, and each group's days and spans.
 */
function countStatements(variables: Record<string, unknown>): number {
  const { grouping, selection } = askedSchema.parse(variables);
  const spans = selection.filter(({ span }) => span !== undefined).length;
  const sides = spans + Number(selection.some(({ days }) => days === true));
  const whole = Number(selection.some(({ metric }) => metric !== undefined));

  return 2 + whole + (grouping === undefined ? 0 : sides);
}

/** Rounds every number, so floating sums compare equal. */
function round(_key: string, value: unknown): unknown {
  // Nudged off the halves, which float sums fall on either side of.
  return typeof value === "number"
    ? Math.round(value * 1e4 + 1e-3) / 1e4
    : value;
}

/**
 * calendarEvents and tags over the analytical tables answer as the in-memory
 * code did over Postgres, for windows from a month to a century.
 */
describe(CalendarEventsReadService, { timeout: 600_000 }, () => {
  let application: EventsApplication;
  let requests: (ComparisonRequest & { document?: string })[];
  let tags: Awaited<ReturnType<typeof seedComparison>>;

  /** March of the year only {@link seedDays} writes in. */
  const window = {
    field: "date",
    operator: "BETWEEN",
    values: ["2102-03-01", "2102-03-31"],
  };

  /** The groups a grouped read answers. */
  async function readGroups(
    variables: Record<string, unknown>,
  ): Promise<GroupAnswer[]> {
    const body = await application.query(CALENDAR_EVENTS, variables);

    return groupsSchema.parse(body.data).calendarEvents.groupPage.nodes;
  }

  /** The day counts of the events meeting `filtering`, grouped by day. */
  async function countDays(filtering: unknown[]): Promise<unknown[]> {
    const days = await readGroups({
      filtering,
      grouping: [["during_day"]],
      selection: [{ metric: "events" }],
    });

    return days.map((day) => ({
      metric: `day:${String(day.key).slice("during_day_".length).replaceAll("_", "-")}`,
      previous: null,
      value: day.values[0]?.value,
    }));
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    tags = await seedComparison(application.database);
    const catalog = await application.query("{ metrics { metrics { slug } } }");
    const { metrics } = (
      catalog.data as { metrics: { metrics: { slug: string }[] } }
    ).metrics;
    requests = [
      ...listCalendarEventsRequests(metrics.map(({ slug }) => slug)),
      ...listGroupRequests(),
      ...listTagsRequests(),
    ];
  }, DATABASE_TIMEOUT_MILLISECONDS * 3);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("covers the time of nested events once", async () => {
    expect.hasAssertions();

    const body = await application.query(CALENDAR_EVENTS, {
      filtering: [
        {
          field: "date",
          operator: "BETWEEN",
          values: ["2100-01-01", "2100-01-01"],
        },
      ],
      selection: [{ metric: "covered-duration" }],
    });

    expect(body.data?.["calendarEvents"]).toMatchObject({
      values: [{ value: 600 }],
    });
  });

  it("orders an impossible day among real days, as text", async () => {
    expect.hasAssertions();

    const outside = async (values: string[]): Promise<unknown> => {
      const body = await application.query(CALENDAR_EVENTS, {
        filtering: [{ field: "date", operator: "NOT_BETWEEN", values }],
        selection: [{ metric: "events" }],
      });

      return body.errors ?? body.data?.["calendarEvents"];
    };

    await expect(outside(["2026-02-30", "2026-13-01"])).resolves.toStrictEqual(
      await outside(["2026-03-01", "2026-12-31"]),
    );
  });

  it("answers every request as the in-memory code did, a statement an input and no names", async () => {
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

    for (const [name, variables] of requests) {
      statements.mockClear();
      const body = await application.query(
        name.startsWith("tags ") ? TAGS : CALENDAR_EVENTS,
        toVariables(variables),
      );
      const answer = JSON.stringify(body.errors ?? body.data, round);
      answers[name] = JSON.parse(answer);
      // A number, which the spell check passes over.
      digests[name] = createHash("sha256")
        .update(answer)
        .digest()
        .readUIntBE(0, 6);

      if (body.errors === undefined) {
        const expected = name.startsWith("tags ")
          ? 1
          : countStatements(variables);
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
        pagination: { size: 1000 },
        sorting: [{ field: "name", order: "ASCENDING" }],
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
  it("counts each group's days as opening the group by during_day does", async () => {
    expect.hasAssertions();

    await seedDays(application.database, tags);

    for (const level of [["planet"], ["planet", "aspect"]]) {
      const groups = await readGroups({
        filtering: [window],
        grouping: [level],
        selection: [{ days: true }],
      });
      const entries = groups.flatMap(({ key }) => (key === null ? [] : [key]));

      // Every level's groups and its Other one.
      expect(groups.map(({ key }) => key)).toContain(null);
      expect(entries).toHaveLength(2);

      for (const { key, values } of groups) {
        expect(values.length).toBeGreaterThan(0);
        expect(values).toStrictEqual(
          await countDays([
            window,
            {
              negated: key === null,
              operator: "IS_ANY_OF",
              values: key === null ? level : [key],
            },
          ]),
        );
      }
    }
  });

  // Reads the events the test above seeds.
  it.each(["month", "weekday", "during_week", "during_month"])(
    "counts each %s group's days as opening the group does",
    async (period) => {
      expect.hasAssertions();

      const groups = await readGroups({
        filtering: [window],
        grouping: [[period]],
        selection: [{ days: true }],
      });

      expect(groups.length).toBeGreaterThan(0);

      for (const { key, values } of groups) {
        expect(values.length).toBeGreaterThan(0);
        expect(values).toStrictEqual(
          await countDays([window, { operator: "IS_ANY_OF", values: [key] }]),
        );
      }
    },
  );

  // Last: its events would change the answers above.
  it("counts every path to a tag beneath two parents", async () => {
    expect.hasAssertions();

    await seedDiamond(application.database);
    const body = await application.query(CALENDAR_EVENTS, {
      filtering: [
        {
          field: "date",
          operator: "BETWEEN",
          values: ["2101-01-01", "2101-01-01"],
        },
      ],
      grouping: [["year"]],
      selection: [{ tag: "diamond" }],
    });

    // Diamond / Left / Point and Diamond / Right / Point.
    expect(body.data?.["calendarEvents"]).toMatchObject({
      groupPage: { nodes: [{ values: [{ value: 2 }] }] },
    });
  });
});
