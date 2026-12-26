import { createElement } from "react";
import { z } from "zod";

import {
  ApiError,
  COUNT_FORMAT,
  findUnknownSlug,
  readQuery,
  toQueryInput,
} from "@codebase/presentation";

import {
  AttributesDocument,
  LevelDocument,
  MeanderRowsDocument,
} from "../../graphql/generated/operations";

import { DefaultsLink } from "./components/defaults-link/defaults-link";
import {
  DEFAULT_LAYOUT,
  LAYOUTS,
  queryApi,
  REPEATS,
  REPEATS_PREFIX,
} from "./meanders-page.constants";

import type { QueryInput } from "../../graphql/generated/operations";
import type {
  ApiAttributes,
  MeanderRow,
  MeandersCatalog,
  MeandersDefaults,
} from "./meanders-page.types";
import type {
  QueryAttribute,
  QueryCatalogOption,
  QueryFailureDescription,
  QueryLevelAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/** A refused query offers the way back to the defaults. */
export function describeFailure(
  error: Error,
): QueryFailureDescription | undefined {
  return error instanceof ApiError &&
    (error.code === "NOT_FOUND" || error.code === "BAD_USER_INPUT")
    ? { action: createElement(DefaultsLink), title: "This link cannot be read" }
    : undefined;
}

/** Every attribute and limit, which the client asks for once. */
export async function readAttributes(
  queryClient: QueryClient,
): Promise<ApiAttributes> {
  const { attributes } = await queryClient.query({
    queryFn: async ({ signal }) => queryApi(AttributesDocument, {}, { signal }),
    queryKey: ["attributes"],
  });

  return attributes;
}

/** One page of the headings at a path. */
export async function readLevel(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryLevelAnswer> {
  const { meanders } = await queryApi(
    LevelDocument,
    { query: toApiQuery(query, path) },
    read,
  );

  return {
    headings: meanders.groups?.headings ?? [],
    total: meanders.groups?.pageInfo.total ?? 0,
  };
}

/** The repeats a link's display names, or the default. */
export function readRepeats(display: readonly string[]): number {
  const written = display.find((entry) => entry.startsWith(REPEATS_PREFIX));

  return z.coerce
    .number()
    .int()
    .min(REPEATS.minimum)
    .max(REPEATS.maximum)
    .catch(REPEATS.value)
    .parse(written?.slice(REPEATS_PREFIX.length));
}

/** One page of the meanders at a path. */
export async function readRows(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryRowsAnswer<MeanderRow>> {
  const { meanders } = await queryApi(
    MeanderRowsDocument,
    { query: toApiQuery(query, path) },
    read,
  );

  return { rows: meanders.meanders ?? [], total: meanders.pageInfo.total };
}

/**
 * The API's query for one heading's page: the state less what only the site
 * keeps, and the heading's path.
 */
export function toApiQuery(
  state: QueryState,
  path: readonly string[],
): QueryInput {
  const { grouping, sorting, viewing: _viewing, ...sent } = state;
  const input = toQueryInput({
    ...sent,
    ...(grouping?.levels?.length ? { grouping: toSentGrouping(grouping) } : {}),
    ...(sorting?.levels.length ? { sorting } : {}),
  });

  return { ...input, ...(path.length === 0 ? {} : { path: [...path] }) };
}

/** A link's display at some repeats, the default left out. */
export function toDisplay(
  display: readonly string[],
  repeats: number,
): string[] {
  const others = display.filter((entry) => !entry.startsWith(REPEATS_PREFIX));

  return repeats === REPEATS.value
    ? others
    : [...others, `${REPEATS_PREFIX}${String(repeats)}`];
}

/** The query bar's catalog, from the API's attributes. */
export function toQueryCatalog(api: ApiAttributes): MeandersCatalog {
  const values = toValues(api.attributes);

  // A root has no parents, and heads the attributes under it.
  const headings = new Map(
    api.attributes
      .filter(({ parents }) => !parents?.length)
      .map(({ name, slug }) => [slug, name]),
  );

  return {
    attributes: api.attributes
      .filter(({ valueType }) => valueType !== null)
      .map((field) =>
        toField(field, {
          category: headings.get(field.parents?.[0]?.slug ?? ""),
          values: values.get(field.slug) ?? [],
        }),
      ),
    defaults: toDefaults(api),
    displays: [],
    layouts: LAYOUTS,
    limits: api.limits,
    views: [],
  };
}

/** A slug the query names that the catalog lacks, as the API's error. */
export function toUnknownError(
  catalog: MeandersCatalog,
  value: QueryState,
): ApiError | undefined {
  const view = value.viewing?.view;
  const unknown =
    view === undefined ||
    toViewAttribute(catalog)?.discrete?.options?.some(
      ({ slug }) => slug === view,
    )
      ? findUnknownSlug(catalog, value)
      : { kind: "view", slug: view };

  return (
    unknown &&
    new ApiError(`No ${unknown.kind} is named ${unknown.slug}.`, "NOT_FOUND")
  );
}

/** The attribute whose values are the views: the one grouped by unpicked. */
export function toViewAttribute({
  attributes,
  defaults,
}: MeandersCatalog): QueryAttribute | undefined {
  const [grouped] = defaults.grouping.levels ?? [];

  return attributes.find(({ slug }) => slug === grouped);
}

/** Reads the query out of a link's search. */
export function validateMeandersSearch(
  search: Record<string, unknown>,
): QueryState {
  return readQuery(search, {
    layout: DEFAULT_LAYOUT,
    layouts: LAYOUTS.map(({ slug }) => slug),
  });
}

// 🔏 Private Functions

/** What the API's flags select, group and sort by. */
function toDefaults({ attributes }: ApiAttributes): MeandersDefaults {
  const fields = attributes.filter(({ valueType }) => valueType !== null);
  const slugsOf = (
    flag: "isGroupingDefault" | "isSelectingDefault" | "isSortingDefault",
  ): string[] => fields.filter((field) => field[flag]).map(({ slug }) => slug);

  return {
    grouping: { levels: slugsOf("isGroupingDefault") },
    selecting: { attributes: slugsOf("isSelectingDefault") },
    sorting: {
      levels: slugsOf("isSortingDefault").map((field) => ({
        field,
        order: "ASCENDING" as const,
      })),
    },
  };
}

/** A field and its values as the strips read them. */
function toField(
  field: ApiAttributes["attributes"][number],
  {
    category,
    values,
  }: {
    category: string | undefined;
    values: readonly ApiAttributes["attributes"][number][];
  },
): QueryAttribute {
  return {
    ...toOption(field, field.isDisabled ? "0 meanders" : field.note),
    ...(category === undefined ? {} : { category }),
    ...(field.isDisabled ? { disabled: true } : {}),
    discrete: {
      options: values.map((value) => {
        const count = value.count ?? 0;
        // A number is filtered and headed by itself, not by a value's slug.
        const number = String(value.value);
        const counted = `${COUNT_FORMAT.format(count)} meander${count === 1 ? "" : "s"}`;

        return {
          ...toOption(
            field.valueType === "NUMBER"
              ? { ...value, name: number, slug: number }
              : value,
            value.note === "" ? counted : `${counted}. ${value.note}`,
          ),
          ...(value.isDisabled ? { disabled: true } : {}),
          // The Filter menu searches values, so a field's name finds them.
          keywords: [field.name],
        };
      }),
    },
    ...toRequired(field),
    strips: toStrips(field),
  };
}

/** One attribute as a menu lists it, linking where it is explained. */
function toOption(
  { link, name, slug }: ApiAttributes["attributes"][number],
  note: string,
): QueryCatalogOption {
  return {
    links: link === null ? [] : [{ href: link, label: "Reference" }],
    name,
    note: note === "" ? undefined : note,
    slug,
  };
}

/** The rule a required filter starts as, which the API's default names. */
function toRequired({
  defaultFilter,
  isFilteringRequired,
  slug,
}: ApiAttributes["attributes"][number]): Pick<QueryAttribute, "required"> {
  // The API filters everything with IS, which alone takes values as they are.
  return isFilteringRequired && defaultFilter?.operator === "IS"
    ? {
        required: {
          rule: {
            field: slug,
            operator: defaultFilter.operator,
            values: defaultFilter.values,
          },
        },
      }
    : {};
}

/** A grouping as sent: a heading's slug holds no dot, though a fraction's option does. */
function toSentGrouping(
  grouping: NonNullable<QueryState["grouping"]>,
): NonNullable<QueryState["grouping"]> {
  const { filters } = grouping;

  return filters
    ? {
        ...grouping,
        filters: filters.map((chosen) => chosen.replaceAll(".", "-")),
      }
    : grouping;
}

/** The strips the attribute's flags offer it in. */
function toStrips(
  field: ApiAttributes["attributes"][number],
): QueryAttribute["strips"] {
  const offered = [
    ["filter", field.isFilterable],
    ["group", field.isGroupable],
    ["select", field.isSelectable],
    ["sort", field.isSortable],
  ] as const;

  return offered.flatMap(([strip, isOffered]) => (isOffered ? [strip] : []));
}

/** Each attribute's values by its slug, by their place among them. */
function toValues(
  rows: ApiAttributes["attributes"],
): ReadonlyMap<string, ApiAttributes["attributes"]> {
  const placed = rows
    // A value has no kind of its own, and names what it is a value of.
    .filter(({ valueType }) => valueType === null)
    .flatMap((value) =>
      (value.parents ?? []).map(({ order, slug }) => ({ order, slug, value })),
    )
    .toSorted((left, right) => left.order - right.order);
  const values = new Map<string, ApiAttributes["attributes"]>();

  for (const { slug, value } of placed) {
    const held = values.get(slug);

    if (held) held.push(value);
    else values.set(slug, [value]);
  }

  return values;
}
