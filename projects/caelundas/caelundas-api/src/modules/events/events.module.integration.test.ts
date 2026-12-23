import { execFile } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import {
  DAY_TAGS,
  dayCountsRequest,
  groupsRequest,
  seedMonthView,
} from "../../../testing/comparison/month-view";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startEventsApplication,
} from "../../../testing/events-application";

import type { RecordedRequest } from "../../../testing/comparison/month-view";
import type {
  EventsApplication,
  GraphqlResponse,
} from "../../../testing/events-application";

/** The production pod's memory limit, which the container gets with no swap. */
const POD_MEMORY_BYTES = 1024 ** 3;

/**
 * Enough events that the reads before the fix (db0ddbb2d) ran out of memory: at
 * 350,000 and above, and 3 of 3 runs at 400,000.
 */
const EVENTS = 400_000;

/** A group of a calendar events answer. */
const groupSchema = z.object({
  key: z.string().nullable(),
  values: z.array(z.object({ metric: z.string(), value: z.number() })),
});

/** One alias of an answer, as far as the counts go. */
const resultSchema = z.object({
  groupPage: z.object({ nodes: z.array(groupSchema) }),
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
      ).resolves.toStrictEqual([{ "duckdb.max_memory": "96MB" }]);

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
      let groups: GraphqlResponse;

      try {
        const overlapping = await Promise.all(
          [1, 2, 3].map(async () => send(dayCountsRequest())),
        );
        dayCounts = await send(dayCountsRequest());
        groups = await send(groupsRequest({ days: true }));
        answers = [...overlapping, dayCounts, groups];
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
      const { c0 } = z.object({ c0: resultSchema }).parse(groups.data);

      for (const [index, tag] of DAY_TAGS.entries()) {
        const expected = aliases[`c${index}`]?.groupPage.nodes.map((day) => ({
          metric: `day:${String(day.key).slice("during_day_".length).replaceAll("_", "-")}`,
          value: day.values[0]?.value,
        }));

        expect(expected?.length).toBeGreaterThan(0);
        expect(
          c0.groupPage.nodes
            .find(({ key }) => key === tag)
            ?.values.filter(({ metric }) => metric.startsWith("day:")),
        ).toStrictEqual(expected);
      }
    },
    DATABASE_TIMEOUT_MILLISECONDS * 4,
  );
});
