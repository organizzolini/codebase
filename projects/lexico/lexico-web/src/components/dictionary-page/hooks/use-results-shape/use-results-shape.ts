import {
  ApiError,
  useAttributeIndex,
  useQueryCatalog,
  useQuerySlices,
} from "@codebase/presentation";
import type { DictionaryCatalog } from "../../dictionary-page.types";
import type {
  QueryState,
  UseAttributeIndexResult,
  UseQueryCatalogResult,
  UseQuerySlicesResult,
} from "@codebase/presentation";
import { toShownQuery } from "../../dictionary-page.utilities";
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
      options: DictionaryCatalog,
      options1: ReturnType<typeof toShownQuery>,
    ): {
      depth: number;
      headers: { name: string; slug: string }[];
    } => toResultsShapeUsing(expandLevels, nameOf, options, options1),
    [expandLevels, nameOf],
  );
  const toUnknownError = useCallback(
    (catalog: DictionaryCatalog, value: QueryState): ApiError | undefined =>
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
