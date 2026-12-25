import {
  ApiError,
  COUNT_FORMAT,
  findUnknownSlug,
  nameOf,
} from "@codebase/presentation";

import {
  DEFAULT_SORT,
  LAYOUTS,
  OTHER_OPTION,
  SORTS,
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

/** The query bar's catalog, with no way to display yet. */
export function toQueryCatalog(api: ApiAttributes): NumbersCatalog {
  const orders = [VALUE_SORT];
  const selected: string[] = [];
  const tags: string[] = [];
  const attributes = toAttributes(api.attributes);

  for (const { slug, strips } of attributes) {
    if (strips.includes("sort")) orders.push(slug);
  }

  // A number's tags are every slug that is not a number attribute's.
  for (const { isSelectingDefault, slug, valueType } of api.attributes) {
    if (isSelectingDefault) selected.push(slug);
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
      ? findUnknownSlug(toSelectable(catalog), value)
      : { kind: "view", slug: view };

  return (
    unknown &&
    new ApiError(`No ${unknown.kind} is named ${unknown.slug}.`, "NOT_FOUND")
  );
}

// 🔏 Private Functions

/**
 * The API's rows as the strips read them, in the API's order, each number
 * before its grouping steps. A root only names a category.
 */
function toAttributes(rows: readonly ApiAttribute[]): QueryAttribute[] {
  const names = new Map<string, string>();
  const attributes: QueryAttribute[] = [];

  for (const row of rows) {
    names.set(row.slug, row.name);
    const [parent] = row.parents ?? [];
    if (parent === undefined) continue;

    const category = names.get(parent.slug);
    attributes.push(
      row.valueType === "CATEGORY"
        ? toCategory(row, category, toOptions(row.slug, rows))
        : toColumn(row, category),
      ...toSteps(row, category),
    );
  }

  return attributes;
}

/**
 * An attribute with listed values as its options. Its box in Select picks them
 * all, as it is no column of its own.
 */
function toCategory(
  row: ApiAttribute,
  category: string | undefined,
  options: readonly QueryCatalogOption[],
): QueryAttribute {
  const strips: QueryAttribute["strips"][number][] = ["filter"];

  if (row.isGroupable) strips.push("group");
  if (row.isSortable) strips.push("sort");

  return {
    ...toOption(row),
    category,
    discrete: { options: [...options, OTHER_OPTION] },
    picksLeaves: true,
    strips: [...strips, "select"],
  };
}

/**
 * A column: a number, which ranges and sorts, or a value beneath each
 * attribute that lists it.
 */
function toColumn(
  row: ApiAttribute,
  category: string | undefined,
): QueryAttribute {
  if (row.valueType === "NUMBER") {
    return {
      ...toOption(row),
      category,
      continuous: { kind: "number" },
      // Grouped by through its steps, each a row of its own.
      strips: ["filter", "select", "sort"],
    };
  }

  return {
    ...toOption(row),
    ...toCounted(row),
    parents: row.parents?.map(({ slug }) => slug),
    strips: ["select"],
  };
}

/** A value's count of numbers, before its note; greyed at none. */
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

/** An attribute's values, in its own order. */
function toOptions(
  attribute: string,
  rows: readonly ApiAttribute[],
): QueryCatalogOption[] {
  const listed: [number, QueryCatalogOption][] = [];

  for (const row of rows) {
    for (const parent of row.parents ?? []) {
      if (parent.slug !== attribute) continue;

      listed.push([parent.order, { ...toOption(row), ...toCounted(row) }]);
    }
  }

  return listed.toSorted(([a], [b]) => a - b).map(([, option]) => option);
}

/** An attribute with values is in Select to pick them, not to be selected. */
function toSelectable(catalog: NumbersCatalog): NumbersCatalog {
  const attributes = catalog.attributes.map((attribute) =>
    attribute.picksLeaves
      ? {
          ...attribute,
          strips: attribute.strips.filter((strip) => strip !== "select"),
        }
      : attribute,
  );

  return { ...catalog, attributes };
}

/** A number's grouping steps, their buckets the options. */
function toSteps(
  { groupingSteps, oeis }: ApiAttribute,
  category: string | undefined,
): QueryAttribute[] {
  const steps: QueryAttribute[] = [];

  for (const step of groupingSteps ?? []) {
    const options: QueryCatalogOption[] = [];

    for (const { name, slug } of step.buckets) options.push({ name, slug });
    steps.push({
      ...toOption({ ...step, oeis }),
      category,
      discrete: { options },
      strips: ["filter", "group"],
    });
  }

  return steps;
}
