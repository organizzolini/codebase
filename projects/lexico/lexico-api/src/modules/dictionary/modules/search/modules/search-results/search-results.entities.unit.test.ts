import {
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
  Query,
  Resolver,
} from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ORPHANED_GRAPHQL_TYPES } from "../../../../../lexemes/lexemes.constants";
import { LexemeType } from "../../../../../lexemes/modules/lexeme-queries/lexeme-queries.entities";

import {
  LexemeSearchConnection,
  LexemeSearchResult,
  SearchMatchSource,
} from "./search-results.entities";

@Resolver()
class DummyResolver {
  @Query(() => LexemeSearchResult)
  public testResult(): LexemeSearchResult {
    const result = new LexemeSearchResult();
    result.enclitic = "que";
    result.identifiers = ["nominative singular"];
    result.lexeme = new LexemeType();
    result.score = 1;
    result.source = SearchMatchSource.LEMMA_EXACT;
    return result;
  }
}

describe("search entities suite", () => {
  it("builds GraphQL schema for LexemeSearchResult", async () => {
    expect.hasAssertions();

    const { module } = await buildTestingModule(DummyResolver, {
      imports: [GraphQLSchemaBuilderModule],
    });

    const schemaFactory = module.get(GraphQLSchemaFactory);
    const schema = await schemaFactory.create([DummyResolver], {
      orphanedTypes: [...ORPHANED_GRAPHQL_TYPES],
    });

    expect(schema).toBeDefined();
  });

  it("instantiates LexemeSearchResult with default fields", () => {
    expect.hasAssertions();

    const result = new LexemeSearchResult();
    result.enclitic = "que";
    result.identifiers = ["nominative singular"];
    result.lexeme = new LexemeType();
    result.score = 1;
    result.source = SearchMatchSource.LEMMA_EXACT;

    expect(result.enclitic).toBe("que");
    expect(result.identifiers).toStrictEqual(["nominative singular"]);
    expect(result.score).toBe(1);
    expect(result.source).toBe(SearchMatchSource.LEMMA_EXACT);
    expect(LexemeSearchConnection).toBeDefined();
  });
});
