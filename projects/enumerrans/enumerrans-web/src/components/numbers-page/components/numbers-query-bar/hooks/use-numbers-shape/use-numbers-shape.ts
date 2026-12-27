import { useCallback } from "react";

import {
  ApiError,
  expandLevels,
  useQueryCatalog,
  useQuerySlices,
} from "@codebase/presentation";

import type {
  Columns,
  NumbersCatalog,
  QueryDefaults,
} from "../../../../numbers-page.types";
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
  const { nameOf } = useQueryCatalog();
  const { findUnknownSlug } = useQuerySlices();

  // 🏗 Setup

  // 💪 Handlers
  const toShown = useCallback(
    (
      catalog: NumbersCatalog,
      value: QueryState,
    ): {
      columns: Columns;
      defaults: QueryDefaults;
      headers: QueryCatalogOption[];
      shown: QueryState;
    } => toShownUsing(nameOf, catalog, value),
    [nameOf],
  );
  const toTableColumns = useCallback(
    (catalog: NumbersCatalog, options1: Columns): QueryCatalogOption[] =>
      toTableColumnsUsing(nameOf, catalog, options1),
    [nameOf],
  );
  const toUnknownError = useCallback(
    (catalog: NumbersCatalog, value: QueryState): ApiError | undefined =>
      toUnknownErrorUsing(findUnknownSlug, catalog, value),
    [findUnknownSlug],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    toColumns,
    toGroupingLevels,
    toQueryDefaults,
    toShown,
    toTableColumns,
    toUnknownError,
  };
}

// 🔏 Private Functions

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

/** The levels headings nest by: the query's own, else its view's, as the API resolves them. */
function toGroupingLevels(
  catalog: NumbersCatalog,
  value: QueryState,
): readonly string[] {
  return (
    value.grouping?.levels ??
    catalog.views.find((view) => view.slug === value.viewing?.view)?.grouping ??
    []
  );
}

/** The levels and selection a query takes, its view's before the defaults. */
function toQueryDefaults(
  catalog: NumbersCatalog,
  value: QueryState,
): QueryDefaults {
  const view = catalog.views.find(({ slug }) => slug === value.viewing?.view);

  return {
    depth: expandLevels(catalog.attributes, toGroupingLevels(catalog, value))
      .length,
    selecting: view?.selecting ?? catalog.defaultSelecting,
    sorting: view?.sorting,
  };
}

/** The query drawn and read, its defaults filled in, and its columns. */
function toShownUsing(
  nameOf: UseQueryCatalogResult["nameOf"],
  catalog: NumbersCatalog,
  value: QueryState,
): {
  columns: Columns;
  defaults: QueryDefaults;
  headers: QueryCatalogOption[];
  shown: QueryState;
} {
  const defaults = toQueryDefaults(catalog, value);
  const shown = {
    ...value,
    selecting: value.selecting ?? defaults.selecting,
    sorting: value.sorting ?? defaults.sorting,
  };

  const columns = toColumns(catalog, shown.selecting);

  return {
    columns,
    defaults,
    headers: toTableColumnsUsing(nameOf, catalog, columns),
    shown,
  };
}

/** The table's columns after the carets': the number, its fields, then any tags. */
function toTableColumnsUsing(
  nameOf: UseQueryCatalogResult["nameOf"],
  catalog: NumbersCatalog,
  { fields, tags }: Columns,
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
function toUnknownErrorUsing(
  findUnknownSlug: UseQuerySlicesResult["findUnknownSlug"],
  catalog: NumbersCatalog,
  value: QueryState,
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
