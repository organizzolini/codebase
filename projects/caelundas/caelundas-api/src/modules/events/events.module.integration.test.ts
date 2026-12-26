import { execFile } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import {
  DAY_ATTRIBUTES,
  dayCountsRequest,
  monthViewRequests,
  seedMonthView,
} from "../../../testing/comparison/month-view";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startEventsApplication,
} from "../../../testing/events-application";
import { toExternalKey } from "../attributes/attributes.utilities";

import type { RecordedRequest } from "../../../testing/comparison/month-view";
import type {
  EventsApplication,
  GraphqlResponse,
} from "../../../testing/events-application";

/** The production pod's memory limit, which the container gets with no swap. */
const POD_MEMORY_BYTES = 3 * 1024 ** 3;

/** Before db0ddbb2d, at 1 GB: out of memory from 350,000 events, 3/3 at 400,000. */
const EVENTS = 400_000;

/** A group of a calendar events answer. */
const groupSchema = z.object({
  levels: z.array(z.object({ key: z.string().nullable() })),
  values: z.array(z.object({ field: z.string(), value: z.number() })),
});

/** One alias of an answer, as far as the counts go. */
const resultSchema = z.object({
  groupPage: z.object({
    nodes: z.array(groupSchema),
    pageInfo: z.object({ count: z.number(), page: z.number() }),
  }),
});

/** Runs one Docker command, resolving with all it printed. */
async function runDocker(args: readonly string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(
      "docker",
      args,
      // The server's whole log.
      { maxBuffer: 64 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          reject(new Error("Docker failed", { cause: error }));
        } else {
          resolve(stdout + stderr);
        }
      },
    );
  });
}

describe("the recorded Aspects month view", () => {
  let application: EventsApplication;
  /** A connection of its own, as the liveness probe has. */
  let probe: DataSource;

  beforeAll(async () => {
    application = await startEventsApplication({
      memoryBytes: POD_MEMORY_BYTES,
    });
    await seedMonthView(application.database, EVENTS);
    probe = await new DataSource(
      application.database.dataSource.options,
    ).initialize();
  }, DATABASE_TIMEOUT_MILLISECONDS * 3);

  afterAll(async () => {
    await probe.destroy();
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  async function send(request: RecordedRequest): Promise<GraphqlResponse> {
    return application.query(request.document, request.variables);
  }

  /** Runs a Docker command on the database's container. */
  async function docker(...args: string[]): Promise<string> {
    return runDocker([...args, application.database.container.id]);
  }

  /** What would show that the server or a backend died. */
  async function readHealth(): Promise<Record<string, unknown>> {
    const [server] = await probe.query<{ started: Date }[]>(
      "select pg_postmaster_start_time() as started",
    );
    const memory = await runDocker([
      "exec",
      application.database.container.id,
      "cat",
      "/sys/fs/cgroup/memory.events",
    ]);
    const logs = await docker("logs");
    const status = await docker(
      "inspect",
      "--format",
      "{{.State.OOMKilled}} {{.State.Running}}",
    );

    return {
      killed: /^oom_kill (\d+)$/m.exec(memory)?.[1],
      signals: logs.match(/.*was terminated by signal.*/g) ?? [],
      started: server?.started,
      state: status.trim(),
    };
  }

  it(
    "answers it over and over without Postgres dying, its days matching",
    async () => {
      expect.hasAssertions();

      const limits = await docker(
        "inspect",
        "--format",
        "{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}",
      );

      expect(limits.trim()).toBe(`${POD_MEMORY_BYTES} ${POD_MEMORY_BYTES}`);
      // The shipped cap on each query's memory.
      await expect(
        probe.query("show duckdb.max_memory"),
      ).resolves.toStrictEqual([{ "duckdb.max_memory": "384MB" }]);

      const before = await readHealth();
      const failures: unknown[] = [];
      const answering = new AbortController();
      let probes = 0;
      const probing = (async (): Promise<void> => {
        while (!answering.signal.aborted) {
          try {
            await probe.query("select 1");
            probes += 1;
          } catch (error) {
            failures.push(error);
          }

          await sleep(100);
        }
      })();
      let dayCounts: GraphqlResponse;
      let answers: GraphqlResponse[];
      let view: GraphqlResponse[];

      try {
        const overlapping = await Promise.all(
          [1, 2, 3].map(async () => send(dayCountsRequest())),
        );
        dayCounts = await send(dayCountsRequest());
        view = await Promise.all(
          monthViewRequests().map(async (request) => send(request)),
        );
        answers = [...overlapping, dayCounts, ...view];
      } finally {
        answering.abort();
        await probing;
      }

      expect(answers.flatMap(({ errors }) => errors ?? [])).toStrictEqual([]);
      expect(failures).toStrictEqual([]);
      expect(probes).toBeGreaterThan(0);
      await expect(readHealth()).resolves.toStrictEqual(before);
      expect(before).toMatchObject({
        killed: "0",
        signals: [],
        state: "false true",
      });

      const aliases = z.record(z.string(), resultSchema).parse(dayCounts.data);
      // Each attribute's groups by day, after the groups themselves.
      const pages = view
        .slice(3, 6)
        .map(
          ({ data }) => z.object({ c0: resultSchema }).parse(data).c0.groupPage,
        );
      const pairs = pages.flatMap(({ nodes }) => nodes);

      expect(pages.map(({ pageInfo }) => pageInfo)).toStrictEqual([
        { count: 1, page: 1 },
        { count: 1, page: 1 },
        { count: 1, page: 1 },
      ]);

      for (const [index, attribute] of DAY_ATTRIBUTES.entries()) {
        const expected = aliases[`c${index}`]?.groupPage.nodes.map((day) => [
          day.levels[0]?.key,
          day.values[0]?.value,
        ]);

        expect(expected?.length).toBeGreaterThan(0);
        expect(
          pairs
            .filter(({ levels }) => levels[0]?.key === toExternalKey(attribute))
            .map(({ levels, values }) => [levels[1]?.key, values[0]?.value])
            .toSorted(([left], [right]) =>
              String(left).localeCompare(String(right)),
            ),
        ).toStrictEqual(expected);
      }
    },
    DATABASE_TIMEOUT_MILLISECONDS * 4,
  );
});
