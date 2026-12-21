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
