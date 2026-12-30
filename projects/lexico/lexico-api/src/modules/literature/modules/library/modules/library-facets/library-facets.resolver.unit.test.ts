import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LibraryFacetsResolver } from "./library-facets.resolver";
import { LibraryFacetsService } from "./library-facets.service";

describe(LibraryFacetsResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryFacetsResolver, {
      providers: [
        {
          provide: LibraryFacetsService,
          useValue: createMock<LibraryFacetsService>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(LibraryFacetsResolver);
  });

  it.each([
    [["works"], ["works"]],
    [null, []],
    [undefined, []],
  ])("serves the service's page with the metrics %j", async (sent, read) => {
    expect.hasAssertions();

    const page = { headings: [], pageInfo: { page: 1, size: 1, total: 0 } };
    const facet = vi.fn<LibraryFacetsService["facet"]>();
    facet.mockResolvedValue(page);
    const { instance } = await buildTestingModule(LibraryFacetsResolver, {
      providers: [
        {
          provide: LibraryFacetsService,
          useValue: createMock<LibraryFacetsService>({ facet }),
        },
      ],
    });
    const query = { pagination: { page: 1, size: 1 } };

    await expect(instance.libraryFacet(query, sent)).resolves.toBe(page);
    expect(facet).toHaveBeenCalledWith(query, read);
  });

  it.each([
    [["works"], ["works"]],
    [undefined, []],
  ])("passes the paths beside the query and metrics %j", async (sent, read) => {
    expect.hasAssertions();

    const facetByPath = vi.fn<LibraryFacetsService["facetByPath"]>();
    const { instance } = await buildTestingModule(LibraryFacetsResolver, {
      providers: [{ provide: LibraryFacetsService, useValue: { facetByPath } }],
    });
    const query = { pagination: { page: 1, size: 1 } };
    await instance.libraryFacetByPath(query, [["author/ovid"]], sent);

    expect(facetByPath).toHaveBeenCalledWith(query, [["author/ovid"]], read);
  });
});
