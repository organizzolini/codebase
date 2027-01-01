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
import type { PostgresNormalizationSourcePlan } from "./postgresql-normalization-sources.types";
import type { ExecutionResult } from "@codebase/processes";
import type { DataSource } from "typeorm";

const MOCKS = [
  ExecutionService,
  PostgresqlContainerService,
  PostgresqlPortForwardService,
];

const PROJECT: PostgresNormalizationSourcePlan = {
  extensions: [],
  project: "fixture",
  schemaOnly: false,
};

const CLUSTER: PostgresNormalizationSourcePlan = {
  ...PROJECT,
  environment: "production",
};

/** The reader's login, as the port forward gives it. */
const READER: PostgresUriConnection = {
  database: "fixture_production",
  host: "127.0.0.1",
  password: "reader-secret",
  port: 1,
  username: "fixture_reader",
};

const SOURCE: PostgresNormalizationSourcePlan = {
  extensions: [],
  schemaOnly: false,
  sourceUri: "postgresql://user:secret@localhost:1/fixture",
};

const SUCCESS: ExecutionResult = {
  status: 0,
  stderr: "",
  stdout: "",
  timedOut: false,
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

  /** What `open` throws for `plan`. */
  const openError = async (
    plan: PostgresNormalizationSourcePlan,
  ): Promise<unknown> =>
    service.open(plan).then(
      () => undefined,
      (error: unknown) => error,
    );

  beforeEach(async () => {
    const { instance, module } = await buildTestingModule(
      PostgresqlNormalizationSourcesService,
      { mocks: MOCKS, providers: [PostgresqlCredentialsService] },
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
    useWorkingDirectory(createFileTree({ "migrations/1-first.ts": "" }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationSourcesService,
      { mocks: MOCKS, providers: [PostgresqlCredentialsService] },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationSourcesService);
  });

  it("reads the schema and the rows of a URI's database, and only disconnects", async () => {
    const sources = await service.open(SOURCE);
    await sources.close();

    expect(sources.rows).toBe(sources.schema);
    expect(destroy).toHaveBeenCalledTimes(1);
    expect(containers.start).not.toHaveBeenCalled();
  });

  it("refuses a plan that names no database", async () => {
    await expect(
      service.open({ extensions: [], schemaOnly: false }),
    ).rejects.toThrow("--source-uri is not a valid URI");
  });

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

      await expect(service.open(SOURCE)).rejects.toThrow(
        expect.objectContaining({ message }),
      );
    },
  );

  it("masks the password in a stack, and drops what the driver attached", async () => {
    initialize.mockRejectedValue(
      Object.assign(new TypeError("refused secret"), { parameters: ["zqx"] }),
    );

    const error = await openError(SOURCE);

    expect(error).toBeInstanceOf(Error);
    expect(error).not.toHaveProperty("parameters");
    expect(error instanceof Error && error.stack).toMatch(
      /^TypeError: refused \*{4}\n/u,
    );
  });

  it("reads no rows of a project without a seed command, and says so", async () => {
    const sources = await service.open({ ...PROJECT, extensions: ["vector"] });
    await sources.close();

    expect(sources).not.toHaveProperty("rows");
    expect(containers.start).toHaveBeenCalledExactlyOnceWith({
      extensions: ["vector"],
      migrations: ["migrations/*.ts"],
      project: "fixture",
    });
    expect(output.stderr()).toContain(
      "findings stay suspected: --project needs --environment or --seed-command",
    );
    expect(output.stdout()).toBe("");
  });

  it("seeds the container in a shell that has its environment, before connecting", async () => {
    const sources = await service.open({ ...PROJECT, seedCommand: "load" });
    await sources.close();

    expect(sources.rows).toBe(sources.schema);
    expect(execution.executeAsync).toHaveBeenCalledExactlyOnceWith(
      ["sh", "-c", "exec 1>&2\nload"],
      {
        env: { FIXTURE_POSTGRES_PORT: "1" },
        group: true,
        output: "inherit",
      },
    );
    expect(execution.executeAsync).toHaveBeenCalledBefore(initialize);
    expect(output.stderr()).not.toContain("findings stay suspected");
  });

  it("neither seeds nor warns when only the schema is wanted", async () => {
    const sources = await service.open({
      ...PROJECT,
      schemaOnly: true,
      seedCommand: "load",
    });

    await sources.close();

    expect(sources).not.toHaveProperty("rows");
    expect(execution.executeAsync).not.toHaveBeenCalled();
    expect(output.stderr()).not.toContain("findings stay suspected");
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
        service.open({ ...PROJECT, seedCommand: "load fixture_password" }),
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
      const sources = await service.open(CLUSTER);

      expect(sources.rows).toBe(rows);
      expect(sources.schema).not.toBe(rows);
      expect(forwards.open).toHaveBeenCalledExactlyOnceWith({
        access: ["read"],
        project: "fixture",
      });
      expect(connect).toHaveBeenCalledExactlyOnceWith("production", "read");
      expect(containers.start).toHaveBeenCalledBefore(forwards.open);
      expect(output.stderr()).toContain("fixture_production");
      expect(output.stderr()).not.toContain("findings stay suspected");

      await sources.close();

      expect(cluster.destroy).toHaveBeenCalledBefore(closeForward);
      expect(closeForward).toHaveBeenCalledBefore(stop);
      expect(closeForward).toHaveBeenCalledTimes(1);
      expect(destroy).toHaveBeenCalledTimes(1);
      expect(stop).toHaveBeenCalledTimes(1);
    });

    it("opens no forward when only the schema is wanted", async () => {
      const sources = await service.open({ ...CLUSTER, schemaOnly: true });
      await sources.close();

      expect(sources).not.toHaveProperty("rows");
      expect(forwards.open).not.toHaveBeenCalled();
    });

    it("stops the container when the cluster cannot be reached", async () => {
      const before = countListeners();
      forwards.open.mockRejectedValue(new Error("secrets is forbidden"));

      await expect(service.open(CLUSTER)).rejects.toThrow(
        "secrets is forbidden",
      );
      expect(stop).toHaveBeenCalledTimes(1);
      expect(countListeners()).toBe(before);
    });

    it("closes everything and masks both passwords when the login is refused", async () => {
      cluster.initialize.mockRejectedValue(
        new Error("no reader-secret, no fixture_password"),
      );

      await expect(service.open(CLUSTER)).rejects.toThrow("no ****, no ****");
      expect(closeForward).toHaveBeenCalledTimes(1);
      expect(stop).toHaveBeenCalledTimes(1);
    });

    it("reports a refused login, not that closing the forward failed too", async () => {
      cluster.initialize.mockRejectedValue(new Error("refused"));
      closeForward.mockRejectedValue(new Error("no process"));

      await expect(service.open(CLUSTER)).rejects.toThrow("refused");
      expect(stop).toHaveBeenCalledTimes(1);
    });

    it("closes the rest when one part fails to close, and masks later errors", async () => {
      const sources = await service.open(CLUSTER);
      cluster.destroy.mockRejectedValue(new Error("lost"));

      await expect(sources.close()).rejects.toThrow("lost");
      expect(closeForward).toHaveBeenCalledTimes(1);
      expect(destroy).toHaveBeenCalledTimes(1);
      expect(stop).toHaveBeenCalledTimes(1);
      expect(
        sources.maskError(new Error("reader-secret fixture_password")).message,
      ).toBe("**** ****");
    });
  });

  it("refuses a folder without migrations, and starts nothing", async () => {
    useWorkingDirectory(createFileTree({ "README.md": "" }));

    await expect(service.open(PROJECT)).rejects.toThrow(
      "--project reads migrations/*.ts",
    );
    expect(containers.start).not.toHaveBeenCalled();
  });

  it("masks the password when the container fails to start, and listens no longer", async () => {
    const before = countListeners();
    containers.start.mockRejectedValue(new Error("bad fixture_password"));

    await expect(service.open(PROJECT)).rejects.toThrow("bad ****");
    expect(countListeners()).toBe(before);
  });

  it("stops the container even when disconnecting fails", async () => {
    const before = countListeners();
    const sources = await service.open(PROJECT);
    destroy.mockRejectedValue(new Error("lost fixture_password"));

    await expect(sources.close()).rejects.toThrow("lost");
    expect(stop).toHaveBeenCalledTimes(1);
    expect(countListeners()).toBe(before);
    expect(sources.maskError(new Error("lost fixture_password")).message).toBe(
      "lost ****",
    );
  });

  it("reports why opening failed, not that stopping failed too", async () => {
    initialize.mockRejectedValue(new Error("refused"));
    stop.mockRejectedValue(new Error("no Docker"));
    const before = new Set(process.listeners("exit"));

    await expect(service.open(PROJECT)).rejects.toThrow("refused");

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

      const opening = service.open(PROJECT);
      const added = process
        .listeners(signal)
        .find((listener) => !before.has(listener));
      added?.(signal);
      await Promise.resolve();

      expect(exit).not.toHaveBeenCalled();

      finishStart(
        createMock<StartedPostgresContainer>({ id: "container-id", stop }),
      );
      const sources = await opening;
      for (const listener of process.listeners("exit")) {
        if (!beforeExit.has(listener)) listener(code);
      }
      await sources.close();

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
