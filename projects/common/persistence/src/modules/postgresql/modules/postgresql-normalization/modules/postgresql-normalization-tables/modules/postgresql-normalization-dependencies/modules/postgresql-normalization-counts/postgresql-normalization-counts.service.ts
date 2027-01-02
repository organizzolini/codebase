import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationQueryService } from "../../../postgresql-normalization-query/postgresql-normalization-query.service";
import {
  POSTGRES_NORMALIZATION_FREE_TEXT_SCHEMA,
  POSTGRES_NORMALIZATION_FREE_TEXT_WORDS,
  POSTGRES_NORMALIZATION_GROUPS_SCHEMA,
  POSTGRES_NORMALIZATION_MEASURE_SCHEMA,
  POSTGRES_NORMALIZATION_SPREAD_SCHEMA,
} from "../../postgresql-normalization-dependencies.constants";

import type {
  PostgresNormalizationQuery,
  PostgresNormalizationSelection,
} from "../../../postgresql-normalization-query/postgresql-normalization-query.types";
import type {
  PostgresNormalizationCounted,
  PostgresNormalizationDependency,
  PostgresNormalizationDeterminant,
  PostgresNormalizationMeasure,
  PostgresNormalizationSpread,
} from "../../postgresql-normalization-dependencies.types";

/**
 * Reads what the rows show of dependencies. Rows with an empty determinant are left out, and an empty dependent counts as a value of its own.
 */
@Injectable()
export class PostgresqlNormalizationCountsService {
  // 🏗 Dependency Injection

  constructor(private readonly queries: PostgresqlNormalizationQueryService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Groups the rows by a determinant alone. */
  async countGroups(
    query: PostgresNormalizationQuery,
    source: PostgresNormalizationSelection,
    determinant: readonly string[],
  ): Promise<PostgresNormalizationCounted> {
    const [counted] = POSTGRES_NORMALIZATION_GROUPS_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT coalesce(sum(cells), 0)::float8 AS rows, count(*)::float8 AS groups
FROM (
  SELECT count(*) AS cells
  FROM ${this.queries.selectFilled(source, determinant)}
  GROUP BY ${this.queries.listColumns(determinant)}
) AS grouped`,
        source.parameters,
      ),
    );

    return { ...counted, determinant };
  }

  /** Whether a column's values average several words. Each fits few rows, so it seems to decide everything. */
  async isFreeText(
    query: PostgresNormalizationQuery,
    { parameters, sql }: PostgresNormalizationSelection,
    column: string,
  ): Promise<boolean> {
    const name = this.queries.quoteColumn(column);
    // Some collations refuse regular expressions.
    const value = `${name}::text COLLATE "C"`;
    // Telling values apart takes a sort, so only text with a space gets one.
    const [{ isFreeText }] = POSTGRES_NORMALIZATION_FREE_TEXT_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT CASE WHEN EXISTS (SELECT FROM ${sql} WHERE ${value} ~ '[[:space:]]' AND (SELECT typcategory FROM pg_type WHERE oid = pg_typeof(${name})) = 'S') THEN (
  SELECT avg(array_length(regexp_split_to_array(trim(value), '[[:space:]]+'), 1)) >= ${POSTGRES_NORMALIZATION_FREE_TEXT_WORDS}
  FROM (SELECT DISTINCT ${value} AS value FROM ${sql} WHERE ${value} <> '') AS valued
) ELSE false END AS "isFreeText"`,
        parameters,
      ),
    );

    return isFreeText;
  }

  /** Measures every dependent of one determinant with one grouped query. Groups of one row never disagree, so they are only counted. */
  async measure(
    query: PostgresNormalizationQuery,
    source: PostgresNormalizationSelection,
    { dependencies, determinant }: PostgresNormalizationDeterminant,
  ): Promise<PostgresNormalizationMeasure[]> {
    if (dependencies.length === 0) {
      return [];
    }

    const filled = this.queries.selectFilled(source, determinant);
    const keys = determinant.map((column) => this.queries.quoteColumn(column));
    const columns = this.queries.nameColumns(determinant, "determinant");
    const perGroup: string[] = [];
    const excesses: string[] = [];
    const repeats: string[] = [];
    for (const [index, { dependent }] of dependencies.entries()) {
      columns.push(
        `${this.queries.quoteColumn(dependent)} AS dependent${index}`,
      );
      perGroup.push(
        `count(dependent${index}) AS filled${index}, count(DISTINCT dependent${index}) AS distinct${index}`,
      );
      excesses.push(
        `sum(distinct${index} + (filled${index} < cells)::int - 1)::float8`,
      );
      repeats.push(`sum(filled${index} - distinct${index})::float8`);
    }
    // Telling values apart is slow for each group, however small.
    const [measured] = POSTGRES_NORMALIZATION_MEASURE_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT (SELECT count(*)::float8 FROM ${filled}) AS rows, coalesce(sum(cells), 0)::float8 AS "repeatedRows", count(*)::float8 AS "repeatedGroups", ARRAY[${excesses.join(", ")}] AS excesses, ARRAY[${repeats.join(", ")}] AS repeats
FROM (
  SELECT count(*) AS cells, ${perGroup.join(", ")}
  FROM (
    SELECT ${columns.join(", ")}, count(*) OVER (PARTITION BY ${keys.join(", ")}) AS size
    FROM ${filled}
  ) AS sized
  WHERE size > 1
  GROUP BY ${keys.map((_, index) => `determinant${index}`).join(", ")}
) AS grouped`,
        source.parameters,
      ),
    );

    return dependencies.map((dependency, index) => ({
      candidate: dependency.candidate,
      dependent: dependency.dependent,
      excess: measured.excesses[index] ?? 0,
      groups: measured.rows - measured.repeatedRows + measured.repeatedGroups,
      repeats: measured.repeats[index] ?? 0,
      rows: measured.rows,
    }));
  }

  /** Reads how one dependent's values spread, within the groups and overall. */
  async readSpread(
    query: PostgresNormalizationQuery,
    source: PostgresNormalizationSelection,
    { candidate, dependent }: PostgresNormalizationDependency,
  ): Promise<PostgresNormalizationSpread> {
    const determinant = this.queries.nameColumns(
      candidate.determinant,
      "determinant",
    );
    const [spread] = POSTGRES_NORMALIZATION_SPREAD_SCHEMA.parse(
      await this.queries.run(
        query,
        `WITH pairs AS (
  SELECT ${determinant.join(", ")}, ${this.queries.quoteColumn(dependent)} AS dependent, count(*)::float8 AS cells
  FROM ${this.queries.selectFilled(source, candidate.determinant)}
  GROUP BY ${[...determinant, dependent].map((_, index) => index + 1).join(", ")}
)
SELECT count(*)::float8 AS values, coalesce(max(cells) / sum(cells), 0) AS commonest, coalesce(sum(cells * cells) / sum(cells) ^ 2, 0) AS spread, coalesce((
  SELECT sum(agreeing) FROM (
    SELECT sum(cells * cells) / sum(cells) AS agreeing FROM pairs GROUP BY ${determinant.map((_, index) => `determinant${index}`).join(", ")}
  ) AS grouped
) / sum(cells), 0) AS purity
FROM (SELECT sum(cells) AS cells FROM pairs GROUP BY dependent) AS valued`,
        source.parameters,
      ),
    );

    return spread;
  }
}
