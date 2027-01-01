import { Injectable } from "@nestjs/common";

import { PostgresqlTablesService } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { POSTGRES_NORMALIZATION_STATEMENT_MILLISECONDS } from "../../postgresql-normalization.constants";

import {
  POSTGRES_NORMALIZATION_CANCELED_CODE,
  POSTGRES_NORMALIZATION_CHANGED_REASON,
  POSTGRES_NORMALIZATION_COUNT_SCHEMA,
  POSTGRES_NORMALIZATION_EMPTY_REASON,
  POSTGRES_NORMALIZATION_EMPTY_SAMPLE_REASON,
  POSTGRES_NORMALIZATION_ERROR_SCHEMA,
  POSTGRES_NORMALIZATION_INCOMPARABLE_REASON,
  POSTGRES_NORMALIZATION_LATE_REASON,
  POSTGRES_NORMALIZATION_PLAN_SCHEMA,
  POSTGRES_NORMALIZATION_UNTESTED_REASONS,
  PostgresNormalizationUntestedError,
} from "./postgresql-normalization-query.constants";

import type {
  PostgresNormalizationQuery,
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
        `SELECT FROM ${this.tables.quotePostgresTable(table)} ORDER BY ${columns.map((column) => this.quoteColumn(column)).join(", ")} LIMIT 0`,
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
    {
      parameters,
      sql,
    }: Pick<PostgresNormalizationSource, "parameters" | "sql">,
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

  /** Counts a table's rows, or asks the planner when there are more than `maximumRows`. */
  async countTable(
    query: PostgresNormalizationQuery,
    table: string,
    maximumRows: number,
  ): Promise<number> {
    const sql = this.tables.quotePostgresTable(table);
    const rows = await this.countRows(
      query,
      { parameters: [], sql },
      maximumRows + 1,
    );
    if (rows <= maximumRows) {
      return rows;
    }

    // The planner scales its count to the table's size now, analyzed or not.
    const [{ "QUERY PLAN": plan }] = POSTGRES_NORMALIZATION_PLAN_SCHEMA.parse(
      await this.run(query, `EXPLAIN (FORMAT JSON) SELECT FROM ${sql}`),
    );

    return Math.max(rows, plan[0].Plan["Plan Rows"]);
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

  /**
   * The whole table, or a sample of about `maximumRows` when it is larger.
   * @throws PostgresNormalizationUntestedError when either holds no rows.
   */
  async readSource(
    query: PostgresNormalizationQuery,
    table: string,
    maximumRows: number,
  ): Promise<PostgresNormalizationSource> {
    const rows = await this.countTable(query, table, maximumRows);
    if (rows === 0) {
      throw new PostgresNormalizationUntestedError(
        POSTGRES_NORMALIZATION_EMPTY_REASON,
      );
    }
    if (rows <= maximumRows) {
      return {
        parameters: [],
        sampled: false,
        sql: this.tables.quotePostgresTable(table),
        tableRows: rows,
      };
    }

    const sample = this.sample(table, maximumRows, rows);
    const sampledRows = await this.countRows(query, sample);
    if (sampledRows === 0) {
      throw new PostgresNormalizationUntestedError(
        POSTGRES_NORMALIZATION_EMPTY_SAMPLE_REASON,
      );
    }
    return { ...sample, sampledRows };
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
  ): PostgresNormalizationSource {
    return {
      parameters: [Math.min(100, (100 * rows) / tableRows)],
      sampled: true,
      sql: `${this.tables.quotePostgresTable(table)} TABLESAMPLE SYSTEM ($1) REPEATABLE (0)`,
      tableRows,
    };
  }

  /** What follows `FROM` to read the rows whose determinant is filled. */
  selectFilled(
    { sql }: Pick<PostgresNormalizationSource, "sql">,
    determinant: readonly string[],
  ): string {
    const filled: string[] = [];
    for (const column of determinant) {
      filled.push(`${this.quoteColumn(column)} IS NOT NULL`);
    }

    return `${sql} WHERE ${filled.join(" AND ")}`;
  }
}
