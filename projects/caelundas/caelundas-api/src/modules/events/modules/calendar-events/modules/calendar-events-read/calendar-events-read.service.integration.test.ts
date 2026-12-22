import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  seedComparison,
  seedDiamond,
} from "../../../../../../../testing/comparison/fixture";
import {
  listCalendarEventsRequests,
  listTagsRequests,
} from "../../../../../../../testing/comparison/requests";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startEventsApplication,
} from "../../../../../../../testing/events-application";

import { CalendarEventsReadService } from "./calendar-events-read.service";

import type { ComparisonRequest } from "../../../../../../../testing/comparison/requests";
import type { EventsApplication } from "../../../../../../../testing/events-application";

/**
 * A digest of every answer, recorded from the in-memory implementation this
 * one replaced, after its covered-duration fix for nested events.
 * `RECORD_ANSWERS=<file>` writes the answers.
 */
const ANSWERS = new URL(
  "../../../../../../../testing/comparison/answers.json",
  import.meta.url,
);

const CALENDAR_EVENTS = `
  query ($filtering: [FilterItemInput!], $grouping: [[String!]!], $sorting: [SortLevelInput!], $selection: [SelectionItemInput!], $pagination: PaginationInput) {
    calendarEvents(filtering: $filtering, grouping: $grouping, sorting: $sorting, selection: $selection, pagination: $pagination) {
      timezone
      values { metric value previous }
      groupPage { totalCount pageInfo { count limit page } nodes { key label values { metric value previous } } }
      eventPage { totalCount pageInfo { count limit page } nodes { name start end durationMinutes startLocalDay startLocalHour note timezone tags { id name path depth slug } } }
    }
  }
`;

const TAGS = `
  query ($filtering: [FilterItemInput!]) {
    tags(filtering: $filtering) { id name slug values { id name path count depth } }
  }
`;

/**
 * This test compares answers, not memory: a century by sign sits at the edge
 * of the 24MB cap, and runs out under a loaded machine. New sessions get more.
 */
async function raiseMemoryCap({
  database: { container, dataSource },
}: EventsApplication): Promise<void> {
  // Only the superuser may set it.
  const admin = new DataSource({ type: "postgres", ...container.admin });
  await admin.initialize();
  await admin.query(
    `alter database "${container.connection.database}" set duckdb.max_memory = '64MB'`,
  );
  await admin.destroy();
  // The pool's open sessions keep the old cap.
  await dataSource.destroy();
  await dataSource.initialize();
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

  beforeAll(async () => {
    application = await startEventsApplication();
    await seedComparison(application.database);
    await raiseMemoryCap(application);
    const catalog = await application.query("{ metrics { metrics { slug } } }");
    const { metrics } = (
      catalog.data as { metrics: { metrics: { slug: string }[] } }
    ).metrics;
    requests = [
      ...listCalendarEventsRequests(metrics.map(({ slug }) => slug)),
      ...listTagsRequests(),
    ];
  }, DATABASE_TIMEOUT_MILLISECONDS * 3);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("runs its queries under the raised cap", async () => {
    expect.hasAssertions();

    await expect(
      application.database.dataSource.query(
        "select current_setting('duckdb.max_memory') as cap",
      ),
    ).resolves.toStrictEqual([{ cap: "64MB" }]);
  });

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

  it("answers every request as the in-memory code did", async () => {
    expect.hasAssertions();

    const digests: Record<string, number> = {};
    const answers: Record<string, unknown> = {};

    for (const [name, variables] of requests) {
      const body = await application.query(
        name.startsWith("tags ") ? TAGS : CALENDAR_EVENTS,
        variables,
      );
      const answer = JSON.stringify(body.errors ?? body.data, round);
      answers[name] = JSON.parse(answer);
      // A number, which the spell check passes over.
      digests[name] = createHash("sha256")
        .update(answer)
        .digest()
        .readUIntBE(0, 6);
    }

    const record = process.env["RECORD_ANSWERS"];

    if (record !== undefined) {
      await writeFile(record, JSON.stringify({ answers, digests }));
    }

    expect(digests).toStrictEqual(JSON.parse(await readFile(ANSWERS, "utf8")));
  });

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
