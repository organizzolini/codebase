import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runCliCommandLine } from "../../../../../testing/command-line-runner";

import { IngestAnalyticalDataCommand } from "./ingest-analytical-data.command";
import { IngestRunService } from "./modules/ingest-run/ingest-run.service";

import type { MockInstance } from "vitest";

const moduleOptions = { mocks: [IngestRunService] };

/** The local database a project's default variables describe. */
const DEFAULT_LOCAL = {
  database: "fixture_development",
  host: "localhost",
  password: "fixture_password",
  port: 5432,
  schema: "fixture",
  username: "fixture_username",
};

/** Runs `ingest-analytical-data` with `argv` and a clean `FIXTURE_POSTGRES_*` environment. */
async function runIngest(
  argv: readonly string[],
  env: Readonly<Record<string, string | undefined>> = {},
): ReturnType<typeof runCliCommandLine> {
  return runCliCommandLine({
    argv: ["ingest-analytical-data", ...argv],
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

/** Stands in for the service, so no command reaches a database. */
function stubService(): MockInstance<IngestRunService["run"]> {
  return vi.spyOn(IngestRunService.prototype, "run").mockResolvedValue();
}

describe(IngestAnalyticalDataCommand, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      IngestAnalyticalDataCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(IngestAnalyticalDataCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(IngestAnalyticalDataCommand, moduleOptions);
  });

  it("ingests a cluster database's tables, every one by default", async () => {
    expect.hasAssertions();

    const service = stubService();

    const { exitCode } = await runIngest([
      "--project",
      "fixture",
      "--environment",
      "production",
      "--schema",
      "fixture",
    ]);

    expect(exitCode).toBe(0);
    expect(service).toHaveBeenCalledExactlyOnceWith({
      dryRun: false,
      environment: "production",
      local: undefined,
      project: "fixture",
      replace: false,
      schema: "fixture",
      tables: undefined,
    });
  });

  it("passes every option on, and reads the local database from the project's variables", async () => {
    expect.hasAssertions();

    const service = stubService();

    await runIngest(
      [
        "--project",
        "fixture",
        "--environment",
        "local",
        "--schema",
        "fixture",
        "--table",
        "widgets",
        "--table",
        "parts",
        "--replace",
        "--dry-run",
      ],
      { FIXTURE_POSTGRES_PORT: "5433" },
    );

    expect(service).toHaveBeenCalledExactlyOnceWith({
      dryRun: true,
      environment: "local",
      local: { ...DEFAULT_LOCAL, port: 5433 },
      project: "fixture",
      replace: true,
      schema: "fixture",
      tables: ["widgets", "parts"],
    });
  });

  it.each([
    [
      "is missing",
      [],
      "--environment is required: local, production, or staging",
    ],
    [
      "is not an environment",
      ["--environment", "development"],
      "--environment must be local, production, or staging",
    ],
  ])(
    "refuses before connecting when --environment %s",
    async (_, extra, message) => {
      expect.hasAssertions();

      const service = stubService();

      const result = await runIngest([
        "--project",
        "fixture",
        "--schema",
        "fixture",
        ...extra,
      ]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(message);
      expect(service).not.toHaveBeenCalled();
    },
  );

  it("refuses a missing or malformed project", async () => {
    expect.hasAssertions();

    const service = stubService();

    const missing = await runIngest([
      "--environment",
      "production",
      "--schema",
      "fixture",
    ]);
    const malformed = await runIngest([
      "--project",
      "Fixture_Bad",
      "--environment",
      "production",
      "--schema",
      "fixture",
    ]);

    expect(missing.stderr).toContain("--project is required");
    expect(malformed.stderr).toContain("--project must be lowercase");
    expect(service).not.toHaveBeenCalled();
  });

  it("refuses a missing or malformed schema or table name", async () => {
    expect.hasAssertions();

    const service = stubService();

    const missing = await runIngest([
      "--project",
      "fixture",
      "--environment",
      "production",
    ]);
    const malformedSchema = await runIngest([
      "--project",
      "fixture",
      "--environment",
      "production",
      "--schema",
      "fixture.widgets",
    ]);
    const malformedTable = await runIngest([
      "--project",
      "fixture",
      "--environment",
      "production",
      "--schema",
      "fixture",
      "--table",
      "widgets; DROP TABLE x",
    ]);

    expect(missing.stderr).toContain("--schema is required");
    expect(malformedSchema.stderr).toContain("--schema must be lowercase");
    expect(malformedTable.stderr).toContain("--table must be lowercase");
    expect(service).not.toHaveBeenCalled();
  });
});
