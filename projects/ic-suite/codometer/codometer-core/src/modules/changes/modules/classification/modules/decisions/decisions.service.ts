import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ContentsService } from "../contents/contents.service";
import { LinesService } from "../lines/lines.service";
import { OwnershipService } from "../ownership/ownership.service";

import type { ChangeItem } from "../../../items/items.types";
import type { ChangedFile } from "../../../snapshots/snapshots.types";
import type { CodeArguments } from "../contents/contents.types";
import type { ItemPair } from "../pairing/pairing.types";
import type { DecideArguments, Decision, Ownership } from "./decisions.types";
import type { CodometerChangeKind } from "@codometer/interface";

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
    private readonly lines: LinesService,
    private readonly ownership: OwnershipService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Rule 5: what happened to a pair, `undefined` when nothing did. Imports that only point elsewhere are a move, as a new path is.
   */
  private changeOf(
    args: DecideArguments,
    { after, before }: ItemPair,
    owned: { moved: boolean; now: ChangedFile[]; old: ChangedFile[] },
  ): CodometerChangeKind | undefined {
    if (!after || !before) {
      return after ? "created" : "deleted";
    }

    if (this.isPairEdited(args, { after, before }, owned)) {
      return "updated";
    }

    return owned.moved || this.isPointedElsewhere(args, owned)
      ? "moved"
      : undefined;
  }

  /** The lines that differ: in a declaration's own code, else in its files. */
  private countEdits(
    { changes }: DecideArguments,
    { after, before }: ItemPair,
    files: ChangedFile[],
  ): number {
    if ((after ?? before).extent.kind !== "declaration") {
      return files.reduce((total, file) => total + file.edits, 0);
    }

    return this.lines.countDiffering(
      (before && this.contents.declaration(changes.before.directory, before)) ??
        "",
      (after && this.contents.declaration(changes.after.directory, after)) ??
        "",
    );
  }

  /** A pair's change, the files it owns, and how many lines differ. */
  private decidePair(
    args: DecideArguments,
    pair: ItemPair,
    owned: { after: Ownership; before: Ownership },
  ): Decision | undefined {
    const { after, before } = pair;
    const old = (before && owned.before.get(before)) ?? [];
    const now = (after && owned.after.get(after)) ?? [];
    const moved = after?.path !== before?.path;
    const change = this.changeOf(args, pair, { moved, now, old });

    if (!change) {
      return undefined;
    }

    const files = [...new Set([...old, ...now])];

    return {
      change,
      edits: this.countEdits(args, pair, files),
      owned: files,
      pair,
    };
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

  /** Whether any file an item owns was created, deleted or edited. */
  private isOwnedCodeEdited(
    args: DecideArguments,
    owned: { moved: boolean; now: ChangedFile[]; old: ChangedFile[] },
  ): boolean {
    const { moved, now, old } = owned;

    for (const file of old) {
      if (
        now.includes(file) &&
        !this.contents.isSame(
          this.sideOf(args, "before", file),
          this.sideOf(args, "after", file),
          "names",
        )
      ) {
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

  /** Whether a file an item keeps differs only in where its imports point. */
  private isPointedElsewhere(
    args: DecideArguments,
    { now, old }: { now: ChangedFile[]; old: ChangedFile[] },
  ): boolean {
    for (const file of old) {
      if (
        now.includes(file) &&
        !this.contents.isSame(
          this.sideOf(args, "before", file),
          this.sideOf(args, "after", file),
          "keep",
        )
      ) {
        return true;
      }
    }

    return false;
  }

  /** Rule 7: whether the type lists a change. */
  private listedChange(
    { configuration }: DecideArguments,
    { change, pair }: Decision,
  ): CodometerChangeKind | undefined {
    const label = (pair.after ?? pair.before).type;
    const listed = new Set(
      configuration.types.flatMap((type) =>
        type.label === label ? type.changes : [],
      ),
    );
    const hasNewPath = pair.after?.path !== pair.before?.path;

    // In the same place, a move is an edit of imports alone, which this type leaves out.
    if (change === "moved" && !hasNewPath && !listed.has("updated")) {
      return undefined;
    }

    if (listed.has(change)) {
      return change;
    }

    // What moved and was edited is still said to have moved.
    const moved = change === "updated" && hasNewPath;

    return moved && listed.has("moved") ? "moved" : undefined;
  }

  /** What reads one side of a file, its declarations cut out. */
  private sideOf(
    { all, changes }: DecideArguments,
    side: "after" | "before",
    file: ChangedFile,
  ): Omit<CodeArguments, "imports"> {
    return {
      declarations: all[side],
      directory: changes[side].directory,
      path: file[side],
    };
  }

  /** The code of some files on one side, in no particular order. */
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
          imports: "names",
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
      if (
        file.after !== file.before ||
        !this.contents.isSame(
          this.sideOf(args, "before", file),
          this.sideOf(args, "after", file),
          "keep",
        )
      ) {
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
      const change = decision && this.listedChange(args, decision);

      if (change) {
        decisions.push({ ...decision, change });
      }
    }

    return decisions;
  }
}
