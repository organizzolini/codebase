import fs from "node:fs";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ComparisonDeliveryService } from "@codebase/processes";
import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runCliCommandLine } from "../../../../../../../testing/command-line-runner";
import { PostgresqlNormalizationAnalysisService } from "../postgresql-normalization-analysis/postgresql-normalization-analysis.service";

import { PostgresqlNormalizationCompareCommand } from "./postgresql-normalization-compare.command";
import { PostgresqlNormalizationCompareService } from "./postgresql-normalization-compare.service";

import type { Branch } from "@codebase/processes";
import type { MockInstance } from "vitest";

const MOCKS = [
  PostgresqlNormalizationAnalysisService,
  ComparisonDeliveryService,
  PostgresqlNormalizationCompareService,
];

/** Runs the command with `argv`. */
const runCompare = async (
  ...argv: readonly string[]
): ReturnType<typeof runCliCommandLine> =>
  runCliCommandLine({ argv: ["postgresql-normalization-compare", ...argv] });

/** The refs of both sides, as the snapshots give them. */
const BRANCH = createMock<Branch>({ root: "/repository" });

const MIGRATIONS = ["/before/*.ts", "/after/*.ts"];

describe(PostgresqlNormalizationCompareCommand, () => {
  let analyze: MockInstance<PostgresqlNormalizationAnalysisService["analyze"]>;
  let close: MockInstance<PostgresqlNormalizationCompareService["close"]>;
  let describeFacts: MockInstance<
    PostgresqlNormalizationCompareService["describe"]
  >;
  let listMigrations: MockInstance<
    PostgresqlNormalizationCompareService["listMigrations"]
  >;
  let open: MockInstance<PostgresqlNormalizationCompareService["open"]>;

  beforeEach(() => {
    const service = PostgresqlNormalizationCompareService.prototype;
    analyze = vi
      .spyOn(PostgresqlNormalizationAnalysisService.prototype, "analyze")
      .mockResolvedValue({ outcomes: [], project: "fixture" });
    close = vi.spyOn(service, "close").mockReturnValue();
    describeFacts = vi
      .spyOn(service, "describe")
      .mockReturnValue("## Repeated facts in fixture");
    listMigrations = vi
      .spyOn(service, "listMigrations")
      .mockReturnValue(MIGRATIONS);
    open = vi.spyOn(service, "open").mockReturnValue(BRANCH);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationCompareCommand,
      {
        mocks: MOCKS,
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationCompareCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlNormalizationCompareCommand, {
      mocks: MOCKS,
    });
  });

  it("passes the refs and where the rows are on, and prints what changed", async () => {
    const { exitCode, stdout } = await runCompare(
      "--base=main",
      "--head=branch",
      "--environment=production",
    );

    expect(exitCode).toBe(0);
    expect(stdout).toBe("## Repeated facts in fixture\n");
    expect(open).toHaveBeenLastCalledWith({ base: "main", head: "branch" });
    expect(analyze).toHaveBeenLastCalledWith({
      environment: "production",
      migrations: MIGRATIONS,
    });
    expect(describeFacts).toHaveBeenLastCalledWith({
      outcomes: [],
      project: "fixture",
    });
    expect(close).toHaveBeenLastCalledWith(BRANCH);

    await runCompare("--seed-command=load");

    expect(analyze).toHaveBeenLastCalledWith({
      migrations: MIGRATIONS,
      seedCommand: "load",
    });
  });

  it("says when nothing changed", async () => {
    describeFacts.mockReturnValue("");

    const { stdout } = await runCompare();

    expect(stdout).toBe("No repeated fact is new or gone.\n");
  });

  it("opens no database when no migration changed", async () => {
    listMigrations.mockReturnValue([]);

    const { stdout } = await runCompare();

    expect(stdout).toBe("No repeated fact is new or gone.\n");
    expect(analyze).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("removes both sides when a database fails", async () => {
    analyze.mockRejectedValue(new Error("no Docker"));

    const { exitCode, stderr } = await runCompare();

    expect(exitCode).toBe(1);
    expect(stderr).toContain("no Docker");
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("writes the report to a file, empty when nothing changed", async () => {
    const directory = createTemporaryDirectory("normalization-compare");
    const [changed, same] = ["changed.md", "same.md"].map((name) =>
      path.join(directory, name),
    );
    await runCompare(`--output=${changed}`);

    expect(fs.readFileSync(String(changed), "utf8")).toBe(
      "## Repeated facts in fixture\n",
    );

    describeFacts.mockReturnValue("");
    await runCompare(`--output=${same}`);

    expect(fs.readFileSync(String(same), "utf8")).toBe("");
  });
});
