import { Injectable } from "@nestjs/common";
import { GraphQLError } from "graphql";

import { QUERY_SQL_OTHER } from "@codebase/persistence";

import type { QueryAttribute } from "../../queries.types";

/**
 * Builds the errors a query is refused with.
 */
@Injectable()
export class QueryErrorsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** An error that blames the query. */
  public badInput(message: string): GraphQLError {
    return new GraphQLError(message, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  /** A NOT_FOUND error naming what nothing is called. */
  public notFound(kind: string, name: string): GraphQLError {
    return new GraphQLError(`No ${kind} is named ${name}.`, {
      extensions: { code: "NOT_FOUND" },
    });
  }

  /** A known slug used wrongly is bad input; an unknown one is `missing`. */
  public refusalOf(
    slug: string,
    misuse: string,
    {
      attributes,
      missing,
    }: {
      attributes: readonly Pick<QueryAttribute, "slug">[];
      missing: GraphQLError;
    },
  ): GraphQLError {
    const isKnown =
      slug === QUERY_SQL_OTHER || attributes.some((row) => row.slug === slug);

    return isKnown ? this.badInput(misuse) : missing;
  }
}
