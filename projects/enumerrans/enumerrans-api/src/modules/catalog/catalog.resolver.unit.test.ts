import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CatalogResolver } from "./catalog.resolver";
import { CatalogService } from "./catalog.service";

import type { CatalogEntity } from "./catalog.entities";
import type { GraphQLData } from "@codebase/interface";

describe(CatalogResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CatalogResolver, {
      providers: [{ provide: CatalogService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(CatalogResolver);
  });

  it("serves the service's catalog", async () => {
    const catalog: GraphQLData<CatalogEntity> = {
      attributes: [],
      fields: [],
      groups: [],
      limits: {
        filterNodes: 1,
        groupingFilters: 1,
        groupingLevels: 1,
        selectingAttributes: 1,
        sortingLevels: 1,
      },
      measures: [],
      metrics: [],
      oeis: [],
      tags: [],
      views: [],
    };
    const { instance } = await buildTestingModule(CatalogResolver, {
      providers: [
        {
          provide: CatalogService,
          useValue: {
            catalog: vi.fn<() => GraphQLData<CatalogEntity>>(() => catalog),
          },
        },
      ],
    });

    expect(instance.catalog()).toBe(catalog);
  });
});
