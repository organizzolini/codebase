import { findUnknownSlug, nameOf } from "@codebase/presentation";

import {
  ApiError,
  BUCKETS_CATEGORY,
  DEFAULT_SELECTING,
  DEFAULT_SORT,
  FIELDS_HEADING,
  LAYOUTS,
  OTHER_OPTION,
  SORTS,
  STRIPS,
  TAGS_HEADING,
  VALUE_SORT,
} from "../../numbers-page.constants";

import type {
  ApiCatalog,
  Columns,
  NumbersCatalog,
  QueryDefaults,
} from "../../numbers-page.types";
import type {
  QueryAttribute,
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

/** The catalog the menus draw: Select also offers each selected tag, naming one only an old link selects. */
export function toMenuCatalog(
  catalog: NumbersCatalog,
  selecting: QueryState["selecting"],
): NumbersCatalog {
  const selected = (selecting?.attributes ?? []).filter((slug) =>
    catalog.tags.includes(slug),
  );

  return toOffering(catalog, "select", selected);
}

/** The query bar's catalog, with no way to display yet. */
export function toQueryCatalog(catalog: ApiCatalog): NumbersCatalog {
  const attributes = toAttributes(catalog);
  const orders = [VALUE_SORT];
  const filterable: string[] = [];

  for (const { slug, strips } of attributes) {
    if (strips.includes("sort")) orders.push(slug);
  }

  for (const { slug, strips } of catalog.attributes) {
    if (strips.includes("FILTER")) filterable.push(slug);
  }

  return {
    attributes,
    defaultSort: DEFAULT_SORT,
    displays: [],
    // The API orders numbers by one column, so these replace each other.
    exclusiveSorts: [orders],
    filterable,
    layouts: LAYOUTS,
    metrics: catalog.metrics.map((metric) => toOption(metric)),
    sorts: SORTS,
    tags: catalog.tags.map((tag) => tag.slug),
    views: catalog.views.map((view) => ({
      ...toOption(view),
      grouping: view.grouping,
      selecting: view.selecting ?? undefined,
      sorting: view.sorting ? { levels: view.sorting } : undefined,
    })),
  };
}

/** The levels and selection a query takes, its view's before the defaults. */
export function toQueryDefaults(
  catalog: NumbersCatalog,
  value: QueryState,
): QueryDefaults {
  const view = catalog.views.find(({ slug }) => slug === value.viewing?.view);

  return {
    depth: toGroupingLevels(catalog, value).length,
    selecting: view?.selecting ?? DEFAULT_SELECTING,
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

/** A slug the query names that the catalog lacks, as the API's error; unlisted tags are known. */
export function toUnknownError(
  catalog: NumbersCatalog,
  value: QueryState,
): ApiError | undefined {
  const known = toOffering(
    toOffering(catalog, "filter", catalog.filterable),
    "select",
    catalog.tags,
  );
  const unknown = findUnknownSlug(known, value);

  return (
    unknown &&
    new ApiError(`No ${unknown.kind} is named ${unknown.slug}.`, "NOT_FOUND")
  );
}

// 🔏 Private Functions

/** The tags by slug, the sequences groups and fields cite, and the headings' names. */
function indexCatalog(catalog: ApiCatalog): {
  cited: ReadonlyMap<string, readonly string[]>;
  headings: ReadonlyMap<string, string>;
  tags: ReadonlyMap<string, ApiCatalog["tags"][number]>;
} {
  const tags = new Map<string, ApiCatalog["tags"][number]>();
  const cited = new Map<string, readonly string[]>();
  // A heading is a top tag no strip but Filter would offer: it only opens.
  const headings = new Map<string, string>();

  for (const list of [catalog.groups, catalog.fields]) {
    for (const { oeis, slug } of list) cited.set(slug, oeis);
  }

  for (const tag of catalog.tags) {
    const { isGroupable, isSelectable, isSortable, name, parents, slug } = tag;

    tags.set(slug, tag);

    if (parents.length === 0 && !(isGroupable || isSelectable || isSortable)) {
      headings.set(slug, name);
    }
  }

  return { cited, headings, tags };
}

/** A tag's headings, as its category, apart from the parents that nest it. */
function splitParents(
  above: readonly string[],
  headings: ReadonlyMap<string, string>,
): { category: string | undefined; parents: string[] } {
  const parents: string[] = [];
  let category: string | undefined;

  for (const parent of above) {
    const heading = headings.get(parent);

    if (heading === undefined) parents.push(parent);
    else category = heading;
  }

  return { category, parents };
}

/** The API's attributes as the strips read them, in the API's order. */
function toAttributes(catalog: ApiCatalog): QueryAttribute[] {
  const { cited, headings, tags } = indexCatalog(catalog);
  const attributes: QueryAttribute[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const attribute of catalog.attributes) {
    const tag = tags.get(attribute.slug);

    if (tag === undefined) {
      attributes.push(toValueAttribute(attribute, cited.get(attribute.slug)));
      continue;
    }

    // Read here rather than by the tag's mapping, to keep call stacks shallow.
    const options = attribute.isDiscrete
      ? toOptions(tag.slug, catalog.tags)
      : undefined;

    attributes.push(toTagAttribute(attribute, tag, { headings, options }));
  }

  return attributes;
}

/** The catalog with a strip also offering the attributes of some slugs. */
function toOffering(
  catalog: NumbersCatalog,
  strip: QueryAttribute["strips"][number],
  slugs: readonly string[],
): NumbersCatalog {
  return {
    ...catalog,
    attributes: catalog.attributes.map((attribute) =>
      slugs.includes(attribute.slug) && !attribute.strips.includes(strip)
        ? { ...attribute, strips: [...attribute.strips, strip] }
        : attribute,
    ),
  };
}

/** An option, linking each OEIS sequence it cites. */
function toOption(
  option: Readonly<{
    name: string;
    note: string;
    oeis?: readonly string[];
    slug: string;
  }>,
): QueryCatalogOption {
  const { name, note, oeis = [], slug } = option;

  return {
    links: oeis.map((id) => ({ href: `https://oeis.org/${id}`, label: id })),
    name,
    note: note === "" ? undefined : note,
    slug,
  };
}

/** The tags beneath a branch, each with its own beneath it. */
function toOptions(
  branch: string,
  tags: ApiCatalog["tags"],
): QueryCatalogOption[] {
  const options: QueryCatalogOption[] = [];

  for (const tag of tags) {
    if (!tag.parents.includes(branch)) continue;

    const children = toOptions(tag.slug, tags);

    options.push({
      ...toOption(tag),
      ...(tag.isDisabled ? { disabled: true } : {}),
      ...(children.length === 0 ? {} : { children, folder: !tag.isFilterable }),
    });
  }

  return options;
}

/**
 * A tag's attribute. Its headings are its category, its other parents nest it,
 * and Filter lists it only when it has none of those.
 */
function toTagAttribute(
  attribute: ApiCatalog["attributes"][number],
  tag: ApiCatalog["tags"][number],
  {
    headings,
    options,
  }: Readonly<{
    headings: ReadonlyMap<string, string>;
    options: QueryCatalogOption[] | undefined;
  }>,
): QueryAttribute {
  const { slug } = attribute;
  const { category, parents } = splitParents(tag.parents, headings);
  const isListed = parents.length === 0 && !headings.has(slug);
  const strips: QueryAttribute["strips"][number][] = [];

  for (const strip of attribute.strips) {
    if (strip !== "FILTER" || isListed) strips.push(STRIPS[strip]);
  }

  return {
    ...toOption(tag),
    ...(category === undefined ? {} : { category }),
    ...(options === undefined
      ? {}
      : {
          // Only a branch's own options end in Other: one nested means itself.
          discrete: {
            options: tag.isFilterable ? [...options, OTHER_OPTION] : options,
          },
        }),
    parents,
    select: { heading: TAGS_HEADING },
    strips,
  };
}

/** A bucket set, whose options are read as its menu opens, or a field. */
function toValueAttribute(
  attribute: ApiCatalog["attributes"][number],
  oeis: readonly string[] = [],
): QueryAttribute {
  const { isDiscrete, isNumeric, strips } = attribute;

  return {
    ...toOption({ ...attribute, oeis }),
    ...(isNumeric ? { continuous: { kind: "number" } } : {}),
    ...(isDiscrete ? { category: BUCKETS_CATEGORY, discrete: {} } : {}),
    ...(strips.includes("SELECT")
      ? { select: { heading: FIELDS_HEADING } }
      : {}),
    strips: strips.map((strip) => STRIPS[strip]),
  };
}
