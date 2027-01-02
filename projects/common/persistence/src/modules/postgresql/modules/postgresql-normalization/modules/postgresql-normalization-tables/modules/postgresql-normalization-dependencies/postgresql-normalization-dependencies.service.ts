import { Injectable } from "@nestjs/common";

import {
  POSTGRES_NORMALIZATION_MAXIMUM_LUCK,
  POSTGRES_NORMALIZATION_NEAR_SCORE,
} from "../../../../postgresql-normalization.constants";
import {
  POSTGRES_NORMALIZATION_INCOMPARABLE_REASON,
  POSTGRES_NORMALIZATION_LATE_REASON,
  PostgresNormalizationUntestedError,
} from "../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationCountsService } from "./modules/postgresql-normalization-counts/postgresql-normalization-counts.service";
import {
  POSTGRES_NORMALIZATION_DISCARD_MINIMUM_ROWS,
  POSTGRES_NORMALIZATION_DISCARD_ROWS,
  POSTGRES_NORMALIZATION_DISCARD_SHARE,
  POSTGRES_NORMALIZATION_MINIMUM_SUPPORT,
  POSTGRES_NORMALIZATION_UNREPEATED_REASON,
} from "./postgresql-normalization-dependencies.constants";

import type { PostgresNormalizationFinding } from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationTableTest } from "../../postgresql-normalization-tables.types";
import type {
  PostgresNormalizationCounted,
  PostgresNormalizationDependency,
  PostgresNormalizationDeterminant,
  PostgresNormalizationKnown,
  PostgresNormalizationMeasure,
  PostgresNormalizationScore,
  PostgresNormalizationSpread,
  PostgresNormalizationTableRun,
} from "./postgresql-normalization-dependencies.types";

/**
 * Tests the candidates inside one table against its rows. Rows with an empty determinant are left out, and an empty dependent counts as a value of its own.
 */
@Injectable()
export class PostgresqlNormalizationDependenciesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly counts: PostgresqlNormalizationCountsService,
    private readonly queries: PostgresqlNormalizationQueryService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The best score possible: a group of 3 values has 2 rows or more that disagree. */
  private boundScore({
    excess,
    groups,
    rows,
  }: PostgresNormalizationMeasure): number {
    return this.score({ groups, purity: 1 - excess / rows, rows, spread: 0 });
  }

  /** What a small sample of a large table does not rule out. */
  private async discard(
    run: PostgresNormalizationTableRun,
    tests: PostgresNormalizationDeterminant,
  ): Promise<PostgresNormalizationDeterminant> {
    const { query, source, table } = run;
    if (source.tableRows <= POSTGRES_NORMALIZATION_DISCARD_MINIMUM_ROWS) {
      return tests;
    }

    const measures = await this.counts.measure(
      query,
      this.queries.sample(
        table,
        POSTGRES_NORMALIZATION_DISCARD_ROWS,
        source.tableRows,
      ),
      tests,
    );

    // Near leaves at most 5% of all rows off their group's commonest value,
    // and so about that of any sample, however its values repeat.
    const dependencies = measures.filter(
      ({ excess, rows }) =>
        excess === 0 ||
        (!source.sampled &&
          excess <= rows * POSTGRES_NORMALIZATION_DISCARD_SHARE),
    );
    if (dependencies.length < measures.length) {
      run.refuted.add("dependency");
    }

    return { ...tests, dependencies };
  }

  /** Smaller determinants first, since what they show decides what larger ones add. */
  private groupByDeterminant(
    candidates: readonly PostgresNormalizationDependency["candidate"][],
  ): PostgresNormalizationDeterminant[] {
    const groups = new Map<string, PostgresNormalizationDeterminant>();
    for (const candidate of candidates) {
      const { dependents, determinant } = candidate;
      const key = JSON.stringify(determinant);
      const group = groups.get(key) ?? { dependencies: [], determinant };
      group.dependencies.push(
        ...dependents.map((dependent) => ({
          candidate: { ...candidate, dependents: [dependent] },
          dependent,
        })),
      );
      groups.set(key, group);
    }

    return [...groups.values()].toSorted(
      (left, right) => left.determinant.length - right.determinant.length,
    );
  }

  /** Whether so many rows disagree that no spread of the values makes it near. A sample can show no near one. */
  private isContradicted(
    { source }: PostgresNormalizationTableRun,
    measure: PostgresNormalizationMeasure,
  ): boolean {
    const least = source.sampled ? 1 : POSTGRES_NORMALIZATION_NEAR_SCORE;

    return this.boundScore(measure) < least;
  }

  /** Whether part of the determinant already determines the dependent. */
  private isKnown(
    dependent: string,
    determinant: readonly string[],
    known: readonly PostgresNormalizationKnown[],
  ): boolean {
    return known.some(
      (smaller) =>
        smaller.dependent === dependent &&
        smaller.determinant.every((column) => determinant.includes(column)),
    );
  }

  /** Whether luck explains it. Each row after a group's first agrees with a chance of at most the commonest value's share. */
  private isLuck(
    { groups, repeats, rows }: PostgresNormalizationMeasure,
    { commonest }: PostgresNormalizationSpread,
  ): boolean {
    return (
      repeats === 0 ||
      commonest ** (rows - groups) > POSTGRES_NORMALIZATION_MAXIMUM_LUCK
    );
  }

  /** Whether a determinant repeats enough to tell a rule from chance. */
  private isMet({
    groups,
    rows,
  }: Pick<PostgresNormalizationCounted, "groups" | "rows">): boolean {
    return (
      rows > groups && rows / groups >= POSTGRES_NORMALIZATION_MINIMUM_SUPPORT
    );
  }

  /** Whether a determinant may repeat enough. A small table is not asked, since measuring it takes as long. */
  private async isReachable(
    run: PostgresNormalizationTableRun,
    determinant: readonly string[],
  ): Promise<boolean> {
    const { empties, query, source, sparse } = run;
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

    const counted = await this.counts.countGroups(query, source, determinant);
    if (this.isMet(counted)) {
      return true;
    }
    sparse.push(counted);
    this.noteUnrepeated(run, determinant);
    return false;
  }

  /** Whether a part that repeats too little rules the whole out. Each row lost to another column's empty cells takes at most one group. */
  private isRuledOut(
    { empties }: PostgresNormalizationTableRun,
    { determinant: part, groups, rows }: PostgresNormalizationCounted,
    determinant: readonly string[],
  ): boolean {
    let lost = 0;
    for (const column of determinant) {
      lost += part.includes(column) ? 0 : (empties.get(column) ?? 0);
    }

    return (
      groups > lost && !this.isMet({ groups: groups - lost, rows: rows - lost })
    );
  }

  /** Leaves out columns whose values cannot be told apart, and lists them as skipped. */
  private async keepComparable(
    { query, skipped, table }: PostgresNormalizationTableTest,
    candidates: readonly PostgresNormalizationDependency["candidate"][],
  ): Promise<PostgresNormalizationDependency["candidate"][]> {
    const columns = new Set(
      candidates.flatMap(({ dependents, determinant }) => [
        ...determinant,
        ...dependents,
      ]),
    );
    const incomparable = await this.queries.listIncomparable(query, table, [
      ...columns,
    ]);
    if (incomparable.length === 0) {
      return [...candidates];
    }

    skipped.push({
      columns: incomparable,
      reason: POSTGRES_NORMALIZATION_INCOMPARABLE_REASON,
      table,
    });

    return candidates
      .filter(
        ({ determinant }) =>
          !determinant.some((column) => incomparable.includes(column)),
      )
      .map((candidate) => ({
        ...candidate,
        dependents: candidate.dependents.filter(
          (column) => !incomparable.includes(column),
        ),
      }));
  }

  /** Lists columns as not tested, if there are any. */
  private listColumns(
    { skipped, table }: PostgresNormalizationTableTest,
    columns: readonly string[],
    reason: string,
  ): void {
    if (columns.length > 0) {
      skipped.push({ columns: this.queries.sortNames(columns), reason, table });
    }
  }

  /** Measures the dependencies that smaller determinants and a small sample leave open. */
  private async measureOpen(
    run: PostgresNormalizationTableRun,
    { dependencies, determinant }: PostgresNormalizationDeterminant,
  ): Promise<PostgresNormalizationMeasure[]> {
    const exact = run.known.filter((smaller) => smaller.exact);
    const open = await this.discard(run, {
      dependencies: dependencies.filter(
        ({ dependent }) => !this.isKnown(dependent, determinant, exact),
      ),
      determinant,
    });
    const isReachable =
      open.dependencies.length > 0 &&
      (await this.isReachable(run, determinant));

    return isReachable ? this.counts.measure(run.query, run.source, open) : [];
  }

  /** Notes a determinant that only the whole table could judge, when a sample repeats it too little. */
  private noteUnrepeated(
    { source, unrepeated }: PostgresNormalizationTableRun,
    determinant: readonly string[],
  ): void {
    for (const column of source.sampled ? determinant : []) {
      unrepeated.add(column);
    }
  }

  /** The determining columns that hold free text, each read once. A failed query leaves a finding without them. */
  private async readFreeText(
    { freeText, query, source }: PostgresNormalizationTableRun,
    determinant: readonly string[],
  ): Promise<string[]> {
    try {
      for (const column of determinant.filter((name) => !freeText.has(name))) {
        freeText.set(
          column,
          await this.counts.isFreeText(query, source, column),
        );
      }
    } catch (error) {
      if (!(error instanceof PostgresNormalizationUntestedError)) {
        throw error;
      }
    }

    return determinant.filter((column) => freeText.get(column));
  }

  /** The μ+ of a dependency: how much better than chance it predicts, from 0 to 1. */
  private score({
    groups,
    purity,
    rows,
    spread,
  }: PostgresNormalizationScore): number {
    const error = (1 - purity) / (1 - spread);

    return Math.max(0, 1 - (error * (rows - 1)) / (rows - groups));
  }

  /** The finding of one dependency that holds, or nearly, with enough repetition. What luck explains is undecided. */
  private async testMeasure(
    run: PostgresNormalizationTableRun,
    measure: PostgresNormalizationMeasure,
  ): Promise<PostgresNormalizationFinding | undefined> {
    const { query, source } = run;
    const { candidate, excess, groups, repeats, rows } = measure;
    const isExact = excess === 0;
    const spreads = await this.counts.readSpread(query, source, measure);
    const { purity, spread, values } = spreads;
    const score = isExact ? 1 : this.score({ groups, purity, rows, spread });
    // A column of one value agrees with everything, so it says nothing. A table emptied meanwhile has none.
    if (values < 2 || (isExact && this.isLuck(measure, spreads))) {
      return undefined;
    }
    // Empty cells alone can make one almost hold that repeats nothing.
    if (
      score < POSTGRES_NORMALIZATION_NEAR_SCORE ||
      (!isExact && repeats === 0)
    ) {
      run.refuted.add("dependency");
      return undefined;
    }

    const confirmed = source.sampled ? "sampled" : "observed";

    return {
      candidate,
      grade: isExact ? confirmed : "near",
      redundantCells: repeats,
      rows,
      ...(source.sampled ? { sampledRows: source.rows } : {}),
      score,
    };
  }

  /** Tests what was measured of one determinant, and adds what holds to those known. */
  private async testMeasures(
    run: PostgresNormalizationTableRun,
    measures: readonly PostgresNormalizationMeasure[],
  ): Promise<void> {
    const remaining = measures.filter(
      ({ candidate, dependent, excess }) =>
        excess === 0 ||
        !this.isKnown(dependent, candidate.determinant, run.known),
    );
    for (const measure of remaining) {
      if (this.isContradicted(run, measure)) {
        run.refuted.add("dependency");
        continue;
      }
      const { determinant } = measure.candidate;
      const isMet = this.isMet(measure);
      if (measure.excess === 0 && !isMet) {
        this.noteUnrepeated(run, determinant);
      }
      // Too little repetition leaves it undecided, as luck does.
      const finding = isMet ? await this.testMeasure(run, measure) : undefined;
      if (finding) {
        const freeText = await this.readFreeText(run, determinant);
        run.findings.push({
          ...finding,
          ...(freeText.length === 0 ? {} : { freeText }),
        });
      }
      // One that holds undecided still implies larger ones.
      if (finding ?? measure.excess === 0) {
        run.known.push({
          dependent: measure.dependent,
          determinant,
          exact: measure.excess === 0,
        });
      }
    }
  }

  // 🌎 Public Methods

  /** Tests the dependencies inside one table, stopping at the first query that cannot run. */
  async test(test: PostgresNormalizationTableTest): Promise<void> {
    const { candidates, skipped, table } = test;
    const run: PostgresNormalizationTableRun = {
      ...test,
      empties: new Map(),
      freeText: new Map(),
      known: [],
      late: [],
      sparse: [],
      unrepeated: new Set(),
    };
    try {
      const dependencies = await this.keepComparable(
        test,
        candidates.filter((candidate) => candidate.kind === "dependency"),
      );
      const determinants = this.groupByDeterminant(dependencies);
      for (const tests of determinants) {
        try {
          await this.testMeasures(run, await this.measureOpen(run, tests));
        } catch (error) {
          // When the first is out of time, the whole table is untested.
          if (
            !(error instanceof PostgresNormalizationUntestedError) ||
            error.message !== POSTGRES_NORMALIZATION_LATE_REASON ||
            tests === determinants[0]
          ) {
            throw error;
          }
          run.late.push(...tests.determinant);
        }
      }
    } catch (error) {
      if (!(error instanceof PostgresNormalizationUntestedError)) {
        throw error;
      }
      skipped.push({ reason: error.message, table });
    }
    // A table that stopped early still says what came before.
    this.listColumns(run, run.late, POSTGRES_NORMALIZATION_LATE_REASON);
    this.listColumns(
      run,
      [...run.unrepeated],
      POSTGRES_NORMALIZATION_UNREPEATED_REASON,
    );
  }
}
