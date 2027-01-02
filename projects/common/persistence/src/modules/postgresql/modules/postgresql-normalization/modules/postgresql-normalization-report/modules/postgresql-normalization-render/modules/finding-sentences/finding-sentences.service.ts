import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationFactsService } from "../../../postgresql-normalization-facts/postgresql-normalization-facts.service";

import { POSTGRES_NORMALIZATION_UNCOUNTED } from "./finding-sentences.constants";

import type { PostgresNormalizationFinding } from "../../../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationFact,
  PostgresNormalizationFactSource,
  PostgresNormalizationOther,
} from "../../../postgresql-normalization-facts/postgresql-normalization-facts.types";

/**
 * Says in plain words what each finding means, for a reader who knows SQL and not normal forms.
 */
@Injectable()
export class FindingSentencesService {
  // 🏗 Dependency Injection

  constructor(private readonly facts: PostgresqlNormalizationFactsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How often each column repeats. Sources that repeat it less often make it a maximum. */
  private countFact({ columns, sources }: PostgresNormalizationFact): string {
    const near = sources.find(({ finding }) => finding.grade === "near");
    if (near !== undefined && near.route.length > 0) {
      // Its count would include the rows that differ.
      return this.describeShare(near.finding);
    }
    const isEstimate = sources.some(
      ({ finding }) => finding.grade === "sampled",
    );
    const counts = new Set(sources.map(({ redundantCells }) => redundantCells));
    const limit = counts.size > 1 ? "up to " : "";
    const repeats: string[] = [];
    for (const { name, redundantCells = 0 } of columns) {
      if (redundantCells > 0) {
        const column = columns.length === 1 ? "" : `${this.quote(name)} `;
        repeats.push(
          `${column}${limit}${this.formatTimes(redundantCells, isEstimate)}`,
        );
      }
    }
    if (near?.finding.score !== undefined) {
      repeats.push(`with a score of ${near.finding.score.toFixed(2)}`);
    }

    return repeats.join(", ") || POSTGRES_NORMALIZATION_UNCOUNTED;
  }

  /** What columns follow from, without a count, so that it reads alike until the fact changes. */
  private describeFact({
    columns,
    sources,
  }: PostgresNormalizationFact): string {
    const names = this.join(columns.map(({ name }) => name));
    const follow = columns.length === 1 ? "follows" : "follow";
    const grades = new Set(sources.map(({ finding }) => finding.grade));
    const isSuspected = grades.has("suspected");
    const claim = isSuspected
      ? "may follow"
      : `${grades.has("near") ? "mostly " : ""}${follow}`;
    const each = isSuspected ? "any of: " : "each of: ";

    return `${names} ${claim} from ${sources.length === 1 ? "" : each}${sources.map((source) => this.describeSource(source)).join("; ")}`;
  }

  /** Which smaller tables would give back the whole. */
  private describeJoin(components: readonly (readonly string[])[]): string {
    const [left = [], right = [], ...more] = components;
    if (more.length > 0) {
      return `Every row follows from which ${components.map((component) => this.join(component)).join(", which ")} appear together`;
    }
    const shared = left.filter((column) => right.includes(column));
    const pairs = [left, right].map((component) =>
      this.join(component.filter((column) => !shared.includes(column))),
    );

    return `${shared.length === 0 ? "Every" : `For each ${this.join(shared)}, every`} ${pairs.join(" appears with every ")}`;
  }

  /** What a finding that is no such fact means, and how many cells it repeats. */
  private describeOther({
    candidate,
    redundantCells,
  }: PostgresNormalizationOther): string[] {
    if (candidate.kind === "join-dependency") {
      return [
        this.describeJoin(candidate.components),
        `${this.formatCount(redundantCells ?? 0)} cells`,
      ];
    }
    if (candidate.kind === "repeated-group") {
      return [
        `${this.join(candidate.columns)} may hold ${candidate.columns.length === 1 ? "several values in one cell" : "one list, spread over columns"}`,
        POSTGRES_NORMALIZATION_UNCOUNTED,
      ];
    }

    return [
      candidate.maintained
        ? `${this.quote(candidate.column)} is a maintained copy: Postgres or TypeORM keeps it in step`
        : `${this.quote(candidate.column)} is derived from other columns, its comment says`,
      POSTGRES_NORMALIZATION_UNCOUNTED,
    ];
  }

  /** In how many of the rows read a near link holds. */
  private describeShare({
    sampledRows,
    score = 0,
  }: PostgresNormalizationFinding): string {
    return `in ${Math.round(score * 100)}% of the rows${sampledRows === undefined ? "" : " of a sample"}`;
  }

  /** One source, the way from it, and what to know of it. */
  private describeSource({
    determinant,
    finding: { candidate, grade },
    isMutual,
    route,
  }: PostgresNormalizationFactSource): string {
    const steps: string[] = [];
    for (const { columns, table } of route) {
      steps.push(`${this.join(columns)} of ${this.quote(table)}`);
    }
    const notes = [
      ...(isMutual ? ["and the other way around"] : []),
      // A copy that differs may be a snapshot.
      ...(grade === "near" && candidate.kind === "copied-parent-column"
        ? ["and may keep an earlier value on purpose"]
        : []),
    ];

    return [
      this.join(determinant),
      ...(steps.length === 0 ? [] : [`through ${this.enumerate(steps)}`]),
      ...(notes.length === 0 ? [] : [`(${notes.join(", ")})`]),
    ].join(" ");
  }

  /** Writes a list as in a sentence. */
  private enumerate(items: readonly string[]): string {
    return [
      ...(items.length > 1 ? [items.slice(0, -1).join(", ")] : []),
      ...items.slice(-1),
    ].join(" and ");
  }

  /** Writes how often something happens, or what a sample makes of it. */
  private formatTimes(count: number, isEstimate: boolean): string {
    const times = `${this.formatCount(count)} ${count === 1 ? "time" : "times"}`;
    if (isEstimate) {
      return `an estimated ${times}`;
    }

    return count === 1 ? "once" : times;
  }

  /** Writes quoted names as in a sentence. */
  private join(names: readonly string[]): string {
    const quoted: string[] = [];
    for (const name of names) {
      quoted.push(this.quote(name));
    }

    return this.enumerate(quoted);
  }

  // 🌎 Public Methods

  /** Writes a count with its thousands apart. */
  formatCount(count: number): string {
    return count.toLocaleString("en-US", { maximumFractionDigits: 0 });
  }

  /** One row per fact: the fact, and how much it repeats, the most first and ties in the order given. */
  list(findings: readonly PostgresNormalizationFinding[]): string[][] {
    const { facts, others } = this.facts.merge(findings);

    return [
      ...facts.map((fact) => ({
        row: [this.describeFact(fact), this.countFact(fact)],
        size: fact.columns.reduce(
          (sum, { redundantCells = 0 }) => sum + redundantCells,
          0,
        ),
      })),
      ...others.map((finding) => ({
        row: this.describeOther(finding),
        size: finding.redundantCells ?? 0,
      })),
    ]
      .toSorted((left, right) => right.size - left.size)
      .map(({ row }) => row);
  }

  /** Writes a name as a Markdown code span, whatever it holds. A pipe would end the cell of a table, even there. */
  quote(name: string): string {
    const text = name
      .replaceAll(/\p{Cc}/gu, " ")
      .replaceAll("|", String.raw`\|`);
    let fence = "`";
    while (text.includes(fence)) {
      fence += "`";
    }
    const space = text.startsWith("`") || text.endsWith("`") ? " " : "";

    return `${fence}${space}${text}${space}${fence}`;
  }
}
