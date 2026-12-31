import { Injectable } from "@nestjs/common";

import { SnapshotsService } from "../../snapshots.service";

import {
  FILE_CHANGE_ARGUMENTS,
  HeadNotCheckedOutError,
  UNTRACKED_ARGUMENTS,
} from "./file-changes.constants";

import type {
  FileChanges,
  ListFileChangesArguments,
} from "./file-changes.types";

/** Lists the files a branch added, deleted and modified. */
@Injectable()
export class FileChangesService {
  // 🏗 Dependency Injection

  constructor(private readonly snapshotsService: SnapshotsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The base ref and the files changed since, a renamed one deleted and added. Refuses a head not checked out.
   */
  list(args: ListFileChangesArguments): FileChanges {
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

    // A status, then its path, each ended by a null.
    const records = this.snapshotsService
      .git({
        args: [
          ...FILE_CHANGE_ARGUMENTS,
          mergeBase,
          ...(head === undefined ? [] : [headCommit]),
        ],
        directory: workingDirectory,
      })
      .split("\0");
    const changes: FileChanges = {
      added: [],
      base: baseName,
      deleted: [],
      modified: [],
    };

    for (let index = 0; index + 1 < records.length; index += 2) {
      const file = String(records[index + 1]);

      if (records[index] === "A") changes.added.push(file);
      else if (records[index] === "D") changes.deleted.push(file);
      else changes.modified.push(file);
    }

    if (head === undefined) {
      changes.added.push(
        ...this.snapshotsService
          .git({ args: UNTRACKED_ARGUMENTS, directory: workingDirectory })
          .split("\0")
          .filter((file) => file !== ""),
      );
    }

    return changes;
  }
}
