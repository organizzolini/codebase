// 🔐 Private Constants

// 🔑 Public Constants

/** The zone every read is in: that of the one place every ingestion observes from. */
export const TIMEZONE = "America/New_York";

/** The measures that read the span their events are measured over. */
export const SPAN_AGGREGATES: ReadonlySet<string> = new Set([
  "clipped-sum",
  "clipped-union",
  "period",
]);

/**
 * The offset of a page of `source`'s rows, one past the last reading as the
 * last. `size` and `skipped` are numbers or their placeholders.
 */
export const toClampedOffsetSql = (
  source: string,
  size: string,
  skipped: string,
): string =>
  `cast(least(${skipped}, floor(greatest((select count(*) from ${source}) - 1, 0) / ${size}) * ${size}) as bigint)`;
