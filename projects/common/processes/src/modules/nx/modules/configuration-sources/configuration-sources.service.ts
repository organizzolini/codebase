import { existsSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Injectable } from "@nestjs/common";
import { createJiti } from "jiti";

import {
  IMPORTED_MODULE,
  TYPE_IMPORT,
} from "./configuration-sources.constants";

/**
 * Lists the files a configuration is made of, so a cache can tell when one changed.
 */
@Injectable()
export class ConfigurationSourcesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  /** Resolves an import as loading the configuration does. */
  private readonly jiti = createJiti(fileURLToPath(import.meta.url));

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The files one file imports, leaving out types and installed packages. */
  private readImports(file: string): string[] {
    if (/\.jsonc?$/u.test(file)) return [];

    const source = readFileSync(file, "utf8").replaceAll(TYPE_IMPORT, "");

    return [...source.matchAll(IMPORTED_MODULE)].flatMap(({ groups }) => {
      const resolved = this.jiti.esmResolve(groups?.["name"] ?? "", {
        parentURL: file,
        try: true,
      });

      if (!resolved?.startsWith("file:")) return [];

      const imported = fileURLToPath(resolved);

      // A linked package is source too, by its real path.
      return existsSync(imported)
        ? [realpathSync(imported)].filter(
            (real) => !real.split(path.sep).includes("node_modules"),
          )
        : [];
    });
  }

  // 🌎 Public Methods

  /** The configuration and every file it imports, however far, by absolute path. */
  list(configurationPath: string): string[] {
    const found = new Set([configurationPath]);

    // A set hands over what is added while it is walked.
    for (const file of found) {
      for (const imported of this.readImports(file)) found.add(imported);
    }

    return [...found];
  }
}
