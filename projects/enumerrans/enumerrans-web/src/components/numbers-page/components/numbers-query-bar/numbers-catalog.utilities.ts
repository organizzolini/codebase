import {
  ApiError,
  COUNT_FORMAT,
  findUnknownSlug,
  nameOf,
} from "@codebase/presentation";

import {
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
  VIEWS,
} from "../../numbers-page.constants";

import type {
  ApiAttribute,
  ApiAttributes,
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
export function toQueryCatalog(api: ApiAttributes): NumbersCatalog {
  const orders = [VALUE_SORT];
  const filterable: string[] = [];
  const tags: string[] = [];
  const attributes = toAttributes(api);

  for (const { slug, strips } of attributes) {
    if (strips.includes("sort")) orders.push(slug);
  }

  for (const { isTag, slug, strips } of api.attributes) {
    if (strips.includes("FILTER")) filterable.push(slug);
    if (isTag) tags.push(slug);
  }

  return {
    attributes,
    defaultSort: DEFAULT_SORT,
    displays: [],
    // The API orders numbers by one column, so these replace each other.
    exclusiveSorts: [orders],
    filterable,
    layouts: LAYOUTS,
    limits: api.limits,
    metrics: api.metrics.map((metric) => toOption(metric)),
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
  const view = value.viewing?.view;
  const unknown =
    view === undefined || catalog.views.some(({ slug }) => slug === view)
      ? findUnknownSlug(known, value)
      : { kind: "view", slug: view };

  return (
    unknown &&
    new ApiError(`No ${unknown.kind} is named ${unknown.slug}.`, "NOT_FOUND")
  );
}

// 🔏 Private Functions

/** A tag's folders, as its category, apart from the parents that nest it. */
function splitParents(
  above: readonly string[],
  folders: ReadonlyMap<string, string>,
): { category: string | undefined; parents: string[] } {
  const parents: string[] = [];
  let category: string | undefined;

  for (const parent of above) {
    const folder = folders.get(parent);

    if (folder === undefined) parents.push(parent);
    else category = folder;
  }

  return { category, parents };
}

/** The tags a tag is under. */
function toAbove({ furtherParents, parent }: ApiAttribute): string[] {
  return parent === null ? [...furtherParents] : [parent, ...furtherParents];
}

/** The API's attributes as the strips read them, in the API's order. */
function toAttributes(api: ApiAttributes): QueryAttribute[] {
  const tags = api.attributes.filter(({ isTag }) => isTag);
  // A folder is a top tag no strip but Filter would offer: it only opens.
  const folders = new Map<string, string>();
  const attributes: QueryAttribute[] = [];

  for (const { name, parent, slug, strips } of tags) {
    if (parent === null && strips.every((strip) => strip === "FILTER")) {
      folders.set(slug, name);
    }
  }

  // A loop, its options read here, keeps the call stacks shallow.
  for (const attribute of api.attributes) {
    attributes.push(
      attribute.isTag
        ? toTagAttribute(attribute, {
            folders,
            options: attribute.isDiscrete
              ? toOptions(attribute.slug, tags)
              : undefined,
          })
        : toValueAttribute(attribute),
    );
  }

  return attributes;
}

/** A tag's count of numbers, before its note, and greyed when it has none. */
function toCounted({
  count,
  isDisabled,
  note,
}: ApiAttribute): Pick<QueryCatalogOption, "disabled" | "note"> {
  const held = Number(count);
  const counted = `${COUNT_FORMAT.format(held)} number${held === 1 ? "" : "s"}`;

  return {
    note: note === "" ? counted : `${counted}. ${note}`,
    ...(isDisabled ? { disabled: true } : {}),
  };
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
  tags: readonly ApiAttribute[],
): QueryCatalogOption[] {
  const options: QueryCatalogOption[] = [];

  for (const tag of tags) {
    if (!toAbove(tag).includes(branch)) continue;

    const children = toOptions(tag.slug, tags);

    options.push({
      ...toOption(tag),
      ...toCounted(tag),
      ...(children.length === 0 ? {} : { children, folder: !tag.isFilterable }),
    });
  }

  return options;
}

/**
 * A tag's attribute. Its folders are its category, its other parents nest it,
 * and Filter lists it only when it has none of those.
 */
function toTagAttribute(
  tag: ApiAttribute,
  {
    folders,
    options,
  }: Readonly<{
    folders: ReadonlyMap<string, string>;
    options: QueryCatalogOption[] | undefined;
  }>,
): QueryAttribute {
  const { category, parents } = splitParents(toAbove(tag), folders);
  const isListed = parents.length === 0 && !folders.has(tag.slug);
  const strips: QueryAttribute["strips"][number][] = [];

  for (const strip of tag.strips) {
    if (strip !== "FILTER" || isListed) strips.push(STRIPS[strip]);
  }

  return {
    ...toOption(tag),
    ...toCounted(tag),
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

/** A bucket set, with its buckets as its options, or a field. */
function toValueAttribute(attribute: ApiAttribute): QueryAttribute {
  const { buckets, isNumeric, strips } = attribute;

  return {
    ...toOption(attribute),
    ...(isNumeric ? { continuous: { kind: "number" } } : {}),
    ...(buckets === null
      ? {}
      : {
          category: BUCKETS_CATEGORY,
          discrete: {
            options: buckets.map(({ name, slug }) => ({ name, slug })),
          },
        }),
    ...(strips.includes("SELECT")
      ? { select: { heading: FIELDS_HEADING } }
      : {}),
    strips: strips.map((strip) => STRIPS[strip]),
  };
}
