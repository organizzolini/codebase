import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../../../testing/metrics/metric-catalog";
import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../testing/tags/tag-index";
import { FilteringService } from "../../../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterNumbersService } from "../../../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../../../filtering/modules/event-filter-values/event-filter-values.service";
import { FilterableService } from "../../../filtering/modules/filterable/filterable.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { GroupableService } from "../../../grouping/modules/groupable/groupable.service";
import { GroupingLabelsService } from "../../../grouping/modules/grouping-labels/grouping-labels.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { GroupingTreeService } from "../../../grouping/modules/grouping-tree/grouping-tree.service";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";
import { MeasureRegistryService } from "../../../metrics/modules/measures/modules/measure-registry/measure-registry.service";
import { MetricsRowsService } from "../../../metrics/modules/metrics-rows/metrics-rows.service";
import { TagsService } from "../../../tags/tags.service";
import { EventsService } from "../../events.service";
import { FilteringReadService } from "../filtering-read/filtering-read.service";
import { PaginationService } from "../pagination/pagination.service";
import { SelectionService } from "../selection/selection.service";
import { SortingOrderService } from "../sorting/modules/sorting-order/sorting-order.service";
import { SortingService } from "../sorting/sorting.service";

import { CalendarEventsService } from "./calendar-events.service";
import { CalendarEventsInputService } from "./modules/calendar-events-input/calendar-events-input.service";
import { CalendarEventsMeasureService } from "./modules/calendar-events-measure/calendar-events-measure.service";

import type { Provider } from "@nestjs/common";

/** Builds provider list for CalendarEventsService over an empty dataset. */
async function createProviders(): Promise<Provider[]> {
  const index = await createTagIndex([]);
  const catalog = createSeedCatalog();
  const measures = createMeasuresService();

  vi.spyOn(measures, "getCatalog").mockResolvedValue(catalog);

  return [
    ...TAGS_PROVIDERS,
    CalendarEventsInputService,
    CalendarEventsMeasureService,
    EventFilterValuesService,
    EventFilterNumbersService,
    EventFilterCalendarFieldsService,
    FilterableService,
    FilteringService,
    FilteringReadService,
    GroupableService,
    GroupingLabelsService,
    GroupingPeriodsService,
    GroupingTreeService,
    GroupingService,
    MeasureRegistryService,
    MetricsRowsService,
    PaginationService,
    SelectionService,
    SortingOrderService,
    SortingService,
    {
      provide: EventsService,
      useValue: {
        describeDataset: vi.fn<() => Promise<null>>().mockResolvedValue(null),
        findEvents: vi.fn<() => Promise<never[]>>().mockResolvedValue([]),
        orderEvents: vi.fn<() => never[]>().mockReturnValue([]),
        rankFacets: vi.fn<() => never[]>().mockReturnValue([]),
      },
    },
    { provide: MeasuresService, useValue: measures },
    {
      provide: TagsService,
      useValue: {
        findBlocked: vi.fn<() => Set<string>>().mockReturnValue(new Set()),
        index: vi.fn<() => Promise<typeof index>>().mockResolvedValue(index),
      },
    },
  ];
}

describe(CalendarEventsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarEventsService, {
      providers: await createProviders(),
    });

    expect(instance).toBeInstanceOf(CalendarEventsService);
  });

  it("returns an ungrouped eventPage and UTC timezone on an empty dataset", async () => {
    expect.hasAssertions();

    const { instance: service } = await buildTestingModule(
      CalendarEventsService,
      { providers: await createProviders() },
    );

    await expect(service.read({})).resolves.toStrictEqual({
      eventPage: {
        nodes: [],
        pageInfo: { count: 1, limit: 100, page: 1 },
        totalCount: 0,
      },
      groupPage: null,
      timezone: "UTC",
      values: [],
    });
  });
});
