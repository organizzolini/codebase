import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationDeploymentService } from "./modules/postgresql-normalization-candidates/modules/postgresql-normalization-deployment/postgresql-normalization-deployment.service";
import { POSTGRES_NORMALIZATION_AUDIT_COLUMNS } from "./modules/postgresql-normalization-candidates/postgresql-normalization-candidates.constants";
import { PostgresqlNormalizationCandidatesService } from "./modules/postgresql-normalization-candidates/postgresql-normalization-candidates.service";
import { PostgresqlNormalizationCatalogService } from "./modules/postgresql-normalization-catalog/postgresql-normalization-catalog.service";
import { PostgresqlNormalizationDependenciesService } from "./modules/postgresql-normalization-dependencies/postgresql-normalization-dependencies.service";
import { PostgresqlNormalizationExamplesService } from "./modules/postgresql-normalization-examples/postgresql-normalization-examples.service";
import { PostgresqlNormalizationLinksService } from "./modules/postgresql-normalization-links/postgresql-normalization-links.service";
import {
  POSTGRES_NORMALIZATION_EMPTY_REASON,
  POSTGRES_NORMALIZATION_LATE_REASON,
  PostgresNormalizationUntestedError,
} from "./modules/postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "./modules/postgresql-normalization-query/postgresql-normalization-query.service";
import { PostgresqlNormalizationReportService } from "./modules/postgresql-normalization-report/postgresql-normalization-report.service";
import {
  POSTGRES_NORMALIZATION_BEGIN_SQL,
  POSTGRES_NORMALIZATION_PROGRESS_MILLISECONDS,
  POSTGRES_NORMALIZATION_ROWS_SCHEMA,
  POSTGRES_NORMALIZATION_TABLE_MILLISECONDS,
  PostgresqlNormalizationOptionsError,
} from "./postgresql-normalization.constants";

import type { PostgresQuery } from "../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresNormalizationDeployment } from "./modules/postgresql-normalization-candidates/modules/postgresql-normalization-deployment/postgresql-normalization-deployment.types";
import type { PostgresNormalizationSources } from "./modules/postgresql-normalization-sources/postgresql-normalization-sources.types";
import type {
  PostgresNormalizationAnalysis,
  PostgresNormalizationCandidate,
  PostgresNormalizationCatalog,
  PostgresNormalizationFinding,
  PostgresNormalizationOptions,
  PostgresNormalizationProgress,
  PostgresNormalizationRefutation,
  PostgresNormalizationScope,
  PostgresNormalizationSkip,
  PostgresNormalizationTable,
  PostgresNormalizationTested,
  PostgresNormalizationTestedCatalog,
} from "./postgresql-normalization.types";
import type { DataSource } from "typeorm";

/**
 * Runs the steps of the normalization report, one transaction for the schema and one for the rows, neither of which can write, and says on standard error how far it is.
 */
@Injectable()
export class PostgresqlNormalizationService {
  // 🏗 Dependency Injection

  constructor(
    private readonly catalogs: PostgresqlNormalizationCatalogService,
    private readonly candidates: PostgresqlNormalizationCandidatesService,
    private readonly dependencies: PostgresqlNormalizationDependenciesService,
    private readonly deployments: PostgresqlNormalizationDeploymentService,
    private readonly examples: PostgresqlNormalizationExamplesService,
    private readonly links: PostgresqlNormalizationLinksService,
    private readonly queries: PostgresqlNormalizationQueryService,
    private readonly reports: PostgresqlNormalizationReportService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Starts a transaction that cannot write, which the caller ends. */
  private async begin(
    dataSource: DataSource,
  ): Promise<{ end: () => Promise<void>; query: PostgresQuery }> {
    const runner = dataSource.createQueryRunner();
    const end = async (): Promise<void> => {
      try {
        await runner.query("ROLLBACK");
      } catch {
        // The rollback failing must not hide the error that caused it.
      }
      await runner.release();
    };
    try {
      for (const sql of POSTGRES_NORMALIZATION_BEGIN_SQL) {
        await runner.query(sql);
      }
    } catch (error) {
      await end();
      throw error;
    }

    return {
      end,
      query: async (sql, parameters = []) =>
        POSTGRES_NORMALIZATION_ROWS_SCHEMA.parse(
          await runner.query(sql, [...parameters]),
        ),
    };
  }

  /** The table with its rows counted, or why they cannot be. */
  private async countTable(
    query: PostgresQuery,
    table: PostgresNormalizationTable,
    { maximumRows }: PostgresNormalizationOptions,
  ): Promise<PostgresNormalizationSkip | PostgresNormalizationTable> {
    const { name } = table;
    try {
      return {
        ...table,
        estimatedRows: await this.queries.countTable(query, name, maximumRows),
      };
    } catch (error) {
      return this.skipTable(name, error);
    }
  }

  /** Whether two columns or more belong to no key, so that one may decide another. */
  private hasOpenColumns({
    columns,
    uniqueKeys,
  }: PostgresNormalizationTable): boolean {
    const keyColumns = new Set(uniqueKeys.flat());
    const open = columns.filter(
      ({ generated, name }) =>
        !generated &&
        !POSTGRES_NORMALIZATION_AUDIT_COLUMNS.has(name) &&
        !keyColumns.has(name),
    );

    return open.length > 1;
  }

  /** Makes one entry of all that a table's time did not suffice for. */
  private joinLate(
    table: string,
    skipped: readonly PostgresNormalizationSkip[],
  ): PostgresNormalizationSkip[] {
    const reason = POSTGRES_NORMALIZATION_LATE_REASON;
    const late = skipped.filter((entry) => entry.reason === reason);
    if (late.length === 0) {
      return [...skipped];
    }

    const columns = new Set(late.flatMap((entry) => entry.columns ?? []));

    return [
      ...skipped.filter((entry) => entry.reason !== reason),
      // An entry without columns stands for the whole table, so it covers the rest.
      late.some((entry) => entry.columns === undefined)
        ? { reason, table }
        : {
            columns: [...columns].toSorted((left, right) =>
              left.localeCompare(right, "en", { numeric: true }),
            ),
            reason,
            table,
          },
    ];
  }

  /** Adds what the rows could not test, as far as the schema hints at it. */
  private joinUntested(
    { counted, findings, refuted, skipped }: PostgresNormalizationTestedCatalog,
    { tested, untested }: PostgresNormalizationDeployment,
  ): PostgresNormalizationTestedCatalog {
    return {
      counted: {
        skipped: counted.skipped,
        tables: [...counted.tables, ...untested.catalog.tables],
      },
      findings: [
        ...this.listUntested(tested.candidates, false),
        ...this.listUntested(untested.candidates, true),
        ...findings,
      ],
      refuted,
      skipped: [...tested.skipped, ...untested.skipped, ...skipped],
      undecided: this.listUndecided(tested, [...findings, ...refuted]),
    };
  }

  /** Tables that may have dependencies or lists, none of which the tests found or refuted. */
  private listUndecided(
    { candidates, catalog }: PostgresNormalizationScope,
    decided: readonly Pick<PostgresNormalizationFinding, "candidate">[],
  ): string[] {
    const settled = new Set(
      decided
        .filter(({ candidate }) => "determinant" in candidate)
        .map(({ candidate }) => candidate.table),
    );
    const open = [
      ...candidates
        .filter((candidate) => "determinant" in candidate)
        .map(({ table }) => table),
      // Their types may leave nothing to try.
      ...catalog.tables
        .filter((table) => this.hasOpenColumns(table))
        .map(({ name }) => name),
    ];

    return [...new Set(open)].filter((name) => !settled.has(name));
  }

  /** What the schema alone hints at: of every candidate, or only of those that no rows can test. Only rows show dependencies or lists. */
  private listUntested(
    candidates: readonly PostgresNormalizationCandidate[],
    schemaOnly: boolean,
  ): PostgresNormalizationFinding[] {
    return candidates
      .filter(
        (candidate) =>
          !("determinant" in candidate) &&
          (schemaOnly ||
            candidate.kind === "derived-column" ||
            candidate.kind === "repeated-group"),
      )
      .map((candidate) => ({
        candidate,
        grade:
          candidate.kind === "derived-column" && candidate.maintained
            ? "declared"
            : "suspected",
      }));
  }

  /** What the rows' database can test: everything, unless the schema came from another one. */
  private async matchRows(
    query: PostgresQuery,
    scope: PostgresNormalizationScope,
    {
      isSame,
      options,
    }: {
      readonly isSame: boolean;
      readonly options: PostgresNormalizationOptions;
    },
  ): Promise<PostgresNormalizationDeployment> {
    return isSame
      ? {
          tested: scope,
          untested: {
            candidates: [],
            catalog: { skipped: [], tables: [] },
            skipped: [],
          },
        }
      : this.deployments.split(scope, await this.catalogs.read(query, options));
  }

  /** Reads the catalog in a transaction of its own. */
  private async readSchema(
    schema: DataSource,
    options: PostgresNormalizationOptions,
  ): Promise<PostgresNormalizationCatalog> {
    const { end, query } = await this.begin(schema);
    try {
      return await this.catalogs.read(query, options);
    } finally {
      await end();
    }
  }

  /** What to report and test of the tables named. Links lead to others, so it is listed from all of them. */
  private async readScope(
    schema: DataSource,
    options: PostgresNormalizationOptions,
  ): Promise<PostgresNormalizationScope> {
    const read = await this.readSchema(schema, options);
    const names = this.selectTables(read, options);
    const { candidates, skipped } = this.candidates.list(read);

    return {
      candidates: candidates.filter(({ table }) => names.has(table)),
      catalog: {
        skipped: read.skipped.filter(({ table }) => names.has(table)),
        tables: read.tables.filter(({ name }) => names.has(name)),
      },
      skipped: skipped.filter(({ table }) => names.has(table)),
    };
  }

  /** Counts one more table, and says on standard error how far the tests are, at most every few seconds. */
  private reportProgress(progress: PostgresNormalizationProgress): void {
    progress.done += 1;
    const { done, start, total } = progress;
    const now = Date.now();
    if (
      now - progress.reported >=
      POSTGRES_NORMALIZATION_PROGRESS_MILLISECONDS
    ) {
      progress.reported = now;
      process.stderr.write(
        `🔍 Tested ${done} of ${total} tables (${Math.floor((100 * done) / total)}%) in ${((now - start) / 60_000).toFixed(1)} minutes\n`,
      );
    }
  }

  /**
   * The full name of a table as the command line names it.
   * @throws PostgresqlNormalizationOptionsError when it is none, or any of several.
   */
  private resolveTable(
    table: string,
    names: ReadonlySet<string>,
    schemas: ReadonlySet<string>,
  ): string {
    if (names.has(table)) {
      return table;
    }
    if (schemas.size > 1 && !table.includes(".")) {
      throw new PostgresqlNormalizationOptionsError(
        `--table ${table} needs its schema, since several were read: write it as <schema>.${table}`,
      );
    }

    const name = [...schemas, table].join(".");
    if (schemas.size !== 1 || !names.has(name)) {
      throw new PostgresqlNormalizationOptionsError(
        `--table names no table that was read: ${table}`,
      );
    }
    return name;
  }

  /**
   * The names of the tables to report, skipped ones included.
   * @throws PostgresqlNormalizationOptionsError naming a schema or table that is not there.
   */
  private selectTables(
    { skipped, tables }: PostgresNormalizationCatalog,
    { schemas = [], tables: chosen }: PostgresNormalizationOptions,
  ): Set<string> {
    const names = new Set([
      ...tables.map(({ name }) => name),
      ...skipped.map(({ table }) => table),
    ]);
    const read = new Set(
      [...names].map((name) => name.slice(0, name.indexOf("."))),
    );
    const empty = schemas.filter((schema) => !read.has(schema));
    if (empty.length > 0) {
      throw new PostgresqlNormalizationOptionsError(
        `--schema names no schema with tables: ${empty.join(", ")}`,
      );
    }

    return chosen === undefined
      ? names
      : new Set(chosen.map((table) => this.resolveTable(table, names, read)));
  }

  /** The entry of a table that a query could not read, and any other error again. */
  private skipTable(table: string, error: unknown): PostgresNormalizationSkip {
    if (!(error instanceof PostgresNormalizationUntestedError)) {
      throw error;
    }
    return { reason: error.message, table };
  }

  /** Tests one table, then checks that it still shows the rows counted, so that none emptied meanwhile looks clean. */
  private async testTable(
    query: PostgresQuery,
    options: PostgresNormalizationOptions,
    {
      candidates,
      table: { estimatedRows, name },
    }: {
      readonly candidates: PostgresNormalizationCandidate[];
      readonly table: PostgresNormalizationTable;
    },
  ): Promise<PostgresNormalizationTested> {
    const timed = Object.assign<PostgresQuery, { readonly end: number }>(
      async (sql, parameters) => query(sql, parameters),
      { end: Date.now() + POSTGRES_NORMALIZATION_TABLE_MILLISECONDS },
    );
    const findings: PostgresNormalizationFinding[] = [];
    const left: PostgresNormalizationSkip[] = [];
    const refuted: PostgresNormalizationRefutation[] = [];
    // Links are few, and pairs of columns can take all of the time.
    for (const tester of [this.links, this.dependencies]) {
      const tested = await tester.test(timed, candidates, options);
      findings.push(...tested.findings);
      left.push(...tested.skipped);
      refuted.push(...tested.refuted);
    }
    const skipped = this.joinLate(name, left);

    try {
      await this.queries.requireRows(
        query,
        name,
        Math.min(estimatedRows, options.maximumRows + 1),
      );
      return { findings, refuted, skipped };
    } catch (error) {
      // A tester that found it empty could not know that it had rows before.
      return {
        findings,
        // The rows lost may be those that agreed.
        refuted: [],
        skipped: [
          ...skipped.filter(
            ({ reason }) => reason !== POSTGRES_NORMALIZATION_EMPTY_REASON,
          ),
          this.skipTable(name, error),
        ],
      };
    }
  }

  /** Tests one table after another, saying on standard error how far it is, and adds what no rows can test. */
  private async testTables(
    query: PostgresQuery,
    deployment: PostgresNormalizationDeployment,
    options: PostgresNormalizationOptions,
  ): Promise<PostgresNormalizationTestedCatalog> {
    const {
      candidates,
      catalog: { skipped, tables },
    } = deployment.tested;
    const tested: PostgresNormalizationTestedCatalog = {
      counted: { skipped: [...skipped], tables: [] },
      findings: [],
      refuted: [],
      skipped: [],
      undecided: [],
    };
    const start = Date.now();
    const progress = { done: 0, reported: start, start, total: tables.length };
    process.stderr.write(`🔍 Testing tables: ${tables.length}\n`);

    for (const table of tables) {
      const counted = await this.countTable(query, table, options);
      if ("reason" in counted) {
        tested.counted.skipped.push(counted);
      } else {
        tested.counted.tables.push(counted);
        const result = await this.testTable(query, options, {
          candidates: candidates.filter((item) => item.table === table.name),
          table: counted,
        });
        tested.findings.push(...result.findings);
        tested.refuted.push(...result.refuted);
        tested.skipped.push(...result.skipped);
      }
      this.reportProgress(progress);
    }

    return this.joinUntested(tested, deployment);
  }

  // 🌎 Public Methods

  /**
   * Reports how far a schema is normalized, changing nothing.
   * @throws PostgresqlNormalizationOptionsError for an unknown schema or table.
   */
  async analyze(
    { rows, schema }: PostgresNormalizationSources,
    options: PostgresNormalizationOptions,
  ): Promise<PostgresNormalizationAnalysis> {
    const scope = await this.readScope(schema, options);
    const schemaOnly = rows === undefined || options.schemaOnly;
    let examples: string[] = [];
    let tested: PostgresNormalizationTestedCatalog = {
      counted: scope.catalog,
      findings: this.listUntested(scope.candidates, schemaOnly),
      refuted: [],
      skipped: scope.skipped,
      undecided: [],
    };
    if (!schemaOnly) {
      const { end, query } = await this.begin(rows);
      try {
        const deployment = await this.matchRows(query, scope, {
          isSame: rows === schema,
          options,
        });
        tested = await this.testTables(query, deployment, options);
        if (options.examples) {
          examples = await this.examples.read(query, tested.findings);
        }
      } finally {
        await end();
      }
    }

    return {
      ...this.reports.build(tested.counted, tested, {
        schemaOnly,
        undecided: tested.undecided,
      }),
      catalog: tested.counted,
      examples,
      refuted: tested.refuted,
    };
  }
}
