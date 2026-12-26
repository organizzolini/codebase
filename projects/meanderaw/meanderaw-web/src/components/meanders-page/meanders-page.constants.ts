import { z } from "zod";

import { createApiReader } from "@codebase/presentation";

import type { ApiAttributes } from "./meanders-page.types";
import type {
  QueryAttribute,
  QueryCatalogOption,
} from "@codebase/presentation";

// 🔐 Private Constants

const environment: Record<string, unknown> = import.meta.env;

// 🔑 Public Constants

/** The API's default GraphQL URL, when the build variable is unset. */
export const DEFAULT_MEANDERAW_API_URL = "http://localhost:8367/graphql";

/** The layout a link names none for. */
export const DEFAULT_LAYOUT = "list";

/** The layouts the results can be drawn in. */
export const LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "Cards", slug: "list" },
  { name: "Table", slug: "table" },
];

/** The field whose values are the views. */
export const PATTERN_FIELD = "pattern";

/** How often a drawing repeats its unit, and by default. */
export const REPEATS = { maximum: 24, minimum: 1, value: 12 } as const;

/** What a display entry holding the repeats starts with. */
export const REPEATS_PREFIX = "repeats-";

/** The value a required filter starts at. */
export const REQUIRED_VALUE = 4;

/** The API's strips, as the query bar names them. */
export const STRIPS: Readonly<
  Record<
    ApiAttributes["attributes"][number]["strips"][number],
    QueryAttribute["strips"][number]
  >
> = { FILTER: "filter", GROUP: "group", SELECT: "select", SORT: "sort" };

/** Posts a typed document to the Meanderaw API. */
export const queryApi = createApiReader({
  url: z
    .string()
    .min(1)
    .catch(DEFAULT_MEANDERAW_API_URL)
    .parse(environment["VITE_MEANDERAW_API_URL"]),
});
