import {
  expandFacets,
  useOpenPaths,
  useQueryCatalog,
  useQuerySlices,
  useResults,
} from "@codebase/presentation";

import { useResultsShape } from "../../../dictionary-page/hooks/use-results-shape/use-results-shape";
import { LIBRARY_NOUN } from "../../library-page.constants";
import { listLibrarySearches } from "../../library-page.utilities";

import type {
  UseLibraryQueryOptions,
  UseLibraryQueryResult,
} from "./use-library-query.types";
import type {
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * The link's query as the page shows it, and a change to it as the link keeps it.
 */
export function useLibraryQuery(
  properties: Readonly<UseLibraryQueryOptions>,
): UseLibraryQueryResult {
  const { catalog, onChange, value } = properties;
  const { attributes, defaultGrouping, defaultSelecting } = catalog;

  // 🪝 Hooks
  const { nameOf } = useQueryCatalog();
  const { findUnknownSlug, toChosen } = useQuerySlices();
  const { toShownQuery, toUnknownError } = useResultsShape();
  const grouping = value.grouping ?? defaultGrouping;
  const shown = {
    ...toShownQuery(catalog, value),
    ...(grouping && { grouping }),
  };
  const { onTotal, results, total } = useResults(LIBRARY_NOUN, shown);
  const { changeQuery, collapseAll, expandAll, notice } = useOpenPaths({
    drawn: results.drawn,
    onChange,
    value,
  });

  // 🏗 Setup
  const headers = [
    { name: "Title", slug: "title" },
    ...shown.selecting.attributes.map((slug) => ({
      name: nameOf(attributes, slug),
      slug,
    })),
  ];

  // 💪 Handlers
  // Changes come back with the defaults in them, which the reader never chose.
  const handleChange = (
    next: QueryState,
    options?: QueryNavigationOptions,
  ): void => {
    const read =
      catalog.isLoading === true
        ? undefined
        : { grouping: defaultGrouping, selecting: defaultSelecting };

    changeQuery(toChosen(next, value, read), options);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    collapseAll,
    // A root in Group stands for its attributes, each a facet of its own; the
    // default grouping has headings, however many, before it is read.
    depth:
      grouping === undefined && catalog.isLoading === true
        ? 1
        : expandFacets(attributes, grouping?.facets ?? []).length,
    expandAll,
    handleChange,
    headers,
    notice,
    onTotal,
    results,
    searches: listLibrarySearches(value),
    shown,
    total,
    unknownError: toUnknownError(catalog, value, findUnknownSlug),
  };
}
