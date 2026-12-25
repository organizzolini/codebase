import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService, PageInfo } from "@codebase/interface";
import { Line, Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createLiteratureMapper } from "../../../../../testing/mappers";
import { PaginationArguments } from "../../../pagination/pagination-arguments.entities";
import { PaginationService } from "../../../pagination/pagination.service";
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

import type { Connection } from "@codebase/interface";

const graphqlServerService = new GraphqlServerService();

const mapper = createLiteratureMapper();
const toLineType = mapper.toLineType.bind(mapper);
const toTextType = mapper.toTextType.bind(mapper);
const pagination = new PaginationService(new GraphqlServerService());
const createEmptyConnection = <T>(): Connection<T> =>
  pagination.createEmptyConnection<T>();

/** A one-page connection holding the given nodes. */
function connectionOf<Node>(nodes: Node[]): Connection<Node> {
  return {
    ...createEmptyConnection<Node>(),
    edges: nodes.map((node, position) => ({
      cursor: String(position),
      node,
    })),
    totalCount: nodes.length,
  };
}

/** Builds a line with the given index under a text. */
function createLine(index: number): Line {
  return Object.assign(new Line(), { id: `line-${String(index)}`, index });
}

describe(TextsResolver, () => {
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

  it("resolves a single text by lookup", async () => {
    expect.hasAssertions();

    const text = new Text();
    text.id = "text-1";
    text.title = "Aeneid";

    const mockService = createMock<TextsService>({
      findTextByLookup: vi
        .fn<TextsService["findTextByLookup"]>()
        .mockResolvedValue(text),
    });

    const textsResolver = new TextsResolver(
      mockService,
      createMock<LiteratureRelationsLoader>(),
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(
      textsResolver.text(Object.assign(new TextArguments(), { id: "text-1" })),
    ).resolves.toStrictEqual(toTextType(text));
    await expect(
      textsResolver.text(
        Object.assign(new TextArguments(), { slug: "aeneid" }),
      ),
    ).resolves.toStrictEqual(toTextType(text));
    await expect(
      textsResolver.text(
        Object.assign(new TextArguments(), {
          lookup: Object.assign(new TextLookupInput(), { id: "text-1" }),
        }),
      ),
    ).resolves.toStrictEqual(toTextType(text));
    await expect(
      textsResolver.text(
        Object.assign(new TextArguments(), {
          lookup: Object.assign(new TextLookupInput(), { slug: "aeneid" }),
        }),
      ),
    ).resolves.toStrictEqual(toTextType(text));
  });

  it("returns a paginated connection for texts", async () => {
    expect.hasAssertions();

    const text = new Text();
    text.id = "text-1";

    const mockService = createMock<TextsService>({
      listTextsConnection: vi
        .fn<TextsService["listTextsConnection"]>()
        .mockResolvedValue({
          edges: [{ cursor: "t", node: text }],
          pageInfo: Object.assign(new PageInfo(), {
            endCursor: "t",
            hasNextPage: false,
            hasPreviousPage: false,
            startCursor: "t",
          }),
          totalCount: 1,
        }),
    });

    const textsResolver = new TextsResolver(
      mockService,
      createMock<LiteratureRelationsLoader>(),
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(
      textsResolver.texts(
        Object.assign(new TextsArguments(), {
          after: "cursor-1",
          authorId: "author-1",
          before: "cursor-0",
          first: 10,
          last: 5,
        }),
      ),
    ).resolves.toMatchObject({
      edges: [{ node: toTextType(text) }],
      totalCount: 1,
    });
    await expect(
      textsResolver.texts(
        Object.assign(new TextsArguments(), {
          first: 10,
          parentTextId: "parent-1",
        }),
      ),
    ).resolves.toMatchObject({
      edges: [{ node: toTextType(text) }],
      totalCount: 1,
    });
    await expect(
      textsResolver.texts(Object.assign(new TextsArguments(), { first: 10 })),
    ).resolves.toMatchObject({
      edges: [{ node: toTextType(text) }],
      totalCount: 1,
    });
  });

  it("resolves text search results and nested text/line relations", async () => {
    expect.hasAssertions();

    const text = new Text();
    text.id = "text-1";
    text.parentText = new Text();

    const mockService = createMock<TextsService>({
      searchTexts: vi.fn<TextsService["searchTexts"]>().mockResolvedValue({
        edges: [{ cursor: "t", node: text }],
        pageInfo: Object.assign(new PageInfo(), {
          endCursor: "t",
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: "t",
        }),
        totalCount: 1,
      }),
    });

    const textsResolver = new TextsResolver(
      mockService,
      createMock<LiteratureRelationsLoader>(),
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(
      textsResolver.searchTexts(
        Object.assign(new SearchTextsArguments(), {
          after: "c-1",
          authorId: "author-1",
          before: "c-0",
          first: 5,
          last: 2,
          query: "ene",
        }),
      ),
    ).resolves.toMatchObject({
      edges: [{ node: toTextType(text) }],
      totalCount: 1,
    });
    await expect(
      textsResolver.searchTexts(
        Object.assign(new SearchTextsArguments(), { first: 5, query: "ene" }),
      ),
    ).resolves.toMatchObject({
      edges: [{ node: toTextType(text) }],
      totalCount: 1,
    });

    await expect(
      textsResolver.parentText(toTextType(text)),
    ).resolves.toStrictEqual(
      graphqlServerService.mapNullableRelation(text.parentText, toTextType),
    );
    await expect(
      textsResolver.parentText(
        toTextType(Object.assign(new Text(), { parentText: null })),
      ),
    ).resolves.toBeNull();
  });

  it("looks up the parent of a text whose parent was not joined through the request's loader", async () => {
    expect.hasAssertions();

    const grandparent = Object.assign(new Text(), { id: "text-0" });
    const load = vi
      .fn<LiteratureRelationsLoader["parentTextByText"]["load"]>()
      .mockResolvedValueOnce(grandparent)
      .mockResolvedValueOnce(null);
    const textsResolver = new TextsResolver(
      createMock<TextsService>(),
      createMock<LiteratureRelationsLoader>({
        parentTextByText: createMock<
          LiteratureRelationsLoader["parentTextByText"]
        >({ load }),
      }),
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(
      textsResolver.parentText(
        toTextType(Object.assign(new Text(), { id: "text-1" })),
      ),
    ).resolves.toStrictEqual(toTextType(grandparent));
    await expect(
      textsResolver.parentText(
        toTextType(Object.assign(new Text(), { id: "text-9" })),
      ),
    ).resolves.toBeNull();
    expect(load).toHaveBeenNthCalledWith(1, "text-1");
  });

  it("resolves nullable text lookups", async () => {
    expect.hasAssertions();

    const textsResolver = new TextsResolver(
      createMock<TextsService>(),
      createMock<LiteratureRelationsLoader>(),
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(
      textsResolver.text(Object.assign(new TextArguments(), {})),
    ).resolves.toBeNull();

    await expect(
      textsResolver.text(
        Object.assign(new TextArguments(), {
          lookup: Object.assign(new TextLookupInput(), {}),
        }),
      ),
    ).resolves.toBeNull();
  });

  it("pages a text's lines through the loader even when the relation was joined out of order", async () => {
    expect.hasAssertions();

    const text = Object.assign(new Text(), {
      id: "text-1",
      lines: [createLine(34), createLine(49), createLine(10), createLine(0)],
    });
    const orderedLines = [0, 10, 34, 49].map((index) => createLine(index));
    const load = vi
      .fn<LiteratureRelationsLoader["linesByText"]["load"]>()
      .mockResolvedValue(connectionOf(orderedLines));
    const textsResolver = new TextsResolver(
      createMock<TextsService>(),
      createMock<LiteratureRelationsLoader>({
        linesByText: createMock<LiteratureRelationsLoader["linesByText"]>({
          load,
        }),
      }),
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    const lines = await textsResolver.linesForText(
      toTextType(text),
      Object.assign(new TextLinesArguments(), {
        first: 4,
      }),
    );

    expect(lines.edges.map((edge) => edge.node.index)).toStrictEqual([
      0, 10, 34, 49,
    ]);
    expect(lines.edges[0]?.node).toStrictEqual(toLineType(createLine(0)));
    expect(load).toHaveBeenCalledWith({
      pagination: { first: 4 },
      parentId: "text-1",
    });
  });

  it("pages a text's child texts through the loader", async () => {
    expect.hasAssertions();

    const text = Object.assign(new Text(), { id: "text-1" });
    const child = Object.assign(new Text(), { id: "text-2", title: "Liber I" });
    const load = vi
      .fn<LiteratureRelationsLoader["childTextsByParent"]["load"]>()
      .mockResolvedValue(connectionOf([child]));
    const textsResolver = new TextsResolver(
      createMock<TextsService>(),
      createMock<LiteratureRelationsLoader>({
        childTextsByParent: createMock<
          LiteratureRelationsLoader["childTextsByParent"]
        >({ load }),
      }),
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(
      textsResolver.childTexts(
        toTextType(text),
        Object.assign(new PaginationArguments(), {}),
      ),
    ).resolves.toMatchObject({
      edges: [{ node: toTextType(child) }],
      totalCount: 1,
    });
    expect(load).toHaveBeenCalledWith({ pagination: {}, parentId: "text-1" });
  });
});
