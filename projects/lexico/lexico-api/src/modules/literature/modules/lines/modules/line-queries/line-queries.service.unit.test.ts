import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Line } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { stubPage } from "../../../../../../../testing/literature/page-stubs";
import { createRepositoryMock } from "../../../../../../../testing/mocks";
import { PaginationService } from "../../../../../pagination/pagination.service";

import { LineQueriesService } from "./line-queries.service";

/** Builds a `LineQueriesService` over `repository`. */
function serviceOver(
  repository = createRepositoryMock<Line>(),
): LineQueriesService {
  return new LineQueriesService(
    repository,
    new PaginationService(new GraphqlServerService()),
  );
}

describe(LineQueriesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LineQueriesService, {
      mocks: [PaginationService],
      providers: [
        {
          provide: getRepositoryToken(Line),
          useValue: createRepositoryMock<Line>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(LineQueriesService);
  });

  it("searches lines globally or within a text and skips blank queries", async () => {
    expect.hasAssertions();

    const line = Object.assign(new Line(), {
      data: "arma virumque",
      id: "line-1",
    });
    const repository = createRepositoryMock<Line>();
    const builder = stubPage(repository, [line]);
    const service = serviceOver(repository);

    await expect(service.searchLines("   ")).resolves.toMatchObject({
      edges: [],
      totalCount: 0,
    });
    await expect(service.searchLines("arma")).resolves.toMatchObject({
      edges: [{ node: line }],
      totalCount: 1,
    });
    await expect(service.searchLines("arma", "text-1")).resolves.toMatchObject({
      totalCount: 1,
    });
    expect(builder.andWhere).toHaveBeenCalledWith("line.text_id = :parentId", {
      parentId: "text-1",
    });
  });
});
