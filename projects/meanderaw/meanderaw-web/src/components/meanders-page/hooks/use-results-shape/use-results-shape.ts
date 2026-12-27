import { useCallback, useMemo } from "react";

import {
  ApiError,
  expandLevels,
  useQueryCatalog,
  useQuerySlices,
} from "@codebase/presentation";

import { useMeandersViews } from "../use-meanders-views/use-meanders-views";

import type { MeandersCatalog } from "../../meanders-page.types";
import type { UseMeandersViewsResult } from "../use-meanders-views/use-meanders-views.types";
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
  const { nameOf } = useQueryCatalog();
  const { toViews } = useMeandersViews();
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
      toResultsShapeUsing(nameOf, options, options1),
    [nameOf],
  );
  const toUnknownError = useMemo(
    () => makeToUnknownError(findUnknownSlug, toViews),
    [findUnknownSlug, toViews],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toResultsShape, toUnknownError };
}

// 🔏 Private Functions

/** A slug the query names that the catalog lacks, as the API's error. */
function makeToUnknownError(
  findUnknownSlug: UseQuerySlicesResult["findUnknownSlug"],
  toViews: UseMeandersViewsResult["toViews"],
): (catalog: MeandersCatalog, value: QueryState) => ApiError | undefined {
  return (
    catalog: MeandersCatalog,
    value: QueryState,
  ): ApiError | undefined => {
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
  };
}

/** The table's columns after the carets', and the levels of headings. */
function toResultsShapeUsing(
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
