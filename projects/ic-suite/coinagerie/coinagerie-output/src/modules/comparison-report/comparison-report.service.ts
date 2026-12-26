import { Injectable } from "@nestjs/common";

import {
  describeBarePlace,
  describeCounts,
  describeDeletedPlaces,
  describeSameRoute,
  groupChanges,
  groupWords,
  listBare,
  listGroupRows,
  listUnchanged,
  toCreatedRows,
  toMovedRows,
  toRedefinedRow,
} from "./comparison-report.constants";
import { ComparisonLayoutService } from "./modules/comparison-layout/comparison-layout.service";

import type { RenderComparisonArguments } from "./comparison-report.types";
import type { ComparisonRow } from "./modules/comparison-layout/comparison-layout.types";
import type {
  CoinagerieComparison,
  CreatedWord,
  DeletedWord,
  MovedWord,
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
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The created words: those with no definition first, grouped by where they
   * are, then each definition on its own line.
   */
  private listCreated(created: readonly CreatedWord[]): ComparisonRow[] {
    const bare = groupWords(listBare(created), describeBarePlace);

    return [...listGroupRows(bare, "Created", true), ...toCreatedRows(created)];
  }

  /** The deleted words, grouped by the projects that lost them. */
  private listDeleted(deleted: readonly DeletedWord[]): ComparisonRow[] {
    return listGroupRows(groupWords(deleted, describeDeletedPlaces), "Deleted");
  }

  /**
   * The moved words: those that mean the same grouped by their route, the
   * others each with what it meant before and after.
   */
  private listMoved(moved: readonly MovedWord[]): ComparisonRow[] {
    const same = groupWords(listUnchanged(moved), describeSameRoute);

    return [...listGroupRows(same, "Moved"), ...toMovedRows(moved)];
  }

  /** Each redefined word, its changes before and after on their own lines. */
  private listRedefined(redefined: readonly RedefinedWord[]): ComparisonRow[] {
    return groupChanges(redefined).map((changes) => toRedefinedRow(changes));
  }

  /** Every row a report can show, the ones that matter most first. */
  private listRows({
    created,
    deleted,
    moved,
    redefined,
  }: CoinagerieComparison): ComparisonRow[] {
    return [
      ...this.listMoved(moved),
      ...this.listRedefined(redefined),
      ...this.listCreated(created),
      ...this.listDeleted(deleted),
    ];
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
          counts: describeCounts(comparison),
          maximumCharacters,
          rows,
        });
  }
}
