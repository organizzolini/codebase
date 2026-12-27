import type { GraphQLData } from "../graphql-server/graphql-server.types";
import type { Attribute } from "../query-outputs/query-outputs-attributes.entities";

// 🏷️ Types

/** A row roots are read from; unsaid, it is not filterable. */
export type FilterRow = GraphQLData<Pick<Attribute, "parents" | "slug">> &
  Partial<Pick<Attribute, "isFilterable">>;
