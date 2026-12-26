import { createElement } from "react";
import { z } from "zod";

import {
  ApiError,
  COUNT_FORMAT,
  expandLevels,
  findUnknownSlug,
  nameOf,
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
  Attribute,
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

/**
 * The query bar's catalog from the API's rows. A number is typed, so has no
 * values listed, and Select offers no category's value.
 */
export function toQueryCatalog(api: ApiAttributes): MeandersCatalog {
  const kinds = new Map(
    api.attributes.map(({ slug, valueType }) => [slug, valueType]),
  );

  return {
    attributes: api.attributes.flatMap((row) => {
      // Only a value's parent holds a kind of value: a root holds none.
      const kind = kinds.get(row.parents?.[0]?.slug ?? "");

      if (kind === "NUMBER") return [];

      return kind ? [{ ...row, isSelectable: false }] : [row];
    }),
    defaults: toDefaults(api),
    displays: [],
    layouts: LAYOUTS,
    limits: api.limits,
    views: [],
  };
}

/** The table's columns after the carets', and the levels of headings. */
export function toResultsShape(
  { attributes }: MeandersCatalog,
  {
    grouping,
    selecting,
  }: {
    grouping: NonNullable<QueryState["grouping"]>;
    selecting: NonNullable<QueryState["selecting"]>;
  },
): { depth: number; headers: QueryCatalogOption[] } {
  // The API expands a root to every attribute, one no meander has among them.
  const grouped = expandLevels(
    attributes.map((attribute) => ({ ...attribute, isDisabled: false })),
    grouping.levels ?? [],
  );

  return {
    depth: grouped.length,
    headers: [
      { name: "Code", slug: "code" },
      { name: "Drawing", slug: "drawing" },
      ...selecting.attributes.map((slug) => ({
        name: nameOf(attributes, slug),
        slug,
      })),
    ],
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
    toViews(catalog, value).some(({ slug }) => slug === view)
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
}: MeandersCatalog): Attribute | undefined {
  const [grouped] = defaults.grouping.levels ?? [];

  return attributes.find(({ slug }) => slug === grouped);
}

/**
 * A view per value of the viewed attribute, in its order: its filter replaced,
 * everything else in the query kept.
 */
export function toViews(
  catalog: MeandersCatalog,
  value: QueryState,
): QueryCatalogOption[] {
  const viewed = toViewAttribute(catalog)?.slug;
  const rules = value.filtering?.rules ?? [];
  const at = rules.findIndex(({ field }) => field === viewed);
  const others = rules.filter(({ field }) => field !== viewed);
  const place = at === -1 ? others.length : at;

  return catalog.attributes
    .flatMap((option) =>
      (option.parents ?? [])
        .filter(({ slug }) => slug === viewed)
        .map(({ order, slug }) => ({ field: slug, option, order })),
    )
    .toSorted((left, right) => left.order - right.order)
    .map(({ field, option }) => {
      const { isDisabled, link, name, note, slug } = option;
      const count = option.count ?? 0;
      const counted = `${COUNT_FORMAT.format(count)} meander${count === 1 ? "" : "s"}`;

      return {
        ...(isDisabled ? { disabled: true } : {}),
        links: link ? [{ href: link, label: "Reference" }] : [],
        name,
        note: note === "" ? counted : `${counted}. ${note}`,
        query: {
          filtering: {
            rules: others.toSpliced(place, 0, {
              field,
              operator: "IS",
              values: [slug],
            }),
          },
          ...(value.grouping && { grouping: value.grouping }),
          ...(value.sorting && { sorting: value.sorting }),
        },
        slug,
      };
    });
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
