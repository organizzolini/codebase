import { ApiError, expandLevels } from "@codebase/presentation";

import type { MeandersCatalog } from "../../meanders-page.types";
import type { UseResultsShapeResult } from "./use-results-shape.types";
import type {
  QueryCatalogOption,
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
  return { toResultsShape, toUnknownError };
}

// 🔏 Private Functions

/** The table's columns after the carets', and the levels of headings. */
function toResultsShape(
  { attributes }: MeandersCatalog,
  {
    grouping,
    selecting,
  }: {
    grouping: NonNullable<QueryState["grouping"]>;
    selecting: NonNullable<QueryState["selecting"]>;
  },
  nameOf: UseQueryCatalogResult["nameOf"],
): { depth: number; headers: QueryCatalogOption[] } {
  const grouped = expandLevels(attributes, grouping.levels);

  return {
    depth: grouped.length,
    headers: [
      { name: "Code", slug: "code" },
      { name: "Drawing", slug: "drawing" },
      ...selecting.attributes.map((slug) => ({
        name: nameOf(attributes, slug),
        slug,
      })),
    ],
  };
}

/** A slug the query names that the catalog lacks, as the API's error. */
function toUnknownError(
  catalog: MeandersCatalog,
  value: QueryState,
  findUnknownSlug: UseQuerySlicesResult["findUnknownSlug"],
): ApiError | undefined {
  const view = value.viewing?.view;
  const unknown =
    view === undefined || catalog.views.some(({ slug }) => slug === view)
      ? findUnknownSlug(catalog, value)
      : { kind: "view", slug: view };

  return (
    unknown &&
    new ApiError(`No ${unknown.kind} is named ${unknown.slug}.`, "NOT_FOUND")
  );
}
