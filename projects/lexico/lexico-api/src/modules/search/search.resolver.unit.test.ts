/* cspell:words FULLTEXT */

import { createMock } from "@golevelup/ts-vitest";
import {
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
} from "@nestjs/graphql";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Lexeme } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createSearchMatcher } from "../../../testing/mappers";
import { ORPHANED_GRAPHQL_TYPES } from "../lexemes/lexemes.constants";
import { LexemeType } from "../lexemes/modules/lexeme-queries/lexeme.entities";

import { SearchMatchingService } from "./modules/matching/search-matching.service";
import { SearchEnglishArguments } from "./modules/search-arguments/search-english-arguments.entities";
import { SearchLatinArguments } from "./modules/search-arguments/search-latin-arguments.entities";
import {
  LexemeSearchConnection,
  LexemeSearchResult,
  SearchMatchSource,
} from "./modules/search-results/search.entities";
import { SearchResolver } from "./search.resolver";
import { SearchService } from "./search.service";

import type { LexemeSearchMatch } from "./search.types";

const graphqlServerService = new GraphqlServerService();

describe(SearchResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SearchResolver, {
      mocks: [SearchMatchingService, SearchService],
      providers: [GraphqlServerService],
    });

    expect(instance).toBeInstanceOf(SearchResolver);
  });

  it("resolves searchLatin query with pagination parameters", async () => {
    expect.hasAssertions();

    const mockLexeme = new Lexeme();
    mockLexeme.id = "lex-1";
    mockLexeme.lemma = "amō";

    const mockResult: LexemeSearchMatch = {
      distance: null,
      enclitic: null,
      identifiers: [],
      lexeme: mockLexeme,
      score: 1,
      source: SearchMatchSource.LEMMA_EXACT,
    };

    const mockConnection =
      graphqlServerService.createConnection<LexemeSearchMatch>({
        edges: [graphqlServerService.createEdge(mockResult, "c1")],
        hasNextPage: false,
        hasPreviousPage: false,
        totalCount: 1,
      });

    const mockService = createMock<SearchService>({
      searchLatin: vi
        .fn<SearchService["searchLatin"]>()
        .mockResolvedValue(mockConnection),
    });

    const resolver = new SearchResolver(
      mockService,
      createSearchMatcher(),
      new GraphqlServerService(),
    );
    const result = await resolver.searchLatin(
      Object.assign(new SearchLatinArguments(), {
        after: "after-c",
        before: "before-c",
        first: 10,
        last: 5,
        query: "amō",
      }),
    );

    expect(mockService.searchLatin).toHaveBeenCalledWith("amō", {
      after: "after-c",
      before: "before-c",
      first: 10,
      last: 5,
      query: "amō",
    });
    expect(result).toStrictEqual({
      edges: [{ cursor: "c1", node: expect.any(LexemeSearchResult) }],
      pageInfo: mockConnection.pageInfo,
      totalCount: 1,
    });
    expect(result.edges[0]?.node).toMatchObject({
      lexeme: expect.any(LexemeType),
      score: mockResult.score,
      source: mockResult.source,
    });
    expect(result.edges[0]?.node.lexeme).toMatchObject({
      id: "lex-1",
      lemma: "amō",
    });
  });

  it("resolves searchEnglish query with pagination parameters", async () => {
    expect.hasAssertions();

    const mockLexeme = new Lexeme();
    mockLexeme.id = "lex-1";
    mockLexeme.lemma = "amō";

    const mockResult: LexemeSearchMatch = {
      distance: null,
      enclitic: null,
      identifiers: [],
      lexeme: mockLexeme,
      score: 0.8,
      source: SearchMatchSource.TRANSLATION_FULLTEXT,
    };

    const mockConnection =
      graphqlServerService.createConnection<LexemeSearchMatch>({
        edges: [graphqlServerService.createEdge(mockResult, "c1")],
        hasNextPage: false,
        hasPreviousPage: false,
        totalCount: 1,
      });

    const mockService = createMock<SearchService>({
      searchEnglish: vi
        .fn<SearchService["searchEnglish"]>()
        .mockResolvedValue(mockConnection),
    });

    const resolver = new SearchResolver(
      mockService,
      createSearchMatcher(),
      new GraphqlServerService(),
    );
    const result = await resolver.searchEnglish(
      Object.assign(new SearchEnglishArguments(), {
        after: "cursor-1",
        before: "cursor-2",
        first: 20,
        last: 10,
        query: "love",
      }),
    );

    expect(mockService.searchEnglish).toHaveBeenCalledWith("love", {
      after: "cursor-1",
      before: "cursor-2",
      first: 20,
      last: 10,
      query: "love",
    });
    expect(result).toStrictEqual({
      edges: [{ cursor: "c1", node: expect.any(LexemeSearchResult) }],
      pageInfo: mockConnection.pageInfo,
      totalCount: 1,
    });
    expect(result.edges[0]?.node).toMatchObject({
      lexeme: expect.any(LexemeType),
      score: mockResult.score,
      source: mockResult.source,
    });
    expect(result.edges[0]?.node.lexeme).toMatchObject({
      id: "lex-1",
      lemma: "amō",
    });
  });

  it("generates GraphQL schema including searchLatin and searchEnglish queries", async () => {
    expect.hasAssertions();

    const { module } = await buildTestingModule(SearchResolver, {
      imports: [GraphQLSchemaBuilderModule],
      mocks: [SearchMatchingService, SearchService],
      providers: [GraphqlServerService],
    });

    const schemaFactory = module.get(GraphQLSchemaFactory);
    const schema = await schemaFactory.create([SearchResolver], {
      orphanedTypes: [LexemeSearchConnection, ...ORPHANED_GRAPHQL_TYPES],
    });

    expect(schema).toBeDefined();
    expect(schema.getQueryType()?.getFields()["searchLatin"]).toBeDefined();
    expect(schema.getQueryType()?.getFields()["searchEnglish"]).toBeDefined();
  });
});
