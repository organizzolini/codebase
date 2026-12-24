import { Injectable } from "@nestjs/common";

import type { MetricUnit } from "@codometer/interface";

/**
 * Formats and groups what a codometer report shows.
 */
@Injectable()
export class RenderFormatService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Puts text on one line, whichever of the four line ends it holds. */
  private flatten(text: string): string {
    return text.replaceAll(/\s*[\n\r\u2028\u2029]+\s*/g, " ");
  }

  // 🌎 Public Methods

  /**
   * Formats a byte count in decimal megabytes or kilobytes, matching the decimal units limits are written in.
   */
  public formatBytes(bytes: number): string {
    if (Math.abs(bytes) >= 1_000_000) {
      return `${(bytes / 1_000_000).toFixed(2)} MB`;
    }
    return `${(bytes / 1000).toFixed(2)} kB`;
  }

  /**
   * Escapes table cell text: a pipe ends a cell, even inside code. Backslashes before one go, since a second would end it too.
   */
  public formatCell(text: string): string {
    return this.flatten(text).replaceAll(/(?<!\\)\\*\|/g, String.raw`\|`);
  }

  /**
   * Puts text in a code span that it cannot break out of: on one line, fenced by more backticks than it holds.
   */
  public formatCode(text: string): string {
    // Two bare fences would open a span, not make an empty one.
    if (text === "") return "";
    const line = this.flatten(text);
    const runs: string[] = line.match(/`+/g) ?? [];
    const fence = "`".repeat(Math.max(0, ...runs.map((run) => run.length)) + 1);
    // One space each side is stripped again, so it only keeps the fence apart.
    const isPadded = /^`|`$|^ .*[^ ].* $/.test(line);
    const padding = isPadded ? " " : "";

    return `${fence}${padding}${line}${padding}${fence}`;
  }

  /** Formats a plain count, grouped with the reader's locale separators. */
  public formatCount(value: number): string {
    return value.toLocaleString();
  }

  /** Formats a signed delta, or an em dash when there is nothing to compare. */
  public formatDelta(delta: number | undefined, unit: MetricUnit): string {
    if (delta === undefined) return "—";
    const formatted = this.formatValue(delta, unit);
    return delta >= 0 ? `+${formatted}` : formatted;
  }

  /** Code for a line of HTML, where markdown's backticks show literally. */
  public formatHtmlCode(text: string): string {
    const escaped = this.flatten(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

    return `<code>${escaped}</code>`;
  }

  /** Formats a value the way its unit calls for. */
  public formatValue(value: number, unit: MetricUnit): string {
    return unit === "bytes" ? this.formatBytes(value) : this.formatCount(value);
  }

  /** Items by a key, keys in the order they first appear. */
  public groupBy<Item>(
    items: readonly Item[],
    readKey: (item: Item) => string,
  ): Map<string, [Item, ...Item[]]> {
    const groups = new Map<string, [Item, ...Item[]]>();

    for (const item of items) {
      const key = readKey(item);
      const group = groups.get(key);
      if (group === undefined) groups.set(key, [item]);
      else group.push(item);
    }

    return groups;
  }
}
