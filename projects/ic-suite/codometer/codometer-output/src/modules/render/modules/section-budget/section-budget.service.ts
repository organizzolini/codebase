import { Injectable } from "@nestjs/common";

import { FOOTER, HEADING } from "../../render.constants";

import { METRICS_LEFT_OUT, TOO_LONG } from "./section-budget.constants";

import type { FitSectionArguments, SectionPiece } from "./section-budget.types";

/** Puts the section together, cutting its least important parts to fit. */
@Injectable()
export class SectionBudgetService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A part as one piece, or none for a part with nothing to say. */
  private readPieces(
    lines: readonly string[],
    shorter?: string,
  ): SectionPiece[] {
    return lines.length === 0 ? [] : [{ shorter, text: lines.join("\n") }];
  }

  /** Shortens pieces in the order given, until the text they make fits. */
  private shorten(
    pieces: readonly SectionPiece[],
    cuts: readonly SectionPiece[],
    maximumCharacters: number,
  ): void {
    // One line break between each piece and the next.
    let length = pieces.reduce((sum, piece) => sum + piece.text.length + 1, -1);

    for (const piece of cuts) {
      if (length <= maximumCharacters) return;
      const { shorter, text } = piece;
      if (shorter === undefined || shorter.length >= text.length) continue;
      length -= text.length - shorter.length;
      piece.text = shorter;
    }
  }

  // 🌎 Public Methods

  /**
   * The section, within the limit where it can be: metrics go first, then other files, then names.
   */
  public fit({
    maximumCharacters,
    parts,
    uncoveredCount,
    unnamedTable,
  }: FitSectionArguments): string {
    const files = uncoveredCount === 1 ? "file" : "files";
    const table = parts.table.map((text, index) => ({
      shorter: unnamedTable[index],
      text,
    }));
    const uncovered = this.readPieces(
      parts.uncovered,
      `**Also changed:** ${uncoveredCount} ${files}, not listed, ${TOO_LONG}`,
    );
    const fold = this.readPieces(parts.fold, METRICS_LEFT_OUT);
    const pieces = [
      this.readPieces([HEADING]),
      this.readPieces(parts.problems),
      table,
      uncovered,
      this.readPieces(parts.sizes),
      fold,
      this.readPieces([FOOTER]),
    ]
      .filter((block) => block.length > 0)
      .flatMap((block, index) => [
        ...(index === 0 ? [] : this.readPieces([""])),
        ...block,
      ]);

    if (maximumCharacters !== undefined) {
      this.shorten(
        pieces,
        [...fold, ...uncovered, ...table.toReversed()],
        maximumCharacters,
      );
    }

    return pieces.map((piece) => piece.text).join("\n");
  }
}
