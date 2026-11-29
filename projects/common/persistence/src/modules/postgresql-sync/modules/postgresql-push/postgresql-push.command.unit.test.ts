import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runCliCommandLine } from "../../../../../testing/command-line-runner";
import { PostgresqlSyncService } from "../../postgresql-sync.service";

import { PostgresqlPushCommand } from "./postgresql-push.command";

import type { MockInstance } from "vitest";

const moduleOptions = { mocks: [PostgresqlSyncService] };

/** The local database a project's default variables describe. */
const DEFAULT_LOCAL = {
  database: "fixture_development",
  host: "localhost",
  password: "fixture_password",
  port: 5432,
  schema: "fixture",
  username: "fixture_username",
};

/** Runs `postgresql-push` with `argv` and a clean `FIXTURE_POSTGRES_*` environment. */
async function runPush(
  argv: readonly string[],
  env: Readonly<Record<string, string | undefined>> = {},
): ReturnType<typeof runCliCommandLine> {
  return runCliCommandLine({
    argv: ["postgresql-push", ...argv],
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

/** Stands in for the sync, so no command reaches a cluster. */
function stubSync(): MockInstance<PostgresqlSyncService["run"]> {
  return vi.spyOn(PostgresqlSyncService.prototype, "run").mockResolvedValue();
}

describe(PostgresqlPushCommand, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlPushCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PostgresqlPushCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlPushCommand, moduleOptions);
  });

  it("merges into production from the project's default local database unless told otherwise", async () => {
    expect.hasAssertions();

    const sync = stubSync();

    const { exitCode } = await runPush(["--project", "fixture"]);

    expect(exitCode).toBe(0);
    expect(sync).toHaveBeenCalledExactlyOnceWith({
      direction: "push",
      dryRun: false,
      environment: "production",
      local: DEFAULT_LOCAL,
      mode: "merge",
      project: "fixture",
      tables: undefined,
    });
  });

  it("passes every option on, and reads the local database from the project's variables", async () => {
    expect.hasAssertions();

    const sync = stubSync();

    await runPush(
      [
        "--project",
        "fixture",
        "--environment",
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

    expect(sync).toHaveBeenCalledExactlyOnceWith({
      direction: "push",
      dryRun: true,
      environment: "staging",
      local: { ...DEFAULT_LOCAL, port: 5433 },
      mode: "replace",
      project: "fixture",
      tables: ["widgets", "fixture.parts"],
    });
  });

  it.each([
    ["no --project", [], "--project is required"],
    [
      "a project name that is not one",
      ["--project", "Not A Project"],
      "--project must be",
    ],
    [
      "an environment the cluster does not hold",
      ["--project", "fixture", "--environment", "development"],
      "--environment must be production or staging",
    ],
    [
      "a mode that does not exist",
      ["--project", "fixture", "--mode", "overwrite"],
      "--mode must be merge or replace",
    ],
  ])("refuses %s before reaching the cluster", async (_name, argv, message) => {
    expect.hasAssertions();

    const sync = stubSync();

    const { exitCode, stderr } = await runPush(argv);

    expect(exitCode).toBe(1);
    expect(stderr).toContain(message);
    expect(sync).not.toHaveBeenCalled();
  });
});
