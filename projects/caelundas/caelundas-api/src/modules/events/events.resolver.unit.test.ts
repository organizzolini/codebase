import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../testing/event-record";
import { createTagIndex } from "../../../testing/tag-index";
import { FilteringService } from "../filtering/filtering.service";
import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { EventFilterCalendarFieldsService } from "../filtering/modules/predicates/event-filter-calendar-fields.service";
import { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";
import { EventFilterNumbersService } from "../filtering/modules/values/event-filter-numbers.service";
import { EventFilterValuesService } from "../filtering/modules/values/event-filter-values.service";
import { MAXIMUM_GROUP_LEVELS } from "../grouping/grouping.constants";
import { GroupingService } from "../grouping/grouping.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { GroupingLabelsService } from "../grouping/modules/labels/grouping-labels.service";
import { GroupingTreeService } from "../grouping/modules/tree/grouping-tree.service";
import { PagingService } from "../paging/paging.service";
import { SelectingService } from "../selecting/selecting.service";
import { SortingService } from "../sorting/sorting.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { EventsResolver } from "./events.resolver";
import { EventsService } from "./events.service";

import type { EventGroupNodeEntity } from "../grouping/event-group-node.entities";
import type { GroupNode } from "../grouping/grouping.types";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../tags/tags.types";
import type { EventsDatasetEntity } from "./events.entities";
import type { EventRecord } from "./events.types";

const sanitizeFilter = vi.fn<(filter: unknown, index: unknown) => unknown>(
  (filter) => filter,
);
const sanitizeGrouping = vi.fn<
  (index: unknown, levels: unknown, colorBy: unknown) => unknown
>((_index, levels, colorBy) => ({ colorBy, levels }));
const sanitizeSort = vi.fn<(levels: unknown, index: unknown) => unknown[]>(
  () => [],
);
const selection = { columns: ["name"], tagPaths: null };
const sanitizeSelection = vi.fn<(select: unknown, index: unknown) => unknown>(
  () => selection,
);
const applySelection = vi.fn<(events: unknown, chosen: unknown) => unknown>(
  (events) => events,
);
const describeDataset = vi.fn<() => Promise<EventsDatasetEntity | null>>();
const findFacets =
  vi.fn<(...parameters: unknown[]) => Promise<EventFacetEntity[]>>();
const findGroups =
  vi.fn<(...parameters: unknown[]) => Promise<EventGroupNodeEntity[]>>();
const orderEvents = vi.fn<(...parameters: unknown[]) => EventRecord[]>();
const findEvents =
  vi.fn<(...parameters: unknown[]) => Promise<EventRecord[]>>();
const orderGroups = vi.fn<(...parameters: unknown[]) => GroupNode[]>();

const PERIOD = {
  end: new Date("2026-03-02T00:00:00Z"),
  start: new Date("2026-03-01T00:00:00Z"),
};
const RANGE = { dates: null, period: PERIOD };

describe(EventsResolver, () => {
  let resolver: EventsResolver;
  let index: TagIndex;

  beforeAll(async () => {
    index = await createTagIndex([]);
    ({ instance: resolver } = await buildTestingModule(EventsResolver, {
      providers: [
        EventFilterCalendarFieldsService,
        EventFilterNumbersService,
        FilteringService,
        EventFilterValuesService,
        GroupingLabelsService,
        GroupingTreeService,
        NaturalOrderService,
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
          provide: TagsService,
          useValue: {
            index: vi.fn<() => Promise<TagIndex>>().mockResolvedValue(index),
          },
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
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventsResolver, {
      providers: [
        { provide: EventsService, useValue: {} },
        { provide: FilterableService, useValue: {} },
        { provide: FilteringService, useValue: {} },
        { provide: GroupableService, useValue: {} },
        { provide: GroupingService, useValue: {} },
        { provide: PagingService, useValue: {} },
        { provide: SelectingService, useValue: {} },
        { provide: SortingService, useValue: {} },
        { provide: TagsService, useValue: {} },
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

    await expect(resolver.events({ period: PERIOD })).resolves.toStrictEqual(
      [],
    );
    expect(findEvents).toHaveBeenCalledWith(RANGE, null, {
      grouping: [],
      index,
    });
  });

  it("asks for a date rule or a period on the queries that list events", async () => {
    expect.hasAssertions();

    await expect(resolver.events({})).rejects.toThrow(/date filter/u);
    await expect(resolver.eventGroups({})).rejects.toThrow(/date filter/u);
    await expect(resolver.eventPage({})).rejects.toThrow(/date filter/u);
  });

  it("reads the range from the date rule of the filter", async () => {
    expect.hasAssertions();

    findEvents.mockResolvedValue([]);

    await resolver.events({
      filter: {
        combinator: EventFilterCombinator.AND,
        rules: [
          {
            operator: "between",
            path: ["date"],
            values: ["2026-03-01", "2026-03-09"],
          },
        ],
      },
    });

    expect(findEvents.mock.lastCall?.[0]).toStrictEqual({
      dates: ["2026-03-01", "2026-03-09"],
      period: undefined,
    });
  });

  it("validates the filter the events and facets queries take before the service sees it", async () => {
    expect.hasAssertions();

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

    await resolver.events({ filter, period: PERIOD });
    await resolver.facets(PERIOD, filter);

    expect(findEvents).toHaveBeenLastCalledWith(RANGE, parsed, {
      grouping: [],
      index,
    });
    expect(findFacets).toHaveBeenLastCalledWith(RANGE, parsed, index);
    await expect(
      resolver.events({
        filter: { combinator: "xor" as EventFilterCombinator },
        period: PERIOD,
      }),
    ).rejects.toThrow(/combinator/u);
  });

  it("validates the grouping the events query takes and puts the color level last", async () => {
    expect.hasAssertions();

    findEvents.mockResolvedValue([]);

    await resolver.events({
      grouping: {
        colorBy: { field: "hour" },
        levels: [
          { field: "year" },
          { depth: 2, field: "tag:root", tags: ["a"] },
        ],
      },
      period: PERIOD,
    });

    expect(findEvents).toHaveBeenLastCalledWith(RANGE, null, {
      grouping: [
        { field: "year", tags: [] },
        { depth: 2, field: "tag:root", tags: ["a"] },
        { field: "hour", tags: [] },
      ],
      index,
    });
    await expect(
      resolver.events({
        grouping: {
          levels: Array.from({ length: MAXIMUM_GROUP_LEVELS + 1 }, () => ({
            field: "year",
          })),
        },
        period: PERIOD,
      }),
    ).rejects.toThrow(/too_big/u);
  });

  it("answers the facets query over the period, or over everything without one", async () => {
    expect.hasAssertions();

    findFacets.mockResolvedValue([]);

    await expect(resolver.facets(PERIOD)).resolves.toStrictEqual([]);
    expect(findFacets).toHaveBeenLastCalledWith(RANGE, null, index);

    await resolver.facets();

    expect(findFacets).toHaveBeenLastCalledWith(
      { dates: null, period: undefined },
      null,
      index,
    );
  });

  it("orders the events by the sort, and leaves them as read without one", async () => {
    expect.hasAssertions();

    const levels = [{ direction: "desc", key: "name" }];
    const read = [createEventRecord({ id: "read" })];
    const ordered = [createEventRecord({ id: "ordered" })];

    findEvents.mockResolvedValue(read);
    orderEvents.mockReturnValue(ordered);

    await expect(resolver.events({ period: PERIOD })).resolves.toBe(read);

    sanitizeSort.mockReturnValueOnce(levels);

    await expect(
      resolver.events({
        period: PERIOD,
        sort: [{ direction: "desc", key: "name" }],
      }),
    ).resolves.toBe(ordered);
    expect(sanitizeSort).toHaveBeenLastCalledWith(
      [{ direction: "desc", key: "name" }],
      index,
    );
    expect(orderEvents).toHaveBeenLastCalledWith(read, levels, index);
  });

  it("answers the eventGroups query with the groups of the grouping, without the color level, in the sort's order", async () => {
    expect.hasAssertions();

    const levels = [{ direction: "asc", key: "count" }];
    const groups = [{ id: "g" }] as EventGroupNodeEntity[];

    findGroups.mockResolvedValue(groups);
    sanitizeSort.mockReturnValueOnce(levels);

    await expect(
      resolver.eventGroups({
        grouping: {
          colorBy: { field: "hour" },
          levels: [{ field: "year" }],
        },
        period: PERIOD,
        sort: [{ key: "count" }],
      }),
    ).resolves.toBe(groups);
    expect(findGroups).toHaveBeenLastCalledWith(RANGE, null, {
      grouping: [{ field: "year", tags: [] }],
      index,
      sort: levels,
    });

    await resolver.eventGroups({ period: PERIOD });

    expect(findGroups).toHaveBeenLastCalledWith(RANGE, null, {
      grouping: [],
      index,
      sort: [],
    });
  });

  it("selects of each event what the select argument names, after the order", async () => {
    expect.hasAssertions();

    const read = [createEventRecord({ id: "read" })];
    const selected = [createEventRecord({ id: "selected" })];

    findEvents.mockResolvedValue(read);
    applySelection.mockReturnValueOnce(selected);

    await expect(
      resolver.events({
        period: PERIOD,
        select: { columns: ["name"], tags: [] },
      }),
    ).resolves.toBe(selected);
    expect(sanitizeSelection).toHaveBeenLastCalledWith(
      { columns: ["name"], tags: [] },
      index,
    );
    expect(applySelection).toHaveBeenLastCalledWith(read, selection);
  });

  it("never lets the selection change the groups: eventGroups reads the same with or without it", async () => {
    expect.hasAssertions();

    const grouping = { levels: [{ field: "year" }] };
    const groups = [{ id: "g" }] as EventGroupNodeEntity[];

    findGroups.mockResolvedValue(groups);
    sanitizeSelection.mockClear();

    await resolver.eventGroups({ grouping, period: PERIOD });

    const without = findGroups.mock.lastCall;

    await resolver.eventGroups({
      grouping,
      period: PERIOD,
      select: { columns: ["name"], tags: [] },
    });

    expect(findGroups.mock.lastCall).toStrictEqual(without);
    expect(sanitizeSelection).not.toHaveBeenCalled();
  });

  describe("eventPage", () => {
    const toEvent = (id: string): EventRecord => createEventRecord({ id });
    const toNode = (id: string, events: EventRecord[]): GroupNode => ({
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
      orderGroups.mockReturnValueOnce([]);
      applySelection.mockClear();

      const result = await resolver.eventPage({
        page: { number: 2, size: 2 },
        period: PERIOD,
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

      sanitizeSort.mockReturnValueOnce(levels);
      findEvents.mockResolvedValueOnce([a, b, c]);
      orderEvents.mockReturnValueOnce([c, b, a]);
      orderGroups.mockReturnValueOnce([toNode("y", [c]), toNode("x", [a, b])]);

      const result = await resolver.eventPage({
        grouping: { levels: [{ field: "year" }] },
        page: { number: 1, size: 1 },
        period: PERIOD,
        sort: levels,
      });

      expect(result.groups.map((group) => group.id)).toStrictEqual(["y"]);
      expect(result.events).toStrictEqual([c]);
      expect(result).toMatchObject({
        page: { count: 2, number: 1, size: 1 },
        total: 2,
      });
      expect(orderGroups).toHaveBeenLastCalledWith([c, b, a], levels, {
        grouping: [{ field: "year", tags: [] }],
        index,
      });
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
        period: PERIOD,
      });

      expect(result.groups).toStrictEqual([]);
      expect(result.events).toStrictEqual([toEvent("a"), toEvent("b")]);
      expect(result).toMatchObject({ page: { count: 2 }, total: 3 });
      expect(orderGroups).not.toHaveBeenCalled();
    });

    it("reads the first page of a hundred when no page is named", async () => {
      expect.hasAssertions();

      findEvents.mockResolvedValueOnce([]);
      orderGroups.mockReturnValueOnce([]);

      await expect(
        resolver.eventPage({ period: PERIOD }),
      ).resolves.toMatchObject({
        page: { count: 1, number: 1, size: 100 },
        total: 0,
      });
    });
  });
});
