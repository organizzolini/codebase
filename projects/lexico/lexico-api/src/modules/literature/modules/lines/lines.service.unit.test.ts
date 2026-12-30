import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Line, Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { stubPage } from "../../../../../testing/literature/page-stubs";
import { createRepositoryMock } from "../../../../../testing/mocks";
import { PaginationService } from "../../../pagination/pagination.service";

import { LinesService } from "./lines.service";
import { LineQueriesService } from "./modules/line-queries/line-queries.service";

/** A `LinesService` over `repository` and a real pagination service. */
function serviceOver(repository = createRepositoryMock<Line>()): LinesService {
  const paginationService = new PaginationService(new GraphqlServerService());
  return new LinesService(
    repository,
    paginationService,
    new LineQueriesService(repository, paginationService),
  );
}

describe(LinesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LinesService, {
      mocks: [LineQueriesService, PaginationService],
      providers: [
        {
          provide: getRepositoryToken(Line),
          useValue: createRepositoryMock<Line>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(LinesService);
  });

  it("lists the lines of a text, within the range bounds it is given", async () => {
    expect.hasAssertions();

    const line = Object.assign(new Line(), {
      id: "line-1",
      index: 2,
      text: new Text(),
    });
    const repository = createRepositoryMock<Line>();
    const builder = stubPage(repository, [line]);
    const service = serviceOver(repository);

    const lines = await service.listLinesConnection(
      "text-1",
      { endIndex: 5, startIndex: 1 },
      { first: 10 },
    );
    const onlyStart = await service.listLinesConnection(
      "text-1",
      { startIndex: 1 },
      { first: 10 },
    );
    const onlyEnd = await service.listLinesConnection(
      "text-1",
      { endIndex: 5 },
      { first: 10 },
    );
    const noBounds = await service.listLinesConnection(
      "text-1",
      {},
      { first: 10 },
    );
    const noText = await service.listLinesConnection(
      undefined,
      {},
      {
        first: 10,
      },
    );

    expect(lines.edges[0]?.node).toBe(line);
    expect(onlyStart.edges).toHaveLength(1);
    expect(onlyEnd.edges).toHaveLength(1);
    expect(noBounds.edges).toHaveLength(1);
    expect(noText.edges).toHaveLength(0);
    expect(builder.where).toHaveBeenCalledWith("line.text_id = :textId", {
      textId: "text-1",
    });
  });

  it("searches lines by content, within a text when given one", async () => {
    expect.hasAssertions();

    const line = Object.assign(new Line(), {
      data: "arma virumque",
      id: "line-1",
    });
    const repository = createRepositoryMock<Line>();
    const builder = stubPage(repository, [line]);
    const service = serviceOver(repository);

    await expect(service.searchLines("arma", "text-1")).resolves.toMatchObject({
      edges: [{ node: line }],
      totalCount: 1,
    });
    await expect(service.searchLines("arma")).resolves.toMatchObject({
      totalCount: 1,
    });

    expect(builder.andWhere).toHaveBeenCalledWith("line.text_id = :parentId", {
      parentId: "text-1",
    });
  });

  it("finds no lines for a blank query", async () => {
    expect.hasAssertions();

    await expect(
      serviceOver().searchLines("   ", "text-1"),
    ).resolves.toMatchObject({ edges: [], totalCount: 0 });
  });
});
