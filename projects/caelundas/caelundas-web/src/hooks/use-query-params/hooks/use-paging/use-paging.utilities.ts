import type { QueryParameters } from "../../use-query-params.types";

// 🌎 Public Functions

/**
 * The link change for a page: the first is the default, so the link leaves it out.
 */
export function toPageChange(page: number): Partial<QueryParameters> {
  return { page: page <= 1 ? undefined : page };
}

/**
 * The link change for a page size: a new size starts over at the first page.
 */
export function toPageSizeChange(size: number): Partial<QueryParameters> {
  return { page: undefined, "page.size": size };
}
