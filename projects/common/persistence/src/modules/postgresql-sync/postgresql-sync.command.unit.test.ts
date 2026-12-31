import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runWithoutConnection } from "../../../testing/command-line-runner";
import { DEFAULT_LOCAL_CONNECTION } from "../../../testing/fixtures/fixture-persistence";
import { PostgresqlTablesService } from "../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";

import { PostgresqlTransferService } from "./modules/postgresql-transfer/postgresql-transfer.service";
import { PostgresqlSyncCommand } from "./postgresql-sync.command";

import type { MockInstance } from "vitest";

const moduleOptions = {
  mocks: [PostgresqlTransferService],
  providers: [PostgresqlTablesService],
};

/** Runs `postgresql-sync` with `argv` and a clean `FIXTURE_POSTGRES_*` environment. */
const runSync = async (
  argv: readonly string[],
  env?: Readonly<Record<string, string | undefined>>,
): ReturnType<typeof runWithoutConnection> =>
  runWithoutConnection(["postgresql-sync", ...argv], env);

/** Stands in for the transfer, so no command reaches a cluster. */
function stubTransfer(): MockInstance<PostgresqlTransferService["run"]> {
  return vi
    .spyOn(PostgresqlTransferService.prototype, "run")
    .mockResolvedValue();
}

describe(PostgresqlSyncCommand, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlSyncCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PostgresqlSyncCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlSyncCommand, moduleOptions);
  });

  it("merges from the source to the target, reading the local database from the project's defaults", async () => {
    expect.hasAssertions();

    const transfer = stubTransfer();

    const { exitCode } = await runSync([
      "--project",
      "fixture",
      "--source",
      "production",
      "--target",
      "local",
    ]);

    expect(exitCode).toBe(0);
    expect(transfer).toHaveBeenCalledExactlyOnceWith({
      direct: false,
      dryRun: false,
      filters: new Map<string, string>(),
      local: DEFAULT_LOCAL_CONNECTION,
      mode: "merge",
      project: "fixture",
      refreshViews: false,
      source: "production",
      tables: undefined,
      target: "local",
    });
  });

  it("passes every option on, and reads the local database from the project's variables", async () => {
    expect.hasAssertions();

    const transfer = stubTransfer();

    await runSync(
      [
        "--project",
        "fixture",
        "--source",
        "local",
        "--target",
        "staging",
        "--mode",
        "replace",
        "--table",
        "widgets",
        "--table",
        "fixture.parts",
        "--dry-run",
        "--refresh-views",
      ],
      { FIXTURE_POSTGRES_PORT: "5433" },
    );

    expect(transfer).toHaveBeenCalledExactlyOnceWith({
      direct: false,
      dryRun: true,
      filters: new Map<string, string>(),
      local: { ...DEFAULT_LOCAL_CONNECTION, port: 5433 },
      mode: "replace",
      project: "fixture",
      refreshViews: true,
      source: "local",
      tables: ["widgets", "fixture.parts"],
      target: "staging",
    });
  });

  it("keys each --filter by its qualified table, splitting on the first =", async () => {
    expect.hasAssertions();

    const transfer = stubTransfer();

    await runSync([
      "--project",
      "fixture",
      "--source",
      "production",
      "--target",
      "local",
      "--filter",
      "events=kind = 'a' or kind = 'b'",
      "--filter",
      "other.links=id >= 3",
    ]);

    expect(transfer).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        filters: new Map([
          ["fixture.events", "kind = 'a' or kind = 'b'"],
          ["other.links", "id >= 3"],
        ]),
      }),
    );
  });

  it.each([
    [
      "with --mode replace",
      ["--mode", "replace", "--filter", "events=true"],
      "--filter needs --mode merge: replace drops fixture.events",
    ],
    [
      "given twice for one table",
      ["--filter", "events=true", "--filter", "fixture.events=false"],
      "--filter names fixture.events twice",
    ],
    [
      "with no =",
      ["--filter", "events"],
      "--filter must be <table>=<condition>",
    ],
    [
      "with no condition",
      ["--filter", "events= "],
      "--filter must be <table>=<condition>",
    ],
    [
      "with no table",
      ["--filter", "=true"],
      "--filter must be <table>=<condition>",
    ],
  ])("refuses a --filter %s", async (_name, argv, message) => {
    expect.hasAssertions();

    const transfer = stubTransfer();

    const { exitCode, stderr } = await runSync([
      "--project",
      "fixture",
      "--source",
      "local",
      "--target",
      "staging",
      ...argv,
    ]);

    expect(exitCode).toBe(1);
    expect(stderr).toContain(message);
    expect(transfer).not.toHaveBeenCalled();
  });

  it("syncs one cluster database to another", async () => {
    expect.hasAssertions();

    const transfer = stubTransfer();

    await runSync([
      "--project",
      "fixture",
      "--source",
      "staging",
      "--target",
      "production",
    ]);

    expect(transfer).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ source: "staging", target: "production" }),
    );
  });

  it("passes --direct on", async () => {
    expect.hasAssertions();

    const transfer = stubTransfer();

    await runSync([
      "--project",
      "fixture",
      "--source",
      "staging",
      "--target",
      "production",
      "--direct",
    ]);

    expect(transfer).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ direct: true }),
    );
  });

  it("names the project's variables when they cannot be used", async () => {
    expect.hasAssertions();

    const transfer = stubTransfer();

    const { exitCode, stderr } = await runSync(
      ["--project", "fixture", "--source", "production", "--target", "local"],
      { FIXTURE_POSTGRES_PORT: "not-a-port" },
    );

    expect(exitCode).toBe(1);
    expect(stderr).toContain("FIXTURE_POSTGRES_* variables cannot be used");
    expect(transfer).not.toHaveBeenCalled();
  });

  it.each([
    [
      "no --project",
      ["--source", "local", "--target", "staging"],
      "--project is required",
    ],
    [
      "a project name that is not one",
      [
        "--project",
        "Not A Project",
        "--source",
        "local",
        "--target",
        "staging",
      ],
      "--project must be",
    ],
    [
      "no --source",
      ["--project", "fixture", "--target", "staging"],
      "--source is required: local, production, or staging",
    ],
    [
      "no --target",
      ["--project", "fixture", "--source", "local"],
      "--target is required: local, production, or staging",
    ],
    [
      "a source that is not an endpoint",
      ["--project", "fixture", "--source", "development", "--target", "local"],
      "--source must be local, production, or staging",
    ],
    [
      "a target that is not an endpoint",
      ["--project", "fixture", "--source", "local", "--target", "prod"],
      "--target must be local, production, or staging",
    ],
    [
      "the same source and target",
      ["--project", "fixture", "--source", "staging", "--target", "staging"],
      "--source and --target must differ",
    ],
    [
      "--direct with a local end",
      [
        "--project",
        "fixture",
        "--source",
        "local",
        "--target",
        "staging",
        "--direct",
      ],
      "--direct copies between production and staging",
    ],
    [
      "a mode that does not exist",
      [
        "--project",
        "fixture",
        "--source",
        "local",
        "--target",
        "staging",
        "--mode",
        "overwrite",
      ],
      "--mode must be merge or replace",
    ],
  ])("refuses %s before reaching the cluster", async (_name, argv, message) => {
    expect.hasAssertions();

    const transfer = stubTransfer();

    const { exitCode, stderr } = await runSync(argv);

    expect(exitCode).toBe(1);
    expect(stderr).toContain(message);
    expect(transfer).not.toHaveBeenCalled();
  });
});
