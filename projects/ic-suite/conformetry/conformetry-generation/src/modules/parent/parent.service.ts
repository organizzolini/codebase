import path from "node:path";

import { InputError } from "@conformetry/configuration";
import { Injectable } from "@nestjs/common";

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
    scopeName: string;
    scopeRoot: string;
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
          path.posix.basename(args.directory) === args.scopeName)
      ) {
        found.push(childPath);
      }

      found.push(...this.findUnits({ ...args, directory: childPath }));
    }

    return found;
  }

  // 🌎 Public Methods

  /**
   * Finds the unit named `parent` under the scope root and returns the folder its children go in.
   *
   * A unit sits directly in the scope root, or in a folder named like it (`components/<a>/components/<b>`), at any depth. Refuses an unknown name and an ambiguous one, never choosing the first match.
   */
  public resolveParentDirectory(args: {
    parent: string;
    reader: FolderReader;
    scopeRoot: string;
  }): string {
    const matches = this.findUnits({
      directory: args.scopeRoot,
      parent: args.parent,
      reader: args.reader,
      scopeName: path.posix.basename(args.scopeRoot),
      scopeRoot: args.scopeRoot,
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

    return path.posix.join(match, path.posix.basename(args.scopeRoot));
  }
}
