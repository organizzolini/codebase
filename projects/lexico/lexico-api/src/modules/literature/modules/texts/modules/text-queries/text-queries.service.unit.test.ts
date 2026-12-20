import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { stubPage } from "../../../../../../../testing/literature/page-stubs";
import { createRepositoryMock } from "../../../../../../../testing/mocks";
import { PaginationService } from "../../../../../pagination/pagination.service";

import { TextQueriesService } from "./text-queries.service";

/** Builds a `TextQueriesService` over `repository`. */
function serviceOver(
  repository = createRepositoryMock<Text>(),
): TextQueriesService {
  return new TextQueriesService(
    repository,
    new PaginationService(new GraphqlServerService()),
  );
}

describe(TextQueriesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TextQueriesService, {
      mocks: [PaginationService],
      providers: [
        {
          provide: getRepositoryToken(Text),
          useValue: createRepositoryMock<Text>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(TextQueriesService);
  });

  it("looks up texts by id or slug and searches texts with optional author filter", async () => {
    expect.hasAssertions();

    const text = Object.assign(new Text(), {
      id: "text-1",
      slug: "aeneid",
      title: "Aeneid",
    });
    const repository = createRepositoryMock<Text>();
    vi.spyOn(repository, "findOne").mockResolvedValue(text);
    const builder = stubPage(repository, [text]);
    const service = serviceOver(repository);

    await expect(service.findTextByLookup("text-1")).resolves.toBe(text);
    await expect(service.findTextByLookup(null, "aeneid")).resolves.toBe(text);
    await expect(service.findTextByLookup()).resolves.toBeNull();
    await expect(service.searchTexts("   ")).resolves.toMatchObject({
      edges: [],
      totalCount: 0,
    });
    await expect(service.searchTexts("aen", "author-1")).resolves.toMatchObject(
      {
        edges: [{ node: text }],
        totalCount: 1,
      },
    );
    expect(builder.andWhere).toHaveBeenCalledWith(
      "text.author_id = :authorId",
      { authorId: "author-1" },
    );
  });
});
