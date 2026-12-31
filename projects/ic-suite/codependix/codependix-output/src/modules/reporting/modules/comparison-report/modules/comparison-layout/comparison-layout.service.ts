import { Injectable } from "@nestjs/common";

import {
  HEADING,
  LEGEND,
  LINE_LIMIT,
  UNFOLDED_ROWS,
} from "./comparison-layout.constants";

import type {
  ComparisonRow,
  FormattedRow,
  RenderPageArguments,
  RowGroup,
} from "./comparison-layout.types";

/**
 * Lays a comparison's rows out as markdown under their headings, nesting long
 * lines, folding long lists and leaving rows out to fit.
 */
@Injectable()
export class ComparisonLayoutService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A group's word, then the names. */
  private formatGroup({ label }: RowGroup, items: readonly string[]): string {
    return [label, items.join(", ")].filter(Boolean).join(" ");
  }

  /** A row as one line, or as a nested list when that line is too long. */
  private formatRow({
    block,
    groups,
    head,
    section,
  }: ComparisonRow): FormattedRow {
    const held = groups.filter(({ items }) => items.length > 0);
    const parts = held.map((group) => this.formatGroup(group, group.items));
    const whole = [head, parts.join("; ")].filter(Boolean).join(" ");
    const line =
      whole.length <= LINE_LIMIT
        ? whole
        : [head, ...held.flatMap((group) => this.nestGroup(group))].join("\n");

    return { block, line, section };
  }

  /** A group as nested entries, each as full as a line holds. */
  private nestGroup(group: RowGroup): string[] {
    const chunks: string[][] = [];

    for (const item of group.items) {
      const last = chunks.at(-1);
      const fits =
        last &&
        `  - ${this.formatGroup(group, [...last, item])}`.length <= LINE_LIMIT;

      if (fits) {
        last.push(item);
      } else {
        chunks.push([item]);
      }
    }

    return chunks.map((chunk) => `  - ${this.formatGroup(group, chunk)}`);
  }

  /** A list, under its block's name or folded when long. */
  private renderBlock(
    rows: readonly FormattedRow[],
    block: string | undefined,
    section: string | undefined,
  ): string {
    const list = rows.map(({ line }) => line).join("\n");

    if (rows.length > UNFOLDED_ROWS) {
      return `<details><summary>${String(block ?? section)} (${String(rows.length)})</summary>\n\n${list}\n\n</details>`;
    }

    return block === undefined ? list : `**${block}**\n\n${list}`;
  }

  /** A report showing only `shown` of the `total` rows. */
  private renderKept(
    counts: readonly string[],
    shown: readonly FormattedRow[],
    total: number,
  ): string {
    const sections = [...new Set(shown.map(({ section }) => section))].flatMap(
      (title) =>
        this.renderSection(
          title,
          shown.filter(({ section }) => section === title),
        ),
    );

    return [
      HEADING,
      ...counts,
      ...(shown.length === 0 ? [] : [LEGEND]),
      ...sections,
      ...this.renderNote(total - shown.length),
    ].join("\n\n");
  }

  /** The line saying how much was left out, when anything was. */
  private renderNote(left: number): string[] {
    return left === 0
      ? []
      : [`_${String(left)} ${left === 1 ? "row" : "rows"} left out to fit._`];
  }

  /** A heading, then each block of its rows. */
  private renderSection(
    title: string | undefined,
    rows: readonly FormattedRow[],
  ): string[] {
    const blocks = [...new Set(rows.map(({ block }) => block))].map((name) =>
      this.renderBlock(
        rows.filter(({ block }) => block === name),
        name,
        title,
      ),
    );

    return title === undefined ? blocks : [`### ${title}`, ...blocks];
  }

  /** The most of a report a limit holds, skipping each row too long to add. */
  private renderWithin(
    counts: readonly string[],
    rows: readonly FormattedRow[],
    maximum: number,
  ): string {
    const shown: FormattedRow[] = [];
    let markdown = this.renderKept(counts, shown, rows.length);

    for (const row of rows) {
      // Adding a row adds its line, less at most a character of the note.
      if (markdown.length + row.line.length > maximum) continue;

      const candidate = this.renderKept(counts, [...shown, row], rows.length);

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
  public render({
    counts,
    maximumCharacters,
    rows,
  }: RenderPageArguments): string | undefined {
    const maximum = maximumCharacters ?? Number.POSITIVE_INFINITY;
    const lines = rows.map((row) => this.formatRow(row));
    const whole = this.renderKept(counts, lines, lines.length);

    if (whole.length <= maximum) return whole;

    // A limit too small for even the counts gets less, never more.
    return [
      this.renderWithin(counts, lines, maximum),
      this.renderNote(rows.length).join(""),
    ].find((markdown) => markdown.length <= maximum);
  }
}
