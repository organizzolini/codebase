import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService, PageInfo } from "@codebase/interface";
import { Line, Token } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createLiteratureMapper } from "../../../../../testing/mappers";
import { PaginationArguments } from "../../../search/modules/search-arguments/pagination-arguments.entities";
import { LiteratureService } from "../../literature.service";
import { LiteraturePaginationService } from "../../modules/pagination/literature-pagination.service";
import { LiteratureMappingService } from "../mapping/literature-mapping.service";
import { LiteratureRelationsLoader } from "../relations/literature-relations.loader";
import { SearchLinesArguments } from "../search/search-lines-arguments.entities";

import { LinesArguments } from "./line-arguments.entities";
import { LinesRangeInput } from "./lines-range-input.entities";
import { LinesResolver } from "./lines.resolver";

import type { Connection } from "@codebase/interface";

const mapper = createLiteratureMapper();
const toLineType = mapper.toLineType.bind(mapper);
const toTokenType = mapper.toTokenType.bind(mapper);
const pagination = new LiteraturePaginationService(new GraphqlServerService());
const createEmptyConnection = <T>(): Connection<T> =>
  pagination.createEmptyConnection<T>();

describe(LinesResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LinesResolver, {
      mocks: [
        LiteratureMappingService,
        LiteratureService,
        LiteratureRelationsLoader,
      ],
      providers: [GraphqlServerService],
    });

    expect(instance).toBeInstanceOf(LinesResolver);
  });

  it("returns a paginated connection for lines", async () => {
    expect.hasAssertions();

    const line = new Line();
    line.id = "line-1";

    const mockService = createMock<LiteratureService>({
      listLinesConnection: vi
        .fn<LiteratureService["listLinesConnection"]>()
        .mockResolvedValue({
          edges: [{ cursor: "l", node: line }],
          pageInfo: Object.assign(new PageInfo(), {
            endCursor: "l",
            hasNextPage: false,
            hasPreviousPage: false,
            startCursor: "l",
          }),
          totalCount: 1,
        }),
    });

    const linesResolver = new LinesResolver(
      mockService,
      createMock<LiteratureRelationsLoader>(),
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(
      linesResolver.lines(
        Object.assign(new LinesArguments(), {
          after: "cursor-1",
          before: "cursor-0",
          first: 10,
          last: 5,
          range: Object.assign(new LinesRangeInput(), {
            endIndex: 5,
            startIndex: 1,
          }),
          textId: "text-1",
        }),
      ),
    ).resolves.toMatchObject({
      edges: [{ node: toLineType(line) }],
      totalCount: 1,
    });
    await expect(
      linesResolver.lines(
        Object.assign(new LinesArguments(), {
          first: 10,
        }),
      ),
    ).resolves.toMatchObject({
      edges: [{ node: toLineType(line) }],
      totalCount: 1,
    });
  });

  it("resolves line search results and nested token relations", async () => {
    expect.hasAssertions();

    const line = new Line();
    line.id = "line-1";

    const mockService = createMock<LiteratureService>({
      searchLines: vi.fn<LiteratureService["searchLines"]>().mockResolvedValue({
        edges: [{ cursor: "l", node: line }],
        pageInfo: Object.assign(new PageInfo(), {
          endCursor: "l",
          hasNextPage: false,
          hasPreviousPage: false,
          startCursor: "l",
        }),
        totalCount: 1,
      }),
    });

    const linesResolver = new LinesResolver(
      mockService,
      createMock<LiteratureRelationsLoader>(),
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(
      linesResolver.searchLines(
        Object.assign(new SearchLinesArguments(), {
          after: "c-1",
          before: "c-0",
          first: 5,
          last: 2,
          query: "arma",
          textId: "text-1",
        }),
      ),
    ).resolves.toMatchObject({
      edges: [{ node: toLineType(line) }],
      totalCount: 1,
    });
    await expect(
      linesResolver.searchLines(
        Object.assign(new SearchLinesArguments(), { first: 5, query: "arma" }),
      ),
    ).resolves.toMatchObject({
      edges: [{ node: toLineType(line) }],
      totalCount: 1,
    });
  });

  it("pages a line's tokens through the request's relations loader", async () => {
    expect.hasAssertions();

    const line = Object.assign(new Line(), { id: "line-1" });
    const token = Object.assign(new Token(), { id: "token-1" });
    const load = vi
      .fn<LiteratureRelationsLoader["tokensByLine"]["load"]>()
      .mockResolvedValue({
        ...createEmptyConnection<Token>(),
        edges: [{ cursor: "t", node: token }],
        totalCount: 1,
      });
    const linesResolver = new LinesResolver(
      createMock<LiteratureService>(),
      createMock<LiteratureRelationsLoader>({
        tokensByLine: createMock<LiteratureRelationsLoader["tokensByLine"]>({
          load,
        }),
      }),
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(
      linesResolver.tokensForLine(
        toLineType(line),
        Object.assign(new PaginationArguments(), { first: 2 }),
      ),
    ).resolves.toMatchObject({
      edges: [{ cursor: "t", node: toTokenType(token) }],
      totalCount: 1,
    });
    expect(load).toHaveBeenCalledWith({
      pagination: { first: 2 },
      parentId: "line-1",
    });
  });
});
