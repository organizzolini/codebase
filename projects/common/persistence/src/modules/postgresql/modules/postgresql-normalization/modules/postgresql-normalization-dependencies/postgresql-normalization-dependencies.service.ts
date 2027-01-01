import { Injectable } from "@nestjs/common";

import {
  POSTGRES_NORMALIZATION_INCOMPARABLE_REASON,
  POSTGRES_NORMALIZATION_LATE_REASON,
  PostgresNormalizationUntestedError,
} from "../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationListsService } from "./modules/postgresql-normalization-lists/postgresql-normalization-lists.service";
import { PostgresqlNormalizationMeasureService } from "./modules/postgresql-normalization-measure/postgresql-normalization-measure.service";
import { PostgresqlNormalizationSupportService } from "./modules/postgresql-normalization-support/postgresql-normalization-support.service";
import {
  POSTGRES_NORMALIZATION_DISCARD_MINIMUM_ROWS,
  POSTGRES_NORMALIZATION_DISCARD_ROWS,
  POSTGRES_NORMALIZATION_DISCARD_SHARE,
  POSTGRES_NORMALIZATION_NEAR_SCORE,
  POSTGRES_NORMALIZATION_UNREPEATED_REASON,
} from "./postgresql-normalization-dependencies.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
  PostgresNormalizationLimits,
  PostgresNormalizationTested,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationQuery } from "../postgresql-normalization-query/postgresql-normalization-query.types";
import type {
  PostgresNormalizationDependency,
  PostgresNormalizationDeterminant,
  PostgresNormalizationKnown,
  PostgresNormalizationMeasure,
  PostgresNormalizationScore,
  PostgresNormalizationTableRun,
  PostgresNormalizationWithinCandidate,
} from "./postgresql-normalization-dependencies.types";

/**
 * Tests the candidates inside one table against its rows. Rows with an empty determinant are left out, and an empty dependent counts as a value of its own.
 */
@Injectable()
export class PostgresqlNormalizationDependenciesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly queries: PostgresqlNormalizationQueryService,
    private readonly lists: PostgresqlNormalizationListsService,
    private readonly measures: PostgresqlNormalizationMeasureService,
    private readonly support: PostgresqlNormalizationSupportService,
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

    const measures = await this.measures.measure(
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
    this.refute(
      run,
      measures.filter((measure) => !dependencies.includes(measure)),
    );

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

  /** Whether the opposite dependency is confirmed, and so already counts these cells. */
  private isCounted(
    { candidate, dependent }: PostgresNormalizationMeasure,
    findings: readonly PostgresNormalizationFinding[],
  ): boolean {
    const [column, ...others] = candidate.determinant;

    return (
      others.length === 0 &&
      findings.some(
        ({ candidate: earlier, grade }) =>
          (grade === "observed" || grade === "sampled") &&
          earlier.kind === "dependency" &&
          earlier.table === candidate.table &&
          earlier.determinant.length === 1 &&
          earlier.determinant[0] === dependent &&
          earlier.dependents[0] === column,
      )
    );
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

  /** Leaves out columns whose values cannot be told apart, and lists them as skipped. */
  private async keepComparable(
    {
      query,
      table,
      tested,
    }: Pick<PostgresNormalizationTableRun, "query" | "table" | "tested">,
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

    tested.skipped.push({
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
    { table, tested }: Pick<PostgresNormalizationTableRun, "table" | "tested">,
    columns: ReadonlySet<string>,
    reason: string,
  ): void {
    if (columns.size > 0) {
      tested.skipped.push({
        columns: [...columns].toSorted((left, right) =>
          left.localeCompare(right, "en", { numeric: true }),
        ),
        reason,
        table,
      });
    }
  }

  /** Measures the dependencies that smaller determinants and a small sample leave open. */
  private async measureOpen(
    run: PostgresNormalizationTableRun,
    { dependencies, determinant }: PostgresNormalizationDeterminant,
    known: readonly PostgresNormalizationKnown[],
  ): Promise<PostgresNormalizationMeasure[]> {
    const exact = known.filter((smaller) => smaller.exact);
    const open = await this.discard(run, {
      dependencies: dependencies.filter(
        ({ dependent }) => !this.isKnown(dependent, determinant, exact),
      ),
      determinant,
    });
    const isReachable =
      open.dependencies.length > 0 &&
      (await this.support.isReachable(run, determinant));

    return isReachable
      ? this.measures.measure(run.query, run.source, open)
      : [];
  }

  /** Notes dependencies that the rows contradict. */
  private refute(
    { source, tested }: PostgresNormalizationTableRun,
    contradicted: readonly PostgresNormalizationDependency[],
  ): void {
    for (const { candidate } of contradicted) {
      tested.refuted.push({ candidate, sampled: source.sampled });
    }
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

  /**
   * Tests one determinant after another, noting those out of time.
   * @throws PostgresNormalizationUntestedError when the first is, so the table is untested.
   */
  private async testDeterminants(
    run: PostgresNormalizationTableRun,
    determinants: readonly PostgresNormalizationDeterminant[],
  ): Promise<void> {
    const known: PostgresNormalizationKnown[] = [];
    for (const tests of determinants) {
      try {
        const measures = await this.measureOpen(run, tests, known);
        await this.testMeasures(run, measures, known);
      } catch (error) {
        if (!(
          error instanceof PostgresNormalizationUntestedError &&
          error.message === POSTGRES_NORMALIZATION_LATE_REASON &&
          tests !== determinants[0]
        )) {
          throw error;
        }
        for (const column of tests.determinant) {
          run.late.add(column);
        }
      }
    }
  }

  /** The finding of one dependency that holds, or nearly, with enough repetition. What luck explains stays suspected. */
  private async testMeasure(
    run: PostgresNormalizationTableRun,
    measure: PostgresNormalizationMeasure,
  ): Promise<PostgresNormalizationFinding | undefined> {
    const { query, source, tested } = run;
    const { candidate, excess, groups, repeats, rows } = measure;
    const isExact = excess === 0;
    const spreads = await this.measures.readSpread(query, source, measure);
    const { purity, spread, values } = spreads;
    const score = isExact ? 1 : this.score({ groups, purity, rows, spread });
    // A column of one value agrees with everything, so it says nothing. A table emptied meanwhile has none.
    if (values < 2) {
      return undefined;
    }
    // Empty cells alone can make one almost hold that repeats nothing.
    if (
      score < POSTGRES_NORMALIZATION_NEAR_SCORE ||
      (!isExact && repeats === 0)
    ) {
      this.refute(run, [measure]);
      return undefined;
    }

    if (isExact && this.support.isLuck(measure, spreads)) {
      return { candidate, grade: "suspected" };
    }

    const confirmed = source.sampled ? "sampled" : "observed";

    return {
      candidate,
      grade: isExact ? confirmed : "near",
      ...(this.isCounted(measure, tested.findings)
        ? {}
        : { redundantCells: repeats }),
      rows,
      ...(source.sampledRows === undefined
        ? {}
        : { sampledRows: source.sampledRows }),
      score,
      support: rows / groups,
    };
  }

  /** Tests what was measured of one determinant, and adds what holds to `known`. */
  private async testMeasures(
    run: PostgresNormalizationTableRun,
    measures: readonly PostgresNormalizationMeasure[],
    known: PostgresNormalizationKnown[],
  ): Promise<void> {
    const remaining = measures.filter(
      ({ candidate, dependent, excess }) =>
        excess === 0 || !this.isKnown(dependent, candidate.determinant, known),
    );
    for (const measure of remaining) {
      if (this.isContradicted(run, measure)) {
        this.refute(run, [measure]);
        continue;
      }
      const { determinant } = measure.candidate;
      const isMet = this.support.isMet(run.limits, measure);
      if (measure.excess === 0 && !isMet) {
        this.support.noteUnrepeated(run, determinant);
      }
      // Too little repetition leaves it undecided.
      const finding = isMet ? await this.testMeasure(run, measure) : undefined;
      if (finding) {
        run.tested.findings.push(finding);
      }
      // One that holds with little repetition still implies larger ones.
      if (finding ?? measure.excess === 0) {
        known.push({
          dependent: measure.dependent,
          determinant,
          exact: measure.excess === 0,
        });
      }
    }
  }

  /** Tests the candidates of one table. */
  private async testTable(
    run: Omit<PostgresNormalizationTableRun, "source">,
    candidates: readonly PostgresNormalizationWithinCandidate[],
  ): Promise<void> {
    const dependencies = await this.keepComparable(
      run,
      candidates.filter((candidate) => candidate.kind === "dependency"),
    );
    const source = await this.queries.readSource(
      run.query,
      run.table,
      run.limits.maximumRows,
    );
    await this.testDeterminants(
      { ...run, source },
      this.groupByDeterminant(dependencies),
    );
    await this.lists.test(
      { ...run, source },
      candidates.filter((candidate) => candidate.kind === "independent-lists"),
    );
  }

  // 🌎 Public Methods

  /** Tests the candidates inside one table and leaves the others out. A table stops at the first query that cannot run. */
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
    const within = candidates.filter(
      (candidate) =>
        candidate.kind === "dependency" ||
        candidate.kind === "independent-lists",
    );

    for (const table of new Set(within.map((candidate) => candidate.table))) {
      const own = within.filter((candidate) => candidate.table === table);
      const run = {
        empties: new Map<string, number>(),
        late: new Set<string>(),
        limits,
        query,
        sparse: [],
        table,
        tested,
        unrepeated: new Set<string>(),
      };
      try {
        await this.testTable(run, own);
      } catch (error) {
        if (!(error instanceof PostgresNormalizationUntestedError)) {
          throw error;
        }
        tested.skipped.push({ reason: error.message, table });
      }
      // A table that stopped early still says what came before.
      this.listColumns(run, run.late, POSTGRES_NORMALIZATION_LATE_REASON);
      this.listColumns(
        run,
        run.unrepeated,
        POSTGRES_NORMALIZATION_UNREPEATED_REASON,
      );
    }

    return tested;
  }
}
