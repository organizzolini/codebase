import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationForeignKey,
  PostgresNormalizationLimits,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationSource } from "../postgresql-normalization-query/postgresql-normalization-query.types";
import type { POSTGRES_NORMALIZATION_LINK_SCHEMA } from "./postgresql-normalization-links.constants";
import type { z } from "zod";

// 🏷️ Types

/** How to compare the two sides of a link, in SQL. */
export interface PostgresNormalizationComparison {
  /** Whether a row's two sides agree. */
  readonly agreement: string;

  /** What `count` counts as a filled copy. */
  readonly filled: string;

  /** What follows `FROM`. */
  readonly from: string;

  /** The value to expect, which the rows are grouped by. */
  readonly reached: string;
}

/** A parent column repeated in its child. */
export type PostgresNormalizationCopy = Extract<
  PostgresNormalizationCandidate,
  { readonly kind: "copied-parent-column" }
>;

/** A foreign key to follow from one aliased table to another. */
export interface PostgresNormalizationJoin {
  /** The alias of the table holding the key. */
  readonly from: string;

  readonly key: PostgresNormalizationForeignKey;

  /** The alias to give the referenced table. */
  readonly to: string;
}

/** A candidate that follows a foreign key. */
export type PostgresNormalizationLink =
  | PostgresNormalizationCopy
  | PostgresNormalizationShortcut
  | PostgresNormalizationTotal;

/** What comparing the rows of a link gives. */
export type PostgresNormalizationLinkMeasure = z.infer<
  typeof POSTGRES_NORMALIZATION_LINK_SCHEMA
>[0];

/** The rows that links from one table are tested against. */
export interface PostgresNormalizationLinkRun {
  readonly limits: PostgresNormalizationLimits;
  readonly query: PostgresQuery;
  readonly source: PostgresNormalizationSource;
}

/** A foreign key beside a longer route. */
export type PostgresNormalizationShortcut = Extract<
  PostgresNormalizationCandidate,
  { readonly kind: "shortcut-foreign-key" }
>;

/** A count of a child table's rows. */
export type PostgresNormalizationTotal = Extract<
  PostgresNormalizationCandidate,
  { readonly kind: "stored-total" }
>;
