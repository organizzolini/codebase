import { CODOMETER_CHANGE_KINDS } from "@codometer/interface";
import { Injectable } from "@nestjs/common";

import { BEFORE_BRANCH_PREFIX } from "../../changes.constants";
import { ItemsService } from "../items/items.service";

import { DecisionsService } from "./modules/decisions/decisions.service";
import { PairingService } from "./modules/pairing/pairing.service";
import { UncoveredService } from "./modules/uncovered/uncovered.service";

import type { ChangeItem } from "../items/items.types";
import type { ChangedFile } from "../snapshots/snapshots.types";
import type {
  Classification,
  ClassifyArguments,
  Readable,
} from "./classification.types";
import type { Decision } from "./modules/decisions/decisions.types";
import type { ChangedItem, ReportFailure } from "@codometer/interface";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Says which items a branch created, updated, deleted or moved, and which changed files none of them accounts for.
 */
@Injectable()
/* v8 ignore stop */
export class ClassificationService {
  // 🏗 Dependency Injection

  constructor(
    private readonly uncovered: UncoveredService,
    private readonly decisions: DecisionsService,
    private readonly itemSearch: ItemsService,
    private readonly pairing: PairingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Rule 1: each file that failed, once, under its name now. */
  private failuresOf({
    after,
    before,
    changes,
  }: ClassifyArguments): ReportFailure[] {
    const renames = this.renamesOf(changes.files);
    const failed = new Set(after.failures.map(({ subject }) => subject));
    const old = before.failures.map(({ reason, subject, ...failure }) => ({
      ...failure,
      reason: `${BEFORE_BRANCH_PREFIX}${reason}`,
      subject: renames.get(subject) ?? subject,
    }));

    return [
      ...after.failures,
      ...old.filter(({ subject }) => !failed.has(subject)),
    ];
  }

  /**
   * Rule 6: the item's own file if it changed, else its most-edited one. A deleted item links to where it was.
   */
  private linkTo(
    { changes }: ClassifyArguments,
    { owned, pair }: Decision,
  ): string | undefined {
    const side = pair.after ? "after" : "before";
    const own = (pair.after ?? pair.before).path;

    if (changes.files.some((file) => file[side] === own)) {
      return own;
    }

    const [most] = owned.toSorted(
      (left, right) =>
        right.edits - left.edits ||
        this.pathOf(left).localeCompare(this.pathOf(right)),
    );

    return pair.after ? most && this.pathOf(most) : most?.before;
  }

  /** A changed file's path now, or the one it had. */
  private pathOf({ after, before }: ChangedFile): string {
    return after ?? before ?? "";
  }

  /** Git's renames, the path each file had to the one it has. */
  private renamesOf(files: ChangedFile[]): Map<string, string> {
    return new Map(
      files.flatMap(({ after, before }) =>
        before && after ? [[before, after] as const] : [],
      ),
    );
  }

  /** Rule 1: the items of each side that can be read. */
  private setAsideUnreadable(args: ClassifyArguments): Readable {
    const renames = this.renamesOf(args.changes.files);
    const unreadable = new Set(
      args.after.failures.map(({ subject }) => subject),
    );

    for (const { subject } of args.before.failures) {
      unreadable.add(subject).add(renames.get(subject) ?? subject);
    }

    for (const [before, after] of renames) {
      if (unreadable.has(after)) {
        unreadable.add(before);
      }
    }

    const needingTree = new Set(
      args.configuration.types
        .filter((type) => this.itemSearch.needsTree(type))
        .map((type) => type.label),
    );
    const items: Readable["items"] = { after: [], before: [] };
    const unreadableFolders: string[] = [];

    for (const side of ["after", "before"] as const) {
      for (const item of args[side].items) {
        if (!needingTree.has(item.type) || !unreadable.has(item.path)) {
          items[side].push(item);
        } else if (item.extent.kind === "folder") {
          unreadableFolders.push(item.extent.path);
        }
      }
    }

    return { items, unreadable, unreadableFolders };
  }

  /** Rule 9: by change, then type, then most edits, then name. */
  private sort(
    { configuration }: ClassifyArguments,
    rows: ChangedItem[],
  ): ChangedItem[] {
    const ranks = configuration.types.map((type) => type.label);

    return rows.toSorted(
      (left, right) =>
        CODOMETER_CHANGE_KINDS.indexOf(left.change) -
          CODOMETER_CHANGE_KINDS.indexOf(right.change) ||
        ranks.indexOf(left.type) - ranks.indexOf(right.type) ||
        right.edits - left.edits ||
        left.name.localeCompare(right.name) ||
        left.path.localeCompare(right.path),
    );
  }

  /**
   * The rows of what was decided, and the decisions that made one; none without a file of the diff to link.
   */
  private toRows(
    args: ClassifyArguments,
    decisions: Decision[],
  ): { emitted: Decision[]; rows: ChangedItem[] } {
    const emitted: Decision[] = [];
    const rows: ChangedItem[] = [];

    for (const decision of decisions) {
      const { change, edits, pair } = decision;
      const { name, project, type }: ChangeItem = pair.after ?? pair.before;
      const link = this.linkTo(args, decision);

      if (link !== undefined) {
        emitted.push(decision);
        rows.push({ change, edits, name, path: link, project, type });
      }
    }

    return { emitted, rows: this.sort(args, rows) };
  }

  // 🌎 Public Methods

  /**
   * Compares the items of the two sides. Both searches must have been given the same changed paths.
   */
  classify(args: ClassifyArguments): Classification {
    // Rule 1: items of unreadable files take no part.
    const readable = this.setAsideUnreadable(args);
    // Rules 2 and 3: pair what is one item, leaving the rest alone.
    const pairs = this.pairing.pair({
      after: readable.items.after,
      before: readable.items.before,
      changes: args.changes,
    });
    // Rules 4, 5 and 7.
    const decisions = this.decisions.decide({
      all: { after: args.after.items, before: args.before.items },
      changes: args.changes,
      configuration: args.configuration,
      pairs,
      readable: readable.items,
      unreadableFolders: readable.unreadableFolders,
    });
    // Rules 6 and 9.
    const { emitted, rows } = this.toRows(args, decisions);

    return {
      failures: this.failuresOf(args),
      items: rows,
      // Rule 8, from the rows really listed.
      uncovered: this.uncovered.find({
        changes: args.changes,
        configuration: args.configuration,
        emitted,
        readable: readable.items,
        unreadable: readable.unreadable,
      }),
    };
  }
}
