import { createMock } from "@golevelup/ts-vitest";
import {
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
} from "@nestjs/graphql";
import { describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Author, Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { connectionOf } from "../../../../../testing/literature/page-stubs";
import { createLiteratureMapper } from "../../../../../testing/mappers";
import { PaginationArguments } from "../../../pagination/pagination-arguments.entities";
import { LiteratureMappingService } from "../literature-mapping/literature-mapping.service";
import { LiteratureRelationsLoader } from "../literature-relations/literature-relations.loader";
import { TextsResolver } from "../texts/texts.resolver";
import { TextsService } from "../texts/texts.service";

import { AuthorsResolver } from "./authors.resolver";
import { AuthorsService } from "./authors.service";
import {
  AuthorArguments,
  AuthorLookupInput,
  SearchAuthorsArguments,
} from "./modules/author-queries/author-queries.entities";

describe(AuthorsResolver, () => {
  const mapper = createLiteratureMapper();
  const author = Object.assign(new Author(), {
    id: "author-1",
    name: "Virgil",
  });
  const expected = { edges: [{ node: mapper.toAuthorType(author) }] };
  const page = {
    after: "c-1",
    before: "c-0",
    first: 5,
    last: 2,
  };

  const service = createMock<AuthorsService>();
  const loader = createMock<LiteratureRelationsLoader>();
  const resolver = new AuthorsResolver(
    service,
    loader,
    mapper,
    new GraphqlServerService(),
  );

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AuthorsResolver, {
      mocks: [
        LiteratureMappingService,
        AuthorsService,
        LiteratureRelationsLoader,
      ],
      providers: [GraphqlServerService],
    });

    expect(instance).toBeInstanceOf(AuthorsResolver);
  });

  it.each([
    [{ id: "author-1" }, ["author-1", undefined]],
    [{ slug: "virgil" }, [undefined, "virgil"]],
    [
      { lookup: Object.assign(new AuthorLookupInput(), { id: "author-1" }) },
      ["author-1", undefined],
    ],
    [
      { lookup: Object.assign(new AuthorLookupInput(), { slug: "virgil" }) },
      [undefined, "virgil"],
    ],
  ])("finds the author of %j", async (fields, lookup) => {
    const arguments_ = Object.assign(new AuthorArguments(), fields);
    service.findAuthorByLookup.mockResolvedValue(author);

    await expect(resolver.author(arguments_)).resolves.toStrictEqual(
      mapper.toAuthorType(author),
    );
    expect(service.findAuthorByLookup).toHaveBeenCalledWith(...lookup);
  });

  it.each([{}, { lookup: new AuthorLookupInput() }, { id: "unknown" }])(
    "finds no author of %j",
    async (fields) => {
      const arguments_ = Object.assign(new AuthorArguments(), fields);
      service.findAuthorByLookup.mockResolvedValue(null);

      await expect(resolver.author(arguments_)).resolves.toBeNull();
    },
  );

  it("lists authors", async () => {
    service.listAuthorsConnection.mockResolvedValue(connectionOf(author));

    const arguments_ = Object.assign(new PaginationArguments(), page);
    await expect(resolver.authors(arguments_)).resolves.toMatchObject(expected);
    expect(service.listAuthorsConnection).toHaveBeenCalledWith(arguments_);
  });

  it("searches authors", async () => {
    const search = Object.assign(new SearchAuthorsArguments(), {
      ...page,
      query: "vir",
    });
    service.searchAuthors.mockResolvedValue(connectionOf(author));

    await expect(resolver.searchAuthors(search)).resolves.toMatchObject(
      expected,
    );
    expect(service.searchAuthors).toHaveBeenCalledWith("vir", search);
  });

  it("pages an author's texts through the loader", async () => {
    const text = Object.assign(new Text(), { id: "text-1", title: "Aeneid" });
    loader.textsByAuthor.load.mockResolvedValue(connectionOf(text));

    await expect(
      resolver.resolveAuthorTexts(
        mapper.toAuthorType(author),
        Object.assign(new PaginationArguments(), { first: 1 }),
      ),
    ).resolves.toMatchObject({ edges: [{ node: mapper.toTextType(text) }] });
    expect(loader.textsByAuthor.load).toHaveBeenCalledWith({
      pagination: { first: 1 },
      parentId: "author-1",
    });
  });

  it("exposes authors as a pagination-only listing without a query argument", async () => {
    expect.hasAssertions();

    const { module } = await buildTestingModule(AuthorsResolver, {
      imports: [GraphQLSchemaBuilderModule],
      mocks: [
        LiteratureMappingService,
        AuthorsService,
        LiteratureRelationsLoader,
        TextsService,
      ],
      providers: [GraphqlServerService, TextsResolver],
    });

    const schema = await module
      .get(GraphQLSchemaFactory)
      .create([AuthorsResolver, TextsResolver]);
    const fields = schema.getQueryType()?.getFields();

    expect(
      fields?.["authors"]?.args.map((argument) => argument.name).toSorted(),
    ).toStrictEqual(["after", "before", "first", "last"]);
    expect(
      fields?.["searchAuthors"]?.args.map((argument) => argument.name),
    ).toContain("query");
  });
});
