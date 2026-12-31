import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClusterJobsService } from "../../cluster-jobs.service";

import { GrowVolumeService } from "./grow-volume.service";

import type { PostgresVolume } from "./grow-volume.types";
import type { LoggerService } from "@codebase/observability";
import type { ExecutionResult } from "@codebase/processes";
import type { Mocked } from "vitest";

/** One answer, or one per call in turn with the last repeating. */
type Answer = Partial<ExecutionResult> | readonly Partial<ExecutionResult>[];

const KUBECTL = "kubectl --namespace organizzolini";
const GET_CLUSTER = `${KUBECTL} get clusters.postgresql.cnpg.io/postgres --output json`;
const GET_CLAIM = `${KUBECTL} get pvc `;
const GET_BACKUPS = `${KUBECTL} get backups.postgresql.cnpg.io --output json`;
const GET_ATTACHMENTS = `${KUBECTL} get volumeattachments --output json`;
const DF = `${KUBECTL} exec postgres-1 --container postgres -- df `;
const PSQL = `${KUBECTL} exec postgres-1 --container postgres -- psql `;
const ANNOTATE = `${KUBECTL} annotate clusters.postgresql.cnpg.io/postgres --overwrite cnpg.io/hibernation`;
const WAIT = `${KUBECTL} wait`;

/** What stops Postgres, in order. */
const STOP = [
  `${ANNOTATE}=on`,
  `${WAIT} pod/postgres-1 --for=delete --timeout=10m`,
];
const DETACH = `${WAIT} volumeattachment/ours --for=delete --timeout=5m`;
const EXPAND = `${WAIT} pv/pv-1 --for=jsonpath={.spec.capacity.storage}=96Gi --timeout=15m`;
const START = [
  `${ANNOTATE}=off`,
  `${WAIT} pod/postgres-1 --for=create --timeout=10m`,
  `${WAIT} pod/postgres-1 --for=condition=Ready --timeout=10m`,
];

/** An answer with JSON on standard output. */
const json = (value: unknown): { stdout: string } => ({
  stdout: JSON.stringify(value),
});

/** What `df` prints for a filesystem of this many GiB. */
const df = (size: number): { stdout: string } => ({
  stdout: `1B-blocks\n${String(size * 1024 ** 3)}\n`,
});

/** The claim, asking for one size and having reached another. */
const claim = (
  requested: string,
  capacity: string,
): Record<string, unknown> => ({
  metadata: { name: "postgres-1" },
  spec: {
    resources: { requests: { storage: requested } },
    volumeName: "pv-1",
  },
  status: { capacity: { storage: capacity } },
});

/** An attachment of a volume to the node. */
const attachment = (name: string, volume: string): unknown => ({
  metadata: { name },
  spec: { source: { persistentVolumeName: volume } },
});

/** A healthy cluster whose volume must grow from 40 to 96 GiB. */
const CLUSTER_SCRIPT: Readonly<Record<string, Answer>> = {
  [DF]: [df(39.1), df(94.2)],
  [GET_ATTACHMENTS]: json({
    items: [attachment("ours", "pv-1"), attachment("another", "pv-2")],
  }),
  [GET_BACKUPS]: json({
    items: [{ metadata: { name: "old" }, status: { phase: "completed" } }],
  }),
  [GET_CLAIM]: json({ items: [claim("96Gi", "40Gi")] }),
  [GET_CLUSTER]: json({
    metadata: {},
    status: { phase: "Cluster in healthy state" },
  }),
  [PSQL]: { stdout: "\n" },
};

describe(GrowVolumeService, () => {
  /** Prepares a run over a scripted cluster. */
  const prepare = async (
    script: Readonly<Record<string, Answer>> = {},
    jobs: string[] = [],
  ): Promise<{
    changes: () => string[];
    check: () => PostgresVolume;
    grow: () => string;
    logger: Mocked<LoggerService>;
  }> => {
    const { fake, module } = await buildProcessesTestingModule(
      GrowVolumeService,
      {
        mocks: [ClusterJobsService],
      },
    );
    const answers = new Map(
      Object.entries({ ...CLUSTER_SCRIPT, ...script }).map(
        ([line, answer]) => [line, [answer].flat()] as const,
      ),
    );
    fake.execution.respond((command) => {
      const line = fake.execution.commandLine(command);
      const [, answer = []] =
        [...answers].find(([start]) => line.startsWith(start)) ?? [];

      return (answer.length > 1 ? answer.shift() : answer[0]) ?? {};
    });
    vi.mocked(module.get(ClusterJobsService)).listRunning.mockReturnValue(jobs);
    const logger = createMock<LoggerService>();
    const service = new GrowVolumeService(
      module.get(ClusterJobsService),
      module.get(ExecutionService),
      logger,
    );

    return {
      changes: () =>
        fake.execution.calls
          .map(({ command }) => command.join(" "))
          .filter((line) => line.startsWith(ANNOTATE) || line.startsWith(WAIT)),
      check: () => service.check(),
      grow: () => {
        const volume = service.check();
        service.grow(volume);

        return service.confirm(volume);
      },
      logger,
    };
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GrowVolumeService, {
      mocks: [ClusterJobsService, ExecutionService],
    });

    expect(instance).toBeInstanceOf(GrowVolumeService);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(GrowVolumeService, {
      mocks: [ClusterJobsService, ExecutionService],
    });
  });

  it("stops Postgres, waits for the volume to detach and expand, and starts it", async () => {
    expect.hasAssertions();

    const { changes, grow } = await prepare();

    expect(grow()).toContain("df shows 94.2 GiB, up from 39.1 GiB");
    expect(changes()).toStrictEqual([...STOP, DETACH, EXPAND, ...START]);
  });

  it("waits for no attachment when no node holds the volume", async () => {
    expect.hasAssertions();

    const { changes, grow } = await prepare({
      [GET_ATTACHMENTS]: json({ items: [] }),
    });
    grow();

    expect(changes()).toStrictEqual([...STOP, EXPAND, ...START]);
  });

  it("asks for no quiet when the volume already has the size", async () => {
    expect.hasAssertions();

    const { changes, check } = await prepare(
      {
        [DF]: df(94.2),
        [GET_CLAIM]: json({ items: [claim("96Gi", "96Gi")] }),
      },
      ["lexico/lexico-cli"],
    );

    expect(check()).toMatchObject({ capacity: 96, requested: 96 });
    expect(changes()).toStrictEqual([]);
  });

  it("grows a volume whose claim says it grew but whose filesystem did not", async () => {
    expect.hasAssertions();

    const { changes, grow } = await prepare({
      [GET_CLAIM]: json({ items: [claim("96Gi", "96Gi")] }),
    });
    grow();

    expect(changes()).toContain(`${ANNOTATE}=on`);
  });

  it("changes nothing when it only checks", async () => {
    expect.hasAssertions();

    const { changes, check } = await prepare();

    expect(check()).toMatchObject({ capacity: 40, requested: 96 });
    expect(changes()).toStrictEqual([]);
  });

  it.each([
    {
      jobs: ["lexico/lexico-cli"],
      reason: "the Job lexico/lexico-cli",
      script: {},
    },
    {
      jobs: [],
      reason: "the backup daily",
      script: {
        [GET_BACKUPS]: json({
          items: [
            { metadata: { name: "daily" }, status: { phase: "running" } },
          ],
        }),
      },
    },
    {
      jobs: [],
      reason: "the backup new",
      script: {
        [GET_BACKUPS]: json({ items: [{ metadata: { name: "new" } }] }),
      },
    },
    {
      jobs: [],
      reason: "the transactions of lexico_username in lexico_production",
      script: {
        [PSQL]: {
          stdout: "lexico_username in lexico_production for 00:05:00\n",
        },
      },
    },
  ])("refuses to stop $reason", async ({ jobs, reason, script }) => {
    expect.hasAssertions();

    const { changes, grow } = await prepare(script, jobs);

    expect(() => grow()).toThrow(reason);
    expect(changes()).toStrictEqual([]);
  });

  it.each([
    {
      reason: "Postgres is not healthy",
      script: {
        [GET_CLUSTER]: json({
          metadata: {},
          status: { phase: "Failing over" },
        }),
      },
    },
    {
      reason: "Postgres is stopped",
      script: {
        [GET_CLUSTER]: json({
          metadata: { annotations: { "cnpg.io/hibernation": "on" } },
          status: { phase: "Cluster in healthy state" },
        }),
      },
    },
    {
      reason: "expected one Postgres volume",
      script: { [GET_CLAIM]: json({ items: [] }) },
    },
    {
      reason: "must be in whole Gi",
      script: { [GET_CLAIM]: json({ items: [claim("100G", "40Gi")] }) },
    },
    { reason: "no route", script: { [DF]: { status: 1, stderr: "no route" } } },
  ])("changes nothing when $reason", async ({ reason, script }) => {
    expect.hasAssertions();

    const { changes, grow } = await prepare(script);

    expect(() => grow()).toThrow(reason);
    expect(changes()).toStrictEqual([]);
  });

  it.each([
    ["Postgres is told to stop", STOP[0]],
    ["Postgres stops", STOP[1]],
    ["the volume detaches", DETACH],
    ["the volume expands", EXPAND],
  ])("starts Postgres again when it fails before %s", async (_step, line) => {
    expect.hasAssertions();

    const { changes, grow } = await prepare({
      [String(line)]: { status: 1, stderr: "timed out" },
    });

    expect(() => grow()).toThrow(/Postgres is running again.*timed out/su);
    expect(changes().slice(-START.length)).toStrictEqual(START);
  });

  it.each(START)(
    "says how to start Postgres, and why it stopped, when %s fails",
    async (line) => {
      expect.hasAssertions();

      const { grow } = await prepare({
        [EXPAND]: { status: 1, stderr: "timed out" },
        [line]: { status: 1, stderr: "no route" },
      });

      expect(() => grow()).toThrow(
        /may still be stopped.*hibernation=off.*timed out.*no route/su,
      );
    },
  );

  it("tells Postgres to start even when nothing can be logged", async () => {
    expect.hasAssertions();

    const { changes, grow, logger } = await prepare();
    logger.log.mockImplementation(() => {
      throw new Error("refused message");
    });

    expect(() => grow()).toThrow("refused message");
    expect(changes()).toStrictEqual([START[0]]);
  });

  it.each([39.1, 94.2])(
    "fails when the filesystem keeps its %d GiB",
    async (size) => {
      expect.hasAssertions();

      const { grow } = await prepare({ [DF]: df(size) });

      expect(() => grow()).toThrow(
        `df shows ${String(size)} GiB of the 96 GiB`,
      );
    },
  );
});
