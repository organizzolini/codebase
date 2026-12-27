import {
  ApiError,
  expandLevels,
  findUnknownSlug,
  nameOf,
} from "@codebase/presentation";

import {
  DEFAULT_SORT,
  LAYOUTS,
  SORTS,
  VALUE_SORT,
  VIEWS,
} from "../../numbers-page.constants";

import type {
  ApiAttributes,
  Columns,
  NumbersCatalog,
  QueryDefaults,
} from "../../numbers-page.types";
import type {
  Attribute,
  QueryCatalogLink,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";

// 🌎 Public Functions

/** The selection's columns, its fields apart from its tags. */
export function toColumns(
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
export function toGroupingLevels(
  catalog: NumbersCatalog,
  value: QueryState,
): readonly string[] {
  return (
    value.grouping?.levels ??
    catalog.views.find((view) => view.slug === value.viewing?.view)?.grouping ??
    []
  );
}

/**
 * The query bar's catalog, with no way to display yet: the API's attributes as
 * they are, each OEIS sequence one of its links.
 */
export function toQueryCatalog(api: ApiAttributes): NumbersCatalog {
  const orders = [VALUE_SORT];
  const selected: string[] = [];
  const tags: string[] = [];
  const attributes: Attribute[] = [];

  for (const { oeis, ...row } of api.attributes) {
    const { isSelectingDefault, isSortable, slug, valueType } = row;
    const links: QueryCatalogLink[] = [];

    for (const id of oeis) {
      links.push({ href: `https://oeis.org/${id}`, label: id });
    }

    attributes.push({ ...row, links });
    if (isSortable) orders.push(slug);
    if (isSelectingDefault) selected.push(slug);
    // A number's tags are every slug that is not a number attribute's.
    if (valueType !== "NUMBER") tags.push(slug);
  }

  return {
    attributes,
    defaultSelecting: { attributes: selected },
    defaultSort: DEFAULT_SORT,
    displays: [],
    // The API orders numbers by one column, so these replace each other.
    exclusiveSorts: [orders],
    layouts: LAYOUTS,
    limits: api.limits,
    metrics: api.metrics,
    sorts: SORTS,
    tags,
    views: VIEWS,
  };
}

/** The levels and selection a query takes, its view's before the defaults. */
export function toQueryDefaults(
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
export function toShown(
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
    headers: toTableColumns(catalog, columns),
    shown,
  };
}

/** The table's columns after the carets': the number, its fields, then any tags. */
export function toTableColumns(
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
export function toUnknownError(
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

// 🔏 Private Functions
