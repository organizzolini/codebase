import { Injectable } from "@nestjs/common";

import { SnapshotsService } from "../../snapshots.service";

import {
  DELETION_ARGUMENTS,
  HeadNotCheckedOutError,
} from "./deletions.constants";

import type { Deletions, ListDeletionsArguments } from "./deletions.types";

/** Lists the files a branch deleted, which no checked-out file names. */
@Injectable()
export class DeletionsService {
  // 🏗 Dependency Injection

  constructor(private readonly snapshotsService: SnapshotsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The base ref and files deleted since the branch left it, renamed ones included. Refuses a head that is not checked out.
   */
  list(args: ListDeletionsArguments): Deletions {
    const { head, workingDirectory } = args;
    const { baseName, headCommit, mergeBase } =
      this.snapshotsService.resolve(args);

    // A caller takes its projects from the checked-out files, so it could miss one.
    if (
      head !== undefined &&
      headCommit !==
        this.snapshotsService
          .git({ args: ["rev-parse", "HEAD"], directory: workingDirectory })
          .trim()
    ) {
      throw new HeadNotCheckedOutError(head);
    }

    const deleted = this.snapshotsService
      .git({
        args: [
          ...DELETION_ARGUMENTS,
          mergeBase,
          ...(head === undefined ? [] : [headCommit]),
        ],
        directory: workingDirectory,
      })
      .split("\0")
      .filter((file) => file !== "");

    return { base: baseName, deleted };
  }
}
