import path from "node:path";

import { Injectable } from "@nestjs/common";

import { SnapshotsService } from "@codebase/processes";

import { PostgresqlNormalizationComparisonService } from "../postgresql-normalization-comparison/postgresql-normalization-comparison.service";
import { PostgresqlNormalizationReportService } from "../postgresql-normalization-report/postgresql-normalization-report.service";
import { POSTGRES_NORMALIZATION_MIGRATIONS_GLOB } from "../postgresql-normalization-sources/postgresql-normalization-sources.constants";

import { POSTGRES_NORMALIZATION_SNAPSHOT_PREFIX } from "./postgresql-normalization-compare.constants";

import type { PostgresNormalizationAnalysis } from "../postgresql-normalization-analysis/postgresql-normalization-analysis.types";
import type { PostgresNormalizationRefs as PostgresNormalizationReferences } from "./postgresql-normalization-compare.types";
import type { Branch } from "@codebase/processes";

/**
 * Checks out both sides of a branch for their migrations, and says which repeated facts differ.
 */
@Injectable()
export class PostgresqlNormalizationCompareService {
  // 🏗 Dependency Injection

  constructor(
    private readonly comparisons: PostgresqlNormalizationComparisonService,
    private readonly reports: PostgresqlNormalizationReportService,
    private readonly snapshots: SnapshotsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Removes both sides again. */
  close(branch: Branch): void {
    this.snapshots.remove(branch);
  }

  /** A Markdown section of the facts that are new and gone, empty when none is. */
  describe({ outcomes, project }: PostgresNormalizationAnalysis): string {
    const reports: string[] = [];
    for (const outcome of outcomes) {
      reports.push(this.reports.renderMarkdown(this.reports.build(outcome)));
    }
    const [before = "", after = ""] = reports;

    return this.comparisons.compare({ after, before, project });
  }

  /** Where the migrations of both sides are, none when the branch changes no migration. */
  listMigrations(branch: Branch): string[] {
    const workingDirectory = process.cwd();
    const folder = path.relative(branch.root, workingDirectory);
    const migrationsFolder = path.join(
      folder,
      path.dirname(POSTGRES_NORMALIZATION_MIGRATIONS_GLOB),
      path.sep,
    );
    if (
      !branch.files.some(({ after, before }) =>
        [after, before].some((file) => file?.startsWith(migrationsFolder)),
      )
    ) {
      return [];
    }
    this.snapshots.prepare({ branch, workingDirectory });

    return [branch.before, branch.after].map(({ directory }) =>
      path.join(directory, folder, POSTGRES_NORMALIZATION_MIGRATIONS_GLOB),
    );
  }

  /** Checks both sides out, for `close` to remove. */
  open({ base, head }: PostgresNormalizationReferences): Branch {
    return this.snapshots.open({
      base,
      head,
      prefix: POSTGRES_NORMALIZATION_SNAPSHOT_PREFIX,
      workingDirectory: process.cwd(),
    });
  }
}
