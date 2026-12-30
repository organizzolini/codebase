import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { PaginationInput, QueryInput } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryFacetsResolver } from "./dictionary-facets.resolver";
import { DictionaryFacetsService } from "./dictionary-facets.service";

describe(DictionaryFacetsResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryFacetsResolver, {
      providers: [
        {
          provide: DictionaryFacetsService,
          useValue: createMock<DictionaryFacetsService>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(DictionaryFacetsResolver);
  });

  it("serves the service's page for the query", async () => {
    const page = { headings: [], pageInfo: { page: 1, size: 1, total: 0 } };
    const service = createMock<DictionaryFacetsService>({
      facet: vi.fn<DictionaryFacetsService["facet"]>().mockResolvedValue(page),
    });
    const { instance } = await buildTestingModule(DictionaryFacetsResolver, {
      providers: [{ provide: DictionaryFacetsService, useValue: service }],
    });
    const query = Object.assign(new QueryInput(), {
      pagination: Object.assign(new PaginationInput(), { page: 1, size: 1 }),
    });

    await expect(instance.dictionaryFacet(query)).resolves.toBe(page);
    expect(service.facet).toHaveBeenCalledWith(query);
  });

  it("passes the paths beside the query", async () => {
    const facetByPath = vi.fn<DictionaryFacetsService["facetByPath"]>();
    const { instance } = await buildTestingModule(DictionaryFacetsResolver, {
      providers: [
        { provide: DictionaryFacetsService, useValue: { facetByPath } },
      ],
    });
    const query = { pagination: { page: 1, size: 1 } };
    await instance.dictionaryFacetByPath(query, [["gender/neuter"]]);

    expect(facetByPath).toHaveBeenCalledWith(query, [["gender/neuter"]]);
  });
});
