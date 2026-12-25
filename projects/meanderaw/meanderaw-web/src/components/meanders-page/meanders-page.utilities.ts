import { createElement } from "react";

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
  PATTERN_FIELD,
  queryApi,
  REQUIRED_VALUE,
  STRIPS,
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
    ...(grouping?.levels?.length ? { grouping } : {}),
    ...(sorting?.levels.length ? { sorting } : {}),
  });

  return { ...input, ...(path.length === 0 ? {} : { path: [...path] }) };
}

/** The query bar's catalog, from the API's attributes. */
export function toQueryCatalog(api: ApiAttributes): MeandersCatalog {
  const values = new Map<string, ApiAttributes["attributes"][number][]>();

  for (const attribute of api.attributes) {
    if (attribute.parent === null) continue;

    const held = values.get(attribute.parent);

    if (held) held.push(attribute);
    else values.set(attribute.parent, [attribute]);
  }

  return {
    attributes: api.attributes
      .filter(({ parent }) => parent === null)
      .map((field) => toField(field, values.get(field.slug) ?? [])),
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
  const pattern = catalog.attributes.find(({ slug }) => slug === PATTERN_FIELD);
  const unknown =
    view === undefined ||
    pattern?.discrete?.options?.some(({ slug }) => slug === view)
      ? findUnknownSlug(catalog, value)
      : { kind: "view", slug: view };

  return (
    unknown &&
    new ApiError(`No ${unknown.kind} is named ${unknown.slug}.`, "NOT_FOUND")
  );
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
  const fields = attributes.filter(({ parent }) => parent === null);
  const slugsOf = (
    flag: "isGroupDefault" | "isSelectedDefault" | "isSortedDefault",
  ): string[] => fields.filter((field) => field[flag]).map(({ slug }) => slug);

  return {
    grouping: { levels: slugsOf("isGroupDefault") },
    selecting: { attributes: slugsOf("isSelectedDefault") },
    sorting: {
      levels: slugsOf("isSortedDefault").map((field) => ({
        field,
        order: "ASCENDING" as const,
      })),
    },
  };
}

/** A field and its values as the strips read them. */
function toField(
  field: ApiAttributes["attributes"][number],
  values: readonly ApiAttributes["attributes"][number][],
): QueryAttribute {
  const required =
    values.find(({ value }) => value === REQUIRED_VALUE) ?? values[0];

  return {
    ...toOption(field, field.isDisabled ? "0 meanders" : field.note),
    ...(field.section === null ? {} : { category: field.section }),
    ...(field.isDisabled ? { disabled: true } : {}),
    discrete: {
      options: values.map((value) => {
        const count = value.count ?? 0;
        const counted = `${COUNT_FORMAT.format(count)} meander${count === 1 ? "" : "s"}`;

        return {
          ...toOption(
            value,
            value.note === "" ? counted : `${counted}. ${value.note}`,
          ),
          ...(value.isDisabled ? { disabled: true } : {}),
        };
      }),
    },
    ...(field.isFilterRequired && required
      ? {
          required: {
            rule: {
              field: field.slug,
              operator: "IS",
              values: [required.slug],
            },
          },
        }
      : {}),
    strips: field.strips.map((strip) => STRIPS[strip]),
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
