import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../testing/event-record";
import { createTagIndex } from "../../../testing/tag-index";
import { FilteringService } from "../filtering/filtering.service";
import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { EventFilterCalendarFieldsService } from "../filtering/modules/predicates/event-filter-calendar-fields.service";
import { FilteringReadService } from "../filtering/modules/read/filtering-read.service";
import { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";
import { FilterOperator } from "../filtering/modules/rules/event-filter-rule.entities";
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
import { EventsReadService } from "./modules/events-read/events-read.service";

import type { EventGroupNodeEntity } from "../grouping/event-group-node.entities";
import type { GroupNode } from "../grouping/grouping.types";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../tags/tags.types";
import type { EventsDatasetEntity } from "./events.entities";
import type { EventRecord } from "./events.types";
import type { GraphQLData } from "@codebase/interface";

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
const describeDataset =
  vi.fn<() => Promise<GraphQLData<EventsDatasetEntity> | null>>();
const findFacets =
  vi.fn<
    (...parameters: unknown[]) => Promise<GraphQLData<EventFacetEntity>[]>
  >();
const findGroups =
  vi.fn<
    (...parameters: unknown[]) => Promise<GraphQLData<EventGroupNodeEntity>[]>
  >();
const orderEvents = vi.fn<(...parameters: unknown[]) => EventRecord[]>();
const findEvents =
  vi.fn<(...parameters: unknown[]) => Promise<EventRecord[]>>();
const orderGroups = vi.fn<(...parameters: unknown[]) => GroupNode[]>();
const readOrdered = vi.fn<
  (...parameters: unknown[]) => Promise<{
    events: EventRecord[];
    groups: GroupNode[];
  }>
>();

const DATES: [string, string] = ["2026-03-01", "2026-03-02"];
const DATE_FILTER = {
  combinator: EventFilterCombinator.AND,
  rules: [
    { filterOperator: FilterOperator.BETWEEN, path: ["date"], values: DATES },
  ],
};
const PARSED_DATE_FILTER = {
  combinator: "and",
  groups: [],
  rules: [
    { negated: false, operator: "between", path: ["date"], values: DATES },
  ],
};
const RANGE = { dates: DATES };

describe(EventsResolver, () => {
  let resolver: EventsResolver;
  let index: TagIndex;

  beforeAll(async () => {
    index = await createTagIndex([]);
    ({ instance: resolver } = await buildTestingModule(EventsResolver, {
      providers: [
        EventsReadService,
        EventFilterCalendarFieldsService,
        EventFilterNumbersService,
        FilteringService,
        FilteringReadService,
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
            readOrdered,
          },
        },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventsResolver, {
      providers: [
        { provide: EventsReadService, useValue: {} },
        { provide: EventsService, useValue: {} },
        { provide: FilteringReadService, useValue: {} },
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

  it("answers the events query with the events of the date filter", async () => {
    expect.hasAssertions();

    findEvents.mockResolvedValueOnce([]);

    await expect(
      resolver.events({ filter: DATE_FILTER }),
    ).resolves.toStrictEqual([]);
    expect(findEvents).toHaveBeenCalledWith(RANGE, PARSED_DATE_FILTER, {
      grouping: [],
      index,
    });
  });

  it("asks for a date rule on the queries that list events", async () => {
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
            filterOperator: FilterOperator.BETWEEN,
            path: ["date"],
            values: ["2026-03-01", "2026-03-09"],
          },
        ],
      },
    });

    expect(findEvents.mock.lastCall?.[0]).toStrictEqual({
      dates: ["2026-03-01", "2026-03-09"],
    });
  });

  it("validates the filter the events and tagRoots queries take before the service sees it", async () => {
    expect.hasAssertions();

    const filter = {
      combinator: EventFilterCombinator.OR,
      rules: [
        {
          filterOperator: FilterOperator.CONTAINS,
          path: ["text"],
          values: ["mars"],
        },
      ],
    };
    const dated = {
      combinator: EventFilterCombinator.AND,
      groups: [filter],
      rules: [...DATE_FILTER.rules],
    };
    const parsed = {
      combinator: "and",
      groups: [
        {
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
        },
      ],
      rules: PARSED_DATE_FILTER.rules,
    };

    findEvents.mockResolvedValue([]);
    findFacets.mockResolvedValue([]);

    await resolver.events({ filter: dated });
    await resolver.tagRoots(dated);

    expect(findEvents).toHaveBeenLastCalledWith(RANGE, parsed, {
      grouping: [],
      index,
    });
    expect(findFacets).toHaveBeenLastCalledWith(RANGE, parsed, index);
    await expect(
      resolver.events({
        filter: {
          combinator: "xor" as EventFilterCombinator,
          rules: DATE_FILTER.rules,
        },
      }),
    ).rejects.toThrow(/combinator/u);
  });

  it("validates the grouping the events query takes and puts the color level last", async () => {
    expect.hasAssertions();

    findEvents.mockResolvedValue([]);

    await resolver.events({
      filter: DATE_FILTER,
      grouping: {
        colorBy: { field: "hour" },
        levels: [
          { field: "year" },
          { depth: 2, field: "tag:root", tags: ["a"] },
        ],
      },
    });

    expect(findEvents).toHaveBeenLastCalledWith(RANGE, PARSED_DATE_FILTER, {
      grouping: [
        { field: "year", tags: [] },
        { depth: 2, field: "tag:root", tags: ["a"] },
        { field: "hour", tags: [] },
      ],
      index,
    });
    await expect(
      resolver.events({
        filter: DATE_FILTER,
        grouping: {
          levels: Array.from({ length: MAXIMUM_GROUP_LEVELS + 1 }, () => ({
            field: "year",
          })),
        },
      }),
    ).rejects.toThrow(/too_big/u);
  });

  it("answers the tagRoots query over the date filter, or over everything without one", async () => {
    expect.hasAssertions();

    findFacets.mockResolvedValue([]);

    await resolver.tagRoots(DATE_FILTER);

    expect(findFacets).toHaveBeenLastCalledWith(
      RANGE,
      PARSED_DATE_FILTER,
      index,
    );

    await resolver.tagRoots();

    expect(findFacets).toHaveBeenLastCalledWith({ dates: null }, null, index);
  });

  it("adds the derived group fields to tagRoots after the real roots", async () => {
    expect.hasAssertions();

    const real = {
      icon: null,
      id: "planet",
      isDefaultGroup: true,
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
      name: "Planet",
      note: null,
      slug: "planet",
      values: [],
    };

    findFacets.mockResolvedValue([real]);

    const roots = await resolver.tagRoots();
    const derived = roots.slice(1);

    expect(roots[0]).toMatchObject({ id: "planet", isDerived: false });
    expect(derived.map(({ id }) => id)).toStrictEqual([
      "year",
      "month",
      "week",
      "day",
      "weekday",
      "hour",
      "end-year",
      "end-month",
      "end-week",
      "end-day",
      "end-weekday",
      "end-hour",
      "duration",
    ]);
    expect(derived.every(({ isDerived }) => isDerived)).toBe(true);
    expect(derived.every(({ isGroupable }) => isGroupable)).toBe(true);
    expect(derived.some(({ isSelectable }) => isSelectable)).toBe(false);
    expect(derived.some(({ isSortable }) => isSortable)).toBe(false);
    expect(
      derived.filter(({ isFilterable }) => isFilterable).map(({ id }) => id),
    ).toStrictEqual(["weekday", "hour", "duration"]);
  });

  it("orders the events by the sort, and leaves them as read without one", async () => {
    expect.hasAssertions();

    const levels = [{ direction: "desc", key: "name" }];
    const read = [createEventRecord({ id: "read" })];
    const ordered = [createEventRecord({ id: "ordered" })];

    findEvents.mockResolvedValue(read);
    orderEvents.mockReturnValue(ordered);

    await expect(resolver.events({ filter: DATE_FILTER })).resolves.toBe(read);

    sanitizeSort.mockReturnValueOnce(levels);

    await expect(
      resolver.events({
        filter: DATE_FILTER,
        sort: [{ metric: "name", sortDirection: "desc", sortKey: "metric" }],
      }),
    ).resolves.toBe(ordered);
    expect(sanitizeSort).toHaveBeenLastCalledWith(
      [{ metric: "name", sortDirection: "desc", sortKey: "metric" }],
      index,
    );
    expect(orderEvents).toHaveBeenLastCalledWith(read, levels, index);
  });

  it("answers the eventGroups query with the groups of the grouping, without the color level, in the sort's order", async () => {
    expect.hasAssertions();

    const levels = [{ direction: "asc", key: "count" }];
    const groups = [{ id: "g" }] as GraphQLData<EventGroupNodeEntity>[];

    findGroups.mockResolvedValue(groups);
    sanitizeSort.mockReturnValueOnce(levels);

    await expect(
      resolver.eventGroups({
        filter: DATE_FILTER,
        grouping: {
          colorBy: { field: "hour" },
          levels: [{ field: "year" }],
        },
        sort: [{ metric: "count", sortKey: "metric" }],
      }),
    ).resolves.toBe(groups);
    expect(findGroups).toHaveBeenLastCalledWith(RANGE, PARSED_DATE_FILTER, {
      grouping: [{ field: "year", tags: [] }],
      index,
      sort: levels,
    });

    await resolver.eventGroups({ filter: DATE_FILTER });

    expect(findGroups).toHaveBeenLastCalledWith(RANGE, PARSED_DATE_FILTER, {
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
        filter: DATE_FILTER,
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
    const groups = [{ id: "g" }] as GraphQLData<EventGroupNodeEntity>[];

    findGroups.mockResolvedValue(groups);
    sanitizeSelection.mockClear();

    await resolver.eventGroups({ filter: DATE_FILTER, grouping });

    const without = findGroups.mock.lastCall;

    await resolver.eventGroups({
      filter: DATE_FILTER,
      grouping,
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
      hasChildren: false,
      id,
      key: id,
      label: id,
      level: 0,
      rank: id,
    });

    it("pages the events one by one without a grouping, selecting after the page", async () => {
      expect.hasAssertions();

      readOrdered.mockResolvedValueOnce({
        events: ["a", "b", "c"].map((id) => toEvent(id)),
        groups: [],
      });
      applySelection.mockClear();

      const result = await resolver.eventPage({
        filter: DATE_FILTER,
        page: { limit: 2, page: 2 },
      });

      expect(result).toStrictEqual({
        groups: [],
        nodes: [toEvent("c")],
        pageInfo: { count: 2, limit: 2, page: 2 },
        totalCount: 3,
      });
      expect(applySelection).toHaveBeenCalledWith([toEvent("c")], selection);
    });

    it("reads the events in the sort's order with their group tree", async () => {
      expect.hasAssertions();

      const levels = [{ direction: "desc", key: "name" }];

      sanitizeSort.mockReturnValueOnce(levels);
      readOrdered.mockResolvedValueOnce({ events: [], groups: [] });

      await resolver.eventPage({
        filter: DATE_FILTER,
        grouping: { levels: [{ field: "year" }] },
        page: { limit: 1, page: 1 },
        sort: [{ metric: "name", sortDirection: "desc", sortKey: "metric" }],
      });

      expect(readOrdered).toHaveBeenLastCalledWith(RANGE, PARSED_DATE_FILTER, {
        grouping: { levels: [{ field: "year" }] },
        index,
        sort: levels,
        withGroups: true,
      });
    });

    it("pages the groups of the sort's order and returns the events in them", async () => {
      expect.hasAssertions();

      const a = toEvent("a");
      const b = toEvent("b");
      const c = toEvent("c");

      readOrdered.mockResolvedValueOnce({
        events: [c, b, a],
        groups: [toNode("y", [c]), toNode("x", [a, b])],
      });

      const result = await resolver.eventPage({
        filter: DATE_FILTER,
        grouping: { levels: [{ field: "year" }] },
        page: { limit: 1, page: 1 },
      });

      expect(result.groups.map((group) => group.id)).toStrictEqual(["y"]);
      expect(result.nodes).toStrictEqual([c]);
      expect(result).toMatchObject({
        pageInfo: { count: 2, limit: 1, page: 1 },
        totalCount: 2,
      });
    });

    it("counts the events of a grouped query when the page is flat, reading no group tree", async () => {
      expect.hasAssertions();

      readOrdered.mockClear();
      readOrdered.mockResolvedValueOnce({
        events: ["a", "b", "c"].map((id) => toEvent(id)),
        groups: [],
      });

      const result = await resolver.eventPage({
        filter: DATE_FILTER,
        grouping: { levels: [{ field: "year" }] },
        page: { flat: true, limit: 2, page: 1 },
      });

      expect(result.groups).toStrictEqual([]);
      expect(result.nodes).toStrictEqual([toEvent("a"), toEvent("b")]);
      expect(result).toMatchObject({ pageInfo: { count: 2 }, totalCount: 3 });
      expect(readOrdered.mock.lastCall?.[2]).toMatchObject({
        withGroups: false,
      });
    });

    it("pages only the events of the group a parent names, all levels beneath it", async () => {
      expect.hasAssertions();

      const a = toEvent("a");
      const b = toEvent("b");
      const c = toEvent("c");
      const parent = { ...toNode("x", [a, b]), children: [toNode("x1", [a])] };

      readOrdered.mockResolvedValueOnce({
        events: [c, b, a],
        groups: [toNode("y", [c]), parent],
      });
      applySelection.mockClear();

      const result = await resolver.eventPage(
        {
          filter: DATE_FILTER,
          grouping: { levels: [{ field: "year" }] },
          page: { limit: 1, page: 2 },
        },
        "x",
      );

      expect(result).toStrictEqual({
        groups: [],
        nodes: [b],
        pageInfo: { count: 2, limit: 1, page: 2 },
        totalCount: 2,
      });
      expect(applySelection).toHaveBeenCalledWith([b], selection);
    });

    it("answers no events for a parent the groups lack", async () => {
      expect.hasAssertions();

      readOrdered.mockResolvedValueOnce({
        events: [toEvent("a")],
        groups: [toNode("y", [toEvent("a")])],
      });

      await expect(
        resolver.eventPage(
          { filter: DATE_FILTER, grouping: { levels: [{ field: "year" }] } },
          "missing",
        ),
      ).resolves.toMatchObject({
        nodes: [],
        pageInfo: { count: 1, limit: 100, page: 1 },
        totalCount: 0,
      });
    });

    it("reads the first page of a hundred when no page is named", async () => {
      expect.hasAssertions();

      readOrdered.mockResolvedValueOnce({ events: [], groups: [] });

      await expect(
        resolver.eventPage({ filter: DATE_FILTER }),
      ).resolves.toMatchObject({
        pageInfo: { count: 1, limit: 100, page: 1 },
        totalCount: 0,
      });
    });
  });
});
