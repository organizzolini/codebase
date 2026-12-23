import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ContentsService } from "../contents/contents.service";
import { OwnershipService } from "../ownership/ownership.service";

import type { ChangeItem } from "../../../items/items.types";
import type { ChangedFile } from "../../../snapshots/snapshots.types";
import type { ItemPair } from "../pairing/pairing.types";
import type { DecideArguments, Decision, Ownership } from "./decisions.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Says what happened to each pair of items, from the changed files each owns.
 */
@Injectable()
/* v8 ignore stop */
export class DecisionsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly contents: ContentsService,
    private readonly ownership: OwnershipService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Rule 5: what happened to a pair, `undefined` when nothing did. */
  private decidePair(
    args: DecideArguments,
    pair: ItemPair,
    owned: { after: Ownership; before: Ownership },
  ): Decision | undefined {
    const { after, before } = pair;
    const old = (before && owned.before.get(before)) ?? [];
    const now = (after && owned.after.get(after)) ?? [];
    const files = [...new Set([...old, ...now])];

    if (!after || !before) {
      return { change: after ? "created" : "deleted", owned: files, pair };
    }

    const moved = after.path !== before.path;

    if (this.isPairEdited(args, { after, before }, { moved, now, old })) {
      return { change: "updated", owned: files, pair };
    }

    return moved ? { change: "moved", owned: files, pair } : undefined;
  }

  /** Rule 4: the changed files each item of one side owns. */
  private giveFilesAnOwner(
    args: DecideArguments,
    side: "after" | "before",
    changed: ChangedFile[],
  ): Ownership {
    const { configuration, readable, unreadableFolders } = args;
    const counting = new Set(
      configuration.types
        .filter((type) => type.countsIgnored)
        .map((type) => type.label),
    );
    const owned: Ownership = new Map();

    for (const file of changed) {
      const filePath = file[side];

      if (filePath === undefined) {
        continue;
      }

      const ignored = configuration.ignore.some((glob) =>
        path.matchesGlob(filePath, glob),
      );
      const counted = ignored
        ? readable[side].filter((item) => counting.has(item.type))
        : readable[side];

      for (const item of this.ownership.ownersOf(
        counted,
        filePath,
        unreadableFolders,
      )) {
        owned.set(item, [...(owned.get(item) ?? []), file]);
      }
    }

    return owned;
  }

  /** Whether a declaration's own code differs. */
  private isDeclarationEdited(
    { changes }: DecideArguments,
    before: ChangeItem,
    after: ChangeItem,
  ): boolean {
    return (
      this.contents.declaration(changes.before.directory, before) !==
      this.contents.declaration(changes.after.directory, after)
    );
  }

  /** Whether a file's code differs, or it exists on one side only. */
  private isFileEdited(
    { all, changes }: DecideArguments,
    file: ChangedFile,
    dropImports: boolean,
  ): boolean {
    const before = this.contents.code({
      declarations: all.before,
      directory: changes.before.directory,
      dropImports,
      path: file.before,
    });

    if (before === undefined) {
      return true;
    }

    return (
      before !==
      this.contents.code({
        declarations: all.after,
        directory: changes.after.directory,
        dropImports,
        path: file.after,
      })
    );
  }

  /** Whether any file an item owns was created, deleted or edited. */
  private isOwnedCodeEdited(
    args: DecideArguments,
    owned: { moved: boolean; now: ChangedFile[]; old: ChangedFile[] },
  ): boolean {
    const { moved, now, old } = owned;

    for (const file of old) {
      if (now.includes(file) && this.isFileEdited(args, file, moved)) {
        return true;
      }
    }

    const lost = old.filter((file) => !now.includes(file));
    const added = now.filter((file) => !old.includes(file));

    if (!moved) {
      return lost.length > 0 || added.length > 0;
    }

    // Git reads a small file whose imports were rewritten as one deleted and one created.
    return (
      this.sortedCode(args, "before", lost) !==
      this.sortedCode(args, "after", added)
    );
  }

  /**
   * Whether an item on both sides was edited: its own code, or the files it owns.
   */
  private isPairEdited(
    args: DecideArguments,
    { after, before }: { after: ChangeItem; before: ChangeItem },
    owned: { moved: boolean; now: ChangedFile[]; old: ChangedFile[] },
  ): boolean {
    // A new name in the same place is an edit, wherever it was written.
    if (!owned.moved && after.name !== before.name) {
      return true;
    }

    return after.extent.kind === "declaration"
      ? this.isDeclarationEdited(args, before, after)
      : this.isOwnedCodeEdited(args, owned);
  }

  /** The code of some files on one side, imports aside, in no particular order. */
  private sortedCode(
    { all, changes }: DecideArguments,
    side: "after" | "before",
    files: ChangedFile[],
  ): string {
    const codes: (string | undefined)[] = [];

    for (const file of files) {
      codes.push(
        this.contents.code({
          declarations: all[side],
          directory: changes[side].directory,
          dropImports: true,
          path: file[side],
        }),
      );
    }

    return JSON.stringify(codes.toSorted());
  }

  // 🌎 Public Methods

  /**
   * Rules 4, 5 and 7: what happened to each pair, leaving out unchanged ones and changes their type does not list.
   */
  decide(args: DecideArguments): Decision[] {
    const changed: ChangedFile[] = [];

    // A file whose rest is unchanged, declarations cut out, has no owner.
    for (const file of args.changes.files) {
      if (file.after !== file.before || this.isFileEdited(args, file, false)) {
        changed.push(file);
      }
    }

    const owned = {
      after: this.giveFilesAnOwner(args, "after", changed),
      before: this.giveFilesAnOwner(args, "before", changed),
    };
    const decisions: Decision[] = [];

    for (const pair of args.pairs) {
      const decision = this.decidePair(args, pair, owned);
      const label = (pair.after ?? pair.before).type;

      if (
        decision &&
        args.configuration.types.some(
          (type) =>
            type.label === label && type.changes.includes(decision.change),
        )
      ) {
        decisions.push(decision);
      }
    }

    return decisions;
  }
}
