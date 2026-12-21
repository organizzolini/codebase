import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Author, In } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { stubPage } from "../../../../../testing/literature/page-stubs";
import { createRepositoryMock } from "../../../../../testing/mocks";
import { PaginationService } from "../../../pagination/pagination.service";

import { AuthorsService } from "./authors.service";
import { AuthorQueriesService } from "./modules/author-queries/author-queries.service";

/** An `AuthorsService` over `repository` and a real pagination service. */
function serviceOver(
  repository = createRepositoryMock<Author>(),
): AuthorsService {
  const paginationService = new PaginationService(new GraphqlServerService());
  return new AuthorsService(
    repository,
    paginationService,
    new AuthorQueriesService(repository, paginationService),
  );
}

describe(AuthorsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AuthorsService, {
      mocks: [AuthorQueriesService, PaginationService],
      providers: [
        {
          provide: getRepositoryToken(Author),
          useValue: createRepositoryMock<Author>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(AuthorsService);
  });

  it("finds an author by id or slug without loading its texts", async () => {
    expect.hasAssertions();

    const author = Object.assign(new Author(), {
      id: "author-1",
      slug: "virgil",
    });
    const repository = createRepositoryMock<Author>();
    vi.spyOn(repository, "findOneBy").mockResolvedValue(author);
    const service = serviceOver(repository);

    await expect(service.findAuthorByLookup("author-1")).resolves.toBe(author);
    await expect(service.findAuthorByLookup(null, "virgil")).resolves.toBe(
      author,
    );
    await expect(service.findAuthorByLookup(undefined, "virgil")).resolves.toBe(
      author,
    );
    await expect(service.findAuthorByLookup(null, null)).resolves.toBeNull();
    await expect(service.findAuthorByLookup("", "")).resolves.toBeNull();

    expect(repository.findOneBy).toHaveBeenCalledWith({ id: "author-1" });
    expect(repository.findOneBy).toHaveBeenCalledWith({ slug: "virgil" });
  });

  it("lists authors and paginates them through Relay connection output", async () => {
    expect.hasAssertions();

    const author = Object.assign(new Author(), {
      id: "author-1",
      name: "Virgil",
    });
    const repository = createRepositoryMock<Author>();
    const builder = stubPage(repository, [author]);

    const result = await serviceOver(repository).listAuthorsConnection({
      first: 10,
    });

    expect(result.totalCount).toBe(1);
    expect(result.edges).toHaveLength(1);
    expect(result.edges[0]?.node).toBe(author);
    expect(builder.addSelect).toHaveBeenCalledWith("author.name", "key");
    expect(repository.findBy).toHaveBeenCalledWith({ id: In(["author-1"]) });
  });

  it("searches authors by name or slug", async () => {
    expect.hasAssertions();

    const author = Object.assign(new Author(), {
      id: "author-1",
      name: "Virgil",
    });
    const repository = createRepositoryMock<Author>();
    stubPage(repository, [author]);

    await expect(
      serviceOver(repository).searchAuthors(" Vir "),
    ).resolves.toMatchObject({ edges: [{ node: author }], totalCount: 1 });
  });

  it("finds no authors for a blank query", async () => {
    expect.hasAssertions();

    await expect(serviceOver().searchAuthors("   ")).resolves.toMatchObject({
      edges: [],
      totalCount: 0,
    });
  });
});
