import { describe, expectTypeOf, it } from "vitest";

import type {
  AuthorDatabaseOnlyField,
  AuthorResolvedField,
} from "../../../../literature.types";
import type { AuthorType } from "./author-queries.entities";
import type {
  GraphQLObjectOf,
  GraphQLObjectViolations,
} from "@codebase/interface";
import type { Author } from "@codebase/lexico-db";

/**
 * Each case below is a change that must fail `lexico-api`'s typecheck: the
 * GraphQL class stays as it is, and the shape it implements no longer
 * matches. The assertions are type-level, so the typecheck is the test.
 */
describe("author graphql object shape suite", () => {
  it("accepts a GraphQL type exactly as it is declared", () => {
    expectTypeOf<AuthorType>().toExtend<
      GraphQLObjectOf<
        Author,
        AuthorType,
        AuthorDatabaseOnlyField,
        never,
        AuthorResolvedField
      >
    >();
  });

  it("rejects a GraphQL type once a database-only or resolved exclusion is removed", () => {
    expectTypeOf<AuthorType>().not.toExtend<
      GraphQLObjectOf<Author, AuthorType, never, never, AuthorResolvedField>
    >();
    expectTypeOf<
      GraphQLObjectViolations<Author, AuthorType, AuthorDatabaseOnlyField>
    >().toEqualTypeOf<{ missingFields: "texts" }>();
  });
});
