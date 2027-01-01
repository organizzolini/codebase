import { Injectable } from "@nestjs/common";

import { PostgresqlTablesService } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresNormalizationUntestedError } from "../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import {
  POSTGRES_NORMALIZATION_COPY_SCHEMA,
  POSTGRES_NORMALIZATION_NEAR_SHARE,
  POSTGRES_NORMALIZATION_SHORTCUT_SCHEMA,
  POSTGRES_NORMALIZATION_SNAPSHOT_SHARE,
  POSTGRES_NORMALIZATION_TOTAL_SCHEMA,
} from "./postgresql-normalization-links.constants";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
  PostgresNormalizationLimits,
  PostgresNormalizationTested,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationSource } from "../postgresql-normalization-query/postgresql-normalization-query.types";
import type {
  PostgresNormalizationCopy,
  PostgresNormalizationJoin,
  PostgresNormalizationLink,
  PostgresNormalizationLinkMeasure,
  PostgresNormalizationLinkRun,
  PostgresNormalizationShortcut,
  PostgresNormalizationShortcutMeasure,
  PostgresNormalizationTotal,
  PostgresNormalizationTotalMeasure,
} from "./postgresql-normalization-links.types";

/**
 * Tests the candidates that follow a foreign key against the rows it links. Rows with an empty step on the way are left out.
 */
@Injectable()
export class PostgresqlNormalizationLinksService {
  // 🏗 Dependency Injection

  constructor(
    private readonly queries: PostgresqlNormalizationQueryService,
    private readonly tables: PostgresqlTablesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Names a source, which an alias straight after a sample could not. */
  private aliasSource(
    { sql }: PostgresNormalizationSource,
    alias: string,
  ): string {
    return `(SELECT * FROM ${sql}) AS ${alias}`;
  }

  /** The finding of a link tested, `near` unless every row agrees. */
  private grade(
    { source }: PostgresNormalizationLinkRun,
    candidate: PostgresNormalizationLink,
    { agreeing, redundantCells, rows }: PostgresNormalizationLinkMeasure,
  ): PostgresNormalizationFinding {
    const confirmed = source.sampled ? "sampled" : "observed";

    return {
      candidate,
      grade: agreeing === rows ? confirmed : "near",
      redundantCells,
      rows,
      score: agreeing / rows,
    };
  }

  /** Joins the table a foreign key references, on every column of the key. */
  private join({ from, key, to }: PostgresNormalizationJoin): string {
    return `JOIN ${this.tables.quotePostgresTable(key.referencedTable)} AS ${to} ON ROW(${this.qualify(to, key.referencedColumns)}) = ROW(${this.qualify(from, key.columns)})`;
  }

  /** Looks the shortcut's target up, since the path may reference another key of it. */
  private async measureShortcut(
    { query, source }: PostgresNormalizationLinkRun,
    { path, shortcut }: PostgresNormalizationShortcut,
  ): Promise<PostgresNormalizationShortcutMeasure> {
    const steps = path.map((key, index) => ({
      from: index === 0 ? "child" : `step${index}`,
      key,
      to: `step${index + 1}`,
    }));
    const last = steps.slice(-1);
    const reached = last
      .map(({ from, key }) => this.qualify(from, key.columns))
      .join(", ");
    const expected = last
      .map(({ key }) => this.qualify("target", key.referencedColumns))
      .join(", ");
    const joins = [
      ...steps.slice(0, -1),
      { from: "child", key: shortcut, to: "target" },
    ].map((step) => this.join(step));
    // A row is not null only when none of its columns is.
    const [measure] = POSTGRES_NORMALIZATION_SHORTCUT_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT count(*)::float8 AS rows,
  count(*) FILTER (WHERE ROW(${reached}) IS NOT DISTINCT FROM ROW(${expected}))::float8 AS agreeing,
  count(DISTINCT ROW(${expected}))::float8 AS targets
FROM ${this.aliasSource(source, "child")}
${joins.join("\n")}
WHERE ROW(${reached}) IS NOT NULL`,
        source.parameters,
      ),
    );

    return measure;
  }

  /** Counts the children of every parent, 0 for one without any. */
  private async measureTotal(
    { query, source }: PostgresNormalizationLinkRun,
    { childKey, childTable, column }: PostgresNormalizationTotal,
  ): Promise<PostgresNormalizationTotalMeasure> {
    const keys = childKey.columns.map((_, index) => `children.key${index}`);
    const [measure] = POSTGRES_NORMALIZATION_TOTAL_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT count(*)::float8 AS rows,
  count(*) FILTER (WHERE total = coalesce(cells, 0))::float8 AS agreeing,
  count(cells)::float8 AS parents,
  count(DISTINCT total)::float8 AS totals
FROM (
  SELECT ${this.qualify("parent", [column])} AS total, children.cells
  FROM ${this.aliasSource(source, "parent")}
  LEFT JOIN (
    SELECT ${this.queries.nameColumns(childKey.columns, "key").join(", ")}, count(*) AS cells
    FROM ${this.tables.quotePostgresTable(childTable)}
    GROUP BY ${keys.map((_, index) => index + 1).join(", ")}
  ) AS children ON ROW(${this.qualify("parent", childKey.referencedColumns)}) = ROW(${keys.join(", ")})
) AS counted`,
        source.parameters,
      ),
    );

    return measure;
  }

  /** Lists columns of an aliased table. */
  private qualify(alias: string, columns: readonly string[]): string {
    return columns
      .map((column) => `${alias}.${this.queries.quoteColumn(column)}`)
      .join(", ");
  }

  /**
   * Checks that a total can be compared with all of its children.
   * @throws PostgresNormalizationUntestedError when there are too many.
   */
  private async requireChildren(
    { limits: { maximumRows }, query }: PostgresNormalizationLinkRun,
    { childTable }: PostgresNormalizationTotal,
  ): Promise<void> {
    const rows = await this.queries.countRows(
      query,
      { parameters: [], sql: this.tables.quotePostgresTable(childTable) },
      maximumRows + 1,
    );
    if (rows > maximumRows) {
      throw new PostgresNormalizationUntestedError(
        `a stored total needs every child, and ${childTable} has more than ${maximumRows} rows`,
      );
    }
  }

  /** What only the schema suggests, with no rows to tell. */
  private suspect(
    candidate: PostgresNormalizationLink,
  ): PostgresNormalizationFinding {
    return { candidate, grade: "suspected" };
  }

  /** A copy must beat the matches that the parents' commonest value alone would give. */
  private async testCopy(
    run: PostgresNormalizationLinkRun,
    candidate: PostgresNormalizationCopy,
  ): Promise<PostgresNormalizationFinding | undefined> {
    const { column, foreignKey } = candidate;
    const [{ agreeing, commonest, filled, rows }] =
      POSTGRES_NORMALIZATION_COPY_SCHEMA.parse(
        await this.queries.run(
          run.query,
          `WITH pairs AS (
  SELECT ${this.qualify("child", [column])} AS copy, ${this.qualify("parent", [column])} AS original, count(*) AS cells
  FROM ${this.aliasSource(run.source, "child")}
  ${this.join({ from: "child", key: foreignKey, to: "parent" })}
  GROUP BY 1, 2
)
SELECT coalesce(sum(cells), 0)::float8 AS rows,
  coalesce(sum(cells) FILTER (WHERE copy IS NOT DISTINCT FROM original), 0)::float8 AS agreeing,
  coalesce(sum(cells) FILTER (WHERE copy IS NOT NULL), 0)::float8 AS filled,
  (SELECT coalesce(max(cells), 0)::float8 FROM (SELECT sum(cells) AS cells FROM pairs GROUP BY original) AS originals) AS commonest
FROM pairs`,
          run.source.parameters,
        ),
      );
    if (rows === 0) {
      return this.suspect(candidate);
    }
    if (
      agreeing <= commonest ||
      agreeing <= rows * POSTGRES_NORMALIZATION_SNAPSHOT_SHARE
    ) {
      return undefined;
    }

    return {
      ...this.grade(run, candidate, { agreeing, redundantCells: filled, rows }),
      ...(agreeing === rows ? {} : { possibleSnapshot: true }),
    };
  }

  /** Tests a shortcut, whose paths may meet at one row only by chance. */
  private async testShortcut(
    run: PostgresNormalizationLinkRun,
    candidate: PostgresNormalizationShortcut,
  ): Promise<PostgresNormalizationFinding | undefined> {
    const { agreeing, rows, targets } = await this.measureShortcut(
      run,
      candidate,
    );
    if (agreeing / rows < POSTGRES_NORMALIZATION_NEAR_SHARE) {
      return undefined;
    }

    return targets < 2
      ? this.suspect(candidate)
      : this.grade(run, candidate, {
          agreeing,
          redundantCells: rows * candidate.columns.length,
          rows,
        });
  }

  /** Tests the links from one table, going on after one that cannot be tested. */
  private async testTable(
    run: PostgresNormalizationLinkRun,
    links: readonly PostgresNormalizationLink[],
    { findings, skipped }: PostgresNormalizationTested,
  ): Promise<void> {
    for (const link of links) {
      try {
        const finding =
          link.kind === "copied-parent-column"
            ? await this.testCopy(run, link)
            : link.kind === "stored-total"
              ? await this.testTotal(run, link)
              : await this.testShortcut(run, link);
        if (finding) {
          findings.push(finding);
        }
      } catch (error) {
        if (!(error instanceof PostgresNormalizationUntestedError)) {
          throw error;
        }
        skipped.push({
          columns: "columns" in link ? link.columns : [link.column],
          reason: error.message,
          table: link.table,
        });
      }
    }
  }

  /** Tests a total. One that never changes, such as 0, agrees by chance. */
  private async testTotal(
    run: PostgresNormalizationLinkRun,
    candidate: PostgresNormalizationTotal,
  ): Promise<PostgresNormalizationFinding | undefined> {
    await this.requireChildren(run, candidate);
    const { agreeing, parents, rows, totals } = await this.measureTotal(
      run,
      candidate,
    );
    if (agreeing / rows < POSTGRES_NORMALIZATION_NEAR_SHARE) {
      return undefined;
    }
    if (parents === 0) {
      return this.suspect(candidate);
    }

    return totals < 2
      ? undefined
      : this.grade(run, candidate, { agreeing, redundantCells: rows, rows });
  }

  // 🌎 Public Methods

  /** Tests the candidates that follow a foreign key and leaves the others out. A table without rows leaves its own suspected. */
  async test(
    query: PostgresQuery,
    candidates: PostgresNormalizationCandidate[],
    limits: PostgresNormalizationLimits,
  ): Promise<PostgresNormalizationTested> {
    const tested: PostgresNormalizationTested = { findings: [], skipped: [] };
    const links = candidates.filter(
      (candidate) =>
        candidate.kind === "copied-parent-column" ||
        candidate.kind === "shortcut-foreign-key" ||
        candidate.kind === "stored-total",
    );

    for (const table of new Set(links.map((link) => link.table))) {
      const own = links.filter((link) => link.table === table);
      try {
        const source = await this.queries.readSource(
          query,
          table,
          limits.maximumRows,
        );
        await this.testTable({ limits, query, source }, own, tested);
      } catch (error) {
        if (!(error instanceof PostgresNormalizationUntestedError)) {
          throw error;
        }
        tested.skipped.push({ reason: error.message, table });
        // Without a code no query failed: there were no rows to read.
        if (error.code === undefined) {
          tested.findings.push(...own.map((link) => this.suspect(link)));
        }
      }
    }

    return tested;
  }
}
