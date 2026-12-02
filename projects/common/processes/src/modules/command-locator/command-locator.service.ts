import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

/** Finds commands on `PATH` and reports the operating system, which a test replaces. */
@Injectable()
export class CommandLocatorService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Finds a command on `PATH` the way `command -v` does, or returns `undefined`. */
  public locate(command: string): string | undefined {
    for (const directory of (process.env["PATH"] ?? "").split(path.delimiter)) {
      const candidate = path.join(directory, command);

      try {
        fs.accessSync(candidate, fs.constants.X_OK);

        if (fs.statSync(candidate).isFile()) {
          return candidate;
        }
      } catch {
        // Not here; try the next directory.
      }
    }

    return undefined;
  }

  /** The operating system this runs on. */
  public platform(): NodeJS.Platform {
    return process.platform;
  }
}
