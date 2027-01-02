import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { createFileTree, useWorkingDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runCliCommandLine } from "../../../../../../../testing/command-line-runner";
import { PostgresqlNormalizationAnalysisService } from "../postgresql-normalization-analysis/postgresql-normalization-analysis.service";
import { PostgresqlNormalizationReportService } from "../postgresql-normalization-report/postgresql-normalization-report.service";

import { PostgresqlNormalizationMeasureCommand } from "./postgresql-normalization-measure.command";

import type { PostgresNormalizationOutcome } from "../postgresql-normalization-report/postgresql-normalization-report.types";
import type { MockInstance } from "vitest";

const MOCKS = [
  PostgresqlNormalizationAnalysisService,
  PostgresqlNormalizationReportService,
];

const SOURCE = ["--source-uri", "postgresql://user:secret@localhost:1/fixture"];

/** A run that finds `city` to follow from each of these. */
const outcome = (...determinants: string[]): PostgresNormalizationOutcome => ({
  candidates: [],
  counted: {
    skipped: [],
    tables: [
      {
        columns: ["id", "street", "zip", "city"].map((name) => ({
          generated: false,
          name,
          nullable: false,
          type: "text",
        })),
        estimatedRows: 300,
        foreignKeys: [],
        name: "shop.addresses",
        primaryKey: ["id"],
        uniqueKeys: [],
      },
    ],
  },
  findings: determinants.map((determinant) => ({
    candidate: {
      dependents: ["city"],
      determinant: [determinant],
      kind: "dependency",
      table: "shop.addresses",
    },
    grade: "near",
    redundantCells: 270,
    score: 0.97,
  })),
  refuted: new Map(),
  schemaOnly: false,
  skipped: [],
});

/** Runs the command with `argv`. */
const measure = async (
  ...argv: readonly string[]
): ReturnType<typeof runCliCommandLine> =>
  runCliCommandLine({ argv: ["postgresql-normalization-measure", ...argv] });

describe(PostgresqlNormalizationMeasureCommand, () => {
  let analyze: MockInstance<PostgresqlNormalizationAnalysisService["analyze"]>;

  beforeEach(() => {
    analyze = vi
      .spyOn(PostgresqlNormalizationAnalysisService.prototype, "analyze")
      .mockResolvedValue(outcome("zip"));
    useWorkingDirectory(createFileTree({ "documentation/README.md": "" }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationMeasureCommand,
      {
        mocks: MOCKS,
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationMeasureCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlNormalizationMeasureCommand, {
      mocks: MOCKS,
    });
  });

  it.each([
    [[], "required option '--source-uri <uri>' not specified"],
    [[...SOURCE, "--format=yaml"], "--format must be json or markdown"],
    [
      [...SOURCE, "--output=missing/a.md"],
      "cannot write missing/a.md: there is no folder missing",
    ],
  ])("refuses %j before connecting", async (argv, message) => {
    const { exitCode, stderr } = await measure(...argv);

    expect(exitCode).toBe(1);
    expect(stderr).toContain(message);
    expect(stderr).not.toContain("secret");
    expect(analyze).not.toHaveBeenCalled();
  });

  it("is printed in Markdown, and nothing else is", async () => {
    const { exitCode, logs, stderr, stdout } = await measure(...SOURCE);

    expect({ exitCode, logs, stderr }).toStrictEqual({
      exitCode: 0,
      logs: [],
      stderr: "",
    });
    expect(stdout).toMatch(
      /^# Normalization\n[^]*`city` mostly follows from `zip`/u,
    );
    expect(analyze.mock.lastCall?.[0]).toStrictEqual({ sourceUri: SOURCE[1] });
  });

  it("is printed as JSON", async () => {
    const { stdout } = await measure(...SOURCE, "--format=json");

    expect(JSON.parse(stdout)).toMatchObject({
      skipped: [],
      tables: [
        {
          cells: 1200,
          findings: [{ grade: "near", redundantCells: 270, score: 0.97 }],
          name: "shop.addresses",
          redundantCells: 0,
        },
      ],
    });
  });

  it("is saved instead, unless the file already says so", async () => {
    const first = await measure(...SOURCE, "--output=report.md");
    const contents = fs.readFileSync(path.resolve("report.md"), "utf8");
    const second = await measure(
      ...SOURCE,
      "--output=report.md",
      "--format=markdown",
    );

    expect(first).toMatchObject({
      stderr: "📝 Wrote report.md\n",
      stdout: "",
    });
    expect(contents).toMatch(/^# Normalization\n/u);
    expect(second).toMatchObject({
      stderr: "📝 report.md is up to date\n",
      stdout: "",
    });
  });
});
