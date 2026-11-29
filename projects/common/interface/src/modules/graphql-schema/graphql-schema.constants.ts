import { createRequire } from "node:module";

import type { lexicographicSortSchema, printSchema } from "graphql";

// ♟️ Constants

/** The metadata `@Resolver()` leaves on a class. */
export const RESOLVER_METADATA = "graphql:resolver_type";

/** The `printSchema` of the `graphql` copy NestJS loads. */
export const PRINT_SCHEMA = (
  createRequire(import.meta.url)("graphql") as {
    printSchema: typeof printSchema;
  }
).printSchema;

/** The `lexicographicSortSchema` of the `graphql` copy NestJS loads. */
export const SORT_SCHEMA = (
  createRequire(import.meta.url)("graphql") as {
    lexicographicSortSchema: typeof lexicographicSortSchema;
  }
).lexicographicSortSchema;
