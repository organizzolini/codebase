import path from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { SnapshotsService } from "@codebase/processes";
import { createFileTree, useWorkingDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationComparisonService } from "../postgresql-normalization-comparison/postgresql-normalization-comparison.service";
import { PostgresqlNormalizationReportService } from "../postgresql-normalization-report/postgresql-normalization-report.service";

import { PostgresqlNormalizationCompareService } from "./postgresql-normalization-compare.service";

import type { PostgresNormalizationReport } from "../../postgresql-normalization.types";
import type { PostgresNormalizationOutcome } from "../postgresql-normalization-report/postgresql-normalization-report.types";
import type { Branch } from "@codebase/processes";

const MOCKS = [
  PostgresqlNormalizationComparisonService,
  PostgresqlNormalizationReportService,
  SnapshotsService,
];

const AFTER: PostgresNormalizationReport = { skipped: [], tables: [] };

const BEFORE: PostgresNormalizationReport = { skipped: [], tables: [] };

/** What a run found on one side. */
const outcome = (): PostgresNormalizationOutcome => ({
  candidates: [],
  counted: { skipped: [], tables: [] },
  findings: [],
  refuted: new Map(),
  schemaOnly: false,
  skipped: [],
});

describe(PostgresqlNormalizationCompareService, () => {
  let comparisons: ReturnType<
    typeof vi.mocked<PostgresqlNormalizationComparisonService>
  >;
  let root: string;
  let service: PostgresqlNormalizationCompareService;
  let snapshots: ReturnType<typeof vi.mocked<SnapshotsService>>;

  /** A branch that changes one file. */
  const change = (
    after: string | undefined,
    before: string | undefined,
  ): Branch => ({
    after: { directory: "/after", paths: [] },
    before: { directory: "/before", paths: [] },
    files: [{ after, before, edits: 1 }],
    renames: new Map(),
    root,
  });

  beforeEach(async () => {
    const { instance, module } = await buildTestingModule(
      PostgresqlNormalizationCompareService,
      {
        mocks: MOCKS,
      },
    );
    service = instance;
    comparisons = vi.mocked(
      module.get(PostgresqlNormalizationComparisonService),
    );
    snapshots = vi.mocked(module.get(SnapshotsService));
    const reports = vi.mocked(module.get(PostgresqlNormalizationReportService));
    reports.build.mockReturnValueOnce(BEFORE).mockReturnValueOnce(AFTER);
    reports.renderMarkdown.mockImplementation((report) =>
      report === BEFORE ? "before" : "after",
    );
    comparisons.compare.mockReturnValue("changed");
    root = createFileTree({ "projects/shop-db/package.json": "{}" });
    useWorkingDirectory(path.join(root, "projects/shop-db"));
    root = path.resolve("../..");
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationCompareService,
      {
        mocks: MOCKS,
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationCompareService);
  });

  it("opens both sides, and removes them", () => {
    const branch = change(undefined, undefined);
    snapshots.open.mockReturnValue(branch);

    expect(service.open({ base: "main", head: "branch" })).toBe(branch);
    expect(snapshots.open).toHaveBeenCalledExactlyOnceWith({
      base: "main",
      head: "branch",
      prefix: "postgresql-normalization-compare-",
      workingDirectory: process.cwd(),
    });

    service.close(branch);

    expect(snapshots.remove).toHaveBeenCalledExactlyOnceWith(branch);
  });

  it.each([
    ["projects/shop-db/migrations/2-second.ts", undefined],
    [undefined, "projects/shop-db/migrations/2-second.ts"],
  ])(
    "lists the migrations of both sides when one changed: %s, %s",
    (after, before) => {
      const branch = change(after, before);

      expect(service.listMigrations(branch)).toStrictEqual([
        "/before/projects/shop-db/migrations/*.ts",
        "/after/projects/shop-db/migrations/*.ts",
      ]);
      expect(snapshots.prepare).toHaveBeenCalledExactlyOnceWith({
        branch,
        workingDirectory: process.cwd(),
      });
    },
  );

  it.each([
    "projects/shop-db/README.md",
    "projects/other-db/migrations/1-first.ts",
  ])("lists none when only %s changed", (file) => {
    expect(service.listMigrations(change(file, file))).toStrictEqual([]);
    expect(snapshots.prepare).not.toHaveBeenCalled();
  });

  it("describes what differs between both sides", () => {
    expect(
      service.describe({ outcomes: [outcome(), outcome()], project: "shop" }),
    ).toBe("changed");
    expect(comparisons.compare).toHaveBeenCalledExactlyOnceWith({
      after: "after",
      before: "before",
      project: "shop",
    });
  });
});
