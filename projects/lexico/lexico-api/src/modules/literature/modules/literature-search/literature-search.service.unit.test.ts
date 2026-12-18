import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Author, Line, Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PaginationService } from "../../../pagination/pagination.service";
import { AuthorsService } from "../authors/authors.service";
import { LinesService } from "../lines/lines.service";
import { TextsService } from "../texts/texts.service";

import { LiteratureSearchService } from "./literature-search.service";

import type { Connection } from "@codebase/interface";

/** Builds a single-page connection containing `nodes`. */
function connectionOf<Node>(nodes: Node[]): Connection<Node> {
  return {
    ...new PaginationService(
      new GraphqlServerService(),
    ).createEmptyConnection<Node>(),
    edges: nodes.map((node, index) => ({ cursor: String(index), node })),
    totalCount: nodes.length,
  };
}

describe(LiteratureSearchService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LiteratureSearchService, {
      mocks: [AuthorsService, LinesService, PaginationService, TextsService],
    });

    expect(instance).toBeInstanceOf(LiteratureSearchService);
  });

  it("aggregates author, text, and line search hits and skips blank queries", async () => {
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
    const service = new LiteratureSearchService(
      authorsService,
      linesService,
      new PaginationService(new GraphqlServerService()),
      textsService,
    );

    await expect(
      service.searchLiterature("   ", "author-1"),
    ).resolves.toMatchObject({
      authors: { edges: [], totalCount: 0 },
      lines: { edges: [], totalCount: 0 },
      texts: { edges: [], totalCount: 0 },
    });

    const result = await service.searchLiterature("vir", "author-1");

    expect(result.authors.edges.map((edge) => edge.node)).toStrictEqual([
      author,
    ]);
    expect(result.texts.edges.map((edge) => edge.node)).toStrictEqual([text]);
    expect(result.lines.edges.map((edge) => edge.node)).toStrictEqual([line]);
  });
});
