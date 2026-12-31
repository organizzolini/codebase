import { Injectable } from "@nestjs/common";

import {
  formatDefinition,
  formatProjects,
  formatWord,
  groupWords,
  lacksDefinition,
  listGroupRows,
  projectsOf,
  toRow,
} from "./comparison-report.constants";
import { ComparisonLayoutService } from "./modules/comparison-layout/comparison-layout.service";
import { CreatedRowsService } from "./modules/created-rows/created-rows.service";
import { MovedRowsService } from "./modules/moved-rows/moved-rows.service";

import type { RenderComparisonArguments } from "./comparison-report.types";
import type { ComparisonRow } from "./modules/comparison-layout/comparison-layout.types";
import type {
  CoinagerieComparison,
  DeletedWord,
  RedefinedWord,
} from "@coinagerie/interface";

/**
 * Renders a comparison as markdown: the counts, then the words that moved, were
 * redefined, were created and were deleted.
 */
@Injectable()
export class ComparisonReportService {
  // 🏗 Dependency Injection

  constructor(
    private readonly comparisonLayoutService: ComparisonLayoutService,
    private readonly createdRowsService: CreatedRowsService,
    private readonly movedRowsService: MovedRowsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One change before and after, after the projects it names. */
  private describeChange(
    { after, before }: RedefinedWord,
    place: string,
  ): string {
    return `\n  - ${place}before: ${formatDefinition(before)}\n  - ${place}after: ${formatDefinition(after)}`;
  }

  /** A word's changes of definition, naming the projects of each. */
  private describeChanges(
    changes: readonly [RedefinedWord, ...RedefinedWord[]],
  ): string {
    const [first, ...others] = changes;

    return others.length === 0
      ? ` in ${formatProjects(first.projects)}:${this.describeChange(first, "")}`
      : `:${changes.map((change) => this.describeChange(change, `in ${formatProjects(change.projects)}, `)).join("")}`;
  }

  /** How many words each list holds. */
  private describeCounts({
    created,
    deleted,
    moved,
    redefined,
  }: CoinagerieComparison): string {
    const bare = {
      created: created.filter(({ listings }) => lacksDefinition(listings)),
      moved: moved.filter(({ after }) => lacksDefinition(after)),
    };
    const counts = [
      [moved.length, "moved", bare.moved.length],
      [new Set(redefined.map(({ word }) => word)).size, "redefined", 0],
      [created.length, "created", bare.created.length],
      [deleted.length, "deleted", 0],
    ] as const;

    const parts: string[] = [];

    for (const [count, label, undefinedWords] of counts) {
      const note =
        undefinedWords === 0 ? "" : ` (${String(undefinedWords)} undefined)`;

      if (count > 0) parts.push(`${String(count)} ${label}${note}`);
    }

    return `**Words:** ${parts.join(" · ")}`;
  }

  /** The changes of each word together. */
  private groupChanges(
    redefined: readonly RedefinedWord[],
  ): [RedefinedWord, ...RedefinedWord[]][] {
    const groups = new Map<string, [RedefinedWord, ...RedefinedWord[]]>();

    for (const change of redefined) {
      const group = groups.get(change.word);

      if (group) group.push(change);
      else groups.set(change.word, [change]);
    }

    return [...groups.values()];
  }

  /** The deleted words, grouped by the projects that lost them. */
  private listDeleted(deleted: readonly DeletedWord[]): ComparisonRow[] {
    const groups = groupWords(deleted, ({ listings }) =>
      formatProjects(projectsOf(listings)),
    );

    return listGroupRows(groups, "Deleted");
  }

  /** Each redefined word, its changes before and after on their own lines. */
  private listRedefined(redefined: readonly RedefinedWord[]): ComparisonRow[] {
    return this.groupChanges(redefined).map((changes) =>
      this.toRedefinedRow(changes),
    );
  }

  /** Every row a report can show, the ones that matter most first. */
  private listRows({
    created,
    deleted,
    moved,
    redefined,
  }: CoinagerieComparison): ComparisonRow[] {
    return [
      ...this.movedRowsService.list(moved),
      ...this.listRedefined(redefined),
      ...this.createdRowsService.list(created),
      ...this.listDeleted(deleted),
    ];
  }

  /** A redefined word's row. */
  private toRedefinedRow(
    changes: readonly [RedefinedWord, ...RedefinedWord[]],
  ): ComparisonRow {
    return toRow(
      "Redefined",
      `- ${formatWord(changes[0].word)}${this.describeChanges(changes)}`,
    );
  }

  // 🌎 Public Methods

  /**
   * A comparison as markdown, never longer than asked: empty when nothing
   * changed, and `undefined` when a limit leaves no room for what did.
   */
  render({
    comparison,
    maximumCharacters,
  }: RenderComparisonArguments): string | undefined {
    const rows = this.listRows(comparison);

    return rows.length === 0
      ? ""
      : this.comparisonLayoutService.render({
          counts: this.describeCounts(comparison),
          maximumCharacters,
          rows,
        });
  }
}
