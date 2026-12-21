import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { stubPage } from "../../../../../testing/literature/page-stubs";
import { createRepositoryMock } from "../../../../../testing/mocks";
import { PaginationService } from "../../../pagination/pagination.service";

import { TextQueriesService } from "./modules/text-queries/text-queries.service";
import { TextsService } from "./texts.service";

/** A `TextsService` over `repository` and a real pagination service. */
function serviceOver(repository = createRepositoryMock<Text>()): TextsService {
  const paginationService = new PaginationService(new GraphqlServerService());
  return new TextsService(
    repository,
    paginationService,
    new TextQueriesService(repository, paginationService),
  );
}

describe(TextsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TextsService, {
      mocks: [PaginationService, TextQueriesService],
      providers: [
        {
          provide: getRepositoryToken(Text),
          useValue: createRepositoryMock<Text>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(TextsService);
  });

  it("finds a text by id or slug", async () => {
    expect.hasAssertions();

    const text = Object.assign(new Text(), { id: "text-1", slug: "aeneid" });
    const repository = createRepositoryMock<Text>();
    vi.spyOn(repository, "findOne").mockResolvedValue(text);
    const service = serviceOver(repository);

    await expect(service.findTextByLookup("text-1")).resolves.toBe(text);
    await expect(service.findTextByLookup(null, "aeneid")).resolves.toBe(text);
    await expect(service.findTextByLookup(undefined, "aeneid")).resolves.toBe(
      text,
    );
    await expect(service.findTextByLookup(null, null)).resolves.toBeNull();
    await expect(service.findTextByLookup("", "")).resolves.toBeNull();
  });

  it("lists paginated texts, filtered by author and parent text", async () => {
    expect.hasAssertions();

    const text = Object.assign(new Text(), { id: "text-1", slug: "aeneid" });
    const repository = createRepositoryMock<Text>();
    const builder = stubPage(repository, [text]);
    const service = serviceOver(repository);

    await expect(
      service.listTextsConnection(undefined, undefined, { first: 5 }),
    ).resolves.toMatchObject({ edges: [{ node: text }], totalCount: 1 });

    await service.listTextsConnection("author-1", "text-0", { first: 5 });

    expect(builder.andWhere).toHaveBeenCalledWith(
      "text.author_id = :authorId",
      {
        authorId: "author-1",
      },
    );
    expect(builder.andWhere).toHaveBeenCalledWith(
      "text.parent_text_id = :parentTextId",
      { parentTextId: "text-0" },
    );
  });

  it("searches texts by title or slug, within an author when given one", async () => {
    expect.hasAssertions();

    const text = Object.assign(new Text(), { id: "text-1", title: "Aeneid" });
    const repository = createRepositoryMock<Text>();
    const builder = stubPage(repository, [text]);
    const service = serviceOver(repository);

    await expect(service.searchTexts("aen")).resolves.toMatchObject({
      edges: [{ node: text }],
      totalCount: 1,
    });

    await service.searchTexts("aen", "author-1");

    expect(builder.andWhere).toHaveBeenCalledWith(
      "text.author_id = :authorId",
      {
        authorId: "author-1",
      },
    );
  });

  it("finds no texts for a blank query", async () => {
    expect.hasAssertions();

    await expect(
      serviceOver().searchTexts("   ", "author-1"),
    ).resolves.toMatchObject({ edges: [], totalCount: 0 });
  });
});
