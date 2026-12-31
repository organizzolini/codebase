import { Injectable } from "@nestjs/common";

import {
  HEADING,
  noteAllLeftOut,
  noteLeftOut,
  renderSection,
  sumWords,
} from "./comparison-layout.constants";

import type {
  ComparisonRow,
  RenderPageArguments,
} from "./comparison-layout.types";

/**
 * Lays a comparison's rows out as markdown under their headings, folding long
 * lists and leaving rows out to fit.
 */
@Injectable()
export class ComparisonLayoutService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A report showing only `shown` of all the rows. */
  private renderKept(
    counts: string,
    shown: readonly ComparisonRow[],
    rows: readonly ComparisonRow[],
  ): string {
    const sections = [...new Set(shown.map(({ section }) => section))];

    return [
      HEADING,
      counts,
      ...sections.flatMap((section) => renderSection(shown, section)),
      ...noteLeftOut(sumWords(rows) - sumWords(shown)),
    ].join("\n\n");
  }

  /** The most of a report a limit holds, skipping each row too long to add. */
  private renderWithin(
    counts: string,
    rows: readonly ComparisonRow[],
    maximum: number,
  ): string {
    const shown: ComparisonRow[] = [];
    let markdown = this.renderKept(counts, shown, rows);

    for (const row of rows) {
      // A row adds at least its line, less a few characters of the note.
      if (markdown.length + row.line.length > maximum + 8) continue;

      const candidate = this.renderKept(counts, [...shown, row], rows);

      if (candidate.length <= maximum) {
        shown.push(row);
        markdown = candidate;
      }
    }

    return markdown;
  }

  // 🌎 Public Methods

  /**
   * The rows as markdown, never longer than asked, and `undefined` when not
   * even the count of what was left out fits.
   */
  render({
    counts,
    maximumCharacters,
    rows,
  }: RenderPageArguments): string | undefined {
    const maximum = maximumCharacters ?? Number.POSITIVE_INFINITY;
    const whole = this.renderKept(counts, rows, rows);

    if (whole.length <= maximum) return whole;

    // A limit too small for even the counts gets less, never more.
    return [
      this.renderWithin(counts, rows, maximum),
      noteAllLeftOut(rows),
    ].find((markdown) => markdown.length <= maximum);
  }
}
