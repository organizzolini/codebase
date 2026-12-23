import { Injectable } from "@nestjs/common";

import type { MetricUnit } from "@codometer/interface";

/**
 * Formats the counts, byte sizes, and deltas a codometer report shows.
 */
@Injectable()
export class RenderFormatService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
   * Puts text in a code span that it cannot break out of: on one line, fenced by more backticks than it holds.
   */
  public formatCode(text: string): string {
    const line = text.replaceAll(/\s*[\n\r]+\s*/g, " ");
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

  /** Formats a value the way its unit calls for. */
  public formatValue(value: number, unit: MetricUnit): string {
    return unit === "bytes" ? this.formatBytes(value) : this.formatCount(value);
  }
}
