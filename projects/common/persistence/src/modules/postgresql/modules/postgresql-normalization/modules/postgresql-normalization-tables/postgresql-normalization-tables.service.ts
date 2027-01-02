import { Injectable } from "@nestjs/common";

import { POSTGRES_NORMALIZATION_TABLE_MILLISECONDS } from "../../postgresql-normalization.constants";

import { PostgresqlNormalizationDependenciesService } from "./modules/postgresql-normalization-dependencies/postgresql-normalization-dependencies.service";
import { PostgresqlNormalizationJoinsService } from "./modules/postgresql-normalization-joins/postgresql-normalization-joins.service";
import { PostgresqlNormalizationLinksService } from "./modules/postgresql-normalization-links/postgresql-normalization-links.service";
import {
  POSTGRES_NORMALIZATION_EMPTY_REASON,
  POSTGRES_NORMALIZATION_EMPTY_SAMPLE_REASON,
  POSTGRES_NORMALIZATION_LATE_REASON,
  PostgresNormalizationUntestedError,
} from "./modules/postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "./modules/postgresql-normalization-query/postgresql-normalization-query.service";
import { POSTGRES_NORMALIZATION_PROGRESS_MILLISECONDS } from "./postgresql-normalization-tables.constants";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationScope,
  PostgresNormalizationSkip,
  PostgresNormalizationTable,
  PostgresNormalizationTested,
} from "../../postgresql-normalization.types";
import type {
  PostgresNormalizationProgress,
  PostgresNormalizationTableTest,
} from "./postgresql-normalization-tables.types";

/**
 * Tests the candidates of one table after another, each within its own time, and says on standard error how far it is.
 */
@Injectable()
export class PostgresqlNormalizationTablesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dependencies: PostgresqlNormalizationDependenciesService,
    private readonly joins: PostgresqlNormalizationJoinsService,
    private readonly links: PostgresqlNormalizationLinksService,
    private readonly queries: PostgresqlNormalizationQueryService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Skips a table that has lost rows meanwhile, which would make it look clean. */
  private async checkRows(
    query: PostgresQuery,
    { refuted, skipped, table }: PostgresNormalizationTableTest,
    rows: number,
  ): Promise<void> {
    try {
      await this.queries.requireRows(query, table, rows);
    } catch (error) {
      skipped.push(this.skipTable(table, error));
      // They may be those that agreed.
      refuted.clear();
    }
  }

  /** What was not tested of a table, with one entry for all that its time did not suffice for. */
  private joinLate({
    skipped,
    table,
  }: PostgresNormalizationTableTest): PostgresNormalizationSkip[] {
    const reason = POSTGRES_NORMALIZATION_LATE_REASON;
    const late = skipped.filter((entry) => entry.reason === reason);
    if (late.length === 0) {
      return skipped;
    }

    return [
      ...skipped.filter((entry) => entry.reason !== reason),
      // An entry without columns stands for the whole table, so it covers the rest.
      late.some(({ columns }) => columns === undefined)
        ? { reason, table }
        : {
            columns: this.queries.sortNames(
              late.flatMap(({ columns = [] }) => columns),
            ),
            reason,
            table,
          },
    ];
  }

  /** Says on standard error how far the tests are, at most every few seconds. */
  private reportProgress(progress: PostgresNormalizationProgress): void {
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

  /** The entry of a table that a query could not read, and any other error again. */
  private skipTable(table: string, error: unknown): PostgresNormalizationSkip {
    if (!(error instanceof PostgresNormalizationUntestedError)) {
      throw error;
    }

    return { reason: error.message, table };
  }

  /** Counts one table and tests its candidates, within a time of its own. */
  private async testCandidates(
    query: PostgresQuery,
    {
      candidates,
      table,
    }: Pick<PostgresNormalizationTableTest, "candidates" | "table">,
    maximumRows: number,
  ): Promise<PostgresNormalizationTableTest> {
    const timed = Object.assign<PostgresQuery, { readonly end: number }>(
      async (sql, parameters) => query(sql, parameters),
      { end: Date.now() + POSTGRES_NORMALIZATION_TABLE_MILLISECONDS },
    );
    const source = await this.queries.readSource(timed, table, maximumRows);
    const test: PostgresNormalizationTableTest = {
      candidates,
      findings: [],
      query: timed,
      refuted: new Set(),
      skipped: [],
      source,
      table,
    };
    if (source.rows === 0) {
      test.findings.push(...this.links.suspect(candidates));
      test.skipped.push({
        reason: source.sampled
          ? POSTGRES_NORMALIZATION_EMPTY_SAMPLE_REASON
          : POSTGRES_NORMALIZATION_EMPTY_REASON,
        table,
      });
      return test;
    }

    // Links are few, pairs of columns can take all of the time, and only a table without dependencies may be a join.
    for (const tester of [this.links, this.dependencies, this.joins]) {
      await tester.test(test);
    }
    await this.checkRows(
      query,
      test,
      Math.min(source.tableRows, maximumRows + 1),
    );

    return test;
  }

  // 🌎 Public Methods

  /** Tests every candidate that rows can decide. A table that cannot be read is skipped. */
  async test(
    query: PostgresQuery,
    { candidates, catalog }: PostgresNormalizationScope,
    maximumRows: number,
  ): Promise<PostgresNormalizationTested> {
    const skipped: PostgresNormalizationSkip[] = [];
    const unread = [...catalog.skipped];
    const tables: PostgresNormalizationTable[] = [];
    const tests: PostgresNormalizationTableTest[] = [];
    const progress = {
      done: 0,
      reported: Date.now(),
      start: Date.now(),
      total: catalog.tables.length,
    };
    process.stderr.write(`🔍 Testing tables: ${progress.total}\n`);

    for (const table of catalog.tables) {
      try {
        const test = await this.testCandidates(
          query,
          {
            candidates: candidates.filter(
              (entry) => entry.table === table.name,
            ),
            table: table.name,
          },
          maximumRows,
        );
        tables.push({ ...table, estimatedRows: test.source.tableRows });
        tests.push(test);
        skipped.push(...this.joinLate(test));
      } catch (error) {
        unread.push(this.skipTable(table.name, error));
      }
      progress.done += 1;
      this.reportProgress(progress);
    }

    return {
      counted: { skipped: unread, tables },
      findings: tests.flatMap(({ findings }) => findings),
      refuted: new Map(tests.map(({ refuted, table }) => [table, refuted])),
      skipped,
    };
  }
}
