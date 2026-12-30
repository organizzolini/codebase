import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Line, Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { connectionOf } from "../../../../../testing/literature/page-stubs";
import { createLiteratureMapper } from "../../../../../testing/mappers";
import { PaginationArguments } from "../../../pagination/pagination-arguments.entities";
import { TextLinesArguments } from "../lines/modules/line-queries/line-queries.entities";
import { LiteratureMappingService } from "../literature-mapping/literature-mapping.service";
import { LiteratureRelationsLoader } from "../literature-relations/literature-relations.loader";

import {
  SearchTextsArguments,
  TextArguments,
  TextLookupInput,
  TextsArguments,
} from "./modules/text-queries/text-queries.entities";
import { TextsResolver } from "./texts.resolver";
import { TextsService } from "./texts.service";

/** A text with the given fields. */
const textWith = (fields: Partial<Text>): Text =>
  Object.assign(new Text(), fields);

describe(TextsResolver, () => {
  const mapper = createLiteratureMapper();
  const text = textWith({ id: "text-1", title: "Aeneid" });
  const expected = { edges: [{ node: mapper.toTextType(text) }] };
  const page = { after: "c-1", before: "c-0", first: 5, last: 2 };

  const service = createMock<TextsService>();
  const loader = createMock<LiteratureRelationsLoader>();
  const resolver = new TextsResolver(
    service,
    loader,
    mapper,
    new GraphqlServerService(),
  );

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TextsResolver, {
      mocks: [
        LiteratureMappingService,
        TextsService,
        LiteratureRelationsLoader,
      ],
      providers: [GraphqlServerService],
    });

    expect(instance).toBeInstanceOf(TextsResolver);
  });

  it.each([
    [{ id: "text-1" }, ["text-1", undefined]],
    [{ slug: "aeneid" }, [undefined, "aeneid"]],
    [
      { lookup: Object.assign(new TextLookupInput(), { id: "text-1" }) },
      ["text-1", undefined],
    ],
    [
      { lookup: Object.assign(new TextLookupInput(), { slug: "aeneid" }) },
      [undefined, "aeneid"],
    ],
  ])("finds the text of %j", async (fields, lookup) => {
    const arguments_ = Object.assign(new TextArguments(), fields);
    service.findTextByLookup.mockResolvedValue(text);

    await expect(resolver.text(arguments_)).resolves.toStrictEqual(
      mapper.toTextType(text),
    );
    expect(service.findTextByLookup).toHaveBeenCalledWith(...lookup);
  });

  it.each([{}, { lookup: new TextLookupInput() }, { id: "unknown" }])(
    "finds no text of %j",
    async (fields) => {
      const arguments_ = Object.assign(new TextArguments(), fields);
      service.findTextByLookup.mockResolvedValue(null);

      await expect(resolver.text(arguments_)).resolves.toBeNull();
    },
  );

  it.each<Partial<TextsArguments>>([
    { ...page, authorId: "author-1" },
    { first: 10, parentTextId: "parent-1" },
    { first: 10 },
  ])("lists the texts of %j", async (fields) => {
    const arguments_ = Object.assign(new TextsArguments(), fields);
    service.listTextsConnection.mockResolvedValue(connectionOf(text));

    await expect(resolver.texts(arguments_)).resolves.toMatchObject(expected);
    expect(service.listTextsConnection).toHaveBeenCalledWith(
      arguments_.authorId,
      arguments_.parentTextId,
      arguments_,
    );
  });

  it.each<Partial<SearchTextsArguments>>([
    { ...page, authorId: "author-1", query: "ene" },
    { first: 5, query: "ene" },
  ])("searches the texts of %j", async (fields) => {
    const arguments_ = Object.assign(new SearchTextsArguments(), fields);
    service.searchTexts.mockResolvedValue(connectionOf(text));

    await expect(resolver.searchTexts(arguments_)).resolves.toMatchObject(
      expected,
    );
    expect(service.searchTexts).toHaveBeenCalledWith(
      "ene",
      arguments_.authorId,
      arguments_,
    );
  });

  it.each([text, null])("keeps the joined parent %j", async (parentText) => {
    const child = mapper.toTextType(textWith({ id: "text-2", parentText }));

    await expect(resolver.parentText(child)).resolves.toStrictEqual(
      parentText === null ? null : mapper.toTextType(parentText),
    );
    expect(loader.parentTextByText.load).not.toHaveBeenCalled();
  });

  it.each([text, null])(
    "loads the parent %j when it was not joined",
    async (parentText) => {
      loader.parentTextByText.load.mockResolvedValue(parentText);

      await expect(
        resolver.parentText(mapper.toTextType(textWith({ id: "text-2" }))),
      ).resolves.toStrictEqual(
        parentText === null ? null : mapper.toTextType(parentText),
      );
      expect(loader.parentTextByText.load).toHaveBeenCalledWith("text-2");
    },
  );

  it("pages a text's lines through the loader even when the relation was joined out of order", async () => {
    const [first, second] = [0, 10].map((index) =>
      Object.assign(new Line(), { id: `line-${String(index)}`, index }),
    ) as [Line, Line];
    loader.linesByText.load.mockResolvedValue(connectionOf(first, second));

    const lines = await resolver.linesForText(
      mapper.toTextType(textWith({ id: "text-1", lines: [second, first] })),
      Object.assign(new TextLinesArguments(), { first: 4 }),
    );

    expect(lines.edges.map(({ node }) => node)).toStrictEqual(
      [first, second].map((line) => mapper.toLineType(line)),
    );
    expect(loader.linesByText.load).toHaveBeenCalledWith({
      pagination: { first: 4 },
      parentId: "text-1",
    });
  });

  it("pages a text's child texts through the loader", async () => {
    const child = textWith({ id: "text-2", title: "Liber I" });
    loader.childTextsByParent.load.mockResolvedValue(connectionOf(child));

    await expect(
      resolver.childTexts(mapper.toTextType(text), new PaginationArguments()),
    ).resolves.toMatchObject({ edges: [{ node: mapper.toTextType(child) }] });
    expect(loader.childTextsByParent.load).toHaveBeenCalledWith({
      pagination: {},
      parentId: "text-1",
    });
  });
});
