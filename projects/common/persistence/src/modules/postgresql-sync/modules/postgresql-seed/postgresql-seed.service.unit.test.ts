import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { createFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlSeedService } from "./postgresql-seed.service";

import type { PostgresqlSeedPlan } from "./postgresql-seed.types";
import type { ExecutionResult } from "@codebase/processes";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const PLAN: PostgresqlSeedPlan = {
  filters: ["events=day = date '2026-03-01'"],
  ingest: true,
  period: "2026-03-01 to 2026-03-31",
  project: "fixture-db",
  source: "production",
  tables: ["events"],
};

const moduleOptions = { mocks: [ExecutionService] };

/** How a step that ran and passed ends. */
const PASSED: ExecutionResult = {
  status: 0,
  stderr: "",
  stdout: "",
  timedOut: false,
};

/** The service, with every `nx run` it asks for stubbed to pass. */
async function buildService(): Promise<
  BuiltTestingModule<PostgresqlSeedService> & {
    execute: DeepMocked<ExecutionService>["executeAsync"];
    runs: () => string[];
  }
> {
  const built = await buildTestingModule(PostgresqlSeedService, moduleOptions);
  const execute = built.mock(ExecutionService).executeAsync;
  execute.mockResolvedValue(PASSED);

  return {
    ...built,
    execute,
    runs: () => execute.mock.calls.map(([command]) => command.join(" ")),
  };
}

/** Makes `target` alone end in `result`. */
function failAt(
  execute: DeepMocked<ExecutionService>["executeAsync"],
  target: string,
  result: Partial<ExecutionResult> = {},
): void {
  execute.mockImplementation(
    async (command) =>
      await Promise.resolve(
        command[2] === target ? { ...PASSED, status: 1, ...result } : PASSED,
      ),
  );
}

describe(PostgresqlSeedService, () => {
  let directory = "";
  let kubeconfig = "";

  beforeEach(() => {
    directory = createFileTree({ config: "" });
    kubeconfig = path.join(directory, "config");
    vi.stubEnv("KUBECONFIG", kubeconfig);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlSeedService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PostgresqlSeedService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlSeedService, moduleOptions);
  });

  it("starts, migrates, syncs, and ingests, one step at a time", async () => {
    expect.hasAssertions();

    const { execute, instance, runs } = await buildService();

    await instance.run(PLAN);

    expect(runs()).toStrictEqual([
      "nx run installation:start:local-services --output-style=static",
      "nx run persistence:postgres-ensure --output-style=static",
      "nx run fixture-db:migration:run --output-style=static",
      "nx run fixture-db:sync --output-style=static -- --source production --target local --refresh-views --table events --filter events=day = date '2026-03-01'",
      "nx run fixture-db:ingest --output-style=static -- --environment local",
    ]);
    expect(execute.mock.calls.map(([, options]) => options)).toStrictEqual(
      [{}, {}, {}, { KUBECONFIG: kubeconfig }, {}].map((env) => ({
        env,
        output: "inherit",
      })),
    );
  });

  it("only migrates a project with no production database, needing no kubeconfig", async () => {
    expect.hasAssertions();

    vi.stubEnv("KUBECONFIG", `${directory}/missing`);
    const { instance, logger, runs } = await buildService();

    await instance.run({ ...PLAN, ingest: false, source: undefined });

    expect(logger.log).toHaveBeenCalledWith(
      "⏭️ Skipped loading: fixture-db has no production database: migrated, nothing to load",
    );
    expect(runs()).toHaveLength(3);
  });

  it("fails before the first step without a kubeconfig", async () => {
    expect.hasAssertions();

    vi.stubEnv("KUBECONFIG", `${directory}/missing`);
    const { instance, runs } = await buildService();

    await expect(instance.run(PLAN)).rejects.toThrow(
      /CLUSTER_READER_KUBECONFIG.*installation:start:kubeconfig/u,
    );
    expect(runs()).toStrictEqual([]);
  });

  it("looks for the workspace's kubeconfig when KUBECONFIG is unset", async () => {
    expect.hasAssertions();

    vi.stubEnv("KUBECONFIG", undefined);
    vi.spyOn(process, "cwd").mockReturnValue(directory);
    const { instance } = await buildService();

    await expect(instance.run(PLAN)).rejects.toThrow(
      `${directory}/.kube/config`,
    );
  });

  it("stops at the first step that fails", async () => {
    expect.hasAssertions();

    const { execute, instance, runs } = await buildService();
    failAt(execute, "persistence:postgres-ensure");

    await expect(instance.run(PLAN)).rejects.toThrow(
      /^Seed stopped: nx run persistence:postgres-ensure failed$/u,
    );
    expect(runs()).toHaveLength(2);
  });

  it("names the period when the sync fails", async () => {
    expect.hasAssertions();

    const { execute, instance, runs } = await buildService();
    failAt(execute, "fixture-db:sync");

    await expect(instance.run(PLAN)).rejects.toThrow(
      "Seed stopped: nx run fixture-db:sync failed, loading 2026-03-01 to 2026-03-31",
    );
    expect(runs()).toHaveLength(4);
  });

  it("says why a step never ran", async () => {
    expect.hasAssertions();

    const { execute, instance } = await buildService();
    failAt(execute, "installation:start:local-services", {
      failure: { code: "ENOENT", message: "spawn nx ENOENT" },
    });

    await expect(instance.run(PLAN)).rejects.toThrow(
      "Seed stopped: nx run installation:start:local-services failed: spawn nx ENOENT",
    );
  });
});
