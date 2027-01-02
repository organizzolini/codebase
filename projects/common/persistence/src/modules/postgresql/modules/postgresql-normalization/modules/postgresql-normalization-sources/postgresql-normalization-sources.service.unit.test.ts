import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import {
  captureOutput,
  createFileTree,
  useWorkingDirectory,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlPortForwardService } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service";
import { PostgresqlCredentialsService } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlContainerService } from "../../../postgresql-container/postgresql-container.service";

import { PostgresqlNormalizationSourcesService } from "./postgresql-normalization-sources.service";

import type { PostgresUriConnection } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type { StartedPostgresContainer } from "../../../postgresql-container/postgresql-container.types";
import type {
  PostgresNormalizationSourcePlan,
  PostgresNormalizationSources,
} from "./postgresql-normalization-sources.types";
import type { ExecutionResult } from "@codebase/processes";
import type { DataSource } from "typeorm";

const MOCKS = [
  ExecutionService,
  PostgresqlContainerService,
  PostgresqlPortForwardService,
];

const CLUSTER: PostgresNormalizationSourcePlan = { environment: "production" };

/** The reader's login, as the port forward gives it. */
const READER: PostgresUriConnection = {
  database: "fixture_production",
  host: "127.0.0.1",
  password: "reader-secret",
  port: 1,
  username: "fixture_reader",
};

const SOURCE: PostgresNormalizationSourcePlan = {
  sourceUri: "postgresql://user:secret@localhost:1/fixture",
};

const SUCCESS: ExecutionResult = {
  status: 0,
  stderr: "",
  stdout: "",
  timedOut: false,
};

/** Works in the folder `fixture-db`, which holds these files. */
const useProject = (files: Readonly<Record<string, string>>): void => {
  const root = createFileTree(
    Object.fromEntries(
      Object.entries(files).map(([name, contents]) => [
        `fixture-db/${name}`,
        contents,
      ]),
    ),
  );
  useWorkingDirectory(path.join(root, "fixture-db"));
};

describe(PostgresqlNormalizationSourcesService, () => {
  const destroy = vi.fn<() => Promise<void>>();
  const initialize = vi.fn<() => Promise<DataSource>>();
  const stop = vi.fn<() => Promise<void>>();
  const closeForward = vi.fn<() => Promise<void>>();
  const connect = vi.fn<() => PostgresUriConnection>();
  let containers: ReturnType<typeof vi.mocked<PostgresqlContainerService>>;
  let execution: ReturnType<typeof vi.mocked<ExecutionService>>;
  let forwards: ReturnType<typeof vi.mocked<PostgresqlPortForwardService>>;
  let output: ReturnType<typeof captureOutput>;
  let service: PostgresqlNormalizationSourcesService;

  /** How many listeners would act on an interrupt. */
  const countListeners = (): number =>
    ["exit", "SIGINT", "SIGTERM"]
      .map((event) => process.listenerCount(event))
      .reduce((total, count) => total + count, 0);

  /** The sources that `plan` opens, as the reader gets them. */
  const open = async (
    plan: PostgresNormalizationSourcePlan = {},
  ): Promise<PostgresNormalizationSources> =>
    service.read(plan, async (sources) => {
      await Promise.resolve();

      return sources;
    });

  beforeEach(async () => {
    const { instance, module } = await buildTestingModule(
      PostgresqlNormalizationSourcesService,
      {
        mocks: MOCKS,
        providers: [PostgresqlCredentialsService],
      },
    );
    service = instance;
    destroy.mockReset().mockResolvedValue();
    initialize.mockReset().mockResolvedValue(createMock<DataSource>());
    stop.mockReset().mockResolvedValue();
    vi.spyOn(
      PostgresqlCredentialsService.prototype,
      "dataSource",
    ).mockReturnValue(
      createMock<DataSource>({ destroy, initialize, isInitialized: true }),
    );
    containers = vi.mocked(module.get(PostgresqlContainerService));
    containers.start.mockResolvedValue(
      createMock<StartedPostgresContainer>({
        connection: { password: "fixture_password" },
        environment: { FIXTURE_POSTGRES_PORT: "1" },
        id: "container-id",
        stop,
      }),
    );
    closeForward.mockReset().mockResolvedValue();
    connect.mockReset().mockReturnValue(READER);
    forwards = vi.mocked(module.get(PostgresqlPortForwardService));
    forwards.open.mockResolvedValue({ close: closeForward, connect });
    execution = vi.mocked(module.get(ExecutionService));
    execution.executeAsync.mockResolvedValue(SUCCESS);
    output = captureOutput();
    useProject({ "migrations/1-first.ts": "" });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationSourcesService,
      {
        mocks: MOCKS,
        providers: [PostgresqlCredentialsService],
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationSourcesService);
  });

  it("reads the schema and the rows of a URI's database, and only disconnects", async () => {
    const sources = await open(SOURCE);

    expect(sources.schemas).toStrictEqual([sources.rows]);
    expect(sources).not.toHaveProperty("project");
    expect(destroy).toHaveBeenCalledTimes(1);
    expect(containers.start).not.toHaveBeenCalled();
  });

  it("gives what the reader returns, before which nothing closes", async () => {
    const closed = await service.read(SOURCE, async () => {
      await Promise.resolve();

      return destroy.mock.calls.length;
    });

    expect(closed).toBe(0);
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it("closes what it opened when the reader fails, and masks the password", async () => {
    await expect(
      service.read(SOURCE, async () => {
        await Promise.resolve();

        throw new Error("lost secret");
      }),
    ).rejects.toThrow("lost ****");
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it("refuses rows from two places", async () => {
    await expect(open({ ...CLUSTER, seedCommand: "load" })).rejects.toThrow(
      "pass one of --environment",
    );
    expect(containers.start).not.toHaveBeenCalled();
  });

  it.each(["fixture", "Fixture-db"])(
    "refuses the folder %s, which is no project",
    async (name) => {
      const root = createFileTree({ [`${name}/README.md`]: "" });
      useWorkingDirectory(path.join(root, name));

      await expect(open()).rejects.toThrow("is no database project");
      expect(containers.start).not.toHaveBeenCalled();
    },
  );

  it.each([
    [new TypeError("refused secret"), "refused ****"],
    ["lost secret", "lost ****"],
    [
      Object.assign(
        new AggregateError(
          [new Error("no secret at ::1"), new Error("none at 127.0.0.1")],
          "refused",
        ),
        { message: "" },
      ),
      "no **** at ::1; none at 127.0.0.1",
    ],
  ])(
    "masks the password when connecting fails with %s",
    async (error, message) => {
      initialize.mockRejectedValue(error);

      await expect(open(SOURCE)).rejects.toThrow(
        expect.objectContaining({ message }),
      );
    },
  );

  it("masks the password in a stack, and drops what the driver attached", async () => {
    initialize.mockRejectedValue(
      Object.assign(new TypeError("refused secret"), { parameters: ["zqx"] }),
    );

    const error = await open(SOURCE).catch((error_: unknown) => error_);

    expect(error).toBeInstanceOf(Error);
    expect(error).not.toHaveProperty("parameters");
    expect(error instanceof Error && error.stack).toMatch(
      /^TypeError: refused \*{4}\n/u,
    );
  });

  it("reads no rows of a project without a seed command, and says so", async () => {
    const sources = await open();

    expect(sources).toMatchObject({
      project: "fixture",
      schemas: [expect.anything()],
    });
    expect(sources).not.toHaveProperty("rows");
    expect(containers.start).toHaveBeenCalledExactlyOnceWith({
      extensions: ["vector"],
      migrations: ["migrations/*.ts"],
      project: "fixture",
    });
    expect(output.stderr()).toContain("Testing no rows");
    expect(output.stdout()).toBe("");
  });

  it("seeds the container in a shell that has its environment, before connecting", async () => {
    const sources = await open({ seedCommand: "load" });

    expect(sources.schemas).toStrictEqual([sources.rows]);
    expect(execution.executeAsync).toHaveBeenCalledExactlyOnceWith(
      ["sh", "-c", "exec 1>&2\nload"],
      { env: { FIXTURE_POSTGRES_PORT: "1" }, output: "inherit" },
    );
    expect(execution.executeAsync).toHaveBeenCalledBefore(initialize);
    expect(output.stderr()).not.toContain("Testing no rows");
  });

  it("builds a schema from each of the migrations, and seeds the last", async () => {
    useProject({ "after/1-first.ts": "", "before/1-first.ts": "" });

    const sources = await open({
      migrations: ["before/*.ts", "after/*.ts"],
      seedCommand: "load",
    });

    expect(sources.schemas).toHaveLength(2);
    expect(sources.rows).toBe(sources.schemas[1]);
    expect(
      containers.start.mock.calls.map(([{ migrations }]) => migrations),
    ).toStrictEqual([["before/*.ts"], ["after/*.ts"]]);
    expect(execution.executeAsync).toHaveBeenCalledTimes(1);
    expect(stop).toHaveBeenCalledTimes(2);
  });

  it.each([
    [{ status: 3 }, "--seed-command exited 3: load ****"],
    [
      { failure: { message: "terminated by signal SIGKILL" }, status: 1 },
      "--seed-command exited 1 (terminated by signal SIGKILL): load ****",
    ],
  ])(
    "stops the container and names a seed command that gives %j",
    async (result, message) => {
      const before = countListeners();
      execution.executeAsync.mockResolvedValue({ ...SUCCESS, ...result });

      await expect(
        open({ seedCommand: "load fixture_password" }),
      ).rejects.toThrow(message);
      expect(stop).toHaveBeenCalledTimes(1);
      expect(countListeners()).toBe(before);
    },
  );

  describe("with --environment", () => {
    const cluster = {
      destroy: vi.fn<() => Promise<void>>(),
      initialize: vi.fn<() => Promise<DataSource>>(),
    };
    let rows: DataSource;

    beforeEach(() => {
      cluster.destroy.mockReset().mockResolvedValue();
      cluster.initialize
        .mockReset()
        .mockResolvedValue(createMock<DataSource>());
      rows = createMock<DataSource>({ ...cluster, isInitialized: true });
      vi.mocked(
        PostgresqlCredentialsService.prototype.dataSource,
      ).mockImplementation((connection) =>
        connection === READER
          ? rows
          : createMock<DataSource>({
              destroy,
              initialize,
              isInitialized: true,
            }),
      );
    });

    it("reads the rows of the cluster through the reader's login alone", async () => {
      const sources = await open(CLUSTER);

      expect(sources.rows).toBe(rows);
      expect(sources.schemas).not.toContain(rows);
      expect(forwards.open).toHaveBeenCalledExactlyOnceWith({
        access: ["read"],
        project: "fixture",
      });
      expect(connect).toHaveBeenCalledExactlyOnceWith("production", "read");
      expect(containers.start).toHaveBeenCalledBefore(forwards.open);
      expect(output.stderr()).toContain("fixture_production");
      expect(output.stderr()).not.toContain("Testing no rows");
      expect(cluster.destroy).toHaveBeenCalledBefore(closeForward);
      expect(closeForward).toHaveBeenCalledBefore(stop);
      expect(closeForward).toHaveBeenCalledTimes(1);
      expect(destroy).toHaveBeenCalledTimes(1);
      expect(stop).toHaveBeenCalledTimes(1);
    });

    it("stops the container when the cluster cannot be reached", async () => {
      const before = countListeners();
      forwards.open.mockRejectedValue(new Error("secrets is forbidden"));

      await expect(open(CLUSTER)).rejects.toThrow("secrets is forbidden");
      expect(stop).toHaveBeenCalledTimes(1);
      expect(countListeners()).toBe(before);
    });

    it("closes everything and masks both passwords when the login is refused", async () => {
      cluster.initialize.mockRejectedValue(
        new Error("no reader-secret, no fixture_password"),
      );

      await expect(open(CLUSTER)).rejects.toThrow("no ****, no ****");
      expect(closeForward).toHaveBeenCalledTimes(1);
      expect(stop).toHaveBeenCalledTimes(1);
    });

    it("reports a refused login, not that closing the forward failed too", async () => {
      cluster.initialize.mockRejectedValue(new Error("refused"));
      closeForward.mockRejectedValue(new Error("no process"));

      await expect(open(CLUSTER)).rejects.toThrow("refused");
      expect(stop).toHaveBeenCalledTimes(1);
    });

    it("closes the rest when one part fails to close, and masks why", async () => {
      cluster.destroy.mockRejectedValue(
        new Error("lost reader-secret fixture_password"),
      );

      await expect(open(CLUSTER)).resolves.toHaveProperty("rows");
      expect(output.stderr()).toContain("⚠️ lost **** ****\n");
      expect(closeForward).toHaveBeenCalledTimes(1);
      expect(destroy).toHaveBeenCalledTimes(1);
      expect(stop).toHaveBeenCalledTimes(1);
    });
  });

  it("refuses a folder without migrations, and starts nothing", async () => {
    useProject({ "README.md": "" });

    await expect(open()).rejects.toThrow(
      "migrations/*.ts names no migration of fixture",
    );
    expect(containers.start).not.toHaveBeenCalled();
  });

  it("masks the password when the container fails to start, and listens no longer", async () => {
    const before = countListeners();
    containers.start.mockRejectedValue(new Error("bad fixture_password"));

    await expect(open()).rejects.toThrow("bad ****");
    expect(countListeners()).toBe(before);
  });

  it("keeps the result when disconnecting fails, says so, and stops the container", async () => {
    const before = countListeners();
    destroy.mockRejectedValue(new Error("lost fixture_password"));

    await expect(open()).resolves.toHaveProperty("project", "fixture");
    expect(output.stderr()).toContain("⚠️ lost ****\n");
    expect(stop).toHaveBeenCalledTimes(1);
    expect(countListeners()).toBe(before);
  });

  it("reports why opening failed, not that stopping failed too", async () => {
    initialize.mockRejectedValue(new Error("refused"));
    stop.mockRejectedValue(new Error("no Docker"));
    const before = new Set(process.listeners("exit"));

    await expect(open()).rejects.toThrow("refused");

    // The exit still tries to remove it.
    const left = process.listeners("exit").filter((item) => !before.has(item));
    for (const listener of left) listener(0);

    expect(execution.execute).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["SIGINT", 130],
    ["SIGTERM", 143],
  ] as const)(
    "on %s waits for the container to start, then exits %i, which removes it",
    async (signal, code) => {
      const before = new Set(process.listeners(signal));
      const beforeExit = new Set(process.listeners("exit"));
      const exit = vi
        .spyOn(process, "exit")
        .mockImplementation(vi.fn<typeof process.exit>());
      let finishStart: (container: StartedPostgresContainer) => void = vi.fn();
      containers.start.mockReturnValue(
        new Promise((resolve) => {
          finishStart = resolve;
        }),
      );

      const reading = service.read({}, async () => {
        await Promise.resolve();

        for (const listener of process.listeners("exit")) {
          if (!beforeExit.has(listener)) listener(code);
        }
      });
      const added = process
        .listeners(signal)
        .find((listener) => !before.has(listener));
      added?.(signal);
      await Promise.resolve();

      expect(exit).not.toHaveBeenCalled();

      finishStart(
        createMock<StartedPostgresContainer>({
          connection: { password: "fixture_password" },
          id: "container-id",
          stop,
        }),
      );
      await reading;

      expect(exit).toHaveBeenCalledExactlyOnceWith(code);
      expect(execution.execute).toHaveBeenCalledExactlyOnceWith([
        "docker",
        "rm",
        "--force",
        "--volumes",
        "container-id",
      ]);
    },
  );
});
