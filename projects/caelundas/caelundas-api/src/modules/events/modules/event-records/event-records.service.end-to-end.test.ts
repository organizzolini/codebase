import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { CalendarEvent, type Tag } from "@codebase/caelundas-db";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startEventsApplication,
} from "../../../../../testing/events-application";
import { tagRepository } from "../../../../../testing/tags/tag-repository";

import type { EventsApplication } from "../../../../../testing/events-application";
import type { ChildProcess } from "node:child_process";
import type { AddressInfo } from "node:net";

const PROJECT_ROOT = path.resolve(import.meta.dirname, "../../../../..");

/** The heap Node gives itself in the pod's 384Mi memory limit. */
const POD_HEAP_MEGABYTES = 268;

/** About as many events as production holds for one year. */
const YEAR_OF_EVENTS = 53_000;

/** Links each event to six tags, as production does on average. */
const TAG_ROOTS = 6;

/** Tags under each root; each root steps through its tags at its own pace, giving many distinct sets. */
const TAGS_PER_ROOT = 12;

const YEAR_RULE = {
  field: "date",
  operator: "BETWEEN",
  values: ["2026-01-01", "2026-12-31"],
};

/** A TCP port nothing listens on. */
async function findFreePort(): Promise<number> {
  const server = createServer().listen(0, "127.0.0.1");

  await once(server, "listening");

  const { port } = server.address() as AddressInfo;

  server.close();
  await once(server, "close");

  return port;
}

/** Fills 2026 with events, three at each start so batches split some, and their tags, in SQL because there are so many. */
async function seedYear(application: EventsApplication): Promise<Tag[]> {
  const { database } = application;
  const tags = tagRepository(database.dataSource);
  const leaves: Tag[] = [];

  for (let root = 0; root < TAG_ROOTS; root += 1) {
    const parent = await tags.save(
      tags.create({ name: `Root ${root}`, slug: `root-${root}` }),
    );

    for (let leaf = 0; leaf < TAGS_PER_ROOT; leaf += 1) {
      leaves.push(
        await tags.save(
          tags.create({
            name: `Leaf ${root} ${leaf}`,
            parent,
            slug: `leaf-${root}-${leaf}`,
          }),
        ),
      );
    }
  }

  const events = database.repository(CalendarEvent);

  await events.query(
    `insert into calendar_events (name, note, start, "end", latitude, longitude, timezone)
    select 'Event ' || step, 'Event ' || step || ' description', instant, instant + interval '90 minutes', 40.7128, -74.006, 'America/New_York'
    from generate_series(0, $1::int - 1) step,
    lateral (select timestamptz '2026-01-01T12:00:00Z' + step / 3 * 3 * (interval '364 days' / $1::int) as instant) at`,
    [YEAR_OF_EVENTS],
  );
  await events.query(
    `insert into calendar_event_tags (calendar_event_id, tag_id)
    select event.id, ($1::uuid[])[root * $2::int + 1 + (event.step / (root * root + 1)) % $2::int]
    from (select id, substring(name from 7)::int as step from calendar_events) event,
    generate_series(0, $3::int - 1) root`,
    [leaves.map(({ id }) => id), TAGS_PER_ROOT, TAG_ROOTS],
  );

  return leaves;
}

describe("event-records memory", () => {
  let application: EventsApplication | undefined;
  let endpoint: string;
  let leaves: Tag[];
  let server: ChildProcess | undefined;

  /** Asks the server process, which answers only while its heap holds. */
  async function query(variables: Record<string, unknown>): Promise<unknown> {
    const response = await fetch(endpoint, {
      body: JSON.stringify({
        query: `query ($filtering: [FilterItemInput!], $grouping: [[String!]!]) {
          calendarEvents(filtering: $filtering, grouping: $grouping) {
            eventPage { totalCount }
            groupPage { totalCount }
          }
        }`,
        variables,
      }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });

    return response.json();
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    leaves = await seedYear(application);

    const port = await findFreePort();

    endpoint = `http://127.0.0.1:${port}/graphql`;
    server = spawn(
      process.execPath,
      [
        `--max-old-space-size=${POD_HEAP_MEGABYTES}`,
        "--import",
        "@swc-node/register/esm-register",
        "src/caelundas-api.ts",
      ],
      {
        cwd: PROJECT_ROOT,
        env: {
          ...process.env,
          ...application.database.container.environment,
          CAELUNDAS_API_LIGHTSHIP_PORT: String(await findFreePort()),
          CAELUNDAS_API_PORT: String(port),
          SWC_NODE_PROJECT: "configuration/tsconfig.json",
        },
        stdio: ["ignore", "ignore", "inherit"],
      },
    );

    while (
      !(await fetch(endpoint).then(
        () => true,
        () => false,
      ))
    ) {
      if (server.exitCode !== null || server.signalCode !== null) {
        throw new Error("The server exited before it answered.");
      }

      await delay(200);
    }
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    server?.kill("SIGKILL");
    await application?.stop();
  });

  it("answers a year of events filtered by tag within the pod's heap", async () => {
    expect.hasAssertions();

    await expect(
      query({
        filtering: [
          YEAR_RULE,
          { operator: "IS_ANY_OF", values: [leaves[0]?.key] },
        ],
      }),
    ).resolves.toStrictEqual({
      data: {
        calendarEvents: {
          eventPage: { totalCount: Math.ceil(YEAR_OF_EVENTS / TAGS_PER_ROOT) },
          groupPage: null,
        },
      },
    });
    expect(server?.exitCode).toBeNull();
    expect(server?.signalCode).toBeNull();
  }, 60_000);

  it("reads every event once across batches", async () => {
    expect.hasAssertions();

    await expect(query({ filtering: [YEAR_RULE] })).resolves.toStrictEqual({
      data: {
        calendarEvents: {
          eventPage: { totalCount: YEAR_OF_EVENTS },
          groupPage: null,
        },
      },
    });
  }, 60_000);

  it("reads the hour an event ends in its own timezone", async () => {
    expect.hasAssertions();

    await expect(
      query({
        filtering: [
          { ...YEAR_RULE, values: ["2026-01-01", "2026-01-01"] },
          { operator: "IS_ANY_OF", values: ["end_hour_08"] },
        ],
      }),
    ).resolves.toStrictEqual({
      data: {
        calendarEvents: { eventPage: { totalCount: 6 }, groupPage: null },
      },
    });
  }, 60_000);

  it("answers several whole years at once, grouped by day, within the pod's heap", async () => {
    expect.hasAssertions();

    const answers = await Promise.all(
      Array.from({ length: 6 }, async () =>
        query({ filtering: [YEAR_RULE], grouping: [["day"]] }),
      ),
    );

    expect(answers).toStrictEqual(
      Array.from({ length: 6 }, () => ({
        data: {
          calendarEvents: { eventPage: null, groupPage: { totalCount: 365 } },
        },
      })),
    );
    expect(server?.exitCode).toBeNull();
    expect(server?.signalCode).toBeNull();
  }, 60_000);
});
