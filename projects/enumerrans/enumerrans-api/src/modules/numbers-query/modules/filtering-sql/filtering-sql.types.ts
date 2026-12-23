// 🏷️ Types

/** A statement's text and the values its placeholders bind, in order. */
export interface FilteringSql {
  readonly parameters: unknown[];
  readonly sql: string;
}

/** An exact fraction, its denominator positive. */
export interface Fraction {
  readonly denominator: number;
  readonly numerator: number;
}

/** The schema read: Postgres's own tables, or their DuckLake copies. */
export type NumbersSchema = "enumerrans" | "enumerrans_analytical";

/** A range's decimal bounds, start included, an empty side open. */
export interface Range {
  readonly end: string;
  readonly start: string;
}

/** What one statement collects while its tree is compiled. */
export interface Statement {
  /** The parameters in order, each placeholder's value. */
  readonly parameters: unknown[];
  /** The placeholder of each value already bound. */
  readonly placeholders: Map<string, string>;
  /** Each column of the tag aggregate, by the slugs it looks for. */
  readonly tagColumns: Map<string, string>;
}
