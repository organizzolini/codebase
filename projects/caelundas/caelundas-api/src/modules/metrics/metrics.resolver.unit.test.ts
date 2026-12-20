import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTagIndex } from "../../../testing/tags/tag-index";

import { MetricsResolver } from "./metrics.resolver";
import { MeasuresService } from "./modules/measures/measures.service";
import { MetricsReadService } from "./modules/metrics-read/metrics-read.service";

import type { MetricsInputEntity } from "./metrics.entities";
import type { MetricCatalogEntity } from "./modules/measures/modules/catalog-builder/catalog-builder.entities";
import type {
  MeasuredMetrics,
  MetricsQuery,
} from "./modules/metrics-read/metrics-read.types";
import type { GraphQLData } from "@codebase/interface";

const findMetrics = vi.fn<(query: MetricsQuery) => Promise<MeasuredMetrics>>();
const toQuery =
  vi.fn<(input: GraphQLData<MetricsInputEntity>) => Promise<MetricsQuery>>();
const describeCatalog = vi.fn<() => MetricCatalogEntity>();

const RESULT: MeasuredMetrics = {
  groups: [],
  timezone: "UTC",
  total: [],
};

describe(MetricsResolver, () => {
  let resolver: MetricsResolver;

  beforeAll(async () => {
    ({ instance: resolver } = await buildTestingModule(MetricsResolver, {
      providers: [
        { provide: MetricsReadService, useValue: { findMetrics, toQuery } },
        { provide: MeasuresService, useValue: { describe: describeCatalog } },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MetricsResolver, {
      providers: [
        { provide: MeasuresService, useValue: {} },
        { provide: MetricsReadService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(MetricsResolver);
  });

  it("measures the query the service makes of the input", async () => {
    expect.hasAssertions();

    const input: GraphQLData<MetricsInputEntity> = { metrics: ["events"] };
    const query: MetricsQuery = {
      compareToPrevious: false,
      filter: null,
      grouping: [],
      index: await createTagIndex([]),
      metrics: ["events"],
      tagRoot: null,
    };

    toQuery.mockResolvedValue(query);
    findMetrics.mockResolvedValue(RESULT);

    await expect(resolver.metrics(input)).resolves.toBe(RESULT);
    expect(toQuery).toHaveBeenCalledWith(input);
    expect(findMetrics).toHaveBeenLastCalledWith(query);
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
