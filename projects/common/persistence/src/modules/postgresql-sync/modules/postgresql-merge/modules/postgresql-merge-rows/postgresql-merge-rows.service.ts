import { Injectable } from "@nestjs/common";

import {
  POSTGRES_MERGE_FETCH_SCHEMA,
  PostgresMergeError,
} from "../../postgresql-merge.constants";
import { PostgresqlMergeSqlService } from "../postgresql-merge-sql/postgresql-merge-sql.service";

import {
  POSTGRES_MERGE_SEQUENCES_SCHEMA,
  POSTGRES_MERGE_SEQUENCES_SQL,
  POSTGRES_MERGE_TOUCHED_SCHEMA,
  POSTGRES_MERGE_UPSERT_SCHEMA,
  POSTGRES_MERGE_VALUES_SCHEMA,
  primaryKeyCollisionMessage,
  unresolvedLinkMessage,
} from "./postgresql-merge-rows.constants";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresMergeLink,
  PostgresMergeResult,
  PostgresMergeTable,
} from "../../postgresql-merge.types";
import type {
  PostgresMergePage,
  PostgresMergePages,
  PostgresMergeStatements,
  PostgresMergeTableWork,
} from "./postgresql-merge-rows.types";

/**
 * Merges one table a page at a time: reads pages from the source cursor,
 * verifies, upserts, and later writes the deferred links. Each public method
 * calls helpers, and those call none.
 */
@Injectable()
export class PostgresqlMergeRowsService {
  // 🏗 Dependency Injection

  constructor(private readonly sql: PostgresqlMergeSqlService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Moves each sequence the table draws from past its rows, never back. */
  private async advanceSequences(
    query: PostgresQuery,
    name: string,
  ): Promise<void> {
    const sequences = POSTGRES_MERGE_SEQUENCES_SCHEMA.parse(
      await query(POSTGRES_MERGE_SEQUENCES_SQL, [name]),
    );

    for (const { name: column, sequence } of sequences) {
      await query(
        `SELECT setval($1::regclass, counted.maximum) FROM (SELECT max(${this.sql.quoteIdentifier(column)}) AS maximum FROM ${name}) AS counted WHERE counted.maximum IS NOT NULL AND counted.maximum > coalesce(pg_sequence_last_value($1::regclass), 0)`,
        [sequence],
      );
    }
  }

  /** The statements that read the table and its deferred links, named after `cursor`. */
  private declarationsOf(
    { columns, limit, links, name, table }: PostgresMergeTable,
    cursor: string,
  ): Pick<PostgresMergeStatements, "declare" | "declareDeferred"> {
    return {
      declare: this.sql.declareCursorSql(
        name,
        {
          ...columns,
          limit,
          selfReference: links.find(
            ({ deferred, parent }) => parent === table && !deferred,
          )?.column,
        },
        cursor,
      ),
      declareDeferred: this.sql.declareCursorSql(
        name,
        {
          all: [...columns.primary, ...this.sql.deferredColumns(links)],
          limit,
          matchKey: columns.matchKey,
          primary: columns.primary,
        },
        `${cursor}_deferred`,
      ),
    };
  }

  /** The ids, or key values, a check found, as text. */
  private async findValues(
    query: PostgresQuery,
    sql: string,
    page: string,
  ): Promise<string[]> {
    const values: string[] = [];
    for (const { value } of POSTGRES_MERGE_VALUES_SCHEMA.parse(
      await query(sql, [page]),
    )) {
      values.push(value);
    }
    return values;
  }

  /** The statements for the table's translated and deferred links. */
  private linkStatementsOf(
    details: PostgresMergeTable,
  ): Pick<PostgresMergeStatements, "deferredWrites" | "unresolved"> {
    const deferredWrites: string[] = [];
    const unresolved: { link: PostgresMergeLink; sql: string }[] = [];
    for (const link of details.links) {
      if (link.deferred) {
        deferredWrites.push(this.sql.deferredWriteSql(details, link));
      } else {
        unresolved.push({
          link,
          sql: this.sql.unresolvedSql(details.name, link),
        });
      }
    }
    return { deferredWrites, unresolved };
  }

  /**
   * One page of rows from `cursor`, a JSON array of text each, until the table
   * ends. A page holds one level, so a row's parent is always on an earlier one.
   */
  private async *pagesOf({
    cursor,
    declare,
    pageRows,
    query,
  }: PostgresMergePages): AsyncGenerator<string> {
    await query(declare);
    for (;;) {
      const rows = POSTGRES_MERGE_FETCH_SCHEMA.parse(
        await query(`FETCH FORWARD ${String(pageRows)} FROM ${cursor}`),
      );
      const levels = new Map<number | null | undefined, string[]>();
      for (const { level, row } of rows) {
        const texts = levels.get(level);
        if (texts === undefined) levels.set(level, [row]);
        else texts.push(row);
      }
      for (const texts of levels.values()) yield `[${texts.join(",")}]`;
      if (rows.length < pageRows) break;
    }
    await query(`CLOSE ${cursor}`);
  }

  /** Upserts one page, then records its rows in the table's id map. */
  private async upsertPage(
    query: PostgresQuery,
    { fill, upsert }: PostgresMergeStatements,
    page: string,
  ): Promise<{ inserted: number; updated: number }> {
    const written = POSTGRES_MERGE_UPSERT_SCHEMA.parse(
      await query(upsert, [page]),
    );
    const inserted = written.filter((row) => row.inserted).length;
    if (fill !== undefined) await query(fill, [page]);
    return { inserted, updated: written.length - inserted };
  }

  /**
   * Refuses a page with a missing parent or a primary-key collision.
   * @throws PostgresMergeError.
   */
  private async verifyPage({
    page,
    query,
    statements,
    table,
  }: PostgresMergePage): Promise<void> {
    for (const { link, sql } of statements.unresolved) {
      const values = await this.findValues(query, sql, page);
      if (values.length > 0) {
        throw new PostgresMergeError(
          unresolvedLinkMessage({
            column: link.column,
            parent: link.parent,
            table,
            values,
          }),
        );
      }
    }

    if (statements.collision === undefined) return;
    const colliding = await this.findValues(query, statements.collision, page);
    if (colliding.length > 0) {
      throw new PostgresMergeError(
        primaryKeyCollisionMessage(table, colliding),
      );
    }
  }

  /** Writes the deferred links, counting the rows they change. */
  private async writeDeferred(
    { cursor, pageRows, queries }: PostgresMergeTableWork,
    statements: Pick<
      PostgresMergeStatements,
      "declareDeferred" | "deferredWrites"
    >,
  ): Promise<number> {
    let changed = 0;
    if (statements.deferredWrites.length === 0) return changed;

    for await (const page of this.pagesOf({
      cursor: `${cursor}_deferred`,
      declare: statements.declareDeferred,
      pageRows,
      query: queries.source,
    })) {
      changed += await this.writeDeferredPage(
        queries.target,
        statements.deferredWrites,
        page,
      );
    }
    return changed;
  }

  /** Writes a page's deferred links, counting the rows changed that no earlier write touched. */
  private async writeDeferredPage(
    query: PostgresQuery,
    deferredWrites: readonly string[],
    page: string,
  ): Promise<number> {
    let changed = 0;
    for (const sql of deferredWrites) {
      for (const { touched } of POSTGRES_MERGE_TOUCHED_SCHEMA.parse(
        await query(sql, [page]),
      )) {
        if (!touched) changed += 1;
      }
    }
    return changed;
  }

  /** The statements that write the table's pages. */
  private writeStatementsOf(
    details: PostgresMergeTable,
  ): Pick<PostgresMergeStatements, "collision" | "fill" | "upsert"> {
    const rows = this.sql.translatedRowsSql(details);
    return {
      collision: this.sql.collisionSql(details, rows),
      fill: this.sql.fillMapSql(details, rows),
      upsert: this.sql.upsertPageSql(details, rows),
    };
  }

  // 🌎 Public Methods

  /**
   * Writes the table's deferred links, which need every table's ids, and adds
   * the rows that changed to its result.
   */
  async finishDeferred(
    work: PostgresMergeTableWork,
    result: PostgresMergeResult,
  ): Promise<PostgresMergeResult> {
    const statements = {
      ...this.declarationsOf(work.details, work.cursor),
      ...this.linkStatementsOf(work.details),
    };
    const changed = await this.writeDeferred(work, statements);
    return { ...result, updated: result.updated + changed };
  }

  /**
   * Merges one table: reads it from the source a page at a time, translates and
   * upserts each page; its deferred links wait for `finishDeferred`.
   */
  async mergeRows({
    advance,
    cursor,
    details,
    pageRows,
    queries,
  }: PostgresMergeTableWork): Promise<PostgresMergeResult> {
    const statements = {
      ...this.declarationsOf(details, cursor),
      ...this.linkStatementsOf(details),
      ...this.writeStatementsOf(details),
    };
    const counts = { inserted: 0, updated: 0 };

    for await (const page of this.pagesOf({
      cursor,
      declare: statements.declare,
      pageRows,
      query: queries.source,
    })) {
      await this.verifyPage({
        page,
        query: queries.target,
        statements,
        table: details.table,
      });
      const written = await this.upsertPage(queries.target, statements, page);
      counts.inserted += written.inserted;
      counts.updated += written.updated;
    }
    // Sequences are not transactional, so a dry run must not move them.
    if (advance === true) {
      await this.advanceSequences(queries.target, details.name);
    }

    return {
      inserted: counts.inserted,
      table: details.table,
      updated: counts.updated,
    };
  }
}
