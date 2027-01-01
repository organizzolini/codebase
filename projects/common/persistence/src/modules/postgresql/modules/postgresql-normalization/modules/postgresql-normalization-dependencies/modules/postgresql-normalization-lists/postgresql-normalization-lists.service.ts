import { Injectable } from "@nestjs/common";

import { POSTGRES_NORMALIZATION_MAXIMUM_LUCK } from "../../../../postgresql-normalization.constants";
import { POSTGRES_NORMALIZATION_LISTS } from "../../../postgresql-normalization-candidates/postgresql-normalization-candidates.constants";
import {
  POSTGRES_NORMALIZATION_LATE_REASON,
  PostgresNormalizationUntestedError,
} from "../../../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "../../../postgresql-normalization-query/postgresql-normalization-query.service";

import {
  POSTGRES_NORMALIZATION_CROSSED_MINIMUM,
  POSTGRES_NORMALIZATION_LISTS_SCHEMA,
} from "./postgresql-normalization-lists.constants";

import type {
  PostgresNormalizationFinding,
  PostgresNormalizationLists,
} from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationTableRun } from "../../postgresql-normalization-dependencies.types";
import type { PostgresNormalizationPairing } from "./postgresql-normalization-lists.types";

/**
 * Tests whether two lists are independent: every value of the determinant has every pairing of them.
 */
@Injectable()
export class PostgresqlNormalizationListsService {
  // 🏗 Dependency Injection

  constructor(private readonly queries: PostgresqlNormalizationQueryService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Counts a list's distinct rows, its columns named by `nameColumns`. */
  private countDistinct(list: readonly string[], prefix: string): string {
    return `count(DISTINCT ROW(${list.map((_, index) => `${prefix}${index}`).join(", ")}))`;
  }

  /** Whether lists around part of the determinant already pair these in full. */
  private isListsImplied(
    { determinant, lists }: PostgresNormalizationLists,
    found: readonly PostgresNormalizationLists[],
  ): boolean {
    return found.some(
      (smaller) =>
        this.isPart(smaller.determinant, determinant) &&
        lists.every((list) =>
          smaller.lists.some((whole) => this.isPart(list, whole)),
        ),
    );
  }

  /** Whether luck explains full pairings, with even odds for each pairing beyond the l + r - 1 that could show every value. */
  private isLuck({
    crossed,
    crossedRows,
    open,
    rows,
  }: PostgresNormalizationPairing): boolean {
    return (
      crossed < POSTGRES_NORMALIZATION_CROSSED_MINIMUM ||
      2 * crossedRows <= rows ||
      0.5 ** open > POSTGRES_NORMALIZATION_MAXIMUM_LUCK
    );
  }

  /** Whether `whole` holds every column of `part`. */
  private isPart(part: readonly string[], whole: readonly string[]): boolean {
    for (const column of part) {
      if (!whole.includes(column)) {
        return false;
      }
    }

    return true;
  }

  /** Tests two lists, or notes them when the table's time is up. */
  private async testInTime(
    run: PostgresNormalizationTableRun,
    candidate: PostgresNormalizationLists,
  ): Promise<PostgresNormalizationFinding | undefined> {
    try {
      return await this.testPair(run, candidate);
    } catch (error) {
      if (!(
        error instanceof PostgresNormalizationUntestedError &&
        error.message === POSTGRES_NORMALIZATION_LATE_REASON
      )) {
        throw error;
      }
      const { determinant, lists } = candidate;
      for (const column of [...determinant, ...lists.flat()]) {
        run.late.add(column);
      }
      return undefined;
    }
  }

  /** The finding of two lists that pair in full, counting the cells that one table per list would save. */
  private async testPair(
    { limits, query, source, tested }: PostgresNormalizationTableRun,
    candidate: PostgresNormalizationLists,
  ): Promise<PostgresNormalizationFinding | undefined> {
    const {
      determinant,
      lists: [left, right],
    } = candidate;
    const columns = [
      ...this.queries.nameColumns(determinant, "determinant"),
      ...this.queries.nameColumns(left, "left"),
      ...this.queries.nameColumns(right, "right"),
    ];
    const [lists] = POSTGRES_NORMALIZATION_LISTS_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT coalesce(sum(cells), 0)::float8 AS rows, count(*)::float8 AS groups, coalesce(sum(lefts), 0)::float8 AS lefts, coalesce(sum(rights), 0)::float8 AS rights, coalesce(every(pairs = lefts * rights), false) AS complete, count(*) FILTER (WHERE lefts > 1 AND rights > 1)::float8 AS crossed, coalesce(sum(cells) FILTER (WHERE lefts > 1 AND rights > 1), 0)::float8 AS "crossedRows", coalesce(sum((lefts - 1) * (rights - 1)), 0)::float8 AS open
FROM (
  SELECT sum(cells) AS cells, count(*) AS pairs, ${this.countDistinct(left, "left")} AS lefts, ${this.countDistinct(right, "right")} AS rights
  FROM (
    SELECT ${columns.join(", ")}, count(*) AS cells
    FROM ${this.queries.selectFilled(source, determinant)}
    GROUP BY ${columns.map((_, index) => index + 1).join(", ")}
  ) AS paired
  GROUP BY ${determinant.map((_, index) => `determinant${index}`).join(", ")}
) AS grouped`,
        source.parameters,
      ),
    );
    const { complete, crossed, groups, lefts, rights, rows } = lists;
    if (!complete && groups > 0) {
      tested.refuted.push({ candidate, sampled: false });
    }
    if (!complete || crossed === 0 || rows / groups < limits.minimumSupport) {
      return undefined;
    }
    if (this.isLuck(lists)) {
      return { candidate, grade: "suspected" };
    }

    return {
      candidate,
      grade: "observed",
      redundantCells:
        (rows - lefts) * left.length + (rows - rights) * right.length,
      rows,
      support: rows / groups,
    };
  }

  // 🌎 Public Methods

  /** Tests lists on a table read in full, since a sample misses pairings. */
  async test(
    run: PostgresNormalizationTableRun,
    candidates: readonly PostgresNormalizationLists[],
  ): Promise<void> {
    const { limits, source, table, tested } = run;
    if (candidates.length === 0) {
      return;
    }
    if (source.sampled) {
      tested.skipped.push({
        columns: [
          ...new Set(
            candidates.flatMap(({ determinant, lists }) => [
              ...determinant,
              ...lists.flat(),
            ]),
          ),
        ].toSorted((left, right) =>
          left.localeCompare(right, "en", { numeric: true }),
        ),
        reason: `${POSTGRES_NORMALIZATION_LISTS}, since a sample leaves out pairings of a table over ${limits.maximumRows} rows`,
        table,
      });
      return;
    }

    const confirmed: PostgresNormalizationLists[] = [];
    const suspected: PostgresNormalizationLists[] = [];
    for (const candidate of candidates.toSorted(
      (left, right) => left.determinant.length - right.determinant.length,
    )) {
      const finding = this.isListsImplied(candidate, confirmed)
        ? undefined
        : await this.testInTime(run, candidate);
      const isSuspected = finding?.grade === "suspected";
      // One that luck explains still implies larger ones that it explains too.
      if (
        finding &&
        !(isSuspected && this.isListsImplied(candidate, suspected))
      ) {
        (isSuspected ? suspected : confirmed).push(candidate);
        tested.findings.push(finding);
      }
    }
  }
}
