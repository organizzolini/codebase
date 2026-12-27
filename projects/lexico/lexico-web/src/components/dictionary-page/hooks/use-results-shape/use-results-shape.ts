import { useCallback } from "react";

import {
  ApiError,
  expandLevels,
  useQueryCatalog,
  useQuerySlices,
} from "@codebase/presentation";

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
  const { nameOf } = useQueryCatalog();
  const { findUnknownSlug } = useQuerySlices();

  // 🏗 Setup

  // 💪 Handlers
  const toResultsShape = useCallback(
    (
      options: DictionaryCatalog,
      options1: ReturnType<typeof toShownQuery>,
    ): {
      depth: number;
      headers: { name: string; slug: string }[];
    } => toResultsShapeUsing(nameOf, options, options1),
    [nameOf],
  );
  const toUnknownError = useCallback(
    (catalog: DictionaryCatalog, value: QueryState): ApiError | undefined =>
      toUnknownErrorUsing(findUnknownSlug, catalog, value),
    [findUnknownSlug],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toResultsShape, toShownQuery, toUnknownError };
}

// 🔏 Private Functions

/** The table's columns after the carets', and the levels of headings. */
function toResultsShapeUsing(
  nameOf: UseQueryCatalogResult["nameOf"],
  { attributes }: DictionaryCatalog,
  { grouping, selecting }: ReturnType<typeof toShownQuery>,
): {
  depth: number;
  headers: { name: string; slug: string }[];
} {
  return {
    // A root in Group stands for its attributes, each a level of its own.
    depth: expandLevels(attributes, grouping?.levels ?? []).length,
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
function toUnknownErrorUsing(
  findUnknownSlug: UseQuerySlicesResult["findUnknownSlug"],
  catalog: DictionaryCatalog,
  value: QueryState,
): ApiError | undefined {
  const unknown = findUnknownSlug(catalog, value);

  return (
    unknown &&
    new ApiError(`No ${unknown.kind} is named ${unknown.slug}.`, "NOT_FOUND")
  );
}
