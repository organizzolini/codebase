import * as fs from "node:fs/promises";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import type { LoadedLibrary } from "../../library.types";

/**
 * The committed Open Greek and Latin texts, the only files the CLI reads.
 */
@Injectable()
export class OpenGreekAndLatinService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  readonly name = "open-greek-and-latin";

  // 🔏 Private Methods

  /** Whether `--author` and `--text` choose the text. */
  private isChosen(
    text: string,
    { author, text: only }: { author?: string; text?: string },
  ): boolean {
    if (author && !text.startsWith(`${author}/`)) return false;
    return !only || text === only;
  }

  // 🌎 Public Methods

  /**
   * Loads each `<author>/…/<text>.md` under `data/library/open-greek-and-latin`.
   *
   * @throws When the directory cannot be read.
   */
  public async ingest(
    library: LoadedLibrary,
    options: { author?: string; text?: string } = {},
  ): Promise<void> {
    const directory = path.resolve("data", "library", this.name);
    const files = await fs.readdir(directory, { recursive: true });
    for (const file of files) {
      // A file directly in the directory has no author.
      if (!file.endsWith(".md") || !file.includes("/")) continue;
      const text = file.slice(0, -".md".length);
      if (!this.isChosen(text, options)) continue;
      library.texts.set(
        text,
        await fs.readFile(path.join(directory, file), "utf8"),
      );
    }
  }
}
