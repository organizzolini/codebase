import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesResolver } from "./attributes.resolver";
import { AttributesService } from "./attributes.service";

import type {
  CatalogEntity,
  EnumerransAttributesEntity,
} from "./attributes.entities";
import type { GraphQLData } from "@codebase/interface";

describe(AttributesResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributesResolver, {
      providers: [{ provide: AttributesService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(AttributesResolver);
  });

  it("answers what the service finds", async () => {
    const found: GraphQLData<EnumerransAttributesEntity> = {
      attributes: [],
      limits: { filterNodes: 1, groupingFilters: 1 },
      measures: [],
      metrics: [],
      oeis: [],
      views: [],
    };
    const findAll = vi
      .fn<AttributesService["findAll"]>()
      .mockResolvedValue(found);
    const { instance } = await buildTestingModule(AttributesResolver, {
      providers: [{ provide: AttributesService, useValue: { findAll } }],
    });

    await expect(instance.attributes()).resolves.toBe(found);
  });

  it("serves the service's catalog", async () => {
    const catalog: GraphQLData<CatalogEntity> = {
      attributes: [],
      fields: [],
      groups: [],
      limits: { filterNodes: 1, groupingFilters: 1 },
      measures: [],
      metrics: [],
      oeis: [],
      tags: [],
      views: [],
    };
    const { instance } = await buildTestingModule(AttributesResolver, {
      providers: [
        {
          provide: AttributesService,
          useValue: {
            catalog: vi.fn<() => GraphQLData<CatalogEntity>>(() => catalog),
          },
        },
      ],
    });

    expect(instance.catalog()).toBe(catalog);
  });
});
