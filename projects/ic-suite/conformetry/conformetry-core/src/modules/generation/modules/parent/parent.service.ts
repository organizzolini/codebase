import path from "node:path";

import { InputError } from "@conformetry/interface";
import { Injectable } from "@nestjs/common";

import { GLOB_SEGMENT_PATTERN } from "../../../instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.constants";

import type { FolderReader } from "./parent.types";

/**
 * Finds the unit a generator nests a new one under.
 *
 * Reads folders through a reader, so Nx passes its `Tree` and the CLI the filesystem, and both place a nested unit identically.
 */
@Injectable()
export class ParentService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Collects every folder named `parent` that sits where a unit belongs. */
  private findUnits(args: {
    directory: string;
    parent: string;
    reader: FolderReader;
    scopeRoot: string;
    unitFolders: readonly string[];
  }): string[] {
    const found: string[] = [];

    for (const child of args.reader.children(args.directory)) {
      const childPath = path.posix.join(args.directory, child);

      if (args.reader.isFile(childPath)) {
        continue;
      }

      if (
        child === args.parent &&
        (args.directory === args.scopeRoot ||
          args.unitFolders.includes(path.posix.basename(args.directory)))
      ) {
        found.push(childPath);
      }

      found.push(...this.findUnits({ ...args, directory: childPath }));
    }

    return found;
  }

  // 🌎 Public Methods

  /**
   * The folder a generator's new units sit in, read from its first instance pattern.
   *
   * It is the last literal segment before a glob, such as `hooks` for hook folders kept inside components.
   */
  public resolveChildFolder(
    patterns: readonly string[] | undefined,
  ): string | undefined {
    const segments = patterns?.[0]?.split("/") ?? [];

    return segments.findLast((segment, index) => {
      const next = segments[index + 1];

      return (
        next !== undefined &&
        !GLOB_SEGMENT_PATTERN.test(segment) &&
        GLOB_SEGMENT_PATTERN.test(next)
      );
    });
  }

  /**
   * Finds the unit named `parent` under the scope root and returns the folder its children go in.
   *
   * A unit sits in the scope root, or at any depth in a folder named like it or like `childFolder`. Refuses an unknown name and an ambiguous one, never choosing the first match.
   */
  public resolveParentDirectory(args: {
    childFolder?: string | undefined;
    parent: string;
    reader: FolderReader;
    scopeRoot: string;
  }): string {
    const scopeName = path.posix.basename(args.scopeRoot);
    const childFolder = args.childFolder ?? scopeName;
    const matches = this.findUnits({
      directory: args.scopeRoot,
      parent: args.parent,
      reader: args.reader,
      scopeRoot: args.scopeRoot,
      unitFolders: [scopeName, childFolder],
    }).toSorted();
    const [match] = matches;

    if (match === undefined) {
      throw new InputError(
        `No unit named ${args.parent} under ${args.scopeRoot}. Generate it first, or name an existing one.`,
      );
    }

    if (matches.length > 1) {
      throw new InputError(
        `${args.parent} names more than one unit under ${args.scopeRoot}: ${matches.join(", ")}.`,
      );
    }

    return path.posix.join(match, childFolder);
  }
}
