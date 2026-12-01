import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runCliCommandLine } from "../../../testing/command-line-runner";

import { PostgresqlTransferService } from "./modules/postgresql-transfer/postgresql-transfer.service";
import { PostgresqlSyncCommand } from "./postgresql-sync.command";

import type { MockInstance } from "vitest";

const moduleOptions = { mocks: [PostgresqlTransferService] };

/** The local database a project's default variables describe. */
const DEFAULT_LOCAL = {
  database: "fixture_development",
  host: "localhost",
  password: "fixture_password",
  port: 5432,
  schema: "fixture",
  username: "fixture_username",
};

/** Runs `postgresql-sync` with `argv` and a clean `FIXTURE_POSTGRES_*` environment. */
async function runSync(
  argv: readonly string[],
  env: Readonly<Record<string, string | undefined>> = {},
): ReturnType<typeof runCliCommandLine> {
  return runCliCommandLine({
    argv: ["postgresql-sync", ...argv],
    env: {
      FIXTURE_POSTGRES_DATABASE: undefined,
      FIXTURE_POSTGRES_HOST: undefined,
      FIXTURE_POSTGRES_PASSWORD: undefined,
      FIXTURE_POSTGRES_PORT: undefined,
      FIXTURE_POSTGRES_SCHEMA: undefined,
      FIXTURE_POSTGRES_USERNAME: undefined,
      ...env,
    },
  });
}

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
      dryRun: false,
      local: DEFAULT_LOCAL,
      mode: "merge",
      project: "fixture",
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
      ],
      { FIXTURE_POSTGRES_PORT: "5433" },
    );

    expect(transfer).toHaveBeenCalledExactlyOnceWith({
      dryRun: true,
      local: { ...DEFAULT_LOCAL, port: 5433 },
      mode: "replace",
      project: "fixture",
      source: "local",
      tables: ["widgets", "fixture.parts"],
      target: "staging",
    });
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
