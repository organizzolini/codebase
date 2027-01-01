import { Injectable } from "@nestjs/common";

import type { PostgresNormalizationFinding } from "../../../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationDependencies,
  PostgresNormalizationDependent,
  PostgresNormalizationLinked,
  PostgresNormalizationLists,
  PostgresNormalizationOther,
} from "./finding-sentences.types";

/**
 * Says in plain words what each finding means, for a reader who knows SQL and not normal forms.
 */
@Injectable()
export class FindingSentencesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What follows from one determinant, each repeat counted. */
  private describeDependencies({
    dependents,
    determinant,
    grade,
  }: PostgresNormalizationDependencies): string {
    const names = dependents.map(({ name }) => name);
    const follow = names.length === 1 ? "follows" : "follow";
    const claim = {
      declared: follow,
      near: `almost always ${follow}`,
      observed: follow,
      sampled: follow,
      suspected: "may follow",
    }[grade];
    const arrow = this.quote(`${determinant.join(", ")} → ${names.join(", ")}`);

    return [
      `${arrow}: ${this.join(names)} ${claim} from ${this.join(determinant)}${this.describeRepeats(dependents)}.`,
      ...(grade === "suspected" ? [] : this.describeUncounted(dependents)),
      ...(grade === "near" ? this.describeScores(dependents) : []),
      ...(grade === "sampled" ? ["Only a sample of the rows was read."] : []),
    ].join(" ");
  }

  /** What a finding of no dependency means. */
  private describeFinding(
    finding: PostgresNormalizationFinding,
    candidate: PostgresNormalizationOther,
  ): string {
    if (candidate.kind === "independent-lists") {
      return this.describeLists(finding, candidate);
    }
    if (candidate.kind === "repeated-group") {
      return `${this.join(candidate.columns)} may hold ${candidate.columns.length === 1 ? "several values in one cell" : "one list, spread over columns"}.`;
    }
    if (candidate.kind === "derived-column") {
      return candidate.maintained
        ? `${this.quote(candidate.column)} is a maintained copy: Postgres or TypeORM keeps it in step.`
        : `${this.quote(candidate.column)} is derived from other columns, its comment says.`;
    }

    return this.describeLink(finding, candidate);
  }

  /** What agrees across tables. */
  private describeLink(
    finding: PostgresNormalizationFinding,
    candidate: PostgresNormalizationLinked,
  ): string {
    const columns =
      "columns" in candidate ? candidate.columns : [candidate.column];
    const [one, many] =
      candidate.kind === "shortcut-foreign-key"
        ? ["leads", "lead"]
        : ["matches", "match"];
    const claim = columns.length === 1 ? one : many;

    return [
      `${this.join(columns)} ${finding.grade === "suspected" ? `may ${many}` : claim} ${this.describeTarget(candidate)}${this.describeLinkRepeats(finding, columns.length)}.`,
      ...(finding.possibleSnapshot
        ? ["It may keep an earlier value on purpose."]
        : []),
      ...(finding.grade === "sampled"
        ? ["Only a sample of the rows was read."]
        : []),
    ].join(" ");
  }

  /** How far a link holds. A near one gets its share, since its count includes the rows that differ. */
  private describeLinkRepeats(
    { grade, redundantCells, score }: PostgresNormalizationFinding,
    columns: number,
  ): string {
    if (grade === "near") {
      return score === undefined
        ? " in most rows"
        : `, in ${Math.round(score * 100)}% of the rows`;
    }

    return redundantCells === undefined
      ? ""
      : `, so ${columns === 1 ? "it repeats" : "they repeat"} ${this.formatTimes(redundantCells / columns)}`;
  }

  /** Which lists pair in full, and how many cells that repeats. */
  private describeLists(
    { grade, redundantCells }: PostgresNormalizationFinding,
    { determinant, lists }: PostgresNormalizationLists,
  ): string {
    const [left, right] = lists;
    const claim = grade === "suspected" ? "may appear" : "appears";
    const repeats =
      redundantCells === undefined
        ? ""
        : `, so ${this.formatCount(redundantCells)} cells repeat`;

    return `For each ${this.join(determinant)}, every ${this.join(left)} ${claim} with every ${this.join(right)}${repeats}.`;
  }

  /** How often each counted column repeats, as the end of a sentence. */
  private describeRepeats(
    dependents: readonly PostgresNormalizationDependent[],
  ): string {
    const repeats = dependents.flatMap(({ name, redundantCells }) =>
      redundantCells === undefined
        ? []
        : [
            `${dependents.length === 1 ? "it" : this.quote(name)} repeats ${this.formatTimes(redundantCells)}`,
          ],
    );

    return repeats.length === 0 ? "" : `, so ${this.enumerate(repeats)}`;
  }

  /** How near each dependency is to holding. */
  private describeScores(
    dependents: readonly PostgresNormalizationDependent[],
  ): string[] {
    const scores = dependents.flatMap(({ score }) =>
      score === undefined ? [] : [score.toFixed(2)],
    );
    const start = scores.length === 1 ? "Its score is" : "Their scores are";

    return scores.length === 0
      ? []
      : [`${start} ${this.enumerate(scores)}, where 1.00 is always.`];
  }

  /** What a linked column is compared with. */
  private describeTarget(candidate: PostgresNormalizationLinked): string {
    if (candidate.kind === "stored-total") {
      return `the number of rows of ${this.quote(candidate.childTable)} that point to its row`;
    }
    if (candidate.kind === "copied-parent-column") {
      const { column, foreignKey } = candidate;

      return `${this.quote(column)} of the row of ${this.quote(foreignKey.referencedTable)} that ${this.join(foreignKey.columns)} ${foreignKey.columns.length === 1 ? "leads" : "lead"} to`;
    }

    const { path, shortcut } = candidate;
    const start = path.slice(0, 1).flatMap(({ columns }) => columns);
    const passed = path
      .slice(0, -1)
      .map(({ referencedTable }) => referencedTable);

    return `to the same row of ${this.quote(shortcut.referencedTable)} as ${this.join(start)} through ${this.join(passed)}`;
  }

  /** Says which repeats the opposite dependency holds. */
  private describeUncounted(
    dependents: readonly PostgresNormalizationDependent[],
  ): string[] {
    const uncounted = dependents
      .filter(({ redundantCells }) => redundantCells === undefined)
      .map(({ name }) => name);

    return uncounted.length === 0
      ? []
      : [
          `The repeats of ${this.join(uncounted)} are not counted, since the opposite finding already is.`,
        ];
  }

  /** Writes a list as in a sentence. */
  private enumerate(items: readonly string[]): string {
    return [
      ...(items.length > 1 ? [items.slice(0, -1).join(", ")] : []),
      ...items.slice(-1),
    ].join(" and ");
  }

  /** Writes how often something happens. */
  private formatTimes(count: number): string {
    return count === 1 ? "once" : `${this.formatCount(count)} times`;
  }

  /** Writes quoted names as in a sentence. */
  private join(names: readonly string[]): string {
    return this.enumerate(names.map((name) => this.quote(name)));
  }

  // 🌎 Public Methods

  /** Writes a count with its thousands apart. */
  formatCount(count: number): string {
    return count.toLocaleString("en-US", { maximumFractionDigits: 0 });
  }

  /** One line per determinant, then one per other finding. */
  list(findings: readonly PostgresNormalizationFinding[]): string[] {
    const groups = new Map<string, PostgresNormalizationDependencies>();
    const others: string[] = [];
    for (const finding of findings) {
      const { candidate, grade, ...measured } = finding;
      if (candidate.kind === "dependency") {
        const { dependents, determinant } = candidate;
        const key = JSON.stringify([grade, determinant]);
        const group = groups.get(key) ?? { dependents: [], determinant, grade };
        group.dependents.push(
          ...dependents.map((name) => ({ ...measured, name })),
        );
        groups.set(key, group);
      } else {
        others.push(this.describeFinding(finding, candidate));
      }
    }

    return [
      ...[...groups.values()].map((group) => this.describeDependencies(group)),
      ...others,
    ];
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
