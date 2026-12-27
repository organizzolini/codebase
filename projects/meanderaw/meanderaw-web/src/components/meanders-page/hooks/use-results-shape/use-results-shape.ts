import {
  ApiError,
  useAttributeIndex,
  useQueryCatalog,
  useQuerySlices,
} from "@codebase/presentation";
import type { MeandersCatalog } from "../../meanders-page.types";
import type {
  QueryCatalogOption,
  QueryState,
  UseAttributeIndexResult,
  UseQueryCatalogResult,
  UseQuerySlicesResult,
} from "@codebase/presentation";
import { toViews } from "../../meanders-page.utilities";
import { useCallback } from "react";
import type { UseResultsShapeResult } from "./use-results-shape.types";

// 🧩 Hook

/**
 * DOC:use-results-shape
 */
export function useResultsShape(): UseResultsShapeResult {
  // 🪝 Hooks
  const { expandLevels } = useAttributeIndex();
  const { nameOf } = useQueryCatalog();
  const { findUnknownSlug } = useQuerySlices();

  // 🏗 Setup

  // 💪 Handlers
  const toResultsShape = useCallback(
    (
      options: MeandersCatalog,
      options1: {
        grouping: NonNullable<QueryState["grouping"]>;
        selecting: NonNullable<QueryState["selecting"]>;
      },
    ): { depth: number; headers: QueryCatalogOption[] } =>
      toResultsShapeUsing(expandLevels, nameOf, options, options1),
    [expandLevels, nameOf],
  );
  const toUnknownError = useCallback(
    (catalog: MeandersCatalog, value: QueryState): ApiError | undefined =>
      toUnknownErrorUsing(findUnknownSlug, catalog, value),
    [findUnknownSlug],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toResultsShape, toUnknownError };
}

// 🔏 Private Functions

/** The table's columns after the carets', and the levels of headings. */
function toResultsShapeUsing(
  expandLevels: UseAttributeIndexResult["expandLevels"],
  nameOf: UseQueryCatalogResult["nameOf"],
  { attributes }: MeandersCatalog,
  {
    grouping,
    selecting,
  }: {
    grouping: NonNullable<QueryState["grouping"]>;
    selecting: NonNullable<QueryState["selecting"]>;
  },
): { depth: number; headers: QueryCatalogOption[] } {
  const grouped = expandLevels(attributes, grouping.levels ?? []);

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
function toUnknownErrorUsing(
  findUnknownSlug: UseQuerySlicesResult["findUnknownSlug"],
  catalog: MeandersCatalog,
  value: QueryState,
): ApiError | undefined {
  const view = value.viewing?.view;
  const unknown =
    view === undefined ||
    toViews(catalog, value).some(({ slug }) => slug === view)
      ? findUnknownSlug(catalog, value)
      : { kind: "view", slug: view };

  return (
    unknown &&
    new ApiError(`No ${unknown.kind} is named ${unknown.slug}.`, "NOT_FOUND")
  );
}
