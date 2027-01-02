import {
  ApiError,
  expandFacets,
  useQueryCatalog,
  useQuerySlices,
  useShownView,
} from "@codebase/presentation";

import type { Columns, NumbersCatalog } from "../../numbers-page.types";
import type { UseNumbersShapeResult } from "./use-numbers-shape.types";
import type {
  QueryCatalogOption,
  QueryState,
  UseQueryCatalogResult,
  UseQuerySlicesResult,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Shapes what the numbers' results read and show.
 */
export function useNumbersShape(): UseNumbersShapeResult {
  // 🪝 Hooks
  const { findOption, nameOf } = useQueryCatalog();
  const { findRequired, findUnknownSlug } = useQuerySlices();
  const { toShownView } = useShownView();

  // 🏗 Setup

  // 💪 Handlers
  const handleLinked = (
    catalog: NumbersCatalog,
    next: QueryState,
  ): QueryState => {
    const { required } = findRequired(next.filtering?.rules ?? [], catalog);
    const view = toShownView(catalog.views, next, { findOption, required });

    return keepViewOrQuery(catalog.views, next, view);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    toLinked: handleLinked,
    toShown: (catalog, value) => toShown(catalog, value, nameOf),
    toUnknownError: (catalog, value) =>
      toUnknownError(catalog, value, findUnknownSlug),
    toViewed,
  };
}

// 🔏 Private Functions

/** A changed query as the link keeps it: its view alone while it shows all the view sets, else no view. */
function keepViewOrQuery(
  views: NumbersCatalog["views"],
  next: QueryState,
  shownView: string | undefined,
): QueryState {
  const { viewing, ...custom } = next;
  const query = views.find(({ slug }) => slug === viewing?.view)?.query;

  if (query === undefined) return next;

  if (shownView === undefined) return custom;

  const {
    filtering: _filtering,
    grouping: _grouping,
    sorting: _sorting,
    ...linked
  } = next;

  if (query.selecting !== undefined) delete linked.selecting;

  return linked;
}

/** The selection's columns, its fields apart from its tags. */
function toColumns(
  catalog: NumbersCatalog,
  selecting: QueryState["selecting"],
): Columns {
  const columns: { fields: string[]; tags: string[] } = {
    fields: [],
    tags: [],
  };

  for (const slug of selecting?.attributes ?? []) {
    columns[catalog.tags.includes(slug) ? "tags" : "fields"].push(slug);
  }

  return columns;
}

/** The query drawn and read, its defaults filled in, and its columns. */
function toShown(
  catalog: NumbersCatalog,
  value: QueryState,
  nameOf: UseQueryCatalogResult["nameOf"],
): {
  columns: Columns;
  depth: number;
  headers: QueryCatalogOption[];
  shown: QueryState;
} {
  const viewed = toViewed(catalog.views, value);
  const shown = {
    ...viewed,
    selecting: viewed.selecting ?? catalog.defaultSelecting,
  };
  const columns = toColumns(catalog, shown.selecting);

  return {
    columns,
    depth: expandFacets(catalog.attributes, shown.grouping?.facets ?? [])
      .length,
    headers: toTableColumns(catalog, columns, nameOf),
    shown,
  };
}

/** The table's columns after the carets': the number, its fields, then any tags. */
function toTableColumns(
  catalog: NumbersCatalog,
  { fields, tags }: Columns,
  nameOf: UseQueryCatalogResult["nameOf"],
): QueryCatalogOption[] {
  return [
    { name: "Number", slug: "number" },
    ...fields.map((slug) => ({
      name: nameOf(catalog.attributes, slug),
      slug,
    })),
    ...(tags.length > 0 ? [{ name: "Tags", slug: "tags" }] : []),
  ];
}

/** A slug the query names that the catalog lacks, as the API's error. */
function toUnknownError(
  catalog: NumbersCatalog,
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

/** The link's query, with what its view sets where it names nothing itself. */
function toViewed(
  views: NumbersCatalog["views"],
  value: QueryState,
): QueryState {
  const view = views.find(({ slug }) => slug === value.viewing?.view);

  return { ...view?.query, ...value };
}
