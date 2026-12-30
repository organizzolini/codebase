import {
  closeSync,
  constants,
  fstatSync,
  openSync,
  readFileSync,
  readlinkSync,
} from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

/**
 * Reads what a side of a branch holds at a path, following no link out of it.
 */
@Injectable()
export class EntriesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Where a link points; `undefined` for anything else. */
  private readTarget(location: string): string | undefined {
    try {
      return readlinkSync(location);
    } catch {
      // Whatever else it is, or is not, opening it will say.
      return undefined;
    }
  }

  // 🌎 Public Methods

  /**
   * What a side holds at a path: a file's bytes, or `link to` where a link points, never followed. Anything else is `undefined`.
   */
  readEntry(directory: string, filePath: string): Buffer | string | undefined {
    const location = path.join(directory, filePath);
    let descriptor: number;

    // Windows has no flag against following a link, so there ask for a target first.
    const target =
      "O_NOFOLLOW" in constants ? undefined : this.readTarget(location);

    if (target !== undefined) {
      return `link to ${target}`;
    }

    // Opened once, so what was asked about is what gets read.
    try {
      descriptor = openSync(
        location,
        constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
      );
    } catch (error: unknown) {
      const code = error instanceof Error && "code" in error && error.code;

      if (code === "ELOOP") {
        return `link to ${readlinkSync(location)}`;
      }

      if (code === "ENOENT" || code === "ENOTDIR") {
        return undefined;
      }

      throw error;
    }

    try {
      return fstatSync(descriptor).isFile()
        ? readFileSync(descriptor)
        : undefined;
    } finally {
      closeSync(descriptor);
    }
  }
}
