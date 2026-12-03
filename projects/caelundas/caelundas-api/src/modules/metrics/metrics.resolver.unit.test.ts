import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { MeasuresService } from "../measures/measures.service";

import { MetricsResolver } from "./metrics.resolver";
import { MetricsService } from "./metrics.service";

import type { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import type { EventGroupLevelEntity } from "../grouping/event-group-level.entities";
import type { EventMetricCatalogEntity } from "../measures/modules/catalog/event-metrics-catalog.entities";
import type { EventMetricsInputEntity } from "./modules/inputs/event-metrics-input.entities";
import type { EventMetricsResultEntity } from "./modules/results/event-metrics-result.entities";

const findMetrics =
  vi.fn<
    (input: EventMetricsInputEntity) => Promise<EventMetricsResultEntity>
  >();
const describeCatalog = vi.fn<() => Promise<EventMetricCatalogEntity>>();
const sanitizeFilter =
  vi.fn<
    (
      filter: EventFilterGroupEntity | null | undefined,
    ) => Promise<EventFilterGroupEntity | null | undefined>
  >();
const sanitizeGrouping = vi.fn<
  (levels: EventGroupLevelEntity[] | null | undefined) => Promise<{
    colorBy: EventGroupLevelEntity | null;
    levels: EventGroupLevelEntity[] | null | undefined;
  }>
>();

describe(MetricsResolver, () => {
  let resolver: MetricsResolver;

  beforeAll(async () => {
    ({ instance: resolver } = await buildTestingModule(MetricsResolver, {
      providers: [
        { provide: MetricsService, useValue: { findMetrics } },
        {
          provide: MeasuresService,
          useValue: { describe: describeCatalog },
        },
        {
          provide: FilterableService,
          useValue: { sanitize: sanitizeFilter },
        },
        {
          provide: GroupableService,
          useValue: { sanitize: sanitizeGrouping },
        },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MetricsResolver, {
      providers: [
        { provide: MetricsService, useValue: { findMetrics } },
        { provide: MeasuresService, useValue: { describe: describeCatalog } },
        {
          provide: FilterableService,
          useValue: { sanitize: sanitizeFilter },
        },
        {
          provide: GroupableService,
          useValue: { sanitize: sanitizeGrouping },
        },
      ],
    });

    expect(instance).toBeInstanceOf(MetricsResolver);
  });

  it("answers the metrics service's result for the input", async () => {
    expect.hasAssertions();

    const input: EventMetricsInputEntity = {
      metrics: ["events"],
      period: { end: "2026-04-01", start: "2026-03-01" },
    };
    const result: EventMetricsResultEntity = {
      groups: [],
      timezone: "UTC",
      total: [],
    };

    findMetrics.mockResolvedValue(result);
    sanitizeFilter.mockResolvedValue(undefined);
    sanitizeGrouping.mockResolvedValue({ colorBy: null, levels: undefined });

    await expect(resolver.eventMetrics(input)).resolves.toBe(result);
    expect(findMetrics).toHaveBeenCalledWith(input);
  });

  it("measures with the filter and levels the tag flags leave", async () => {
    expect.hasAssertions();

    const input: EventMetricsInputEntity = {
      grouping: [],
      metrics: ["events"],
      period: { end: "2026-04-01", start: "2026-03-01" },
    };

    findMetrics.mockResolvedValue({ groups: [], timezone: "UTC", total: [] });
    sanitizeFilter.mockResolvedValue(null);
    sanitizeGrouping.mockResolvedValue({ colorBy: null, levels: [] });

    await resolver.eventMetrics(input);

    expect(sanitizeFilter).toHaveBeenCalledWith(undefined);
    expect(sanitizeGrouping).toHaveBeenCalledWith([]);
    expect(findMetrics).toHaveBeenLastCalledWith(input);
    expect(input.filter).toBeNull();
    expect(input.grouping).toStrictEqual([]);
  });

  it("answers the catalog the catalog service describes", async () => {
    expect.hasAssertions();

    const catalog: EventMetricCatalogEntity = { measures: [], metrics: [] };

    describeCatalog.mockResolvedValue(catalog);

    await expect(resolver.eventMetricCatalog()).resolves.toBe(catalog);
  });
});
