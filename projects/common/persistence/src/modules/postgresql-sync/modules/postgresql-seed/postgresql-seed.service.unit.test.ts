import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { createFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlSeedService } from "./postgresql-seed.service";

import type { PostgresqlSeedPlan } from "./postgresql-seed.types";

const PLAN: PostgresqlSeedPlan = {
  filters: ["events=day = date '2026-03-01'"],
  ingest: true,
  period: "2026-03-01 to 2026-03-31",
  project: "fixture-db",
  source: "production",
  tables: ["events"],
};

/** An `nx` that records its arguments and kubeconfig, and fails `$FAILING_TARGET`. */
const NX_STUB = `#!/bin/sh
echo "$*" >> "$(dirname "$0")/runs"
echo "$KUBECONFIG" >> "$(dirname "$0")/seen"
[ "$2" != "$FAILING_TARGET" ]
`;

async function buildService(): Promise<PostgresqlSeedService> {
  const { instance } = await buildTestingModule(PostgresqlSeedService);

  return instance;
}

describe(PostgresqlSeedService, () => {
  let directory = "";
  let kubeconfig = "";

  /** The lines the stub wrote to `file`, in order. */
  const written = (file: string): string[] => {
    const full = path.join(directory, file);

    return fs.existsSync(full)
      ? fs.readFileSync(full, "utf8").trim().split("\n")
      : [];
  };

  beforeEach(() => {
    directory = createFileTree({ config: "", nx: NX_STUB });
    fs.chmodSync(path.join(directory, "nx"), 0o755);
    kubeconfig = path.join(directory, "config");
    vi.stubEnv("KUBECONFIG", kubeconfig);
    vi.stubEnv("PATH", `${directory}:${String(process.env["PATH"])}`);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlSeedService);

    expect(instance).toBeInstanceOf(PostgresqlSeedService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlSeedService);
  });

  it("starts, migrates, syncs, and ingests, one step at a time", async () => {
    expect.hasAssertions();

    const service = await buildService();

    await service.run(PLAN);

    expect(written("runs")).toStrictEqual([
      "run installation:start:local-services --output-style=static",
      "run persistence:postgres-ensure --output-style=static",
      "run fixture-db:migration:run --output-style=static",
      "run fixture-db:sync --output-style=static -- --source production --target local --refresh-views --table events --filter events=day = date '2026-03-01'",
      "run fixture-db:ingest --output-style=static -- --environment local",
    ]);
    expect(written("seen")[3]).toBe(kubeconfig);
  });

  it("only migrates a project with no production database, needing no kubeconfig", async () => {
    expect.hasAssertions();

    vi.stubEnv("KUBECONFIG", `${directory}/missing`);
    const { instance, logger } = await buildTestingModule(
      PostgresqlSeedService,
    );

    await instance.run({ ...PLAN, ingest: false, source: undefined });

    expect(logger.log).toHaveBeenCalledWith(
      "⏭️ Skipped loading: fixture-db has no production database: migrated, nothing to load",
    );

    expect(written("runs")).toStrictEqual([
      "run installation:start:local-services --output-style=static",
      "run persistence:postgres-ensure --output-style=static",
      "run fixture-db:migration:run --output-style=static",
    ]);
  });

  it("fails before the first step without a kubeconfig", async () => {
    expect.hasAssertions();

    vi.stubEnv("KUBECONFIG", `${directory}/missing`);
    const service = await buildService();

    await expect(service.run(PLAN)).rejects.toThrow(
      /CLUSTER_READER_KUBECONFIG.*installation:start:kubeconfig/u,
    );
    expect(written("runs")).toStrictEqual([]);
  });

  it("looks for the workspace's kubeconfig when KUBECONFIG is unset", async () => {
    expect.hasAssertions();

    vi.stubEnv("KUBECONFIG", undefined);
    vi.spyOn(process, "cwd").mockReturnValue(directory);
    const service = await buildService();

    await expect(service.run(PLAN)).rejects.toThrow(
      `${directory}/.kube/config`,
    );
  });

  it("stops at the first step that fails", async () => {
    expect.hasAssertions();

    vi.stubEnv("FAILING_TARGET", "persistence:postgres-ensure");
    const service = await buildService();

    await expect(service.run(PLAN)).rejects.toThrow(
      "Seed stopped: nx run persistence:postgres-ensure failed",
    );
    expect(written("runs")).toHaveLength(2);
  });

  it("names the period when the sync fails", async () => {
    expect.hasAssertions();

    vi.stubEnv("FAILING_TARGET", "fixture-db:sync");
    const service = await buildService();

    await expect(service.run(PLAN)).rejects.toThrow(
      "Seed stopped: nx run fixture-db:sync failed, loading 2026-03-01 to 2026-03-31",
    );
    expect(written("runs")).toHaveLength(4);
  });

  it("fails when nx cannot start", async () => {
    expect.hasAssertions();

    vi.stubEnv("PATH", path.join(directory, "missing"));
    const service = await buildService();

    await expect(service.run(PLAN)).rejects.toThrow("spawn nx ENOENT");
  });
});
