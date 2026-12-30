import { ApiError, expandFacets } from "@codebase/presentation";

import type { DictionaryCatalog } from "../../dictionary-page.types";
import type { UseResultsShapeResult } from "./use-results-shape.types";
import type {
  QueryState,
  UseQueryCatalogResult,
  UseQuerySlicesResult,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Shapes what the page's results read and report.
 */
export function useResultsShape(): UseResultsShapeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toResultsShape, toShownQuery, toUnknownError };
}

// 🔏 Private Functions

/** The table's columns after the carets', and the facets of headings. */
function toResultsShape(
  { attributes }: DictionaryCatalog,
  { grouping, selecting }: ReturnType<typeof toShownQuery>,
  nameOf: UseQueryCatalogResult["nameOf"],
): {
  depth: number;
  headers: { name: string; slug: string }[];
} {
  return {
    // A root in Group stands for its attributes, each a facet of its own.
    depth: expandFacets(attributes, grouping?.facets ?? []).length,
    headers: [
      { name: "Lemma", slug: "lemma" },
      ...selecting.attributes.map((slug) => ({
        name: nameOf(attributes, slug),
        slug,
      })),
    ],
  };
}

/** The query the page shows and reads, its defaults filled in. */
function toShownQuery(
  { defaultSelecting }: DictionaryCatalog,
  value: QueryState,
): QueryState & { selecting: NonNullable<QueryState["selecting"]> } {
  return { ...value, selecting: value.selecting ?? defaultSelecting };
}

/** A slug the query names that the catalog lacks, as the API's error. */
function toUnknownError(
  catalog: DictionaryCatalog,
  value: QueryState,
  findUnknownSlug: UseQuerySlicesResult["findUnknownSlug"],
): ApiError | undefined {
  const unknown = findUnknownSlug(catalog, value);

  return (
    unknown &&
    new ApiError(`No ${unknown.kind} is named ${unknown.slug}.`, "NOT_FOUND")
  );
}
