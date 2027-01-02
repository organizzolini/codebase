import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationQueryService } from "../../../postgresql-normalization-query/postgresql-normalization-query.service";

import {
  POSTGRES_NORMALIZATION_PROSE_SCHEMA,
  POSTGRES_NORMALIZATION_PROSE_WORDS,
  POSTGRES_NORMALIZATION_WRITTEN_SCHEMA,
} from "./postgresql-normalization-doubts.constants";

import type { PostgresNormalizationDoubts } from "../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationMeasure,
  PostgresNormalizationTableRun,
} from "../../postgresql-normalization-dependencies.types";

/**
 * Tells from the rows why a dependency that holds may still be no rule. A remark fits few rows, so it seems to decide everything, and empty strings agree without saying anything.
 */
@Injectable()
export class PostgresqlNormalizationDoubtsService {
  // 🏗 Dependency Injection

  constructor(private readonly queries: PostgresqlNormalizationQueryService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Why a dependency that holds, or nearly, may be no rule, if anything says so. */
  async explain(
    run: PostgresNormalizationTableRun,
    {
      candidate: { determinant },
      dependent,
      repeats,
    }: PostgresNormalizationMeasure,
  ): Promise<PostgresNormalizationDoubts | undefined> {
    const { query, source } = run;
    for (const column of determinant.filter((name) => !run.prose.has(name))) {
      const value = `${this.queries.quoteColumn(column)}::text`;
      // Telling values apart takes a sort, so only a column with a space gets one.
      const [read] = POSTGRES_NORMALIZATION_PROSE_SCHEMA.parse(
        await this.queries.run(
          query,
          `SELECT CASE WHEN EXISTS (SELECT FROM ${source.sql} WHERE ${value} ~ '[[:space:]]') THEN (
  SELECT avg(array_length(regexp_split_to_array(trim(value), '[[:space:]]+'), 1)) >= ${POSTGRES_NORMALIZATION_PROSE_WORDS}
  FROM (SELECT DISTINCT ${value} AS value FROM ${source.sql} WHERE ${value} <> '') AS valued
) ELSE false END AS prose`,
          source.parameters,
        ),
      );
      run.prose.set(column, read.prose);
    }

    const columns = [...determinant, dependent].map((column) =>
      this.queries.quoteColumn(column),
    );
    // Counts as `repeats` does, without rows where a column is an empty string.
    const [written] = POSTGRES_NORMALIZATION_WRITTEN_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT coalesce(sum(cells - 1), 0)::float8 AS repeats
FROM (
  SELECT count(*) AS cells FROM ${source.sql}
  WHERE ${columns.map((column) => `${column}::text <> ''`).join(" AND ")}
  GROUP BY ${columns.join(", ")}
) AS grouped`,
        source.parameters,
      ),
    );
    const blank = 2 * written.repeats < repeats;
    const prose = determinant.filter((column) => run.prose.get(column));

    return blank || prose.length > 0 ? { blank, prose } : undefined;
  }
}
