import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Author } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { stubPage } from "../../../../../../../testing/literature/page-stubs";
import { createRepositoryMock } from "../../../../../../../testing/mocks";
import { PaginationService } from "../../../../../pagination/pagination.service";

import { AuthorQueriesService } from "./author-queries.service";

/** Builds an `AuthorQueriesService` over `repository`. */
function serviceOver(
  repository = createRepositoryMock<Author>(),
): AuthorQueriesService {
  return new AuthorQueriesService(
    repository,
    new PaginationService(new GraphqlServerService()),
  );
}

describe(AuthorQueriesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AuthorQueriesService, {
      mocks: [PaginationService],
      providers: [
        {
          provide: getRepositoryToken(Author),
          useValue: createRepositoryMock<Author>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(AuthorQueriesService);
  });

  it("looks up authors by id or slug and searches non-empty queries", async () => {
    expect.hasAssertions();

    const author = Object.assign(new Author(), {
      id: "author-1",
      name: "Virgil",
      slug: "virgil",
    });
    const repository = createRepositoryMock<Author>();
    vi.spyOn(repository, "findOneBy").mockResolvedValue(author);
    stubPage(repository, [author]);

    const service = serviceOver(repository);

    await expect(service.findAuthorByLookup("author-1")).resolves.toBe(author);
    await expect(service.findAuthorByLookup(null, "virgil")).resolves.toBe(
      author,
    );
    await expect(service.findAuthorByLookup()).resolves.toBeNull();
    await expect(service.searchAuthors("   ")).resolves.toMatchObject({
      edges: [],
      totalCount: 0,
    });
    await expect(service.searchAuthors("Vir")).resolves.toMatchObject({
      edges: [{ node: author }],
      totalCount: 1,
    });
  });
});
