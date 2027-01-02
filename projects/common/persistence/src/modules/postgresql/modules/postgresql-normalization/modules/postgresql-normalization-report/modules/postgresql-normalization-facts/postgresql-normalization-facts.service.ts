import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { POSTGRES_NORMALIZATION_CONFIRMED_GRADES } from "../../postgresql-normalization-report.constants";

import type { PostgresNormalizationFinding } from "../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationFact,
  PostgresNormalizationFactColumn,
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

  /** A column with what its sources make of it, the most that one of them repeats. */
  private countColumn(
    name: string,
    sources: readonly PostgresNormalizationFactSource[],
  ): PostgresNormalizationFactColumn {
    const counts = sources.flatMap(({ redundantCells = [] }) => redundantCells);

    return counts.length === 0
      ? { name }
      : { name, redundantCells: Math.max(...counts) };
  }

  /** Leaves out what another source says too: one of the same route, or the foreign key of a route that repeats as much. */
  private dropRepeated(
    sources: readonly PostgresNormalizationFactSource[],
  ): PostgresNormalizationFactSource[] {
    const starts = new Map<string, number>();
    for (const { determinant, redundantCells = 0, route } of sources) {
      if (route.length > 0) {
        const key = this.keyColumns(determinant);
        starts.set(key, Math.max(starts.get(key) ?? 0, redundantCells));
      }
    }
    const distinct = new Map<string, PostgresNormalizationFactSource>();
    for (const source of sources) {
      const { determinant, redundantCells = 0, route } = source;
      const key = this.keySource(source);
      const isStart =
        route.length === 0 &&
        redundantCells <= (starts.get(this.keyColumns(determinant)) ?? -1);
      if (!isStart && !distinct.has(key)) {
        distinct.set(key, source);
      }
    }

    return [...distinct.values()];
  }

  /** The sources of each column, each said once, the columns in a fixed order. */
  private groupSources(
    findings: readonly PostgresNormalizationFollowing[],
  ): Map<string, PostgresNormalizationFactSource[]> {
    const columns = new Map<string, PostgresNormalizationFactSource[]>();
    for (const { name, source } of this.sortBy(
      this.listSources(findings),
      (entry) => entry.name,
    )) {
      columns.set(name, [...(columns.get(name) ?? []), source]);
    }
    for (const [name, sources] of columns) {
      columns.set(name, this.dropRepeated(sources));
    }
    this.mergeMutual(columns);

    return columns;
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

  /** One fact per set of sources, with every column that follows, always in the same order. */
  private joinColumns(
    findings: readonly PostgresNormalizationFollowing[],
  ): PostgresNormalizationFact[] {
    const facts = new Map<string, PostgresNormalizationFact>();
    for (const [name, unsorted] of this.groupSources(findings)) {
      if (unsorted.length === 0) continue;
      const sources = this.sortBy(unsorted, (source) => this.keySource(source));
      const key = sources.map((source) => this.keySource(source)).join("\n");
      const fact = facts.get(key) ?? { columns: [], sources };
      facts.set(key, {
        columns: [...fact.columns, this.countColumn(name, sources)],
        sources,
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
    finding: { grade },
    isMutual,
    route,
  }: PostgresNormalizationFactSource): string {
    return JSON.stringify([
      this.keyColumns(determinant),
      route,
      isMutual,
      grade,
    ]);
  }

  /** Every repeated column with each of its sources. */
  private listSources(findings: readonly PostgresNormalizationFollowing[]): {
    readonly name: string;
    readonly source: PostgresNormalizationFactSource;
  }[] {
    const named: {
      readonly name: string;
      readonly source: PostgresNormalizationFactSource;
    }[] = [];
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
        isMutual: false,
        ...this.trace(finding),
        ...(redundantCells === undefined
          ? {}
          : { redundantCells: redundantCells / names.length }),
      };

      named.push(...names.map((name) => ({ name, source })));
    }

    return named;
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
        // One that fewer rows show is a claim of its own.
        if (
          !forward ||
          !backward ||
          forward.finding.grade !== backward.finding.grade
        ) {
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

  /** In a fixed locale, so that every machine sorts alike. */
  private sortBy<Item>(
    items: readonly Item[],
    name: (item: Item) => string,
  ): Item[] {
    return items.toSorted((left, right) =>
      name(left).localeCompare(name(right), "en", { numeric: true }),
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
      findings.filter(({ grade }) =>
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

  /** Joins findings of one table: columns that follow from the same sources are one fact, unless they only nearly do. */
  merge(
    findings: readonly PostgresNormalizationFinding[],
  ): PostgresNormalizationMerged {
    const following = findings.filter((finding) => this.isFollowing(finding));

    return {
      facts: [
        ...this.joinColumns(following.filter(({ grade }) => grade !== "near")),
        ...this.listSources(
          following.filter(({ grade }) => grade === "near"),
        ).map(({ name, source }) => ({
          columns: [this.countColumn(name, [source])],
          sources: [source],
        })),
      ],
      others: findings.filter(
        (finding): finding is PostgresNormalizationOther =>
          !this.isFollowing(finding),
      ),
    };
  }
}
