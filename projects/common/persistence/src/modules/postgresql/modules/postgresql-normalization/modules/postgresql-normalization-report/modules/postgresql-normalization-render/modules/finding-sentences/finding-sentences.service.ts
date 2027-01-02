import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationFactsService } from "../../../postgresql-normalization-facts/postgresql-normalization-facts.service";

import type { PostgresNormalizationFinding } from "../../../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationFact,
  PostgresNormalizationFactColumn,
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

  /** What columns follow from. Several sources get a line each below it. */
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
    const repeats = this.describeRepeats(columns, sources);
    const from: string[] = [];
    for (const source of sources) {
      from.push(this.describeSource(source));
    }

    return from.length === 1
      ? `${names} ${claim} from ${from.join("")}${repeats}.`
      : `${names} ${claim} from ${isSuspected ? "any" : "each"} of these${repeats}:\n  - ${from.join("\n  - ")}`;
  }

  /** Which lists pair in full, and how many cells that repeats. */
  private describeLists(
    { redundantCells }: PostgresNormalizationFinding,
    {
      determinant,
      lists: [left, right],
    }: Extract<
      PostgresNormalizationOther["candidate"],
      { kind: "independent-lists" }
    >,
  ): string {
    const repeats =
      redundantCells === undefined
        ? ""
        : `, so ${this.formatCount(redundantCells)} cells repeat`;

    return `For each ${this.join(determinant)}, every ${this.join(left)} appears with every ${this.join(right)}${repeats}.`;
  }

  /** What a finding that is no such fact means. */
  private describeOther(finding: PostgresNormalizationOther): string {
    const { candidate } = finding;
    if (candidate.kind === "independent-lists") {
      return this.describeLists(finding, candidate);
    }
    if (candidate.kind === "repeated-group") {
      return `${this.join(candidate.columns)} may hold ${candidate.columns.length === 1 ? "several values in one cell" : "one list, spread over columns"}.`;
    }
    if (candidate.kind === "stored-total") {
      return this.describeTotal(finding, candidate);
    }

    return candidate.maintained
      ? `${this.quote(candidate.column)} is a maintained copy: Postgres or TypeORM keeps it in step.`
      : `${this.quote(candidate.column)} is derived from other columns, its comment says.`;
  }

  /** How often each column repeats, as the end of a sentence. Sources that repeat it less often make it a maximum. */
  private describeRepeats(
    columns: readonly PostgresNormalizationFactColumn[],
    sources: readonly PostgresNormalizationFactSource[],
  ): string {
    const counts = new Set(sources.map(({ redundantCells }) => redundantCells));
    const isEstimate = sources.some(
      ({ finding }) => finding.grade === "sampled",
    );
    const limit = counts.size > 1 ? "up to " : "";
    const repeats: string[] = [];
    // The count of a near link includes the rows that differ.
    const isCounted = sources.some(
      ({ finding, route }) => finding.grade !== "near" || route.length === 0,
    );
    for (const { name, redundantCells = 0 } of isCounted ? columns : []) {
      if (redundantCells > 0) {
        repeats.push(
          `${columns.length === 1 ? "it" : this.quote(name)} repeats ${limit}${this.formatTimes(redundantCells, isEstimate)}`,
        );
      }
    }

    return [
      ...(repeats.length === 0 ? [] : [`, so ${this.enumerate(repeats)}`]),
      ...(isEstimate ? [", judging by a sample of the rows"] : []),
    ].join("");
  }

  /** In how many of the rows read a near link holds. */
  private describeShare({
    sampledRows,
    score,
  }: PostgresNormalizationFinding): string {
    return score === undefined
      ? "in most rows"
      : `in ${Math.round(score * 100)}% of the rows${sampledRows === undefined ? "" : " of a sample"}`;
  }

  /** One source, the way from it, and what to know of it. */
  private describeSource({
    determinant,
    finding,
    isMutual,
    route,
  }: PostgresNormalizationFactSource): string {
    const steps: string[] = [];
    for (const { columns, table } of route) {
      steps.push(`${this.join(columns)} of ${this.quote(table)}`);
    }
    const { blank = false, prose = [] } = finding.doubts ?? {};
    const notes = [
      ...(isMutual ? ["and the other way around"] : []),
      ...(prose.length === 0
        ? []
        : [
            `${this.join(prose)} ${prose.length === 1 ? "holds" : "hold"} free text`,
          ]),
      ...(blank ? ["most of the repeats are empty strings"] : []),
      ...(finding.grade === "near"
        ? [
            route.length === 0 && finding.score !== undefined
              ? `with a score of ${finding.score.toFixed(2)}, where 1.00 is always`
              : this.describeShare(finding),
          ]
        : []),
      ...(finding.possibleSnapshot
        ? ["and may keep an earlier value on purpose"]
        : []),
    ];

    return [
      this.join(determinant),
      ...(steps.length === 0 ? [] : [`through ${this.enumerate(steps)}`]),
      ...(notes.length === 0 ? [] : [`(${notes.join(", ")})`]),
    ].join(" ");
  }

  /** What a stored total counts. A near one gets its share, since its count includes the rows that differ. */
  private describeTotal(
    finding: PostgresNormalizationFinding,
    {
      childTable,
      column,
    }: Extract<
      PostgresNormalizationOther["candidate"],
      { kind: "stored-total" }
    >,
  ): string {
    const { grade, redundantCells = 0 } = finding;
    const isSampled = grade === "sampled";
    const ends = {
      declared: "",
      near: ` ${this.describeShare(finding)}`,
      observed: `, so it repeats ${this.formatTimes(redundantCells, false)}`,
      sampled: `, so it repeats ${this.formatTimes(redundantCells, isSampled)}, judging by a sample of the rows`,
      suspected: "",
    };

    return `${this.quote(column)} ${grade === "suspected" ? "may match" : "matches"} the number of rows of ${this.quote(childTable)} that point to its row${ends[grade]}.`;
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

  /** One item per fact, what repeats most first, and those of one size in the order given. */
  list(findings: readonly PostgresNormalizationFinding[]): string[] {
    const { facts, others } = this.facts.merge(findings);

    const items: { readonly size: number; readonly text: string }[] = [];
    for (const fact of facts) {
      const [{ redundantCells = 0 } = {}] = fact.columns;
      items.push({ size: redundantCells, text: this.describeFact(fact) });
    }
    for (const finding of others) {
      const { redundantCells = 0 } = finding;
      items.push({ size: redundantCells, text: this.describeOther(finding) });
    }

    return items
      .toSorted((left, right) => right.size - left.size)
      .map(({ text }) => text);
  }

  /** Writes a name as a Markdown code span, whatever it holds. */
  quote(name: string): string {
    const text = name.replaceAll(/\p{Cc}/gu, " ");
    let fence = "`";
    while (text.includes(fence)) {
      fence += "`";
    }
    const space = text.startsWith("`") || text.endsWith("`") ? " " : "";

    return `${fence}${space}${text}${space}${fence}`;
  }
}
