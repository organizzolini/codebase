import { Injectable } from "@nestjs/common";

import { HISTORICAL_CORPUS_1 } from "./historical-corpus-1.constants";
import { HISTORICAL_CORPUS_2 } from "./historical-corpus-2.constants";
import { HISTORICAL_CORPUS_3 } from "./historical-corpus-3.constants";

import type { CorpusEntry } from "../../corpus.types";

/**
 * Reads every drawing the repository committed, one `<rows>x<columns> <code>`
 * line each, into its `CorpusEntry` once, and throws on a malformed line.
 */
@Injectable()
export class HistoricalCorpusService {
  // 🏗 Dependency Injection

  constructor() {
    this.corpus = [
      ...HISTORICAL_CORPUS_1,
      ...HISTORICAL_CORPUS_2,
      ...HISTORICAL_CORPUS_3,
    ].map((line) => this.parse(line));
  }

  // 🔐 Private Fields

  /** Every entry, parsed once from its line. */
  private readonly corpus: readonly CorpusEntry[];

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reads one `<rows>x<columns> <code>` line, throwing on any other shape. */
  private parse(line: string): CorpusEntry {
    const match = /^(\d+)x(\d+) ([\da-f]+)$/.exec(line);

    if (match === null) {
      throw new SyntaxError(`malformed historical corpus line "${line}"`);
    }
    const [, rows = "", columns = "", code = ""] = match;

    return { code, columns: Number(columns), rows: Number(rows) };
  }

  // 🌎 Public Methods

  /** Every drawing the repository committed, one entry per Code. */
  public entries(): readonly CorpusEntry[] {
    return this.corpus;
  }
}
