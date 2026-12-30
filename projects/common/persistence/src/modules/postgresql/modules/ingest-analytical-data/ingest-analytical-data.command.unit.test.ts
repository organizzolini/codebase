import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runWithoutConnection } from "../../../../../testing/command-line-runner";
import { DEFAULT_LOCAL_CONNECTION } from "../../../../../testing/fixtures/fixture-persistence";

import { IngestAnalyticalDataCommand } from "./ingest-analytical-data.command";
import { IngestRunService } from "./modules/ingest-run/ingest-run.service";

import type { MockInstance } from "vitest";

const moduleOptions = { mocks: [IngestRunService] };

/** Runs `ingest-analytical-data` with `argv` and a clean `FIXTURE_POSTGRES_*` environment. */
const runIngest = async (
  argv: readonly string[],
  env?: Readonly<Record<string, string | undefined>>,
): ReturnType<typeof runWithoutConnection> =>
  runWithoutConnection(["ingest-analytical-data", ...argv], env);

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
      local: { ...DEFAULT_LOCAL_CONNECTION, port: 5433 },
      project: "fixture",
      replace: true,
      schema: "fixture",
      tables: ["widgets", "parts"],
    });
  });

  it.each([
    [
      "a missing environment",
      { "--environment": undefined },
      "--environment is required: local, production, or staging",
    ],
    [
      "an environment that is not one",
      { "--environment": "development" },
      "--environment must be local, production, or staging",
    ],
    ["a missing project", { "--project": undefined }, "--project is required"],
    [
      "a malformed project",
      { "--project": "Fixture_Bad" },
      "--project must be lowercase",
    ],
    ["a missing schema", { "--schema": undefined }, "--schema is required"],
    [
      "a malformed schema",
      { "--schema": "fixture.widgets" },
      "--schema must be lowercase",
    ],
    [
      "a malformed table name",
      { "--table": "widgets; DROP TABLE x" },
      "--table must be lowercase",
    ],
  ])("refuses %s before connecting", async (_, changed, message) => {
    expect.hasAssertions();

    const service = stubService();
    const options = {
      "--environment": "production",
      "--project": "fixture",
      "--schema": "fixture",
      ...changed,
    };

    const result = await runIngest(
      Object.entries(options).flatMap(([name, value]) =>
        value === undefined ? [] : [name, value],
      ),
    );

    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain(message);
    expect(service).not.toHaveBeenCalled();
  });
});
