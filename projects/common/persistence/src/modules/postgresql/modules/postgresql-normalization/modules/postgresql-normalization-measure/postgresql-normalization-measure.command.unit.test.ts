import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { createFileTree, useWorkingDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runCliCommandLine } from "../../../../../../../testing/command-line-runner";
import { PostgresqlNormalizationAnalysisService } from "../postgresql-normalization-analysis/postgresql-normalization-analysis.service";
import { PostgresqlNormalizationComparisonService } from "../postgresql-normalization-comparison/postgresql-normalization-comparison.service";
import { PostgresqlNormalizationReportService } from "../postgresql-normalization-report/postgresql-normalization-report.service";

import { PostgresqlNormalizationMeasureCommand } from "./postgresql-normalization-measure.command";

import type { PostgresNormalizationOutcome } from "../postgresql-normalization-report/postgresql-normalization-report.types";
import type { MockInstance } from "vitest";

const MOCKS = [
  PostgresqlNormalizationAnalysisService,
  PostgresqlNormalizationComparisonService,
  PostgresqlNormalizationReportService,
];

const RECORD = "documentation/normalization.md";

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
      .mockResolvedValue({ outcomes: [outcome("zip")], project: "shop" });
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
    [["--environment", "local"], "--environment must be production or staging"],
    [[...SOURCE, "--environment=staging"], "it takes neither"],
    [[...SOURCE, "--seed-command=true"], "it takes neither"],
    [["--check", "--write"], "pass one of --check"],
    [["--write", "--format=json"], "take none of --format"],
    [["--check", "--output=a.md"], "take none of --format"],
    [["--write", ...SOURCE], "take none of --format"],
    [["--format=yaml"], "--format must be json or markdown"],
    [
      ["--output=missing/a.md"],
      "cannot write missing/a.md: there is no folder missing",
    ],
  ])("refuses %j before connecting", async (argv, message) => {
    const { exitCode, stderr } = await measure(...argv);

    expect(exitCode).toBe(1);
    expect(stderr).toContain(message);
    expect(stderr).not.toContain("secret");
    expect(analyze).not.toHaveBeenCalled();
  });

  describe("the whole report", () => {
    it.each([
      [SOURCE, { sourceUri: SOURCE[1] }],
      [["--format=markdown"], {}],
      [
        ["--format=markdown", "--environment=production"],
        { environment: "production" },
      ],
      [["--format=markdown", "--seed-command=load"], { seedCommand: "load" }],
    ])(
      "is printed in Markdown with %j, and nothing else is",
      async (argv, plan) => {
        const { exitCode, logs, stderr, stdout } = await measure(...argv);

        expect({ exitCode, logs, stderr }).toStrictEqual({
          exitCode: 0,
          logs: [],
          stderr: "",
        });
        expect(stdout).toMatch(
          /^# Normalization\n[^]*`city` mostly follows from `zip`/u,
        );
        expect(analyze.mock.lastCall?.[0]).toMatchObject(plan);
      },
    );

    it("is printed as JSON", async () => {
      const { stdout } = await measure("--format=json");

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
      const first = await measure("--output=report.md");
      const contents = fs.readFileSync(path.resolve("report.md"), "utf8");
      const second = await measure("--output=report.md", "--format=markdown");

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

    it("is empty when nothing was analyzed", async () => {
      analyze.mockResolvedValue({ outcomes: [] });

      await expect(measure(...SOURCE)).resolves.toMatchObject({
        exitCode: 0,
        stdout: "",
      });
    });
  });

  describe("with a recorded report", () => {
    it("is created by --write, and left alone when it would say the same", async () => {
      const first = await measure("--write");
      const past = new Date(0);
      fs.utimesSync(path.resolve(RECORD), past, past);
      const second = await measure("--write");

      expect(first).toMatchObject({
        exitCode: 0,
        stderr: `📝 Wrote ${RECORD}\n`,
        stdout: "",
      });
      expect(second).toMatchObject({
        stderr: `📝 ${RECORD} is up to date\n`,
        stdout: "",
      });
      expect(fs.statSync(path.resolve(RECORD)).mtimeMs).toBe(0);
    });

    it.each([[[]], [["--check"]]])(
      "prints what is new and gone, succeeds, and changes no file with %j",
      async (argv) => {
        await measure("--write");
        const recorded = fs.readFileSync(path.resolve(RECORD), "utf8");
        analyze.mockResolvedValue({
          outcomes: [outcome("street")],
          project: "shop",
        });

        const { exitCode, stderr, stdout } = await measure(...argv);

        expect({ exitCode, stderr }).toStrictEqual({ exitCode: 0, stderr: "" });
        expect(stdout).toMatch(
          /^## Repeated facts in shop\n[^]*### New\n[^]*from `street`[^]*### Gone\n[^]*from `zip`/u,
        );
        expect(fs.readFileSync(path.resolve(RECORD), "utf8")).toBe(recorded);
      },
    );

    it("says when nothing is new or gone", async () => {
      await measure("--write");

      await expect(measure("--check")).resolves.toMatchObject({
        stdout: "No repeated fact is new or gone.\n",
      });
    });

    it("takes every fact for new when there is none yet, and records none", async () => {
      const { exitCode, stderr, stdout } = await measure("--check");

      expect(exitCode).toBe(0);
      expect(stderr).toBe(
        `🔍 No report is recorded in ${RECORD} yet, so every fact is new\n`,
      );
      expect(stdout).toMatch(/### New\n[^]*from `zip`/u);
      expect(stdout).not.toContain("### Gone");
      expect(fs.existsSync(path.resolve(RECORD))).toBe(false);
    });
  });
});
