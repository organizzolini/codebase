import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationForeignKey,
  PostgresNormalizationLimits,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationSource } from "../postgresql-normalization-query/postgresql-normalization-query.types";
import type {
  POSTGRES_NORMALIZATION_SHORTCUT_SCHEMA,
  POSTGRES_NORMALIZATION_TOTAL_SCHEMA,
} from "./postgresql-normalization-links.constants";
import type { z } from "zod";

// 🏷️ Types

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
export interface PostgresNormalizationLinkMeasure {
  readonly agreeing: number;
  readonly redundantCells: number;
  readonly rows: number;
}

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

/** What following both paths of a shortcut gives. */
export type PostgresNormalizationShortcutMeasure = z.infer<
  typeof POSTGRES_NORMALIZATION_SHORTCUT_SCHEMA
>[0];

/** A count of a child table's rows. */
export type PostgresNormalizationTotal = Extract<
  PostgresNormalizationCandidate,
  { readonly kind: "stored-total" }
>;

/** What comparing a total with its children gives. */
export type PostgresNormalizationTotalMeasure = z.infer<
  typeof POSTGRES_NORMALIZATION_TOTAL_SCHEMA
>[0];
