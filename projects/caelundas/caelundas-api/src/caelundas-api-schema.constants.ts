import { createRequire } from "node:module";

import type { printSchema } from "graphql";

/** The metadata `@Resolver()` leaves on a class. */
export const RESOLVER_METADATA = "graphql:resolver_type";

/** The `printSchema` of the `graphql` copy NestJS loads. */
export const PRINT_SCHEMA = (
  createRequire(import.meta.url)("graphql") as {
    printSchema: typeof printSchema;
  }
).printSchema;
