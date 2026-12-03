import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FilteringService } from "../filtering/filtering.service";
import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { EventFilterCalendarFieldsService } from "../filtering/modules/query-building/event-filter-calendar-fields.service";
import { EventFilterParametersService } from "../filtering/modules/query-building/event-filter-parameters.service";
import { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";
import { EventFilterNumbersService } from "../filtering/modules/values/event-filter-numbers.service";
import { EventFilterValuesService } from "../filtering/modules/values/event-filter-values.service";
import { MAXIMUM_GROUP_LEVELS } from "../grouping/grouping.constants";
import { GroupingService } from "../grouping/grouping.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";

import { EventsResolver } from "./events.resolver";
import { EventsService } from "./events.service";

import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { EventsDatasetEntity } from "./events.entities";
import type { CalendarEventEntity } from "./modules/calendar-event/calendar-event.entities";

const sanitizeFilter = vi.fn<(filter: unknown) => Promise<unknown>>(
  async (filter) => {
    await Promise.resolve();

    return filter;
  },
);
const sanitizeGrouping = vi.fn<
  (levels: unknown, colorBy: unknown) => Promise<unknown>
>(async (levels, colorBy) => {
  await Promise.resolve();

  return { colorBy, levels };
});
const describeDataset = vi.fn<() => Promise<EventsDatasetEntity | null>>();
const findFacets =
  vi.fn<(...parameters: unknown[]) => Promise<EventFacetEntity[]>>();
const findEvents =
  vi.fn<(...parameters: unknown[]) => Promise<CalendarEventEntity[]>>();

describe(EventsResolver, () => {
  let resolver: EventsResolver;

  beforeAll(async () => {
    ({ instance: resolver } = await buildTestingModule(EventsResolver, {
      providers: [
        EventFilterCalendarFieldsService,
        EventFilterNumbersService,
        EventFilterParametersService,
        FilteringService,
        EventFilterValuesService,
        GroupingService,
        {
          provide: FilterableService,
          useValue: { sanitize: sanitizeFilter },
        },
        {
          provide: GroupableService,
          useValue: { sanitize: sanitizeGrouping },
        },
        {
          provide: EventsService,
          useValue: {
            describeDataset,
            findEvents,
            findFacets,
          },
        },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EventsResolver, {
      providers: [
        EventFilterCalendarFieldsService,
        EventFilterNumbersService,
        EventFilterParametersService,
        FilteringService,
        EventFilterValuesService,
        GroupingService,
        {
          provide: FilterableService,
          useValue: { sanitize: sanitizeFilter },
        },
        {
          provide: GroupableService,
          useValue: { sanitize: sanitizeGrouping },
        },
        { provide: EventsService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(EventsResolver);
  });

  it("answers the dataset query with the service's description", async () => {
    expect.hasAssertions();

    const dataset = {
      count: 2,
      end: new Date("2026-03-02T00:00:00Z"),
      start: new Date("2026-03-01T00:00:00Z"),
      timezone: "America/New_York",
    };

    describeDataset.mockResolvedValueOnce(dataset);

    await expect(resolver.dataset()).resolves.toBe(dataset);
  });

  it("answers the events query with the events in the period", async () => {
    expect.hasAssertions();

    findEvents.mockResolvedValueOnce([]);

    await expect(
      resolver.events({
        end: new Date("2026-03-02T00:00:00Z"),
        start: new Date("2026-03-01T00:00:00Z"),
      }),
    ).resolves.toStrictEqual([]);
    expect(findEvents).toHaveBeenCalledWith(
      {
        end: new Date("2026-03-02T00:00:00Z"),
        start: new Date("2026-03-01T00:00:00Z"),
      },
      null,
      { grouping: [] },
    );
  });

  it("validates the filter the events and facets queries take before the service sees it", async () => {
    expect.hasAssertions();

    const period = {
      end: new Date("2026-03-02T00:00:00Z"),
      start: new Date("2026-03-01T00:00:00Z"),
    };
    const filter = {
      combinator: EventFilterCombinator.OR,
      rules: [{ operator: "contains", path: ["text"], values: ["mars"] }],
    };
    const parsed = {
      combinator: "or",
      groups: [],
      rules: [
        {
          negated: false,
          operator: "contains",
          path: ["text"],
          values: ["mars"],
        },
      ],
    };

    findEvents.mockResolvedValue([]);
    findFacets.mockResolvedValue([]);

    await resolver.events(period, filter);
    await resolver.facets(period, filter);

    expect(findEvents).toHaveBeenLastCalledWith(period, parsed, {
      grouping: [],
    });
    expect(findFacets).toHaveBeenLastCalledWith(period, parsed);
    await expect(
      resolver.events(period, {
        combinator: "xor" as EventFilterCombinator,
      }),
    ).rejects.toThrow(/combinator/u);
  });

  it("validates the grouping the events query takes and puts the color level last", async () => {
    expect.hasAssertions();

    const period = {
      end: new Date("2026-03-02T00:00:00Z"),
      start: new Date("2026-03-01T00:00:00Z"),
    };

    findEvents.mockResolvedValue([]);

    await resolver.events(period, null, {
      colorBy: { field: "hour" },
      levels: [{ field: "year" }, { depth: 2, field: "tag:root", tags: ["a"] }],
    });

    expect(findEvents).toHaveBeenLastCalledWith(period, null, {
      grouping: [
        { field: "year", tags: [] },
        { depth: 2, field: "tag:root", tags: ["a"] },
        { field: "hour", tags: [] },
      ],
    });
    await expect(
      resolver.events(period, null, {
        levels: Array.from({ length: MAXIMUM_GROUP_LEVELS + 1 }, () => ({
          field: "year",
        })),
      }),
    ).rejects.toThrow(/too_big/u);
  });

  it("answers the facets query over the period, or over everything without one", async () => {
    expect.hasAssertions();

    const period = {
      end: new Date("2026-03-02T00:00:00Z"),
      start: new Date("2026-03-01T00:00:00Z"),
    };

    findFacets.mockResolvedValue([]);

    await expect(resolver.facets(period)).resolves.toStrictEqual([]);
    expect(findFacets).toHaveBeenLastCalledWith(period, null);

    await resolver.facets();

    expect(findFacets).toHaveBeenLastCalledWith(undefined, null);
  });
});
