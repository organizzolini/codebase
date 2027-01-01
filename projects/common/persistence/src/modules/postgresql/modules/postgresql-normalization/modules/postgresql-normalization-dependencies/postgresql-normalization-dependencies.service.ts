import { Injectable } from "@nestjs/common";

import { POSTGRES_NORMALIZATION_MAXIMUM_LUCK } from "../../postgresql-normalization.constants";
import {
  POSTGRES_NORMALIZATION_INCOMPARABLE_REASON,
  PostgresNormalizationUntestedError,
} from "../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationListsService } from "./modules/postgresql-normalization-lists/postgresql-normalization-lists.service";
import {
  POSTGRES_NORMALIZATION_DISCARD_MINIMUM_ROWS,
  POSTGRES_NORMALIZATION_DISCARD_ROWS,
  POSTGRES_NORMALIZATION_DISCARD_SHARE,
  POSTGRES_NORMALIZATION_MEASURE_SCHEMA,
  POSTGRES_NORMALIZATION_NEAR_SCORE,
  POSTGRES_NORMALIZATION_SPREAD_SCHEMA,
  POSTGRES_NORMALIZATION_UNREPEATED_REASON,
} from "./postgresql-normalization-dependencies.constants";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
  PostgresNormalizationLimits,
  PostgresNormalizationTested,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationSource } from "../postgresql-normalization-query/postgresql-normalization-query.types";
import type {
  PostgresNormalizationDependency,
  PostgresNormalizationDeterminant,
  PostgresNormalizationKnown,
  PostgresNormalizationMeasure,
  PostgresNormalizationScore,
  PostgresNormalizationSpread,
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
    { query, source, table }: PostgresNormalizationTableRun,
    tests: PostgresNormalizationDeterminant,
  ): Promise<PostgresNormalizationDeterminant> {
    if (source.tableRows <= POSTGRES_NORMALIZATION_DISCARD_MINIMUM_ROWS) {
      return tests;
    }

    const measures = await this.measure(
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
    return {
      ...tests,
      dependencies: measures.filter(
        ({ excess, rows }) =>
          excess === 0 ||
          (!source.sampled &&
            excess <= rows * POSTGRES_NORMALIZATION_DISCARD_SHARE),
      ),
    };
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

  /** Whether the determinant repeats enough to tell a rule from chance. */
  private isRepeated(
    { limits }: PostgresNormalizationTableRun,
    { groups, rows }: PostgresNormalizationMeasure,
  ): boolean {
    return rows > groups && rows / groups >= limits.minimumSupport;
  }

  /** Whether a sample contradicts a dependency nowhere, yet repeats too little to confirm it. */
  private isUnrepeated(
    run: PostgresNormalizationTableRun,
    measures: readonly PostgresNormalizationMeasure[],
  ): boolean {
    return (
      run.source.sampled &&
      measures.some(
        (measure) => measure.excess === 0 && !this.isRepeated(run, measure),
      )
    );
  }

  /** Whether values repeat enough, and contradict little enough, to go on. */
  private isWorthScoring(
    run: PostgresNormalizationTableRun,
    measure: PostgresNormalizationMeasure,
  ): boolean {
    return (
      this.isRepeated(run, measure) &&
      this.boundScore(measure) >=
        (run.source.sampled ? 1 : POSTGRES_NORMALIZATION_NEAR_SCORE)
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

  /** Measures every dependent of one determinant with one grouped query. */
  private async measure(
    query: PostgresQuery,
    source: PostgresNormalizationSource,
    { dependencies, determinant }: PostgresNormalizationDeterminant,
  ): Promise<PostgresNormalizationMeasure[]> {
    if (dependencies.length === 0) {
      return [];
    }

    const perGroup = dependencies.map(({ dependent }, index) => {
      const column = this.queries.quoteColumn(dependent);
      return `count(${column}) AS filled${index}, count(DISTINCT ${column}) AS distinct${index}`;
    });
    const excesses = dependencies.map(
      (_, index) =>
        `sum(distinct${index} + (filled${index} < cells)::int - 1)::float8`,
    );
    const repeats = dependencies.map(
      (_, index) => `sum(filled${index} - distinct${index})::float8`,
    );
    const [measured] = POSTGRES_NORMALIZATION_MEASURE_SCHEMA.parse(
      await this.queries.run(
        query,
        `SELECT coalesce(sum(cells), 0)::float8 AS rows, count(*)::float8 AS groups, ARRAY[${excesses.join(", ")}] AS excesses, ARRAY[${repeats.join(", ")}] AS repeats
FROM (
  SELECT count(*) AS cells, ${perGroup.join(", ")}
  FROM ${this.queries.selectFilled(source, determinant)}
  GROUP BY ${determinant.map((column) => this.queries.quoteColumn(column)).join(", ")}
) AS grouped`,
        source.parameters,
      ),
    );

    return dependencies.map((dependency, index) => ({
      candidate: dependency.candidate,
      dependent: dependency.dependent,
      excess: measured.excesses[index] ?? 0,
      groups: measured.groups,
      repeats: measured.repeats[index] ?? 0,
      rows: measured.rows,
    }));
  }

  /** Reads how one dependent's values spread, within the groups and overall. */
  private async readSpread(
    query: PostgresQuery,
    source: PostgresNormalizationSource,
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

  /** Tests a table's dependencies, and lists once what its sample could not judge. */
  private async testDependencies(
    run: PostgresNormalizationTableRun,
    candidates: readonly PostgresNormalizationDependency["candidate"][],
  ): Promise<void> {
    const unrepeated = new Set<string>();
    try {
      await this.testDeterminants(
        run,
        this.groupByDeterminant(candidates),
        unrepeated,
      );
    } finally {
      // A canceled query ends the table, yet what came before still counts.
      if (unrepeated.size > 0) {
        run.tested.skipped.push({
          columns: [...unrepeated].toSorted((left, right) =>
            left.localeCompare(right, "en", { numeric: true }),
          ),
          reason: POSTGRES_NORMALIZATION_UNREPEATED_REASON,
          table: run.table,
        });
      }
    }
  }

  /** Tests the dependencies on each determinant that smaller ones leave open. */
  private async testDeterminants(
    run: PostgresNormalizationTableRun,
    determinants: readonly PostgresNormalizationDeterminant[],
    unrepeated: Set<string>,
  ): Promise<void> {
    const known: PostgresNormalizationKnown[] = [];

    for (const { dependencies, determinant } of determinants) {
      const exact = known.filter((smaller) => smaller.exact);
      const open = await this.discard(run, {
        dependencies: dependencies.filter(
          ({ dependent }) => !this.isKnown(dependent, determinant, exact),
        ),
        determinant,
      });
      const measures = await this.measure(run.query, run.source, open);
      if (this.isUnrepeated(run, measures)) {
        for (const column of determinant) {
          unrepeated.add(column);
        }
      }
      const remaining = measures.filter(
        ({ dependent, excess }) =>
          excess === 0 || !this.isKnown(dependent, determinant, known),
      );
      for (const measure of remaining) {
        const finding = await this.testMeasure(run, measure);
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
  }

  /** The finding of one dependency that holds, or nearly, with enough repetition. What luck explains stays suspected. */
  private async testMeasure(
    run: PostgresNormalizationTableRun,
    measure: PostgresNormalizationMeasure,
  ): Promise<PostgresNormalizationFinding | undefined> {
    if (!this.isWorthScoring(run, measure)) {
      return undefined;
    }

    const { query, source, tested } = run;
    const { candidate, excess, groups, repeats, rows } = measure;
    const isExact = excess === 0;
    const spreads = await this.readSpread(query, source, measure);
    const { purity, spread, values } = spreads;
    const score = isExact ? 1 : this.score({ groups, purity, rows, spread });
    // A column of one value agrees with everything, so it says nothing. A table emptied meanwhile has none.
    if (values < 2 || score < POSTGRES_NORMALIZATION_NEAR_SCORE) {
      return undefined;
    }

    if (isExact && this.isLuck(measure, spreads)) {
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
    await this.testDependencies({ ...run, source }, dependencies);
    await this.lists.test(
      { ...run, source },
      candidates.filter((candidate) => candidate.kind === "independent-lists"),
    );
  }

  // 🌎 Public Methods

  /** Tests the candidates inside one table and leaves the others out. A table stops at the first query that cannot run. */
  async test(
    query: PostgresQuery,
    candidates: PostgresNormalizationCandidate[],
    limits: PostgresNormalizationLimits,
  ): Promise<PostgresNormalizationTested> {
    const tested: PostgresNormalizationTested = { findings: [], skipped: [] };
    const within = candidates.filter(
      (candidate) =>
        candidate.kind === "dependency" ||
        candidate.kind === "independent-lists",
    );

    for (const table of new Set(within.map((candidate) => candidate.table))) {
      try {
        await this.testTable(
          { limits, query, table, tested },
          within.filter((candidate) => candidate.table === table),
        );
      } catch (error) {
        if (!(error instanceof PostgresNormalizationUntestedError)) {
          throw error;
        }
        tested.skipped.push({ reason: error.message, table });
      }
    }

    return tested;
  }
}
