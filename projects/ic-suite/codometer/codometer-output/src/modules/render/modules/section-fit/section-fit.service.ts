import { Injectable } from "@nestjs/common";

import { FOOTER, HEADING, TOO_LONG } from "../../render.constants";

import { METRICS_LEFT_OUT, UNCHANGED_LEFT_OUT } from "./section-fit.constants";

import type { FitSectionArguments, SectionPiece } from "./section-fit.types";

/** Puts the section together, cutting its least important parts to fit. */
@Injectable()
export class SectionFitService {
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
   * The section, within the limit where it can be: metrics go first, then unchanged types, other files, and names.
   */
  public fit({
    maximumCharacters,
    parts,
    unlistedCount,
    unnamedTable,
  }: FitSectionArguments): string {
    const files = unlistedCount === 1 ? "file" : "files";
    const table = parts.table.map((text, index) => ({
      shorter: unnamedTable[index],
      text,
    }));
    const unlisted = this.readPieces(
      parts.unlisted,
      `**Also changed:** ${unlistedCount} ${files}, not listed, ${TOO_LONG}`,
    );
    const unchanged = this.readPieces(parts.unchanged, UNCHANGED_LEFT_OUT);
    const fold = this.readPieces(parts.fold, METRICS_LEFT_OUT);
    const pieces = [
      this.readPieces([HEADING]),
      this.readPieces(parts.problems),
      table,
      unlisted,
      unchanged,
      this.readPieces(parts.sizes),
      this.readPieces(parts.unweighed),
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
        [...fold, ...unchanged, ...unlisted, ...table.toReversed()],
        maximumCharacters,
      );
    }

    return pieces.map((piece) => piece.text).join("\n");
  }
}
