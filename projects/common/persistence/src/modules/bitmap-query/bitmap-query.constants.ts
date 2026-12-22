// 🔐 Private Constants

// 🔑 Public Constants

/**
 * A name or measure the query cannot use: a table, column or sort name that is
 * not a lowercase identifier, a bad aggregate, a measure missing its column, or
 * a duplicate measure name. `identifier` is the offending name or aggregate.
 */
export class BitmapIdentifierError extends Error {
  constructor(
    public readonly identifier: string,
    reason?: string,
  ) {
    super(
      reason ??
        `${identifier} is not a lowercase identifier ([a-z_][a-z0-9_]*).`,
    );
  }

  override name = "BitmapIdentifierError";
}

/** A slug that names no stored group or filter. */
export class UnknownSlugError extends Error {
  constructor(public readonly slug: string) {
    super(`No group or filter has the slug ${slug}.`);
  }

  override name = "UnknownSlugError";
}

/** The aggregates a measure may name. */
export const BITMAP_AGGREGATES: ReadonlySet<string> = new Set([
  "count",
  "max",
  "min",
  "sum",
]);

/** What a name must match to be quoted into SQL. */
export const BITMAP_IDENTIFIER_PATTERN = /^[a-z_][a-z0-9_]*$/;

/** A bitmap holding no member. */
export const BITMAP_EMPTY = "rb_build('{}')";

/** Reads the one bitmap of every member, defined once per statement. */
export const BITMAP_ALL = "(select bitmap from everyone)";

/** A page or range bound that is not a usable number. */
export const bitmapRangeMessage = (what: string, value: unknown): string =>
  `${what} must be ${what === "A range bound" ? "finite" : "a non-negative integer"}, not ${String(value)}.`;
