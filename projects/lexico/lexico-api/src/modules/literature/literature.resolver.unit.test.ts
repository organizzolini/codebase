import { createMock } from "@golevelup/ts-vitest";
import {
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
} from "@nestjs/graphql";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Author, Line, Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createLiteratureMapper } from "../../../testing/mappers";

import { LiteratureResolver } from "./literature.resolver";
import { LiteratureService } from "./literature.service";
import { AuthorsResolver } from "./modules/authors/authors.resolver";
import { AuthorsService } from "./modules/authors/authors.service";
import { LinesResolver } from "./modules/lines/lines.resolver";
import { LinesService } from "./modules/lines/lines.service";
import { LiteratureMappingService } from "./modules/literature-mapping/literature-mapping.service";
import { LiteratureRelationsLoader } from "./modules/literature-relations/literature-relations.loader";
import { SearchLiteratureArguments } from "./modules/literature-search/literature-search.entities";
import { TextsResolver } from "./modules/texts/texts.resolver";
import { TextsService } from "./modules/texts/texts.service";
import { TokensResolver } from "./modules/tokens/tokens.resolver";
import { TokensService } from "./modules/tokens/tokens.service";

const graphqlServerService = new GraphqlServerService();

const mapper = createLiteratureMapper();
const toAuthorType = mapper.toAuthorType.bind(mapper);
const toLineType = mapper.toLineType.bind(mapper);
const toTextType = mapper.toTextType.bind(mapper);

describe(LiteratureResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LiteratureResolver, {
      mocks: [LiteratureMappingService, LiteratureService],
      providers: [GraphqlServerService],
    });

    expect(instance).toBeInstanceOf(LiteratureResolver);
  });

  it("resolves aggregated literature search results", async () => {
    expect.hasAssertions();

    const author = new Author();
    author.id = "author-1";

    const text = new Text();
    text.id = "text-1";

    const line = new Line();
    line.id = "line-1";

    const mockService = createMock<LiteratureService>({
      searchLiterature: vi
        .fn<LiteratureService["searchLiterature"]>()
        .mockResolvedValue({
          authors: graphqlServerService.createConnection({
            edges: [graphqlServerService.createEdge(author, "author-1")],
            hasNextPage: false,
            hasPreviousPage: false,
            totalCount: 1,
          }),
          lines: graphqlServerService.createConnection({
            edges: [graphqlServerService.createEdge(line, "line-1")],
            hasNextPage: false,
            hasPreviousPage: false,
            totalCount: 1,
          }),
          texts: graphqlServerService.createConnection({
            edges: [graphqlServerService.createEdge(text, "text-1")],
            hasNextPage: false,
            hasPreviousPage: false,
            totalCount: 1,
          }),
        }),
    });

    const literatureResolver = new LiteratureResolver(
      mockService,
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(
      literatureResolver.searchLiterature(
        Object.assign(new SearchLiteratureArguments(), {
          authorId: "author-1",
          query: "vir",
        }),
      ),
    ).resolves.toMatchObject({
      authors: {
        edges: [{ cursor: "author-1", node: toAuthorType(author) }],
        pageInfo: {
          endCursor: "author-1",
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: "author-1",
        },
        totalCount: 1,
      },
      lines: {
        edges: [{ cursor: "line-1", node: toLineType(line) }],
        pageInfo: {
          endCursor: "line-1",
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: "line-1",
        },
        totalCount: 1,
      },
      texts: {
        edges: [{ cursor: "text-1", node: toTextType(text) }],
        pageInfo: {
          endCursor: "text-1",
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: "text-1",
        },
        totalCount: 1,
      },
    });
    await expect(
      literatureResolver.searchLiterature(
        Object.assign(new SearchLiteratureArguments(), { query: "vir" }),
      ),
    ).resolves.toMatchObject({
      authors: {
        edges: [{ cursor: "author-1", node: toAuthorType(author) }],
        pageInfo: {
          endCursor: "author-1",
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: "author-1",
        },
        totalCount: 1,
      },
      lines: {
        edges: [{ cursor: "line-1", node: toLineType(line) }],
        pageInfo: {
          endCursor: "line-1",
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: "line-1",
        },
        totalCount: 1,
      },
      texts: {
        edges: [{ cursor: "text-1", node: toTextType(text) }],
        pageInfo: {
          endCursor: "text-1",
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: "text-1",
        },
        totalCount: 1,
      },
    });
  });

  it("generates a schema containing the literature queries and field resolvers", async () => {
    expect.hasAssertions();

    const { module } = await buildTestingModule(AuthorsResolver, {
      imports: [GraphQLSchemaBuilderModule],
      mocks: [
        AuthorsService,
        LinesService,
        LiteratureMappingService,
        LiteratureService,
        LiteratureRelationsLoader,
        TextsService,
        TokensService,
      ],
      providers: [
        GraphqlServerService,
        TextsResolver,
        LinesResolver,
        TokensResolver,
        LiteratureResolver,
      ],
    });

    const schemaFactory = module.get(GraphQLSchemaFactory);
    const schema = await schemaFactory.create([
      AuthorsResolver,
      TextsResolver,
      LinesResolver,
      TokensResolver,
      LiteratureResolver,
    ]);

    expect(schema).toBeDefined();
    expect(schema.getQueryType()?.getFields()["author"]).toBeDefined();
    expect(schema.getQueryType()?.getFields()["authors"]).toBeDefined();
    expect(schema.getQueryType()?.getFields()["text"]).toBeDefined();
    expect(schema.getQueryType()?.getFields()["texts"]).toBeDefined();
    expect(schema.getQueryType()?.getFields()["lines"]).toBeDefined();
    expect(schema.getQueryType()?.getFields()["tokens"]).toBeDefined();
    expect(
      schema.getQueryType()?.getFields()["searchLiterature"],
    ).toBeDefined();
    expect(
      Object.fromEntries(
        [
          ["Author", "texts"],
          ["Line", "tokens"],
          ["Text", "childTexts"],
          ["Text", "lines"],
        ].map(([type = "", field = ""]) => {
          const resolved = schema.getType(type);
          const definition =
            resolved !== undefined && "getFields" in resolved
              ? resolved.getFields()[field]
              : undefined;
          return [
            `${type}.${field}`,
            {
              arguments:
                definition !== undefined && "args" in definition
                  ? definition.args.map((argument) => argument.name).toSorted()
                  : [],
              type: String(definition?.type),
            },
          ];
        }),
      ),
    ).toStrictEqual({
      "Author.texts": {
        arguments: ["after", "before", "first", "last"],
        type: "TextConnection!",
      },
      "Line.tokens": {
        arguments: ["after", "before", "first", "last"],
        type: "TokenConnection!",
      },
      "Text.childTexts": {
        arguments: ["after", "before", "first", "last"],
        type: "TextConnection!",
      },
      "Text.lines": {
        arguments: ["after", "before", "first", "last", "throughIndex"],
        type: "LineConnection!",
      },
    });
  });
});
