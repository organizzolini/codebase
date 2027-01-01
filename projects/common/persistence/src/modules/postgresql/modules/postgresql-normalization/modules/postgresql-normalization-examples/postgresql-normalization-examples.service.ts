import { Injectable } from "@nestjs/common";

import { PostgresqlTablesService } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresNormalizationUntestedError } from "../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import {
  POSTGRES_NORMALIZATION_EXAMPLE_CHARACTERS,
  POSTGRES_NORMALIZATION_EXAMPLE_GROUPS,
  POSTGRES_NORMALIZATION_EXAMPLE_VALUES,
  POSTGRES_NORMALIZATION_EXAMPLES_SCHEMA,
} from "./postgresql-normalization-examples.constants";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresNormalizationFinding } from "../../postgresql-normalization.types";
import type { PostgresNormalizationDependency } from "../postgresql-normalization-dependencies/postgresql-normalization-dependencies.types";
import type { PostgresNormalizationExample } from "./postgresql-normalization-examples.types";

/**
 * Shows the rows that keep a near dependency from holding. What it returns is private, so it is for a terminal alone.
 */
@Injectable()
export class PostgresqlNormalizationExamplesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly queries: PostgresqlNormalizationQueryService,
    private readonly tables: PostgresqlTablesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Writes one determinant with the values that differ, the most frequent first. */
  private describeGroup({
    counts,
    dependents,
    determinant,
    values,
  }: PostgresNormalizationExample): string {
    const shown = dependents.map((dependent, index) => {
      const count = counts[index] ?? 0;

      return `${this.quoteValue(dependent)} (${count} ${count === 1 ? "row" : "rows"})`;
    });
    const hidden = values - shown.length;

    return `  ${determinant.map((value) => this.quoteValue(value)).join(", ")} → ${shown.join(", ")}${hidden === 0 ? "" : `, and ${hidden} more`}`;
  }

  /** Shortens and quotes a value, so that an empty text differs from no value and no control character reaches the terminal. */
  private quoteValue(value: null | string): string {
    const isLong =
      value !== null &&
      value.length > POSTGRES_NORMALIZATION_EXAMPLE_CHARACTERS;

    return JSON.stringify(
      isLong
        ? `${value.slice(0, POSTGRES_NORMALIZATION_EXAMPLE_CHARACTERS)}…`
        : value,
    ).replaceAll(/\p{Cc}/gu, " ");
  }

  /** Selects the determinants with the most rows off their commonest value. */
  private writeQuery({
    dependents,
    determinant,
    table,
  }: PostgresNormalizationDependency["candidate"]): string {
    const names = determinant.map((_, index) => `determinant${index}`);
    const texts = names.map((name) => `${name}::text`).join(", ");
    const columns = [
      ...this.queries.nameColumns(determinant, "determinant"),
      ...this.queries.nameColumns(dependents, "dependent"),
    ];
    const source = { sql: this.tables.quotePostgresTable(table) };

    return `SELECT ARRAY[${texts}] AS determinant, (array_agg(dependent0::text ORDER BY cells DESC, dependent0::text))[1:$1] AS dependents, (array_agg(cells ORDER BY cells DESC, dependent0::text))[1:$1] AS counts, count(*)::float8 AS values
FROM (
  SELECT ${names.join(", ")}, dependent0, count(*)::float8 AS cells
  FROM (SELECT ${columns.join(", ")} FROM ${this.queries.selectFilled(source, determinant)}) AS filled
  GROUP BY ${names.join(", ")}, dependent0
) AS pairs
GROUP BY ${names.join(", ")}
HAVING count(*) > 1
ORDER BY sum(cells) - max(cells) DESC, ${texts}
LIMIT $2`;
  }

  // 🌎 Public Methods

  /** Lines naming each near dependency, then up to 3 of its determinants with the values that differ. */
  async read(
    query: PostgresQuery,
    findings: readonly PostgresNormalizationFinding[],
  ): Promise<string[]> {
    const lines: string[] = [];
    for (const { candidate, grade } of findings) {
      if (grade === "near" && candidate.kind === "dependency") {
        const { dependents, determinant, table } = candidate;
        const title = `- ${table}: ${determinant.join(", ")} → ${dependents.join(", ")}`;
        try {
          const groups = POSTGRES_NORMALIZATION_EXAMPLES_SCHEMA.parse(
            await this.queries.run(query, this.writeQuery(candidate), [
              POSTGRES_NORMALIZATION_EXAMPLE_VALUES,
              POSTGRES_NORMALIZATION_EXAMPLE_GROUPS,
            ]),
          );
          lines.push(
            title,
            ...groups.map((group) => this.describeGroup(group)),
          );
        } catch (error) {
          if (!(error instanceof PostgresNormalizationUntestedError)) {
            throw error;
          }
          lines.push(`${title}: none, since ${error.message}`);
        }
      }
    }
    return lines;
  }
}
