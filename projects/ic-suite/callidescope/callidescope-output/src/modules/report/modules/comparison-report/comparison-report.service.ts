import { Injectable } from "@nestjs/common";

import {
  LISTED_ENTRY_POINTS,
  REMAINS_NOTES,
  UNFOLDED_ENTRY_POINTS,
  UNFOLDED_ROWS,
} from "./comparison-report.constants";

import type { RenderComparisonArguments } from "./comparison-report.types";
import type {
  CallidescopeComparison,
  CallStackChange,
  CallStackUpdate,
  ComparedDepth,
} from "@callidescope/interface";

/**
 * Renders a comparison as markdown: the counts, then a table of the stacks
 * created and deleted and one of the depths and breadths that moved.
 */
@Injectable()
export class ComparisonReportService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How many rows moved each way, the ways nothing moved left out. */
  private countChanges(comparison: CallidescopeComparison): string {
    const { created, deleted, updated } = comparison;
    const moved = (
      direction: (update: CallStackUpdate) => number,
    ): [number, number] => [
      updated.filter((update) => direction(update) > 0).length,
      updated.filter((update) => direction(update) < 0).length,
    ];
    // A callable new to a stack adds depth, and one gone from it takes some.
    const [deeper, shallower] = moved(({ depth }) =>
      depth === undefined
        ? 0
        : (depth.after?.value ?? 0) - (depth.before?.value ?? 0),
    );
    const [wider, narrower] = moved(({ breadth }) =>
      breadth === undefined ? 0 : breadth.after - breadth.before,
    );
    // A list, not an object, so the words keep this order.
    const counts = (
      [
        ["created", created.length],
        ["deleted", deleted.length],
        ["deeper", deeper],
        ["shallower", shallower],
        ["wider", wider],
        ["narrower", narrower],
      ] as const
    )
      .filter(([, count]) => count > 0)
      .map(([word, count]) => `${String(count)} ${word}`);

    return `**Call stacks:** ${counts.join(" · ")}`;
  }

  /** A depth, saying when the true one is at least that. */
  private formatDepth({ isLowerBound, value }: ComparedDepth): string {
    return `${isLowerBound ? "at least " : ""}${String(value)}`;
  }

  /** A name as HTML code, holding nothing markdown, HTML or a table would read. */
  private formatName(name: string): string {
    const escaped = name.replaceAll(
      /[&<>|`*_~[\]\\\r\n]/g,
      (character) => `&#${String(character.codePointAt(0))};`,
    );

    return `<code>${escaped}</code>`;
  }

  /** One created or deleted stack as a table row. */
  private renderChange(
    change: "created" | "deleted",
    { address, depth, remains }: CallStackChange,
  ): string {
    const note = remains === undefined ? "" : REMAINS_NOTES[change][remains];

    return `| ${change} | ${this.formatName(address)} | ${this.formatDepth(depth)} | ${note} |`;
  }

  /** The entry points a cause moved, a long list folded. */
  private renderEntryPoints(entryPoints: readonly string[]): string {
    if (entryPoints.length === 0) {
      return "";
    }

    const names = entryPoints
      .slice(0, LISTED_ENTRY_POINTS)
      .map((name) => this.formatName(name));

    if (entryPoints.length > LISTED_ENTRY_POINTS) {
      names.push(
        `…and ${String(entryPoints.length - LISTED_ENTRY_POINTS)} more`,
      );
    }

    const list = names.join("<br>");

    return entryPoints.length > UNFOLDED_ENTRY_POINTS
      ? `<details><summary>${String(entryPoints.length)} entry points</summary>${list}</details>`
      : list;
  }

  /** A titled table, folded when long, or nothing when it has no rows. */
  private renderTable(
    title: string,
    columns: readonly string[],
    rows: readonly string[],
  ): string[] {
    if (rows.length === 0) {
      return [];
    }

    const table = [
      `| ${columns.join(" | ")} |`,
      `|${" --- |".repeat(columns.length)}`,
      ...rows,
    ].join("\n");

    return [
      rows.length > UNFOLDED_ROWS
        ? `<details><summary>${title} (${String(rows.length)})</summary>\n\n${table}\n\n</details>`
        : `**${title}**\n\n${table}`,
    ];
  }

  /** One callable whose depth or breadth moved as a table row. */
  private renderUpdate(update: CallStackUpdate): string {
    const { address, breadth, depth, entryPoints } = update;
    const depths =
      depth === undefined
        ? ""
        : `${depth.before === undefined ? "new" : this.formatDepth(depth.before)} → ${depth.after === undefined ? "gone" : this.formatDepth(depth.after)}`;
    const breadths =
      breadth === undefined
        ? ""
        : `${String(breadth.before)} → ${String(breadth.after)}`;

    return `| ${this.formatName(address)} | ${depths} | ${breadths} | ${this.renderEntryPoints(entryPoints)} |`;
  }

  // 🌎 Public Methods

  /** A comparison as markdown, and nothing at all for an empty one. */
  public render(args: RenderComparisonArguments): string {
    const { created, deleted, updated } = args.comparison;
    const changes = [
      ...created.map((change) => this.renderChange("created", change)),
      ...deleted.map((change) => this.renderChange("deleted", change)),
    ];
    const updates = updated.map((update) => this.renderUpdate(update));
    const total = changes.length + updates.length;

    if (total === 0) {
      return "";
    }

    const counts = this.countChanges(args.comparison);
    const renderRows = (kept: number): string => {
      const left = total - kept;

      return [
        counts,
        ...this.renderTable(
          "Created and deleted",
          ["Change", "Entry point", "Depth", "Note"],
          changes.slice(0, kept),
        ),
        ...this.renderTable(
          "Depth and breadth",
          ["Callable", "Depth", "Breadth", "Entry points moved"],
          updates.slice(0, Math.max(0, kept - changes.length)),
        ),
        ...(left === 0
          ? []
          : [
              `_${String(left)} ${left === 1 ? "row" : "rows"} left out to fit._`,
            ]),
      ].join("\n\n");
    };
    const maximum = args.maximumCharacters ?? Number.POSITIVE_INFINITY;
    let kept = total;

    while (kept > 0 && renderRows(kept).length > maximum) {
      kept -= 1;
    }

    return renderRows(kept);
  }
}
