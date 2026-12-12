import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { Author } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createLibraryQuery } from "../../../../../testing/mappers";

import { LIBRARY_WORKS_PAGE_SIZE } from "./library.constants";
import { LibraryResolver } from "./library.resolver";
import { LibraryService } from "./library.service";
import { LibraryArguments } from "./modules/filtering/library-arguments.entities";
import { LibraryWorksArguments } from "./modules/filtering/library-works-arguments.entities";
import { LibraryQueryService } from "./modules/query/library-query.service";

import type { LibraryPageRecord } from "./library.types";

describe(LibraryResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryResolver, {
      mocks: [LibraryService],
      providers: [
        { provide: LibraryQueryService, useValue: createLibraryQuery() },
      ],
    });

    expect(instance).toBeInstanceOf(LibraryResolver);
  });

  it("validates the arguments and maps the page the service returns", async () => {
    expect.hasAssertions();

    const author = Object.assign(new Author(), {
      id: "author-1",
      name: "Vergil",
      slug: "vergil",
    });
    const page: LibraryPageRecord = {
      authors: [{ author, matches: [], workCount: 0, works: [] }],
      pageCount: 3,
      totalCount: 5,
    };
    const service = createMock<LibraryService>({
      listLibraryPage: vi
        .fn<LibraryService["listLibraryPage"]>()
        .mockResolvedValue(page),
    });
    const { instance } = await buildTestingModule(LibraryResolver, {
      providers: [
        { provide: LibraryService, useValue: service },
        { provide: LibraryQueryService, useValue: createLibraryQuery() },
      ],
    });

    const result = await instance.library(
      Object.assign(new LibraryArguments(), {
        page: 2,
        pageSize: 10,
        search: "  vergil ",
      }),
    );

    expect(service.listLibraryPage).toHaveBeenCalledWith(
      expect.objectContaining({ page: 2, pageSize: 10, search: "vergil" }),
    );
    expect(result.totalCount).toBe(5);
    expect(result.pageCount).toBe(3);
    expect(result.authors[0]?.author.name).toBe("Vergil");
  });

  it("rejects invalid arguments before reaching the service", async () => {
    expect.hasAssertions();

    const service = createMock<LibraryService>();
    const { instance } = await buildTestingModule(LibraryResolver, {
      providers: [
        { provide: LibraryService, useValue: service },
        { provide: LibraryQueryService, useValue: createLibraryQuery() },
      ],
    });

    await expect(
      instance.library(Object.assign(new LibraryArguments(), { page: 0 })),
    ).rejects.toThrow("Too small");
    expect(service.listLibraryPage).not.toHaveBeenCalled();
  });

  it("returns the facets the service lists", async () => {
    expect.hasAssertions();

    const facets = {
      inscriptionTypes: [{ count: 2, value: "altar" }],
      materials: [],
      provinces: [{ count: 1, value: "Dacia" }],
    };
    const service = createMock<LibraryService>({
      listLibraryFacets: vi
        .fn<LibraryService["listLibraryFacets"]>()
        .mockResolvedValue(facets),
    });
    const { instance } = await buildTestingModule(LibraryResolver, {
      providers: [
        { provide: LibraryService, useValue: service },
        { provide: LibraryQueryService, useValue: createLibraryQuery() },
      ],
    });

    await expect(instance.libraryFacets()).resolves.toMatchObject(facets);
  });

  it("pages an author's works at a size the arguments accept by default", async () => {
    expect.hasAssertions();

    const service = createMock<LibraryService>({
      listLibraryWorks: vi
        .fn<LibraryService["listLibraryWorks"]>()
        .mockResolvedValue({ pageCount: 0, texts: [], totalCount: 0 }),
    });
    const { instance } = await buildTestingModule(LibraryResolver, {
      providers: [
        { provide: LibraryService, useValue: service },
        { provide: LibraryQueryService, useValue: createLibraryQuery() },
      ],
    });

    await instance.libraryWorks(
      Object.assign(new LibraryWorksArguments(), { authorId: "author-1" }),
    );
    await instance.libraryWorks(
      Object.assign(new LibraryWorksArguments(), {
        authorId: "author-1",
        pageSize: 10,
      }),
    );

    expect(service.listLibraryWorks).toHaveBeenNthCalledWith(
      1,
      "author-1",
      expect.objectContaining({ pageSize: LIBRARY_WORKS_PAGE_SIZE }),
    );
    expect(service.listLibraryWorks).toHaveBeenNthCalledWith(
      2,
      "author-1",
      expect.objectContaining({ pageSize: 10 }),
    );
  });
});
