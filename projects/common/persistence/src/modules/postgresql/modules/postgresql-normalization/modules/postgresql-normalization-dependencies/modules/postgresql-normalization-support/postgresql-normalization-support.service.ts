import { Injectable } from "@nestjs/common";

import { POSTGRES_NORMALIZATION_MAXIMUM_LUCK } from "../../../../postgresql-normalization.constants";
import { PostgresqlNormalizationQueryService } from "../../../postgresql-normalization-query/postgresql-normalization-query.service";
import { POSTGRES_NORMALIZATION_DISCARD_MINIMUM_ROWS } from "../../postgresql-normalization-dependencies.constants";

import { POSTGRES_NORMALIZATION_SUPPORT_SCHEMA } from "./postgresql-normalization-support.constants";

import type { PostgresNormalizationLimits } from "../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationCounted,
  PostgresNormalizationMeasure,
  PostgresNormalizationSpread,
  PostgresNormalizationTableRun,
} from "../../postgresql-normalization-dependencies.types";

/**
 * Tells whether a determinant repeats enough to show a rule, and asks a large table for no more than it takes to know.
 */
@Injectable()
export class PostgresqlNormalizationSupportService {
  // 🏗 Dependency Injection

  constructor(private readonly queries: PostgresqlNormalizationQueryService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Groups the rows by a determinant alone. */
  private async countGroups(
    { query, source }: PostgresNormalizationTableRun,
    determinant: readonly string[],
  ): Promise<PostgresNormalizationCounted> {
    const [counted] = POSTGRES_NORMALIZATION_SUPPORT_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT coalesce(sum(cells), 0)::float8 AS rows, count(*)::float8 AS groups
FROM (
  SELECT count(*) AS cells
  FROM ${this.queries.selectFilled(source, determinant)}
  GROUP BY ${determinant.map((column) => this.queries.quoteColumn(column)).join(", ")}
) AS grouped`,
        source.parameters,
      ),
    );

    return { ...counted, determinant };
  }

  /** Whether a part that repeats too little rules the whole out. Each row lost to another column's empty cells takes at most one group. */
  private isRuledOut(
    { empties, limits }: PostgresNormalizationTableRun,
    { determinant: part, groups, rows }: PostgresNormalizationCounted,
    determinant: readonly string[],
  ): boolean {
    let lost = 0;
    for (const column of determinant) {
      lost += part.includes(column) ? 0 : (empties.get(column) ?? 0);
    }

    return (
      groups > lost &&
      !this.isMet(limits, { groups: groups - lost, rows: rows - lost })
    );
  }

  // 🌎 Public Methods

  /** Whether luck explains it. Each row after a group's first agrees with a chance of at most the commonest value's share. */
  isLuck(
    { groups, repeats, rows }: PostgresNormalizationMeasure,
    { commonest }: PostgresNormalizationSpread,
  ): boolean {
    return (
      repeats === 0 ||
      commonest ** (rows - groups) > POSTGRES_NORMALIZATION_MAXIMUM_LUCK
    );
  }

  /** Whether a determinant repeats enough to tell a rule from chance. */
  isMet(
    { minimumSupport }: PostgresNormalizationLimits,
    { groups, rows }: Pick<PostgresNormalizationCounted, "groups" | "rows">,
  ): boolean {
    return rows > groups && rows / groups >= minimumSupport;
  }

  /** Whether a determinant may repeat enough. A small table is not asked, since measuring it takes as long. */
  async isReachable(
    run: PostgresNormalizationTableRun,
    determinant: readonly string[],
  ): Promise<boolean> {
    const { empties, limits, query, source, sparse } = run;
    if (source.tableRows <= POSTGRES_NORMALIZATION_DISCARD_MINIMUM_ROWS) {
      return true;
    }
    const parts = sparse.filter((part) =>
      part.determinant.every((column) => determinant.includes(column)),
    );
    for (const column of parts.length === 0 ? [] : determinant) {
      if (!empties.has(column)) {
        const empty = await this.queries.countRows(query, {
          parameters: source.parameters,
          sql: `${source.sql} WHERE ${this.queries.quoteColumn(column)} IS NULL`,
        });
        empties.set(column, empty);
      }
    }
    if (parts.some((part) => this.isRuledOut(run, part, determinant))) {
      return false;
    }

    const counted = await this.countGroups(run, determinant);
    if (this.isMet(limits, counted)) {
      return true;
    }
    sparse.push(counted);
    this.noteUnrepeated(run, determinant);
    return false;
  }

  /** Notes a determinant that only the whole table could judge, when a sample repeats it too little. */
  noteUnrepeated(
    { source, unrepeated }: PostgresNormalizationTableRun,
    determinant: readonly string[],
  ): void {
    if (source.sampled) {
      for (const column of determinant) {
        unrepeated.add(column);
      }
    }
  }
}
