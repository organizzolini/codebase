import { Injectable } from "@nestjs/common";

import { PostgresqlTablesService } from "../../../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { POSTGRES_NORMALIZATION_STATEMENT_MILLISECONDS } from "../../../../postgresql-normalization.constants";

import {
  POSTGRES_NORMALIZATION_CANCELED_CODE,
  POSTGRES_NORMALIZATION_CHANGED_REASON,
  POSTGRES_NORMALIZATION_COUNT_SCHEMA,
  POSTGRES_NORMALIZATION_ERROR_SCHEMA,
  POSTGRES_NORMALIZATION_INCOMPARABLE_REASON,
  POSTGRES_NORMALIZATION_LATE_REASON,
  POSTGRES_NORMALIZATION_PLAN_SCHEMA,
  POSTGRES_NORMALIZATION_UNTESTED_REASONS,
  PostgresNormalizationUntestedError,
} from "./postgresql-normalization-query.constants";

import type {
  PostgresNormalizationQuery,
  PostgresNormalizationSelection,
  PostgresNormalizationSource,
} from "./postgresql-normalization-query.types";

/**
 * Runs the queries that test candidates, so that one failing does not end the run's transaction, and decides which rows they read.
 */
@Injectable()
export class PostgresqlNormalizationQueryService {
  // 🏗 Dependency Injection

  constructor(private readonly tables: PostgresqlTablesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Why an error's test is left out. None of most errors, which end the run. */
  private findReason(
    code: string,
    { end = Infinity }: PostgresNormalizationQuery,
  ): string | undefined {
    return code === POSTGRES_NORMALIZATION_CANCELED_CODE && Date.now() >= end
      ? POSTGRES_NORMALIZATION_LATE_REASON
      : POSTGRES_NORMALIZATION_UNTESTED_REASONS.get(code);
  }

  /** Asks Postgres to plan, not run, a sort by the columns. */
  private async isComparable(
    query: PostgresNormalizationQuery,
    table: string,
    columns: readonly string[],
  ): Promise<boolean> {
    try {
      await this.run(
        query,
        `SELECT FROM ${this.tables.quotePostgresTable(table)} ORDER BY ${this.listColumns(columns)} LIMIT 0`,
      );
      return true;
    } catch (error) {
      if (
        error instanceof PostgresNormalizationUntestedError &&
        error.message === POSTGRES_NORMALIZATION_INCOMPARABLE_REASON
      ) {
        return false;
      }
      throw error;
    }
  }

  /** Releasing alone would keep the query's locks until the run ends, and a migration waiting for one blocks every later reader. */
  private async undo(query: PostgresNormalizationQuery): Promise<void> {
    await query("ROLLBACK TO SAVEPOINT normalization");
    await query("RELEASE SAVEPOINT normalization");
  }

  // 🌎 Public Methods

  /** Counts a source's rows, stopping at `limit` if given. */
  async countRows(
    query: PostgresNormalizationQuery,
    { parameters, sql }: PostgresNormalizationSelection,
    limit?: number,
  ): Promise<number> {
    const [{ rows }] = POSTGRES_NORMALIZATION_COUNT_SCHEMA.parse(
      await this.run(
        query,
        `SELECT count(*)::float8 AS rows FROM (SELECT FROM ${sql} LIMIT $${parameters.length + 1}) AS counted`,
        [...parameters, limit ?? null],
      ),
    );

    return rows;
  }

  /** Quoted columns as SQL lists them. */
  listColumns(columns: readonly string[]): string {
    const quoted: string[] = [];
    for (const column of columns) {
      quoted.push(this.quoteColumn(column));
    }

    return quoted.join(", ");
  }

  /** The columns whose type cannot tell equal values apart, such as `json` and `point`. */
  async listIncomparable(
    query: PostgresNormalizationQuery,
    table: string,
    columns: readonly string[],
  ): Promise<string[]> {
    if (
      columns.length === 0 ||
      (await this.isComparable(query, table, columns))
    ) {
      return [];
    }

    const incomparable: string[] = [];
    for (const column of columns) {
      if (!(await this.isComparable(query, table, [column]))) {
        incomparable.push(column);
      }
    }
    return incomparable;
  }

  /** Names columns `prefix0`, `prefix1`, so that none clashes with a name of the query's own. */
  nameColumns(columns: readonly string[], prefix: string): string[] {
    const named: string[] = [];
    for (const [index, column] of columns.entries()) {
      named.push(`${this.quoteColumn(column)} AS ${prefix}${index}`);
    }

    return named;
  }

  /** Quotes a column's name, doubling any quote inside. */
  quoteColumn(column: string): string {
    return `"${column.replaceAll('"', '""')}"`;
  }

  /** The whole table, or a sample of about `maximumRows` when it is larger. Either may hold no rows. */
  async readSource(
    query: PostgresNormalizationQuery,
    table: string,
    maximumRows: number,
  ): Promise<PostgresNormalizationSource> {
    const sql = this.tables.quotePostgresTable(table);
    const counted = await this.countRows(
      query,
      { parameters: [], sql },
      maximumRows + 1,
    );
    if (counted <= maximumRows) {
      return {
        parameters: [],
        rows: counted,
        sampled: false,
        sql,
        tableRows: counted,
      };
    }
    // The planner scales its count to the table's size now, analyzed or not.
    const [{ "QUERY PLAN": plan }] = POSTGRES_NORMALIZATION_PLAN_SCHEMA.parse(
      await this.run(query, `EXPLAIN (FORMAT JSON) SELECT FROM ${sql}`),
    );
    const tableRows = Math.max(counted, plan[0].Plan["Plan Rows"]);
    const sample = this.sample(table, maximumRows, tableRows);

    return {
      ...sample,
      rows: await this.countRows(query, sample),
      sampled: true,
      tableRows,
    };
  }

  /**
   * Checks that a table still has `rows` rows. Truncated or rewritten, it shows none, even to older snapshots.
   * @throws PostgresNormalizationUntestedError when it shows fewer.
   */
  async requireRows(
    query: PostgresNormalizationQuery,
    table: string,
    rows: number,
  ): Promise<void> {
    const shown = await this.countRows(
      query,
      { parameters: [], sql: this.tables.quotePostgresTable(table) },
      rows,
    );
    if (shown < rows) {
      throw new PostgresNormalizationUntestedError(
        POSTGRES_NORMALIZATION_CHANGED_REASON,
      );
    }
  }

  /**
   * Runs one query under a savepoint and undoes it, so that no table stays locked.
   * @throws PostgresNormalizationUntestedError when other tests can still run.
   */
  async run(
    query: PostgresNormalizationQuery,
    sql: string,
    parameters: readonly unknown[] = [],
  ): Promise<unknown[]> {
    const left = Math.ceil((query.end ?? Infinity) - Date.now());
    if (left <= 0) {
      throw new PostgresNormalizationUntestedError(
        POSTGRES_NORMALIZATION_LATE_REASON,
      );
    }

    await query("SAVEPOINT normalization");
    try {
      if (left < POSTGRES_NORMALIZATION_STATEMENT_MILLISECONDS) {
        // Undoing the savepoint brings the run's own timeout back.
        await query(`SET LOCAL statement_timeout = ${left}`);
      }
      const rows = await query(sql, parameters);
      await this.undo(query);
      return rows;
    } catch (error) {
      const { data } = POSTGRES_NORMALIZATION_ERROR_SCHEMA.safeParse(error);
      const reason = data && this.findReason(data.code, query);
      if (data === undefined || reason === undefined) {
        throw error;
      }
      await this.undo(query);
      throw new PostgresNormalizationUntestedError(reason, data.code, error);
    }
  }

  /** About `rows` rows in whole pages, the same ones until the table changes. */
  sample(
    table: string,
    rows: number,
    tableRows: number,
  ): PostgresNormalizationSelection {
    return {
      parameters: [Math.min(100, (100 * rows) / tableRows)],
      sql: `${this.tables.quotePostgresTable(table)} TABLESAMPLE SYSTEM ($1) REPEATABLE (0)`,
    };
  }

  /** What follows `FROM` to read the rows whose determinant is filled. */
  selectFilled(
    { sql }: Pick<PostgresNormalizationSelection, "sql">,
    determinant: readonly string[],
  ): string {
    const filled: string[] = [];
    for (const column of determinant) {
      filled.push(`${this.quoteColumn(column)} IS NOT NULL`);
    }

    return `${sql} WHERE ${filled.join(" AND ")}`;
  }

  /** Distinct names in a fixed locale, so that every machine sorts alike. */
  sortNames(names: readonly string[]): string[] {
    return [...new Set(names)].toSorted((left, right) =>
      left.localeCompare(right, "en", { numeric: true }),
    );
  }
}
