import type { facetRowSchema } from "./tags.constants";
import type { z } from "zod";

// 🏷️ Types

/** A tag paired with an operation: one item of a query strip. */
export interface Facet {
  /** Facets nested beneath it, as Element, Modality and Polarity sit under Zodiac. */
  children: readonly Facet[];
  operation: FacetOperation;
  tag: FacetTag;
}

/** What a facet's tag is offered for. */
export type FacetOperation = "filter" | "group" | "select" | "sort";

/** One row of the facets statement. */
export type FacetRow = z.infer<typeof facetRowSchema>;

/** The part of a tag a facet carries. */
export interface FacetTag {
  icon: null | string;
  id: string;
  name: string;
  slug: string;
}
