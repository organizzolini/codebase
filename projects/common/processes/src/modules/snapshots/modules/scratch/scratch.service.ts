import {
  lstatSync,
  mkdtempSync,
  readdirSync,
  realpathSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  InvalidPrefixError,
  LEFTOVER_AGE_MILLISECONDS,
  PATH_SEPARATOR,
  SCRATCH_SUFFIX_LENGTH,
} from "./scratch.constants";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Makes temporary folders named from a caller's prefix, clearing those interrupted runs left.
 */
@Injectable()
/* v8 ignore stop */
export class ScratchService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Removes a leftover folder. A link or a younger one stays. */
  private removeLeftover(folder: string): void {
    try {
      const found = lstatSync(folder);

      if (
        found.isDirectory() &&
        Date.now() - found.mtimeMs > LEFTOVER_AGE_MILLISECONDS
      ) {
        rmSync(folder, { force: true, recursive: true });
      }
    } catch {
      // Another person's, or gone already: no reason to fail this run.
    }
  }

  /** Removes what interrupted runs left: Ctrl-C ends a run before its `finally`. */
  private removeLeftovers(temporary: string, prefix: string): void {
    let names: string[] = [];

    try {
      names = readdirSync(temporary);
    } catch {
      // A folder that can be written to but not listed still serves.
    }

    for (const name of names) {
      // The length too, so `tool-` leaves `tool-diff-` folders alone.
      if (
        name.startsWith(prefix) &&
        name.length === prefix.length + SCRATCH_SUFFIX_LENGTH
      ) {
        this.removeLeftover(path.join(temporary, name));
      }
    }
  }

  // 🌎 Public Methods

  /** Makes a temporary folder named from `prefix`, after clearing leftovers. */
  create(prefix: string): string {
    // An empty one would take other people's folders for leftovers.
    if (prefix === "" || PATH_SEPARATOR.test(prefix)) {
      throw new InvalidPrefixError(prefix);
    }

    const temporary = realpathSync(tmpdir());
    this.removeLeftovers(temporary, prefix);

    return mkdtempSync(path.join(temporary, prefix));
  }
}
