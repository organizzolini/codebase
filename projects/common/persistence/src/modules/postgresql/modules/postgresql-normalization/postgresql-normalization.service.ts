import { Injectable } from "@nestjs/common";

import {
  POSTGRES_NORMALIZATION_BEGIN_SQL,
  POSTGRES_NORMALIZATION_MAXIMUM_ROWS,
  POSTGRES_NORMALIZATION_ROWS_SCHEMA,
} from "./postgresql-normalization.constants";
import { PostgresqlNormalizationCandidatesService } from "./modules/postgresql-normalization-candidates/postgresql-normalization-candidates.service";
import { PostgresqlNormalizationSourcesService } from "./modules/postgresql-normalization-sources/postgresql-normalization-sources.service";
import { PostgresqlNormalizationTablesService } from "./modules/postgresql-normalization-tables/postgresql-normalization-tables.service";

import { PostgresqlNormalizationCatalogService } from "./modules/postgresql-normalization-catalog/postgresql-normalization-catalog.service";

import type { PostgresQuery } from "../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
} from "./postgresql-normalization.types";
import type { PostgresNormalizationOutcome } from "./modules/postgresql-normalization-report/postgresql-normalization-report.types";
import type { PostgresNormalizationSourcePlan } from "./modules/postgresql-normalization-sources/postgresql-normalization-sources.types";
import type { DataSource } from "typeorm";

/**
 * Finds what a normalization report says: it opens the databases, reads a schema, lists what may repeat, and tests that on the rows, in transactions that cannot write.
 */
@Injectable()
export class PostgresqlNormalizationService {
  // 🏗 Dependency Injection

  constructor(
    private readonly candidates: PostgresqlNormalizationCandidatesService,
    private readonly catalogs: PostgresqlNormalizationCatalogService,
    private readonly sources: PostgresqlNormalizationSourcesService,
    private readonly tables: PostgresqlNormalizationTablesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What the schema alone hints at, which no rows can test. */
  private listUntested(
    candidates: readonly PostgresNormalizationCandidate[],
  ): PostgresNormalizationFinding[] {
    return candidates
      .filter(
        ({ kind }) => kind === "derived-column" || kind === "repeated-group",
      )
      .map((candidate) => ({
        candidate,
        grade:
          candidate.kind === "derived-column" && candidate.maintained
            ? "declared"
            : "suspected",
      }));
  }

  /** Runs `read` in a transaction that cannot write, which ends with it. */
  private async readOnly<Result>(
    dataSource: DataSource,
    read: (query: PostgresQuery) => Promise<Result>,
  ): Promise<Result> {
    const runner = dataSource.createQueryRunner();
    try {
      for (const sql of POSTGRES_NORMALIZATION_BEGIN_SQL) {
        await runner.query(sql);
      }

      return await read(async (sql, parameters = []) =>
        POSTGRES_NORMALIZATION_ROWS_SCHEMA.parse(
          await runner.query(sql, [...parameters]),
        ),
      );
    } finally {
      try {
        await runner.query("ROLLBACK");
      } catch {
        // The rollback failing must not hide the error that caused it.
      }
      await runner.release();
    }
  }

  // 🌎 Public Methods

  /** Finds how far every schema of the plan's database is normalized, changing nothing. */
  async analyze(
    plan: PostgresNormalizationSourcePlan,
  ): Promise<PostgresNormalizationOutcome> {
    return this.sources.read(plan, async ({ rows, schema }) => {
      const catalog = await this.readOnly(schema, async (query) =>
        this.catalogs.read(query),
      );
      const scope = { ...this.candidates.list(catalog), catalog };
      const tested = await this.readOnly(rows, async (query) =>
        this.tables.test(query, scope, POSTGRES_NORMALIZATION_MAXIMUM_ROWS),
      );

      return {
        ...tested,
        candidates: scope.candidates,
        findings: [...this.listUntested(scope.candidates), ...tested.findings],
        schemaOnly: false,
        skipped: [...scope.skipped, ...tested.skipped],
      };
    });
  }
}
