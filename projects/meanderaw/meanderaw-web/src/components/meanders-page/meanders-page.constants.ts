import { z } from "zod";

import { createApiReader } from "@codebase/presentation";

import type { ApiAttributes } from "./meanders-page.types";
import type { QueryCatalogOption } from "@codebase/presentation";

// 🔐 Private Constants

const environment: Record<string, unknown> = import.meta.env;

// 🔑 Public Constants

/** The API's default GraphQL URL, when the build variable is unset. */
export const DEFAULT_MEANDERAW_API_URL = "http://localhost:8367/graphql";

/** The layout a link names none for. */
export const DEFAULT_LAYOUT = "list";

/** The layouts the results can be drawn in. */
export const LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "List", slug: "list" },
  { name: "Grid", slug: "grid" },
  { name: "Table", slug: "table" },
];

/** How often a drawing repeats its unit, and by default. */
export const REPEATS = { maximum: 24, minimum: 1, value: 12 } as const;

/** What a display entry holding the repeats starts with. */
export const REPEATS_PREFIX = "repeats-";

/** Posts a typed document to the Meanderaw API. */
export const queryApi = createApiReader({
  url: z
    .string()
    .min(1)
    .catch(DEFAULT_MEANDERAW_API_URL)
    .parse(environment["VITE_MEANDERAW_API_URL"]),
});

/** What stands for the API's answer until it is read. */
export const EMPTY_ATTRIBUTES: ApiAttributes = {
  attributes: [],
  limits: {
    filterNodes: Number.POSITIVE_INFINITY,
    groupingFacets: Number.POSITIVE_INFINITY,
    selectingAttributes: Number.POSITIVE_INFINITY,
    sortingAttributes: Number.POSITIVE_INFINITY,
    sortingFacets: Number.POSITIVE_INFINITY,
  },
};
