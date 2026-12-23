import type { NumbersQueryRequest } from "../numbers-query/numbers-query.types";
import type { FIELDS } from "@codebase/enumerrans-core";
import type { QueryInputValue } from "@codebase/interface";

// 🏷️ Types

/** A field of the numbers table, from the catalog. */
export type FieldDefinition = (typeof FIELDS)[number];

/** A node of a validated filter tree. */
export type FilterTreeNode = NonNullable<QueryInputValue["filtering"]>["root"];

/** A validated query, its view applied. */
export interface QueryRequest {
  /** The page, as the client numbers it. */
  readonly pagination: { readonly page: number; readonly size: number };

  /** What the statements are compiled from. */
  readonly request: NumbersQueryRequest;

  /** The attributes to return; absent means every field and tag. */
  readonly selecting?: NonNullable<QueryInputValue["selecting"]>;
}

/** The tags a row returns. */
export interface TagSelection {
  /** Slugs returned when the number carries them; null for every one. */
  readonly carried: null | string[];
  /** Slugs returned when it carries them or a tag beneath. */
  readonly children: string[];
}
