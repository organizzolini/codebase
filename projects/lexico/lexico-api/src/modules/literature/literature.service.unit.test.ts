import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Author, Line, Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PaginationService } from "../pagination/pagination.service";

import { LiteratureService } from "./literature.service";
import { LiteratureSearchService } from "./modules/literature-search/literature-search.service";

import type { AuthorsService } from "./modules/authors/authors.service";
import type { LinesService } from "./modules/lines/lines.service";
import type { TextsService } from "./modules/texts/texts.service";
import type { Connection } from "@codebase/interface";

/** A connection of exactly `nodes`. */
function connectionOf<Node>(nodes: Node[]): Connection<Node> {
  return {
    ...new PaginationService(
      new GraphqlServerService(),
    ).createEmptyConnection<Node>(),
    edges: nodes.map((node, index) => ({ cursor: String(index), node })),
    totalCount: nodes.length,
  };
}

describe(LiteratureService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LiteratureService, {
      mocks: [LiteratureSearchService],
    });

    expect(instance).toBeInstanceOf(LiteratureService);
  });

  it("aggregates the author, text, and line search hits", async () => {
    expect.hasAssertions();

    const author = Object.assign(new Author(), { id: "author-1" });
    const text = Object.assign(new Text(), { id: "text-1" });
    const line = Object.assign(new Line(), { id: "line-1" });
    const authorsService = createMock<AuthorsService>({
      searchAuthors: vi
        .fn<AuthorsService["searchAuthors"]>()
        .mockResolvedValue(connectionOf([author])),
    });
    const textsService = createMock<TextsService>({
      searchTexts: vi
        .fn<TextsService["searchTexts"]>()
        .mockResolvedValue(connectionOf([text])),
    });
    const linesService = createMock<LinesService>({
      searchLines: vi
        .fn<LinesService["searchLines"]>()
        .mockResolvedValue(connectionOf([line])),
    });
    const service = new LiteratureService(
      new LiteratureSearchService(
        authorsService,
        linesService,
        new PaginationService(new GraphqlServerService()),
        textsService,
      ),
    );

    const result = await service.searchLiterature("vir", "author-1");

    expect(result.authors.edges.map((edge) => edge.node)).toStrictEqual([
      author,
    ]);
    expect(result.texts.edges.map((edge) => edge.node)).toStrictEqual([text]);
    expect(result.lines.edges.map((edge) => edge.node)).toStrictEqual([line]);
    expect(textsService.searchTexts).toHaveBeenCalledWith("vir", "author-1");
  });

  it("finds nothing for a blank query", async () => {
    expect.hasAssertions();

    const service = new LiteratureService(
      new LiteratureSearchService(
        createMock<AuthorsService>(),
        createMock<LinesService>(),
        new PaginationService(new GraphqlServerService()),
        createMock<TextsService>(),
      ),
    );

    await expect(
      service.searchLiterature("   ", "author-1"),
    ).resolves.toMatchObject({
      authors: expect.objectContaining({ edges: [], totalCount: 0 }),
      lines: expect.objectContaining({ edges: [], totalCount: 0 }),
      texts: expect.objectContaining({ edges: [], totalCount: 0 }),
    });
  });
});
