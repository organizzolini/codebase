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
import { PagingService } from "../paging/paging.service";
import { SelectingService } from "../selecting/selecting.service";
import { SortingService } from "../sorting/sorting.service";

import { EventsResolver } from "./events.resolver";
import { EventsService } from "./events.service";

import type { EventGroupNodeEntity } from "../grouping/event-group-node.entities";
import type { GroupNode } from "../grouping/grouping.types";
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
const sanitizeSort = vi.fn<(levels: unknown) => Promise<unknown[]>>(
  async () => {
    await Promise.resolve();

    return [];
  },
);
const selection = { columns: ["name"], tagPaths: null };
const sanitizeSelection = vi.fn<(select: unknown) => Promise<unknown>>(
  async () => {
    await Promise.resolve();

    return selection;
  },
);
const applySelection = vi.fn<(events: unknown, chosen: unknown) => unknown>(
  (events) => events,
);
const describeDataset = vi.fn<() => Promise<EventsDatasetEntity | null>>();
const findFacets =
  vi.fn<(...parameters: unknown[]) => Promise<EventFacetEntity[]>>();
const findGroups =
  vi.fn<(...parameters: unknown[]) => Promise<EventGroupNodeEntity[]>>();
const orderEvents =
  vi.fn<(...parameters: unknown[]) => Promise<CalendarEventEntity[]>>();
const findEvents =
  vi.fn<(...parameters: unknown[]) => Promise<CalendarEventEntity[]>>();
const orderGroups = vi.fn<(...parameters: unknown[]) => Promise<GroupNode[]>>();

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
        PagingService,
        { provide: SortingService, useValue: { sanitize: sanitizeSort } },
        {
          provide: SelectingService,
          useValue: { apply: applySelection, sanitize: sanitizeSelection },
        },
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
            findGroups,
            orderEvents,
            orderGroups,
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
        PagingService,
        { provide: SortingService, useValue: { sanitize: sanitizeSort } },
        {
          provide: SelectingService,
          useValue: { apply: applySelection, sanitize: sanitizeSelection },
        },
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
        period: {
          end: new Date("2026-03-02T00:00:00Z"),
          start: new Date("2026-03-01T00:00:00Z"),
        },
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

    await resolver.events({ filter, period });
    await resolver.facets(period, filter);

    expect(findEvents).toHaveBeenLastCalledWith(period, parsed, {
      grouping: [],
    });
    expect(findFacets).toHaveBeenLastCalledWith(period, parsed);
    await expect(
      resolver.events({
        filter: { combinator: "xor" as EventFilterCombinator },
        period,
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

    await resolver.events({
      grouping: {
        colorBy: { field: "hour" },
        levels: [
          { field: "year" },
          { depth: 2, field: "tag:root", tags: ["a"] },
        ],
      },
      period,
    });

    expect(findEvents).toHaveBeenLastCalledWith(period, null, {
      grouping: [
        { field: "year", tags: [] },
        { depth: 2, field: "tag:root", tags: ["a"] },
        { field: "hour", tags: [] },
      ],
    });
    await expect(
      resolver.events({
        grouping: {
          levels: Array.from({ length: MAXIMUM_GROUP_LEVELS + 1 }, () => ({
            field: "year",
          })),
        },
        period,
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

  it("orders the events by the sort, and leaves them as read without one", async () => {
    expect.hasAssertions();

    const period = {
      end: new Date("2026-03-02T00:00:00Z"),
      start: new Date("2026-03-01T00:00:00Z"),
    };
    const levels = [{ direction: "desc", key: "name" }];
    const read = [{ id: "read" }] as CalendarEventEntity[];
    const ordered = [{ id: "ordered" }] as CalendarEventEntity[];

    findEvents.mockResolvedValue(read);
    orderEvents.mockResolvedValue(ordered);

    await expect(resolver.events({ period })).resolves.toBe(read);

    sanitizeSort.mockResolvedValueOnce(levels);

    await expect(
      resolver.events({
        period,
        sort: [{ direction: "desc", key: "name" }],
      }),
    ).resolves.toBe(ordered);
    expect(sanitizeSort).toHaveBeenLastCalledWith([
      { direction: "desc", key: "name" },
    ]);
    expect(orderEvents).toHaveBeenLastCalledWith(read, levels);
  });

  it("answers the eventGroups query with the groups of the grouping, without the color level, in the sort's order", async () => {
    expect.hasAssertions();

    const period = {
      end: new Date("2026-03-02T00:00:00Z"),
      start: new Date("2026-03-01T00:00:00Z"),
    };
    const levels = [{ direction: "asc", key: "count" }];
    const groups = [{ id: "g" }] as EventGroupNodeEntity[];

    findGroups.mockResolvedValue(groups);
    sanitizeSort.mockResolvedValueOnce(levels);

    await expect(
      resolver.eventGroups({
        grouping: {
          colorBy: { field: "hour" },
          levels: [{ field: "year" }],
        },
        period,
        sort: [{ key: "count" }],
      }),
    ).resolves.toBe(groups);
    expect(findGroups).toHaveBeenLastCalledWith(period, null, {
      grouping: [{ field: "year", tags: [] }],
      sort: levels,
    });

    await resolver.eventGroups({ period });

    expect(findGroups).toHaveBeenLastCalledWith(period, null, {
      grouping: [],
      sort: [],
    });
  });

  it("selects of each event what the select argument names, after the order", async () => {
    expect.hasAssertions();

    const period = {
      end: new Date("2026-03-02T00:00:00Z"),
      start: new Date("2026-03-01T00:00:00Z"),
    };
    const read = [{ id: "read" }] as CalendarEventEntity[];
    const selected = [{ id: "selected" }] as CalendarEventEntity[];

    findEvents.mockResolvedValue(read);
    applySelection.mockReturnValueOnce(selected);

    await expect(
      resolver.events({ period, select: { columns: ["name"], tags: [] } }),
    ).resolves.toBe(selected);
    expect(sanitizeSelection).toHaveBeenLastCalledWith({
      columns: ["name"],
      tags: [],
    });
    expect(applySelection).toHaveBeenLastCalledWith(read, selection);
  });

  it("never lets the selection change the groups: eventGroups reads the same with or without it", async () => {
    expect.hasAssertions();

    const period = {
      end: new Date("2026-03-02T00:00:00Z"),
      start: new Date("2026-03-01T00:00:00Z"),
    };
    const grouping = { levels: [{ field: "year" }] };
    const groups = [{ id: "g" }] as EventGroupNodeEntity[];

    findGroups.mockResolvedValue(groups);
    sanitizeSelection.mockClear();

    await resolver.eventGroups({ grouping, period });

    const without = findGroups.mock.lastCall;

    await resolver.eventGroups({
      grouping,
      period,
      select: { columns: ["name"], tags: [] },
    });

    expect(findGroups.mock.lastCall).toStrictEqual(without);
    expect(sanitizeSelection).not.toHaveBeenCalled();
  });

  describe("eventPage", () => {
    const period = {
      end: new Date("2026-03-02T00:00:00Z"),
      start: new Date("2026-03-01T00:00:00Z"),
    };
    const toEvent = (id: string): CalendarEventEntity =>
      ({ id }) as CalendarEventEntity;
    const toNode = (id: string, events: CalendarEventEntity[]): GroupNode => ({
      children: [],
      count: events.length,
      events,
      id,
      key: id,
      label: id,
      rank: id,
    });

    it("pages the events one by one without a grouping, selecting after the page", async () => {
      expect.hasAssertions();

      findEvents.mockResolvedValueOnce(
        ["a", "b", "c"].map((id) => toEvent(id)),
      );
      orderGroups.mockResolvedValueOnce([]);
      applySelection.mockClear();

      const result = await resolver.eventPage({
        page: { number: 2, size: 2 },
        period,
      });

      expect(result).toStrictEqual({
        events: [toEvent("c")],
        groups: [],
        page: { count: 2, number: 2, size: 2 },
        total: 3,
      });
      expect(applySelection).toHaveBeenCalledWith([toEvent("c")], selection);
    });

    it("pages the groups of the sort's order and returns the events in them", async () => {
      expect.hasAssertions();

      const a = toEvent("a");
      const b = toEvent("b");
      const c = toEvent("c");
      const levels = [{ direction: "desc", key: "name" }];

      sanitizeSort.mockResolvedValueOnce(levels);
      findEvents.mockResolvedValueOnce([a, b, c] as CalendarEventEntity[]);
      orderEvents.mockResolvedValueOnce([c, b, a] as CalendarEventEntity[]);
      orderGroups.mockResolvedValueOnce([
        toNode("y", [c]),
        toNode("x", [a, b]),
      ]);

      const result = await resolver.eventPage({
        grouping: { levels: [{ field: "year" }] },
        page: { number: 1, size: 1 },
        period,
        sort: levels,
      });

      expect(result.groups.map((group) => group.id)).toStrictEqual(["y"]);
      expect(result.events).toStrictEqual([c]);
      expect(result).toMatchObject({
        page: { count: 2, number: 1, size: 1 },
        total: 2,
      });
      expect(orderGroups).toHaveBeenLastCalledWith(
        [c, b, a],
        [{ field: "year", tags: [] }],
        levels,
      );
    });

    it("counts the events of a grouped query when the page is flat, reading no group tree", async () => {
      expect.hasAssertions();

      orderGroups.mockClear();
      findEvents.mockResolvedValueOnce(
        ["a", "b", "c"].map((id) => toEvent(id)),
      );

      const result = await resolver.eventPage({
        grouping: { levels: [{ field: "year" }] },
        page: { flat: true, number: 1, size: 2 },
        period,
      });

      expect(result.groups).toStrictEqual([]);
      expect(result.events).toStrictEqual([toEvent("a"), toEvent("b")]);
      expect(result).toMatchObject({ page: { count: 2 }, total: 3 });
      expect(orderGroups).not.toHaveBeenCalled();
    });

    it("reads the first page of a hundred when no page is named", async () => {
      expect.hasAssertions();

      findEvents.mockResolvedValueOnce([]);
      orderGroups.mockResolvedValueOnce([]);

      await expect(resolver.eventPage({ period })).resolves.toMatchObject({
        page: { count: 1, number: 1, size: 100 },
        total: 0,
      });
    });
  });
});
