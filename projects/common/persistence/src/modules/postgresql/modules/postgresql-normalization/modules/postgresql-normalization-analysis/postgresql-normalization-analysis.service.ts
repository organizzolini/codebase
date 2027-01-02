import { Injectable } from "@nestjs/common";

import {
  POSTGRES_NORMALIZATION_BEGIN_SQL,
  POSTGRES_NORMALIZATION_MAXIMUM_ROWS,
  POSTGRES_NORMALIZATION_ROWS_SCHEMA,
} from "../../postgresql-normalization.constants";
import { PostgresqlNormalizationDeploymentService } from "../postgresql-normalization-candidates/modules/postgresql-normalization-deployment/postgresql-normalization-deployment.service";
import { PostgresqlNormalizationCandidatesService } from "../postgresql-normalization-candidates/postgresql-normalization-candidates.service";
import { PostgresqlNormalizationSourcesService } from "../postgresql-normalization-sources/postgresql-normalization-sources.service";
import { PostgresqlNormalizationTablesService } from "../postgresql-normalization-tables/postgresql-normalization-tables.service";

import { PostgresqlNormalizationCatalogService } from "./modules/postgresql-normalization-catalog/postgresql-normalization-catalog.service";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
  PostgresNormalizationScope,
  PostgresNormalizationTested,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationDeployment } from "../postgresql-normalization-candidates/modules/postgresql-normalization-deployment/postgresql-normalization-deployment.types";
import type { PostgresNormalizationOutcome } from "../postgresql-normalization-report/postgresql-normalization-report.types";
import type { PostgresNormalizationSourcePlan } from "../postgresql-normalization-sources/postgresql-normalization-sources.types";
import type { PostgresNormalizationAnalysis } from "./postgresql-normalization-analysis.types";
import type { DataSource } from "typeorm";

/**
 * Finds what a normalization report says: it opens the databases, reads a schema, lists what may repeat, and tests that on the rows, in transactions that cannot write.
 */
@Injectable()
export class PostgresqlNormalizationAnalysisService {
  // 🏗 Dependency Injection

  constructor(
    private readonly candidates: PostgresqlNormalizationCandidatesService,
    private readonly catalogs: PostgresqlNormalizationCatalogService,
    private readonly deployments: PostgresqlNormalizationDeploymentService,
    private readonly sources: PostgresqlNormalizationSourcesService,
    private readonly tables: PostgresqlNormalizationTablesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What the rows showed of a schema, with what it alone hints at. */
  private joinOutcome(
    { tested, untested }: PostgresNormalizationDeployment,
    { counted, findings, refuted, skipped }: PostgresNormalizationTested,
  ): PostgresNormalizationOutcome {
    return {
      candidates: tested.candidates,
      counted: {
        skipped: counted.skipped,
        tables: [...counted.tables, ...untested.catalog.tables],
      },
      findings: [
        ...this.listUntested(tested.candidates, true),
        ...this.listUntested(untested.candidates, false),
        ...findings,
      ],
      refuted,
      schemaOnly: false,
      skipped: [...tested.skipped, ...untested.skipped, ...skipped],
    };
  }

  /** What tells a table from the same one in another schema: all that was read of it but its rows. */
  private keyTable(
    { candidates, catalog, skipped }: PostgresNormalizationScope,
    name: string,
  ): string {
    return JSON.stringify([
      catalog.tables
        .filter((table) => table.name === name)
        .map((table) => ({ ...table, estimatedRows: 0 })),
      [...candidates, ...catalog.skipped, ...skipped].filter(
        ({ table }) => table === name,
      ),
    ]);
  }

  /** What the schema alone hints at: of every candidate, or only of those that no rows can test. Only rows show dependencies. */
  private listUntested(
    candidates: readonly PostgresNormalizationCandidate[],
    isDeployed: boolean,
  ): PostgresNormalizationFinding[] {
    return candidates
      .filter(
        ({ kind }) =>
          kind === "derived-column" ||
          kind === "repeated-group" ||
          (!isDeployed &&
            (kind === "copied-parent-column" ||
              kind === "shortcut-foreign-key")),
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

  /** What to report and test of one schema. */
  private async readScope(
    schema: DataSource,
    names: readonly string[] | undefined,
  ): Promise<PostgresNormalizationScope> {
    const catalog = await this.readOnly(schema, async (query) =>
      this.catalogs.read(query, names),
    );

    return { ...this.candidates.list(catalog), catalog };
  }

  /** Each scope without the tables that are the same in all of them. */
  private selectChanged(
    scopes: readonly PostgresNormalizationScope[],
  ): PostgresNormalizationScope[] {
    const names = new Set(
      scopes.flatMap(({ catalog }) => [
        ...catalog.tables.map(({ name }) => name),
        ...catalog.skipped.map(({ table }) => table),
      ]),
    );
    const changed = new Set(
      [...names].filter(
        (name) =>
          new Set(scopes.map((scope) => this.keyTable(scope, name))).size > 1,
      ),
    );

    return scopes.map(({ candidates, catalog, skipped }) => ({
      candidates: candidates.filter(({ table }) => changed.has(table)),
      catalog: {
        skipped: catalog.skipped.filter(({ table }) => changed.has(table)),
        tables: catalog.tables.filter(({ name }) => changed.has(name)),
      },
      skipped: skipped.filter(({ table }) => changed.has(table)),
    }));
  }

  // 🌎 Public Methods

  /** Finds how far each schema is normalized, changing nothing. Of several, only the tables that differ, all tested on the same rows. */
  async analyze(
    plan: PostgresNormalizationSourcePlan,
  ): Promise<PostgresNormalizationAnalysis> {
    return this.sources.read(plan, async ({ project, rows, schemas }) => {
      // A project's report covers its own schema, not what its container adds.
      const names = project === undefined ? undefined : [project];
      const read: PostgresNormalizationScope[] = [];
      for (const schema of schemas) {
        read.push(await this.readScope(schema, names));
      }
      const scopes = read.length > 1 ? this.selectChanged(read) : read;
      if (rows === undefined) {
        const outcomes = scopes.map(({ candidates, catalog, skipped }) => ({
          candidates,
          counted: catalog,
          findings: this.listUntested(candidates, false),
          refuted: new Map(),
          schemaOnly: true,
          skipped,
        }));

        return { outcomes, project };
      }

      return {
        outcomes: await this.readOnly(rows, async (query) => {
          const deployed = await this.catalogs.read(query, names);
          const outcomes: PostgresNormalizationOutcome[] = [];
          for (const scope of scopes) {
            const parts = this.deployments.split(scope, deployed);
            outcomes.push(
              this.joinOutcome(
                parts,
                await this.tables.test(
                  query,
                  parts.tested,
                  POSTGRES_NORMALIZATION_MAXIMUM_ROWS,
                ),
              ),
            );
          }

          return outcomes;
        }),
        project,
      };
    });
  }
}
