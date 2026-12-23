import path from "node:path";

import { CODOMETER_CHANGE_KINDS } from "@codometer/interface";
import { Injectable } from "@nestjs/common";

import { ItemsService } from "../items/items.service";

import { DecisionsService } from "./modules/decisions/decisions.service";
import { OwnershipService } from "./modules/ownership/ownership.service";
import { PairingService } from "./modules/pairing/pairing.service";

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
    private readonly decisions: DecisionsService,
    private readonly itemSearch: ItemsService,
    private readonly ownership: OwnershipService,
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
    const old = before.failures.map((failure) => ({
      ...failure,
      subject: renames.get(failure.subject) ?? failure.subject,
    }));

    return [
      ...after.failures,
      ...old.filter(({ subject }) => !failed.has(subject)),
    ];
  }

  /** Rule 8: changed files on no ignore list that no listed item accounts for. */
  private findUncovered(
    { changes, configuration }: ClassifyArguments,
    { items, unreadable }: Readable,
    listed: Decision[],
  ): string[] {
    const covers = (
      side: "after" | "before",
      filePath: string | undefined,
    ): boolean =>
      filePath !== undefined &&
      listed.some(({ pair }) => {
        const item = pair[side];

        return (
          item !== undefined &&
          (item.path === filePath ||
            this.ownership.sitsInside(item, filePath, items[side]))
        );
      });

    return changes.files
      .filter((file) => {
        const current = this.pathOf(file);

        return (
          !configuration.ignore.some((glob) =>
            path.matchesGlob(current, glob),
          ) &&
          !unreadable.has(current) &&
          !covers("after", file.after) &&
          !covers("before", file.before)
        );
      })
      .map((file) => this.pathOf(file))
      .toSorted();
  }

  /** Rule 6: the item's own file if it changed, else its most-edited one. */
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

    return most && this.pathOf(most);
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

  /** The rows of what was decided; none without a file of the diff to link. */
  private toRows(args: ClassifyArguments, listed: Decision[]): ChangedItem[] {
    const rows = listed.flatMap((decision) => {
      const { change, owned, pair } = decision;
      const item: ChangeItem = pair.after ?? pair.before;
      const link = this.linkTo(args, decision);
      // A declaration owns no file, so its edits are its file's.
      const files =
        item.extent.kind === "declaration"
          ? args.changes.files.filter(
              (file) =>
                (pair.after && file.after === pair.after.path) ||
                (pair.before && file.before === pair.before.path),
            )
          : owned;

      return link === undefined
        ? []
        : [
            {
              change,
              edits: files.reduce((total, { edits }) => total + edits, 0),
              name: item.name,
              path: link,
              project: item.project,
              type: item.type,
            },
          ];
    });

    return this.sort(args, rows);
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
      afterSnapshot: args.changes.after,
      before: readable.items.before,
      files: args.changes.files,
    });
    // Rules 4, 5 and 7.
    const listed = this.decisions.decide({
      all: { after: args.after.items, before: args.before.items },
      changes: args.changes,
      configuration: args.configuration,
      pairs,
      readable: readable.items,
      unreadableFolders: readable.unreadableFolders,
    });

    return {
      failures: this.failuresOf(args),
      items: this.toRows(args, listed),
      uncovered: this.findUncovered(args, readable, listed),
    };
  }
}
