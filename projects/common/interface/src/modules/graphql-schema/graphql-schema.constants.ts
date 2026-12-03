import { createRequire } from "node:module";

import type { lexicographicSortSchema, printSchema } from "graphql";

// 🔏 Private Constants

// 🌎 Public Constants

/** The metadata `@Resolver()` leaves on a class. */
export const RESOLVER_METADATA = "graphql:resolver_type";

// An ESM import loads a second copy of `graphql`, which refuses the schema
// NestJS built: "from another module or realm". So both functions below come
// from the copy NestJS loads.

/** The `printSchema` of the `graphql` copy NestJS loads. */
export const PRINT_SCHEMA = (
  createRequire(import.meta.url)("graphql") as {
    printSchema: typeof printSchema;
  }
).printSchema;

/** The `lexicographicSortSchema` of the same `graphql` copy. */
export const SORT_SCHEMA = (
  createRequire(import.meta.url)("graphql") as {
    lexicographicSortSchema: typeof lexicographicSortSchema;
  }
).lexicographicSortSchema;
