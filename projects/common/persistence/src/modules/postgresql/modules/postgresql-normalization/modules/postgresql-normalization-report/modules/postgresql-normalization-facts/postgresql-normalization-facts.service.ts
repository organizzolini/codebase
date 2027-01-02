import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { POSTGRES_NORMALIZATION_CONFIRMED_GRADES } from "../../postgresql-normalization-report.constants";

import type { PostgresNormalizationFinding } from "../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationFact,
  PostgresNormalizationFactSource,
  PostgresNormalizationFollowing,
  PostgresNormalizationMerged,
  PostgresNormalizationOther,
} from "./postgresql-normalization-facts.types";

/**
 * Joins the findings of one table that state the same fact. A fact is a column that repeats, whatever number of sources it follows from.
 */
@Injectable()
export class PostgresqlNormalizationFactsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly references: PostgresqlNormalizationReferencesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Leaves out what another source says too: one of the same route, or the foreign key of a route that repeats as much. */
  private dropRepeated(
    sources: readonly PostgresNormalizationFactSource[],
  ): PostgresNormalizationFactSource[] {
    const starts = new Map<string, number>();
    for (const { determinant, finding, redundantCells = 0, route } of sources) {
      if (finding.grade !== "near" && route.length > 0) {
        const key = this.keyColumns(determinant);
        starts.set(key, Math.max(starts.get(key) ?? 0, redundantCells));
      }
    }
    const distinct = new Map<string, PostgresNormalizationFactSource>();
    for (const source of this.sortSources(sources)) {
      const { determinant, finding, redundantCells = 0, route } = source;
      const key = this.keySource(source);
      const isStart =
        route.length === 0 &&
        finding.grade !== "near" &&
        redundantCells <= (starts.get(this.keyColumns(determinant)) ?? -1);
      if (!isStart && !distinct.has(key)) {
        distinct.set(key, source);
      }
    }

    return [...distinct.values()];
  }

  /** Whether the finding says what its columns follow from. */
  private isFollowing(
    finding: PostgresNormalizationFinding,
  ): finding is PostgresNormalizationFollowing {
    const { kind } = finding.candidate;

    return (
      kind === "dependency" ||
      kind === "copied-parent-column" ||
      kind === "shortcut-foreign-key"
    );
  }

  /** Whether two findings are as sure as each other, so one line can say both. Near ones each have a score. */
  private isSameClaim(
    left: PostgresNormalizationFactSource,
    right: PostgresNormalizationFactSource,
  ): boolean {
    return (
      left.finding.grade !== "near" &&
      right.finding.grade !== "near" &&
      JSON.stringify(left.finding.doubts) ===
        JSON.stringify(right.finding.doubts)
    );
  }

  /** One fact per set of sources, with every column that follows from them. */
  private joinColumns(
    findings: readonly PostgresNormalizationFollowing[],
  ): PostgresNormalizationFact[] {
    const distinct = new Map<string, PostgresNormalizationFactSource[]>();
    for (const [name, sources] of this.listColumns(findings)) {
      distinct.set(name, this.dropRepeated(sources));
    }
    const columns = new Map(this.sortColumns(distinct));
    this.mergeMutual(columns);

    const facts = new Map<string, PostgresNormalizationFact>();
    for (const [name, sources] of this.sortColumns(columns)) {
      if (sources.length === 0) continue;
      const key = JSON.stringify(
        sources.map((source) => this.keySource(source)).toSorted(),
      );
      const fact = facts.get(key) ?? { columns: [], size: 0, sources };
      const counted = sources.find(
        (source) => source.redundantCells !== undefined && source.isCounted,
      );
      facts.set(key, {
        columns: [
          ...fact.columns,
          {
            name,
            ...(counted ? { redundantCells: counted.redundantCells } : {}),
          },
        ],
        size: fact.size + this.sizeSources(sources),
        sources: fact.sources,
      });
    }

    return [...facts.values()];
  }

  /** Columns in any order. */
  private keyColumns(columns: readonly string[]): string {
    return JSON.stringify(columns.toSorted());
  }

  /** What tells a source from any other of its column. */
  private keySource({
    determinant,
    finding: { doubts, grade, possibleSnapshot, score },
    isMutual,
    route,
  }: PostgresNormalizationFactSource): string {
    return JSON.stringify([
      this.keyColumns(determinant),
      route,
      isMutual,
      grade,
      doubts,
      // Any other score is 1, and a near one is said with its source.
      grade === "near" ? [score, possibleSnapshot] : [],
    ]);
  }

  /** Every repeated column with its sources. */
  private listColumns(
    findings: readonly PostgresNormalizationFollowing[],
  ): Map<string, PostgresNormalizationFactSource[]> {
    const columns = new Map<string, PostgresNormalizationFactSource[]>();
    for (const finding of findings) {
      const { candidate, redundantCells } = finding;
      const repeated = this.references.listRepeated(candidate);
      // A shortcut that starts from its own columns repeats none of them.
      const names =
        repeated.length === 0
          ? this.references.listColumns(candidate)
          : repeated;
      const source = {
        finding,
        isCounted: finding.grade !== "near" || candidate.kind === "dependency",
        isMutual: false,
        ...this.trace(finding),
        ...(redundantCells === undefined
          ? {}
          : { redundantCells: redundantCells / names.length }),
      };
      for (const name of names) {
        columns.set(name, [...(columns.get(name) ?? []), source]);
      }
    }

    return columns;
  }

  /** Says once that two columns give each other, of the first one, unless a foreign key gives the other. */
  private mergeMutual(
    columns: Map<string, PostgresNormalizationFactSource[]>,
  ): void {
    const names = [...columns.keys()];
    for (const [position, kept] of names.entries()) {
      for (const other of names.slice(position + 1)) {
        const forward = this.takeFrom(columns.get(kept), other);
        const backward = this.takeFrom(columns.get(other), kept);
        if (!forward || !backward || !this.isSameClaim(forward, backward)) {
          continue;
        }
        const [name, dropped, source, opposite] =
          backward.route.length > 0
            ? [other, kept, backward, forward]
            : [kept, other, forward, backward];
        if (opposite.route.length > 0) continue;
        columns.set(
          name,
          (columns.get(name) ?? []).map((entry) =>
            entry === source ? { ...entry, isMutual: true } : entry,
          ),
        );
        columns.set(
          dropped,
          (columns.get(dropped) ?? []).filter((entry) => entry !== opposite),
        );
      }
    }
  }

  /** The cells that the source repeating most repeats, which comes first. */
  private sizeSources([
    source,
  ]: readonly PostgresNormalizationFactSource[]): number {
    return source?.redundantCells ?? 0;
  }

  /** Columns by how much they repeat, the most first, those of one size as they came. */
  private sortColumns(
    columns: ReadonlyMap<string, PostgresNormalizationFactSource[]>,
  ): [string, PostgresNormalizationFactSource[]][] {
    return [...columns].toSorted(
      ([, left], [, right]) => this.sizeSources(right) - this.sizeSources(left),
    );
  }

  /** The largest first, those of one size as they came. */
  private sortSources(
    sources: readonly PostgresNormalizationFactSource[],
  ): PostgresNormalizationFactSource[] {
    return sources.toSorted(
      (left, right) => (right.redundantCells ?? 0) - (left.redundantCells ?? 0),
    );
  }

  /** The source that is one column alone. */
  private takeFrom(
    sources: readonly PostgresNormalizationFactSource[] = [],
    column: string,
  ): PostgresNormalizationFactSource | undefined {
    return sources.find(
      ({ determinant }) =>
        determinant.length === 1 && determinant[0] === column,
    );
  }

  /** Where a column comes from: columns of its own table, and those of others to follow from there. */
  private trace({
    candidate,
  }: PostgresNormalizationFollowing): Pick<
    PostgresNormalizationFactSource,
    "determinant" | "route"
  > {
    if (candidate.kind === "dependency") {
      return { determinant: candidate.determinant, route: [] };
    }
    if (candidate.kind === "copied-parent-column") {
      const { column, foreignKey } = candidate;

      return {
        determinant: foreignKey.columns,
        route: [{ columns: [column], table: foreignKey.referencedTable }],
      };
    }

    const [start, ...steps] = candidate.path;
    let table = start?.referencedTable ?? candidate.table;
    const route: { columns: string[]; table: string }[] = [];
    for (const { columns, referencedTable } of steps) {
      route.push({ columns, table });
      table = referencedTable;
    }

    return { determinant: start?.columns ?? [], route };
  }

  // 🌎 Public Methods

  /** The cells that confirmed findings repeat, each column counted once, by the one that repeats it most. */
  countRepeated(findings: readonly PostgresNormalizationFinding[]): number {
    const { facts, others } = this.merge(
      findings.filter(
        ({ doubts, grade }) =>
          doubts === undefined &&
          POSTGRES_NORMALIZATION_CONFIRMED_GRADES.has(grade),
      ),
    );
    const counts = new Map<string, number>();
    for (const { name, redundantCells = 0 } of facts.flatMap(
      ({ columns }) => columns,
    )) {
      counts.set(name, redundantCells);
    }
    for (const { candidate, redundantCells = 0 } of others) {
      const columns = this.references.listRepeated(candidate);
      for (const column of columns) {
        counts.set(
          column,
          Math.max(counts.get(column) ?? 0, redundantCells / columns.length),
        );
      }
    }

    return [...counts.values()].reduce((total, count) => total + count, 0);
  }

  /** Joins findings of one table. Columns that follow from the same sources are one fact. */
  merge(
    findings: readonly PostgresNormalizationFinding[],
  ): PostgresNormalizationMerged {
    const following = findings.filter((finding) => this.isFollowing(finding));

    return {
      // A source that only nearly gives a column would weaken one that does.
      facts: [
        ...this.joinColumns(following.filter(({ grade }) => grade !== "near")),
        ...this.joinColumns(following.filter(({ grade }) => grade === "near")),
      ],
      others: findings.filter(
        (finding): finding is PostgresNormalizationOther =>
          !this.isFollowing(finding),
      ),
    };
  }
}
