import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Line, Token } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { connectionOf } from "../../../../../testing/literature/page-stubs";
import { createLiteratureMapper } from "../../../../../testing/mappers";
import { PaginationArguments } from "../../../pagination/pagination-arguments.entities";
import { LiteratureMappingService } from "../literature-mapping/literature-mapping.service";
import { LiteratureRelationsLoader } from "../literature-relations/literature-relations.loader";

import { LinesResolver } from "./lines.resolver";
import { LinesService } from "./lines.service";
import {
  LinesArguments,
  LinesRangeInput,
  SearchLinesArguments,
} from "./modules/line-queries/line-queries.entities";

describe(LinesResolver, () => {
  const mapper = createLiteratureMapper();
  const line = Object.assign(new Line(), { id: "line-1" });
  const lines = connectionOf(line);
  const expected = { edges: [{ node: mapper.toLineType(line) }] };
  const page = { after: "c-1", before: "c-0", first: 5, last: 2 };

  const service = createMock<LinesService>();
  const loader = createMock<LiteratureRelationsLoader>();
  const resolver = new LinesResolver(
    service,
    loader,
    mapper,
    new GraphqlServerService(),
  );

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LinesResolver, {
      mocks: [
        LiteratureMappingService,
        LinesService,
        LiteratureRelationsLoader,
      ],
      providers: [GraphqlServerService],
    });

    expect(instance).toBeInstanceOf(LinesResolver);
  });

  it.each<[Partial<LinesArguments>, object]>([
    [
      {
        ...page,
        range: Object.assign(new LinesRangeInput(), {
          endIndex: 5,
          startIndex: 1,
        }),
        textId: "text-1",
      },
      { endIndex: 5, startIndex: 1 },
    ],
    [{ first: 10 }, { endIndex: null, startIndex: null }],
  ])("lists the lines of %j", async (fields, range) => {
    const arguments_ = Object.assign(new LinesArguments(), fields);
    service.listLinesConnection.mockResolvedValue(lines);

    await expect(resolver.lines(arguments_)).resolves.toMatchObject(expected);
    expect(service.listLinesConnection).toHaveBeenCalledWith(
      arguments_.textId,
      range,
      arguments_,
    );
  });

  it.each<Partial<SearchLinesArguments>>([
    { ...page, query: "arma", textId: "text-1" },
    { first: 5, query: "arma" },
  ])("searches the lines of %j", async (fields) => {
    const arguments_ = Object.assign(new SearchLinesArguments(), fields);
    service.searchLines.mockResolvedValue(lines);

    await expect(resolver.searchLines(arguments_)).resolves.toMatchObject(
      expected,
    );
    expect(service.searchLines).toHaveBeenCalledWith(
      "arma",
      arguments_.textId,
      arguments_,
    );
  });

  it("pages a line's tokens through the request's relations loader", async () => {
    const token = Object.assign(new Token(), { id: "token-1" });
    loader.tokensByLine.load.mockResolvedValue(connectionOf(token));

    await expect(
      resolver.tokensForLine(
        mapper.toLineType(line),
        Object.assign(new PaginationArguments(), { first: 2 }),
      ),
    ).resolves.toMatchObject({ edges: [{ node: mapper.toTokenType(token) }] });
    expect(loader.tokensByLine.load).toHaveBeenCalledWith({
      pagination: { first: 2 },
      parentId: "line-1",
    });
  });
});
