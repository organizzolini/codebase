import { Injectable } from "@nestjs/common";

import { ItemsService } from "../../../items/items.service";
import { ContentsService } from "../contents/contents.service";
import { OwnershipService } from "../ownership/ownership.service";

import type { ChangedFile } from "../../../snapshots/snapshots.types";
import type { CodeArguments } from "../contents/contents.types";
import type { Decision } from "../decisions/decisions.types";
import type { UnlistedArguments } from "./unlisted.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Says which changed files no row accounts for. A moved row accounts only for files whose code did not change, imports aside.
 */
@Injectable()
/* v8 ignore stop */
export class UnlistedService {
  // 🏗 Dependency Injection

  constructor(
    private readonly contents: ContentsService,
    private readonly ownership: OwnershipService,
    private readonly items: ItemsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The files git reads as deleted and created, a small one rewritten, whose code is the same imports aside.
   */
  private findRewritten(args: UnlistedArguments): Set<ChangedFile> {
    const codeOf = (
      side: "after" | "before",
      file: ChangedFile,
    ): string | undefined =>
      this.contents.readCode({
        ...this.readingOf(args, side, file),
        imports: "names",
      });
    const rewritten = new Set<ChangedFile>();
    const deleted = new Map(
      args.branch.files.flatMap((file) =>
        file.after === undefined
          ? [[codeOf("before", file), file] as const]
          : [],
      ),
    );

    for (const file of args.branch.files) {
      const after = file.before === undefined && codeOf("after", file);
      const found = after ? deleted.get(after) : undefined;

      if (found) {
        rewritten.add(file).add(found);
      }
    }

    return rewritten;
  }

  /** Whether some row's item on one side declares a file, or holds it. */
  private isAccounted(
    { readable }: UnlistedArguments,
    file: ChangedFile,
    rows: Decision[],
  ): boolean {
    for (const side of ["after", "before"] as const) {
      const filePath = file[side];

      for (const { pair } of rows) {
        const item = pair[side];

        if (
          item &&
          filePath !== undefined &&
          (item.path === filePath ||
            this.ownership.sitsInside(item, filePath, readable[side]))
        ) {
          return true;
        }
      }
    }

    return false;
  }

  /** Whether every path a file has is on `ignore`. */
  private isIgnored(
    { settings }: UnlistedArguments,
    { after, before }: ChangedFile,
  ): boolean {
    return [before, after].every(
      (each) =>
        each === undefined || this.items.matchesAny(settings.ignore, each),
    );
  }

  /** Whether a file's code is what it was, imports aside. */
  private isSameCode(args: UnlistedArguments, file: ChangedFile): boolean {
    return this.contents.isSame(
      this.readingOf(args, "before", file),
      this.readingOf(args, "after", file),
      "names",
    );
  }

  /** Whether a file is left out: ignored, or one that could not be read. */
  private isSkipped(args: UnlistedArguments, file: ChangedFile): boolean {
    return (
      args.unreadable.has(file.after ?? file.before ?? "") ||
      this.isIgnored(args, file)
    );
  }

  /** What reads one side of a file, the declarations that have rows cut out. */
  private readingOf(
    { branch, emitted }: UnlistedArguments,
    side: "after" | "before",
    file: ChangedFile,
  ): Omit<CodeArguments, "imports"> {
    const declarations = emitted.flatMap(({ pair }) => pair[side] ?? []);

    return this.contents.sideOf({ branch, declarations, file, side });
  }

  // 🌎 Public Methods

  /** Rule 8: the changed files nothing accounts for, sorted. */
  find(args: UnlistedArguments): string[] {
    const moved = args.emitted.filter(({ change }) => change === "moved");
    const others = args.emitted.filter(({ change }) => change !== "moved");
    const unlisted: string[] = [];
    let rewritten: Set<ChangedFile> | undefined;

    for (const file of args.branch.files) {
      const current = file.after ?? file.before ?? "";

      if (this.isSkipped(args, file) || this.isAccounted(args, file, others)) {
        continue;
      }

      const isMoved =
        this.isAccounted(args, file, moved) &&
        (this.isSameCode(args, file) ||
          (rewritten ??= this.findRewritten(args)).has(file));

      if (!isMoved) {
        unlisted.push(current);
      }
    }

    return unlisted.toSorted();
  }
}
