import type { GraphQLData } from "../graphql-server/graphql-server.types";
import type { Attribute } from "../query-outputs/query-outputs-attributes.entities";

// 🏷️ Types

/** What a filter's roots are read from. */
export type FilterRow = GraphQLData<
  Pick<Attribute, "isFilterable" | "parents" | "slug">
>;
