import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTagIndex } from "../../../testing/tag-index";
import { FilteringService } from "../filtering/filtering.service";
import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { EventFilterCalendarFieldsService } from "../filtering/modules/predicates/event-filter-calendar-fields.service";
import { EventFilterNumbersService } from "../filtering/modules/values/event-filter-numbers.service";
import { EventFilterValuesService } from "../filtering/modules/values/event-filter-values.service";
import { EventGroupLevelEntity } from "../grouping/event-group-level.entities";
import { GroupingService } from "../grouping/grouping.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { GroupingLabelsService } from "../grouping/modules/labels/grouping-labels.service";
import { GroupingTreeService } from "../grouping/modules/tree/grouping-tree.service";
import { MeasuresService } from "../measures/measures.service";
import { MetricCatalogEntity } from "../measures/modules/catalog/metric-catalog.entities";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { MetricsResolver } from "./metrics.resolver";
import { MetricsService } from "./metrics.service";
import { MetricsInputEntity } from "./modules/inputs/metrics-input.entities";
import { MetricsResultEntity } from "./modules/results/metrics-result.entities";

import type { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import type { TagIndex } from "../tags/tags.types";
import type { MetricsQuery } from "./metrics.types";

const findMetrics =
  vi.fn<(query: MetricsQuery) => Promise<MetricsResultEntity>>();
const describeCatalog = vi.fn<() => MetricCatalogEntity>();
const sanitizeFilter =
  vi.fn<
    (
      filter: EventFilterGroupEntity | null | undefined,
    ) => EventFilterGroupEntity | null | undefined
  >();
const sanitizeGrouping = vi.fn<(index: unknown, levels: unknown) => unknown>();

const RESULT: MetricsResultEntity = Object.assign(new MetricsResultEntity(), {
  groups: [],
  timezone: "UTC",
  total: [],
});

describe(MetricsResolver, () => {
  let resolver: MetricsResolver;
  let index: TagIndex;

  beforeAll(async () => {
    index = await createTagIndex([]);
    ({ instance: resolver } = await buildTestingModule(MetricsResolver, {
      providers: [
        EventFilterCalendarFieldsService,
        EventFilterNumbersService,
        EventFilterValuesService,
        FilteringService,
        GroupingLabelsService,
        GroupingTreeService,
        NaturalOrderService,
        GroupingService,
        { provide: MetricsService, useValue: { findMetrics } },
        { provide: MeasuresService, useValue: { describe: describeCatalog } },
        { provide: FilterableService, useValue: { sanitize: sanitizeFilter } },
        { provide: GroupableService, useValue: { sanitize: sanitizeGrouping } },
        {
          provide: TagsService,
          useValue: {
            index: vi.fn<() => Promise<TagIndex>>().mockResolvedValue(index),
          },
        },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MetricsResolver, {
      providers: [
        { provide: FilterableService, useValue: {} },
        { provide: FilteringService, useValue: {} },
        { provide: GroupableService, useValue: {} },
        { provide: GroupingService, useValue: {} },
        { provide: MeasuresService, useValue: {} },
        { provide: MetricsService, useValue: {} },
        { provide: TagsService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(MetricsResolver);
  });

  it("measures the filter and levels the tag flags leave", async () => {
    expect.hasAssertions();

    const input: MetricsInputEntity = Object.assign(new MetricsInputEntity(), {
      compareToPrevious: true,
      grouping: [Object.assign(new EventGroupLevelEntity(), { field: "year" })],
      metrics: ["events"],
      tagRoot: "root",
    });

    findMetrics.mockResolvedValue(RESULT);
    sanitizeFilter.mockReturnValue(null);
    sanitizeGrouping.mockReturnValue({
      colorBy: null,
      levels: [{ field: "year" }],
    });

    await expect(resolver.metrics(input)).resolves.toBe(RESULT);
    expect(sanitizeFilter).toHaveBeenCalledWith(undefined, index);
    expect(sanitizeGrouping).toHaveBeenCalledWith(index, [{ field: "year" }]);
    expect(findMetrics).toHaveBeenLastCalledWith({
      compareToPrevious: true,
      filter: null,
      grouping: [{ field: "year", tags: [] }],
      index,
      metrics: ["events"],
      tagRoot: "root",
    });
  });

  it("measures with no comparison, grouping or root unless the input names them", async () => {
    expect.hasAssertions();

    findMetrics.mockResolvedValue(RESULT);
    sanitizeFilter.mockReturnValue(null);
    sanitizeGrouping.mockReturnValue({ colorBy: null, levels: undefined });

    await resolver.metrics(
      Object.assign(new MetricsInputEntity(), { metrics: ["events"] }),
    );

    expect(findMetrics).toHaveBeenLastCalledWith({
      compareToPrevious: false,
      filter: null,
      grouping: [],
      index,
      metrics: ["events"],
      tagRoot: null,
    });
  });

  it("answers the catalog the catalog service describes", async () => {
    expect.hasAssertions();

    const catalog: MetricCatalogEntity = Object.assign(
      new MetricCatalogEntity(),
      { measures: [], metrics: [] },
    );

    describeCatalog.mockReturnValue(catalog);

    await expect(resolver.metricCatalog()).resolves.toBe(catalog);
  });
});
