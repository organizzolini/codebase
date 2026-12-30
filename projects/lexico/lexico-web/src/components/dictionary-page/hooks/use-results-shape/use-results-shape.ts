import { ApiError, expandFacets, useIsMobile } from "@codebase/presentation";

import type { DictionaryCatalog } from "../../dictionary-page.types";
import type { UseResultsShapeResult } from "./use-results-shape.types";
import type { QueryState, UseQuerySlicesResult } from "@codebase/presentation";

// 🧩 Hook

/**
 * Shapes what the page's results read and report.
 */
export function useResultsShape(): UseResultsShapeResult {
  // 🪝 Hooks
  const isPhone = useIsMobile();

  // 🏗 Setup

  // 💪 Handlers
  const toResultsShape: UseResultsShapeResult["toResultsShape"] = (
    { attributes },
    { grouping, selecting },
    nameOf,
  ) => ({
    // A root in Group stands for its attributes, each a facet of its own.
    depth: expandFacets(attributes, grouping?.facets ?? []).length,
    headers: [
      { name: "Lemma", slug: "lemma" },
      // The rest are said by a row's heading, or are sections of the open row.
      ...selecting.attributes
        .filter(
          (slug) =>
            slug === "frequency" || (slug === "translations" && !isPhone),
        )
        .map((slug) => ({ name: nameOf(attributes, slug), slug })),
    ],
  });

  // ♻️ Lifecycle

  // 🎁 Result
  return { toResultsShape, toShownQuery, toUnknownError };
}

// 🔏 Private Functions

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
