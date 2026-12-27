import { readQuery } from "@codebase/presentation";

import { AttributesDocument } from "../../graphql/generated/operations";

import { DEFAULT_LAYOUT, LAYOUTS, queryApi } from "./meanders-page.constants";

import type {
  ApiAttributes,
  MeandersCatalog,
  MeandersDefaults,
} from "./meanders-page.types";
import type { QueryState } from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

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
      const kind = kinds.get(row.parents[0]?.slug ?? "");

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
