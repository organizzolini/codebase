import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MetricsResolver } from "./metrics.resolver";
import { MeasuresService } from "./modules/measures/measures.service";

import type { MetricCatalogEntity } from "./modules/measures/modules/catalog-builder/metric-catalog.entities";
import type { GraphQLData } from "@codebase/interface";

const describeCatalog = vi.fn<() => MetricCatalogEntity>();

describe(MetricsResolver, () => {
  let resolver: MetricsResolver;

  beforeAll(async () => {
    ({ instance: resolver } = await buildTestingModule(MetricsResolver, {
      providers: [
        { provide: MeasuresService, useValue: { describe: describeCatalog } },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MetricsResolver, {
      providers: [{ provide: MeasuresService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(MetricsResolver);
  });

  it("answers the catalog the catalog service describes", async () => {
    expect.hasAssertions();

    const catalog: GraphQLData<MetricCatalogEntity> = {
      measures: [],
      metrics: [],
    };

    describeCatalog.mockReturnValue(catalog);

    await expect(resolver.metricCatalog()).resolves.toBe(catalog);
  });
});
