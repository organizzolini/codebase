import { Injectable } from "@nestjs/common";

import { POSTGRES_NORMALIZATION_MAXIMUM_LUCK } from "../../../../postgresql-normalization.constants";
import { POSTGRES_NORMALIZATION_JOINS } from "../../../postgresql-normalization-candidates/postgresql-normalization-candidates.constants";
import { PostgresNormalizationUntestedError } from "../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import {
  POSTGRES_NORMALIZATION_COMPONENT_MINIMUM,
  POSTGRES_NORMALIZATION_JOINED_SCHEMA,
  POSTGRES_NORMALIZATION_REPEATING_SCHEMA,
  POSTGRES_NORMALIZATION_SHARED_SCHEMA,
} from "./postgresql-normalization-joins.constants";

import type { PostgresNormalizationFinding } from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationTableTest } from "../../postgresql-normalization-tables.types";
import type {
  PostgresNormalizationJoinDependency,
  PostgresNormalizationJoinTest,
} from "./postgresql-normalization-joins.types";

/**
 * Tests whether a table is a join of smaller ones: of two parts, which breaks the Fourth Normal Form, or of more, which breaks the Fifth. Rows with an empty cell are left out.
 */
@Injectable()
export class PostgresqlNormalizationJoinsService {
  // 🏗 Dependency Injection

  constructor(private readonly queries: PostgresqlNormalizationQueryService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The finding of parts that join to the table, unless so few rows share them that luck may explain it. */
  private async findJoin(
    { columns, rows: filled, test }: PostgresNormalizationJoinTest,
    candidate: PostgresNormalizationJoinDependency,
  ): Promise<PostgresNormalizationFinding | undefined> {
    const { components } = candidate;
    const windows: string[] = [];
    const counts: string[] = [];
    const shares: string[] = [];
    const repeats: string[] = [];
    for (const [index, component] of components.entries()) {
      const part = `(PARTITION BY ${this.queries.listColumns(component)})`;
      windows.push(
        `count(*) OVER ${part} AS size${index}, min("row number") OVER ${part} < "row number" AS late${index}`,
      );
      counts.push(`count(*) FILTER (WHERE NOT late${index})::float8`);
      shares.push(`size${index} > 1`);
      repeats.push(`late${index}`);
    }
    const [{ distinct, repeated, rows, shared }] =
      POSTGRES_NORMALIZATION_SHARED_SCHEMA.parse(
        await this.queries.run(
          test.query,
          `WITH ${filled}, numbered AS (
  SELECT *, row_number() OVER (ORDER BY ${this.queries.listColumns(columns)}) AS "row number" FROM source
), parted AS (
  SELECT ${windows.join(", ")} FROM numbered
)
SELECT count(*)::float8 AS rows, count(*) FILTER (WHERE ${shares.join(" AND ")})::float8 AS shared, count(*) FILTER (WHERE ${repeats.join(" AND ")})::float8 AS repeated, ARRAY[${counts.join(", ")}] AS distinct
FROM parted`,
          test.source.parameters,
        ),
      );
    // Each row that could be missing is there with even odds.
    if (
      2 * shared <= rows ||
      0.5 ** repeated > POSTGRES_NORMALIZATION_MAXIMUM_LUCK
    ) {
      return undefined;
    }
    const cells = components.reduce(
      (sum, { length }, index) => sum + length * (distinct[index] ?? 0),
      0,
    );

    return {
      candidate,
      grade: "observed",
      redundantCells: Math.max(0, rows * columns.length - cells),
      rows,
    };
  }

  /** Whether parts with every column give back, joined, the rows and no other. One row more is enough to tell. */
  private async holds(
    { columns, rows, test }: PostgresNormalizationJoinTest,
    components: readonly (readonly string[])[],
  ): Promise<boolean> {
    if (
      components.length === 1 ||
      new Set(components.flat()).size < columns.length
    ) {
      return false;
    }
    const joined: string[] = [];
    const reached = new Set<string>();
    for (const [index, component] of components.entries()) {
      const shared = component.filter((column) => reached.has(column));
      const part = `(SELECT DISTINCT ${this.queries.listColumns(component)} FROM source) AS part${index}`;
      joined.push(
        ...(index === 0
          ? [part]
          : shared.length === 0
            ? [`CROSS JOIN ${part}`]
            : [`JOIN ${part} USING (${this.queries.listColumns(shared)})`]),
      );
      for (const column of component) {
        reached.add(column);
      }
    }
    const [{ isSame }] = POSTGRES_NORMALIZATION_JOINED_SCHEMA.parse(
      await this.queries.run(
        test.query,
        `WITH ${rows}
SELECT (SELECT count(*) FROM source) = (
  SELECT count(*) FROM (SELECT FROM ${joined.join(" ")} LIMIT (SELECT count(*) + 1 FROM source)) AS joined
) AS "isSame"`,
        test.source.parameters,
      ),
    );

    return isSame;
  }

  /** Whether half of the rows could share every part. A row past the distinct values shares with one of them at most. */
  private async isRepeating(
    { query, source }: PostgresNormalizationTableTest,
    columns: readonly string[],
  ): Promise<boolean> {
    // Long text is told apart by its hash, which needs no sort of the text.
    const distinct = columns.map(
      (column) =>
        `count(DISTINCT hashtextextended(${this.queries.quoteColumn(column)}::text, 0))`,
    );
    const [{ isRepeating }] = POSTGRES_NORMALIZATION_REPEATING_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT 4 * greatest(${distinct.join(", ")}) < 3 * count(*) AS "isRepeating" FROM ${this.queries.selectFilled(source, columns)}`,
        source.parameters,
      ),
    );

    return isRepeating;
  }

  /** The parts without those, and without the columns, that the join holds without. */
  private async shrink(
    test: PostgresNormalizationJoinTest,
    components: readonly (readonly string[])[],
  ): Promise<string[][]> {
    let kept = components.map((component) => [...component]);
    for (const component of components) {
      const index = kept.findIndex(
        (part) => part.join(",") === component.join(","),
      );
      const without = kept.toSpliced(index, 1);
      if (await this.holds(test, without)) {
        kept = without;
        continue;
      }
      for (const column of component) {
        const smaller = (kept[index] ?? []).filter((name) => name !== column);
        const parts = kept.with(index, smaller);
        if (
          smaller.length >= POSTGRES_NORMALIZATION_COMPONENT_MINIMUM &&
          (await this.holds(test, parts))
        ) {
          kept = parts;
        }
      }
    }

    return kept;
  }

  /** The smallest join that the rows show, of two parts if there is one. */
  private async testJoin(
    table: PostgresNormalizationTableTest,
    candidate: PostgresNormalizationJoinDependency,
  ): Promise<PostgresNormalizationFinding | undefined> {
    const { components } = candidate;
    const columns = [...new Set(components.flat())];
    if (!(await this.isRepeating(table, columns))) {
      return undefined;
    }
    const test = {
      columns,
      // Every row whose cells are all filled.
      rows: `source AS MATERIALIZED (SELECT ${this.queries.listColumns(columns)} FROM ${this.queries.selectFilled(table.source, columns)})`,
      test: table,
    };
    if (!(await this.holds(test, components))) {
      table.refuted.add("join-dependency");
      return undefined;
    }
    const pairs = components.flatMap((left, index) =>
      components.slice(index + 1).map((right) => [left, right]),
    );
    for (const parts of [...pairs, components]) {
      if (parts === components || (await this.holds(test, parts))) {
        const finding = await this.findJoin(test, {
          ...candidate,
          components: await this.shrink(test, parts),
        });
        if (finding) {
          return finding;
        }
      }
    }

    return undefined;
  }

  // 🌎 Public Methods

  /** Tests a table without dependencies, which make joins of their own. Only one read in full can tell. */
  async test(test: PostgresNormalizationTableTest): Promise<void> {
    const { candidates, findings, skipped, source, table } = test;
    const isOpen =
      // An entry without columns means that no dependency could be told.
      skipped.every(({ columns }) => columns !== undefined) &&
      !findings.some(
        ({ candidate, freeText, grade }) =>
          candidate.kind === "dependency" &&
          freeText === undefined &&
          grade !== "near",
      );
    for (const candidate of isOpen ? candidates : []) {
      if (candidate.kind !== "join-dependency") {
        continue;
      }
      const skip = (reason: string): void => {
        skipped.push({
          columns: this.queries.sortNames(candidate.components.flat()),
          reason,
          table,
        });
      };
      if (source.sampled) {
        skip(
          `${POSTGRES_NORMALIZATION_JOINS}, since only a sample of its rows is read`,
        );
        continue;
      }
      try {
        const finding = await this.testJoin(test, candidate);
        if (finding) {
          findings.push(finding);
        }
      } catch (error) {
        if (!(error instanceof PostgresNormalizationUntestedError)) {
          throw error;
        }
        skip(error.message);
      }
    }
  }
}
