import { describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";

import { AuthorType } from "../authors/modules/author-queries/author-queries.entities";
import { LineType } from "../lines/modules/line-queries/line-queries.entities";
import { TextType } from "../texts/modules/text-queries/text-queries.entities";

import {
  LiteratureSearchResult,
  SearchLiteratureArguments,
} from "./literature-search.entities";

const graphqlServerService = new GraphqlServerService();

describe("literature search entities suite", () => {
  it("constructs and instantiates the literature search arguments", () => {
    expect.hasAssertions();

    const searchLitArgs = new SearchLiteratureArguments();
    searchLitArgs.query = "virgil";
    searchLitArgs.authorId = "author-1";

    expect(searchLitArgs.query).toBe("virgil");
    expect(searchLitArgs.authorId).toBe("author-1");
  });

  it("instantiates LiteratureSearchResult from its connections", () => {
    expect.hasAssertions();

    const author = new AuthorType();
    const line = new LineType();
    const text = new TextType();
    const searchResult = new LiteratureSearchResult();
    searchResult.authors = graphqlServerService.createConnection({
      edges: [graphqlServerService.createEdge(author, "author-1")],
      hasNextPage: false,
      hasPreviousPage: false,
      totalCount: 1,
    });
    searchResult.texts = graphqlServerService.createConnection({
      edges: [graphqlServerService.createEdge(text, "text-1")],
      hasNextPage: false,
      hasPreviousPage: false,
      totalCount: 1,
    });
    searchResult.lines = graphqlServerService.createConnection({
      edges: [graphqlServerService.createEdge(line, "line-1")],
      hasNextPage: false,
      hasPreviousPage: false,
      totalCount: 1,
    });

    expect(searchResult.authors.edges).toHaveLength(1);
    expect(searchResult.texts.edges).toHaveLength(1);
    expect(searchResult.lines.edges).toHaveLength(1);
  });
});
