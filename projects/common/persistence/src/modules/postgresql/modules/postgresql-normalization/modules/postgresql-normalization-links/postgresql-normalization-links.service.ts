import { Injectable } from "@nestjs/common";

import { PostgresqlTablesService } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { POSTGRES_NORMALIZATION_MAXIMUM_LUCK } from "../../postgresql-normalization.constants";
import { PostgresqlNormalizationReferencesService } from "../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import {
  POSTGRES_NORMALIZATION_LATE_REASON,
  PostgresNormalizationUntestedError,
} from "../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import {
  POSTGRES_NORMALIZATION_LINK_SCHEMA,
  POSTGRES_NORMALIZATION_NEAR_SHARE,
} from "./postgresql-normalization-links.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
  PostgresNormalizationLimits,
  PostgresNormalizationSkip,
  PostgresNormalizationTested,
} from "../../postgresql-normalization.types";
import type {
  PostgresNormalizationQuery,
  PostgresNormalizationSource,
} from "../postgresql-normalization-query/postgresql-normalization-query.types";
import type {
  PostgresNormalizationComparison,
  PostgresNormalizationCopy,
  PostgresNormalizationJoin,
  PostgresNormalizationLink,
  PostgresNormalizationLinkMeasure,
  PostgresNormalizationLinkRun,
  PostgresNormalizationShortcut,
  PostgresNormalizationTotal,
} from "./postgresql-normalization-links.types";

/**
 * Tests the candidates that follow a foreign key against the rows it links. Rows with an empty step on the way are left out.
 */
@Injectable()
export class PostgresqlNormalizationLinksService {
  // 🏗 Dependency Injection

  constructor(
    private readonly queries: PostgresqlNormalizationQueryService,
    private readonly references: PostgresqlNormalizationReferencesService,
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

  /** Groups by the parent's value, so that its commonest one tells how far luck goes. */
  private compareCopy(
    source: PostgresNormalizationSource,
    { column, foreignKey }: PostgresNormalizationCopy,
  ): PostgresNormalizationComparison {
    const copy = this.qualify("child", [column]);
    const original = this.qualify("parent", [column]);

    return {
      agreement: `${copy} IS NOT DISTINCT FROM ${original}`,
      blank: `${copy}::text = ''`,
      filled: copy,
      from: `${this.aliasSource(source, "child")}
${this.join({ from: "child", key: foreignKey, to: "parent" })}`,
      reached: original,
    };
  }

  /** Looks the shortcut's target up, since the path may reference another key of it. */
  private compareShortcut(
    source: PostgresNormalizationSource,
    { path, shortcut }: PostgresNormalizationShortcut,
  ): PostgresNormalizationComparison {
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
    return {
      agreement: `ROW(${reached}) IS NOT DISTINCT FROM ROW(${expected})`,
      blank: "false",
      filled: "*",
      from: `${this.aliasSource(source, "child")}
${joins.join("\n")}
WHERE ROW(${reached}) IS NOT NULL`,
      reached,
    };
  }

  /** Counts the children of every parent, 0 for one without any. */
  private compareTotal(
    source: PostgresNormalizationSource,
    { childKey, childTable, column }: PostgresNormalizationTotal,
  ): PostgresNormalizationComparison {
    const keys = childKey.columns.map((_, index) => `children.key${index}`);
    const counted = "coalesce(children.cells, 0)";

    return {
      agreement: `${this.qualify("parent", [column])} = ${counted}`,
      blank: "false",
      filled: "*",
      from: `${this.aliasSource(source, "parent")}
LEFT JOIN (
  SELECT ${this.queries.nameColumns(childKey.columns, "key").join(", ")}, count(*) AS cells
  FROM ${this.tables.quotePostgresTable(childTable)}
  GROUP BY ${keys.map((_, index) => index + 1).join(", ")}
) AS children ON ROW(${this.qualify("parent", childKey.referencedColumns)}) = ROW(${keys.join(", ")})`,
      reached: counted,
    };
  }

  /**
   * Counts the children of a total, all of which it is compared with.
   * @throws PostgresNormalizationUntestedError when there are too many.
   */
  private async countChildren(
    { limits: { maximumRows }, query }: PostgresNormalizationLinkRun,
    { childTable }: PostgresNormalizationTotal,
  ): Promise<number> {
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

    return rows;
  }

  /** Joins the table a foreign key references, on every column of the key. */
  private join({ from, key, to }: PostgresNormalizationJoin): string {
    return `JOIN ${this.tables.quotePostgresTable(key.referencedTable)} AS ${to} ON ROW(${this.qualify(to, key.referencedColumns)}) = ROW(${this.qualify(from, key.columns)})`;
  }

  /** Grades how the rows agree, unless the commonest value alone could explain it. */
  private judge(
    { source }: PostgresNormalizationLinkRun,
    candidate: PostgresNormalizationLink,
    measure: PostgresNormalizationLinkMeasure,
  ): PostgresNormalizationFinding | undefined {
    const { agreeing, blank, commonest, filled, rows } = measure;
    if (rows === 0) {
      return this.suspect(candidate);
    }

    const isCopy = candidate.kind === "copied-parent-column";
    const score = agreeing / rows;
    const tested = {
      candidate,
      ...(2 * blank > filled ? { doubts: { blank: true, prose: [] } } : {}),
      redundantCells: filled * this.references.listRepeated(candidate).length,
      rows,
      ...(source.sampledRows === undefined
        ? {}
        : { sampledRows: source.sampledRows }),
      score,
    };
    const isLuck =
      this.measureLuck(measure) > POSTGRES_NORMALIZATION_MAXIMUM_LUCK;
    if (agreeing === rows) {
      return tested.redundantCells === 0 || isLuck
        ? this.suspect(candidate)
        : { ...tested, grade: source.sampled ? "sampled" : "observed" };
    }
    // At least half of what luck leaves open must agree, in whole rows so that exactly half counts.
    if (
      isLuck ||
      2 * (agreeing - commonest) < rows - commonest ||
      (!isCopy && score < POSTGRES_NORMALIZATION_NEAR_SHARE)
    ) {
      return undefined;
    }

    return {
      ...tested,
      grade: "near",
      ...(isCopy ? { possibleSnapshot: true } : {}),
    };
  }

  /** Compares the rows of a link, grouped by the value to expect. */
  private async measure(
    { query, source }: PostgresNormalizationLinkRun,
    {
      agreement,
      blank,
      filled,
      from,
      reached,
    }: PostgresNormalizationComparison,
  ): Promise<PostgresNormalizationLinkMeasure> {
    const [measure] = POSTGRES_NORMALIZATION_LINK_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT coalesce(sum(cells), 0)::float8 AS rows, coalesce(sum(agreeing), 0)::float8 AS agreeing, coalesce(sum(blank), 0)::float8 AS blank, coalesce(sum(filled), 0)::float8 AS filled, coalesce(max(cells), 0)::float8 AS commonest
FROM (
  SELECT count(*) AS cells, count(*) FILTER (WHERE ${agreement}) AS agreeing, count(*) FILTER (WHERE ${blank}) AS blank, count(${filled}) AS filled
  FROM ${from}
  GROUP BY ${reached}
) AS grouped`,
        source.parameters,
      ),
    );

    return measure;
  }

  /** An upper bound on the chance that as many rows agree by luck, each as often as the commonest value occurs. */
  private measureLuck({
    agreeing,
    commonest,
    rows,
  }: PostgresNormalizationLinkMeasure): number {
    const groups = [
      { expected: commonest, found: agreeing },
      { expected: rows - commonest, found: rows - agreeing },
    ].filter(({ found }) => found > 0);

    return Math.exp(
      groups.reduce(
        (sum, { expected, found }) => sum + found * Math.log(expected / found),
        0,
      ),
    );
  }

  /** Lists columns of an aliased table. */
  private qualify(alias: string, columns: readonly string[]): string {
    const qualified: string[] = [];
    for (const column of columns) {
      qualified.push(`${alias}.${this.queries.quoteColumn(column)}`);
    }

    return qualified.join(", ");
  }

  /** The entry of a link that could not be tested. */
  private skip(
    link: PostgresNormalizationLink,
    { message }: PostgresNormalizationUntestedError,
  ): PostgresNormalizationSkip {
    return {
      columns: this.references.listColumns(link),
      reason: message,
      table: link.table,
    };
  }

  /** What only the schema suggests, where the rows cannot tell. */
  private suspect(
    candidate: PostgresNormalizationLink,
  ): PostgresNormalizationFinding {
    return { candidate, grade: "suspected" };
  }

  /** Tests one link by its kind. */
  private async testLink(
    run: PostgresNormalizationLinkRun,
    link: PostgresNormalizationLink,
  ): Promise<PostgresNormalizationFinding | undefined> {
    if (link.kind === "stored-total") {
      const { query, source } = run;
      const children = await this.countChildren(run, link);
      const measure = await this.measure(run, this.compareTotal(source, link));
      // Children gone since would read as totals that are wrong.
      await this.queries.requireRows(query, link.childTable, children);

      return this.judge(run, link, measure);
    }

    const comparison =
      link.kind === "shortcut-foreign-key"
        ? this.compareShortcut(run.source, link)
        : this.compareCopy(run.source, link);

    return this.judge(run, link, await this.measure(run, comparison));
  }

  /** Tests the links from one table, going on after one that cannot be tested. */
  private async testTable(
    run: PostgresNormalizationLinkRun,
    links: readonly PostgresNormalizationLink[],
    { findings, refuted, skipped }: PostgresNormalizationTested,
  ): Promise<void> {
    for (const link of links) {
      try {
        const finding = await this.testLink(run, link);
        if (finding) {
          findings.push(finding);
        } else {
          refuted.push({ candidate: link, sampled: run.source.sampled });
        }
      } catch (error) {
        if (!(error instanceof PostgresNormalizationUntestedError)) {
          throw error;
        }
        skipped.push(this.skip(link, error));
      }
    }
  }

  // 🌎 Public Methods

  /** Tests the candidates that follow a foreign key and leaves the others out. A table without rows leaves its own suspected. */
  async test(
    query: PostgresNormalizationQuery,
    candidates: PostgresNormalizationCandidate[],
    limits: PostgresNormalizationLimits,
  ): Promise<PostgresNormalizationTested> {
    const tested: PostgresNormalizationTested = {
      findings: [],
      refuted: [],
      skipped: [],
    };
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
        if (error.message === POSTGRES_NORMALIZATION_LATE_REASON) {
          tested.skipped.push(...own.map((link) => this.skip(link, error)));
          continue;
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
