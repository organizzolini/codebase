import { Injectable } from "@nestjs/common";

import { PostgresqlTablesService } from "../../../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import {
  POSTGRES_NORMALIZATION_MAXIMUM_LUCK,
  POSTGRES_NORMALIZATION_NEAR_SCORE,
} from "../../../../postgresql-normalization.constants";
import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { PostgresNormalizationUntestedError } from "../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { POSTGRES_NORMALIZATION_LINK_SCHEMA } from "./postgresql-normalization-links.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
} from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationTableTest } from "../../postgresql-normalization-tables.types";
import type { PostgresNormalizationSelection } from "../postgresql-normalization-query/postgresql-normalization-query.types";
import type {
  PostgresNormalizationComparison,
  PostgresNormalizationCopy,
  PostgresNormalizationJoin,
  PostgresNormalizationLink,
  PostgresNormalizationLinkMeasure,
  PostgresNormalizationShortcut,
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
    { sql }: PostgresNormalizationSelection,
    alias: string,
  ): string {
    return `(SELECT * FROM ${sql}) AS ${alias}`;
  }

  /** Groups by the parent's value, so that its commonest one tells how far luck goes. */
  private compareCopy(
    source: PostgresNormalizationSelection,
    { column, foreignKey }: PostgresNormalizationCopy,
  ): PostgresNormalizationComparison {
    const copy = this.qualify("child", [column]);
    const original = this.qualify("parent", [column]);

    return {
      agreement: `${copy} IS NOT DISTINCT FROM ${original}`,
      filled: copy,
      from: `${this.aliasSource(source, "child")}
${this.join({ from: "child", key: foreignKey, to: "parent" })}`,
      reached: original,
    };
  }

  /** Looks the shortcut's target up, since the path may reference another key of it. */
  private compareShortcut(
    source: PostgresNormalizationSelection,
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
      filled: "*",
      from: `${this.aliasSource(source, "child")}
${joins.join("\n")}
WHERE ROW(${reached}) IS NOT NULL`,
      reached,
    };
  }

  /** Joins the table a foreign key references, on every column of the key. */
  private join({ from, key, to }: PostgresNormalizationJoin): string {
    return `JOIN ${this.tables.quotePostgresTable(key.referencedTable)} AS ${to} ON ROW(${this.qualify(to, key.referencedColumns)}) = ROW(${this.qualify(from, key.columns)})`;
  }

  /** Grades how the rows agree, unless the commonest value alone could explain it. */
  private judge(
    { source }: PostgresNormalizationTableTest,
    candidate: PostgresNormalizationLink,
    measure: PostgresNormalizationLinkMeasure,
  ): PostgresNormalizationFinding | undefined {
    const { agreeing, commonest, filled, rows } = measure;
    const isExact = agreeing === rows;
    const isLuck =
      rows === 0 ||
      this.measureLuck(measure) > POSTGRES_NORMALIZATION_MAXIMUM_LUCK;
    const redundantCells =
      filled * this.references.listRepeated(candidate).length;
    if (isExact && (isLuck || redundantCells === 0)) {
      return { candidate, grade: "suspected" };
    }
    const score = agreeing / rows;
    // At least half of what luck leaves open must agree, in whole rows so that exactly half counts.
    if (
      !isExact &&
      (isLuck ||
        score < POSTGRES_NORMALIZATION_NEAR_SCORE ||
        2 * (agreeing - commonest) < rows - commonest)
    ) {
      return undefined;
    }

    const confirmed = source.sampled ? "sampled" : "observed";

    return {
      candidate,
      grade: isExact ? confirmed : "near",
      redundantCells,
      rows,
      ...(source.sampled ? { sampledRows: source.rows } : {}),
      score,
    };
  }

  /** Compares the rows of a link, grouped by the value to expect. */
  private async measure(
    { query, source }: PostgresNormalizationTableTest,
    { agreement, filled, from, reached }: PostgresNormalizationComparison,
  ): Promise<PostgresNormalizationLinkMeasure> {
    const [measure] = POSTGRES_NORMALIZATION_LINK_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT coalesce(sum(cells), 0)::float8 AS rows, coalesce(sum(agreeing), 0)::float8 AS agreeing, coalesce(sum(filled), 0)::float8 AS filled, coalesce(max(cells), 0)::float8 AS commonest
FROM (
  SELECT count(*) AS cells, count(*) FILTER (WHERE ${agreement}) AS agreeing, count(${filled}) AS filled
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

  /** The candidates that follow a foreign key. */
  private select(
    candidates: readonly PostgresNormalizationCandidate[],
  ): PostgresNormalizationLink[] {
    return candidates.filter(
      (candidate) =>
        candidate.kind === "copied-parent-column" ||
        candidate.kind === "shortcut-foreign-key",
    );
  }

  // 🌎 Public Methods

  /** What the schema alone suggests, where there are no rows to tell. */
  suspect(
    candidates: readonly PostgresNormalizationCandidate[],
  ): PostgresNormalizationFinding[] {
    return this.select(candidates).map((candidate) => ({
      candidate,
      grade: "suspected",
    }));
  }

  /** Tests the candidates that follow a foreign key and leaves the others out, going on after one that cannot be tested. */
  async test(test: PostgresNormalizationTableTest): Promise<void> {
    const { candidates, findings, skipped, source, table } = test;
    for (const link of this.select(candidates)) {
      try {
        const measure = await this.measure(
          test,
          link.kind === "shortcut-foreign-key"
            ? this.compareShortcut(source, link)
            : this.compareCopy(source, link),
        );
        const finding = this.judge(test, link, measure);
        if (finding) {
          findings.push(finding);
        }
      } catch (error) {
        if (!(error instanceof PostgresNormalizationUntestedError)) {
          throw error;
        }
        skipped.push({
          columns: this.references.listColumns(link),
          reason: error.message,
          table,
        });
      }
    }
  }
}
