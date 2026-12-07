import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../testing/event-record";
import { createTagIndex } from "../../../testing/tag-index";
import { FilteringService } from "../filtering/filtering.service";
import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { EventFilterCalendarFieldsService } from "../filtering/modules/predicates/event-filter-calendar-fields.service";
import { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";
import { EventFilterRuleEntity } from "../filtering/modules/rules/event-filter-rule.entities";
import { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import { EventFilterNumbersService } from "../filtering/modules/values/event-filter-numbers.service";
import { EventFilterValuesService } from "../filtering/modules/values/event-filter-values.service";
import { EventGroupLevelEntity } from "../grouping/event-group-level.entities";
import { EventGroupNodeEntity } from "../grouping/event-group-node.entities";
import { EventGroupingEntity } from "../grouping/event-grouping.entities";
import { MAXIMUM_GROUP_LEVELS } from "../grouping/grouping.constants";
import { GroupingService } from "../grouping/grouping.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { GroupingLabelsService } from "../grouping/modules/labels/grouping-labels.service";
import { GroupingTreeService } from "../grouping/modules/tree/grouping-tree.service";
import { EventPageInfoEntity } from "../paging/event-page-info.entities";
import { EventPageInputEntity } from "../paging/event-page-input.entities";
import { EventPageEntity } from "../paging/event-page.entities";
import { PagingService } from "../paging/paging.service";
import { EventSelectionEntity } from "../selecting/event-selection.entities";
import { SelectingService } from "../selecting/selecting.service";
import { EventSortLevelEntity } from "../sorting/event-sort-level.entities";
import { SortingService } from "../sorting/sorting.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { EventsDatasetEntity } from "./events.entities";
import { EventPageArguments, EventsArguments } from "./events.inputs";
import { EventsResolver } from "./events.resolver";
import { EventsService } from "./events.service";

import type { GroupNode } from "../grouping/grouping.types";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../tags/tags.types";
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

const DATES: [string, string] = ["2026-03-01", "2026-03-02"];
const DATE_FILTER = Object.assign(new EventFilterGroupEntity(), {
  combinator: EventFilterCombinator.AND,
  rules: [
    Object.assign(new EventFilterRuleEntity(), {
      operator: "between",
      path: ["date"],
      values: DATES,
    }),
  ],
});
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

    const dataset = Object.assign(new EventsDatasetEntity(), {
      count: 2,
      end: new Date("2026-03-02T00:00:00Z"),
      start: new Date("2026-03-01T00:00:00Z"),
      timezone: "America/New_York",
    });

    describeDataset.mockResolvedValueOnce(dataset);

    await expect(resolver.dataset()).resolves.toBe(dataset);
  });

  it("answers the events query with the events of the date filter", async () => {
    expect.hasAssertions();

    findEvents.mockResolvedValueOnce([]);

    await expect(
      resolver.events(
        Object.assign(new EventsArguments(), { filter: DATE_FILTER }),
      ),
    ).resolves.toStrictEqual([]);
    expect(findEvents).toHaveBeenCalledWith(RANGE, PARSED_DATE_FILTER, {
      grouping: [],
      index,
    });
  });

  it("asks for a date rule on the queries that list events", async () => {
    expect.hasAssertions();

    await expect(
      resolver.events(Object.assign(new EventsArguments(), {})),
    ).rejects.toThrow(/date filter/u);
    await expect(
      resolver.eventGroups(Object.assign(new EventsArguments(), {})),
    ).rejects.toThrow(/date filter/u);
    await expect(
      resolver.eventPage(Object.assign(new EventPageArguments(), {})),
    ).rejects.toThrow(/date filter/u);
  });

  it("reads the range from the date rule of the filter", async () => {
    expect.hasAssertions();

    findEvents.mockResolvedValue([]);

    await resolver.events(
      Object.assign(new EventsArguments(), {
        filter: Object.assign(new EventFilterGroupEntity(), {
          combinator: EventFilterCombinator.AND,
          rules: [
            Object.assign(new EventFilterRuleEntity(), {
              operator: "between",
              path: ["date"],
              values: ["2026-03-01", "2026-03-09"],
            }),
          ],
        }),
      }),
    );

    expect(findEvents.mock.lastCall?.[0]).toStrictEqual({
      dates: ["2026-03-01", "2026-03-09"],
    });
  });

  it("validates the filter the events and facets queries take before the service sees it", async () => {
    expect.hasAssertions();

    const filter = Object.assign(new EventFilterGroupEntity(), {
      combinator: EventFilterCombinator.OR,
      rules: [
        Object.assign(new EventFilterRuleEntity(), {
          operator: "contains",
          path: ["text"],
          values: ["mars"],
        }),
      ],
    });
    const dated = Object.assign(new EventFilterGroupEntity(), {
      combinator: EventFilterCombinator.AND,
      groups: [filter],
      rules: [...DATE_FILTER.rules],
    });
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

    await resolver.events(
      Object.assign(new EventsArguments(), { filter: dated }),
    );
    await resolver.facets(dated);

    expect(findEvents).toHaveBeenLastCalledWith(RANGE, parsed, {
      grouping: [],
      index,
    });
    expect(findFacets).toHaveBeenLastCalledWith(RANGE, parsed, index);
    await expect(
      resolver.events(
        Object.assign(new EventsArguments(), {
          filter: Object.assign(new EventFilterGroupEntity(), {
            combinator: "xor" as EventFilterCombinator,
            rules: DATE_FILTER.rules,
          }),
        }),
      ),
    ).rejects.toThrow(/combinator/u);
  });

  it("validates the grouping the events query takes and puts the color level last", async () => {
    expect.hasAssertions();

    findEvents.mockResolvedValue([]);

    await resolver.events(
      Object.assign(new EventsArguments(), {
        filter: DATE_FILTER,
        grouping: Object.assign(new EventGroupingEntity(), {
          colorBy: Object.assign(new EventGroupLevelEntity(), {
            field: "hour",
          }),
          levels: [
            Object.assign(new EventGroupLevelEntity(), { field: "year" }),
            Object.assign(new EventGroupLevelEntity(), {
              depth: 2,
              field: "tag:root",
              tags: ["a"],
            }),
          ],
        }),
      }),
    );

    expect(findEvents).toHaveBeenLastCalledWith(RANGE, PARSED_DATE_FILTER, {
      grouping: [
        { field: "year", tags: [] },
        { depth: 2, field: "tag:root", tags: ["a"] },
        { field: "hour", tags: [] },
      ],
      index,
    });
    await expect(
      resolver.events(
        Object.assign(new EventsArguments(), {
          filter: DATE_FILTER,
          grouping: Object.assign(new EventGroupingEntity(), {
            levels: Array.from({ length: MAXIMUM_GROUP_LEVELS + 1 }, () => ({
              field: "year",
            })),
          }),
        }),
      ),
    ).rejects.toThrow(/too_big/u);
  });

  it("answers the facets query over the date filter, or over everything without one", async () => {
    expect.hasAssertions();

    findFacets.mockResolvedValue([]);

    await expect(resolver.facets(DATE_FILTER)).resolves.toStrictEqual([]);
    expect(findFacets).toHaveBeenLastCalledWith(
      RANGE,
      PARSED_DATE_FILTER,
      index,
    );

    await resolver.facets();

    expect(findFacets).toHaveBeenLastCalledWith({ dates: null }, null, index);
  });

  it("orders the events by the sort, and leaves them as read without one", async () => {
    expect.hasAssertions();

    const levels = [{ direction: "desc", key: "name" }];
    const read = [createEventRecord({ id: "read" })];
    const ordered = [createEventRecord({ id: "ordered" })];

    findEvents.mockResolvedValue(read);
    orderEvents.mockReturnValue(ordered);

    await expect(
      resolver.events(
        Object.assign(new EventsArguments(), { filter: DATE_FILTER }),
      ),
    ).resolves.toBe(read);

    sanitizeSort.mockReturnValueOnce(levels);

    await expect(
      resolver.events(
        Object.assign(new EventsArguments(), {
          filter: DATE_FILTER,
          sort: [
            Object.assign(new EventSortLevelEntity(), {
              direction: "desc",
              key: "name",
            }),
          ],
        }),
      ),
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
    const groups = [
      Object.assign(new EventGroupNodeEntity(), { id: "g" }),
    ] as EventGroupNodeEntity[];

    findGroups.mockResolvedValue(groups);
    sanitizeSort.mockReturnValueOnce(levels);

    await expect(
      resolver.eventGroups(
        Object.assign(new EventsArguments(), {
          filter: DATE_FILTER,
          grouping: Object.assign(new EventGroupingEntity(), {
            colorBy: Object.assign(new EventGroupLevelEntity(), {
              field: "hour",
            }),
            levels: [
              Object.assign(new EventGroupLevelEntity(), { field: "year" }),
            ],
          }),
          sort: [Object.assign(new EventSortLevelEntity(), { key: "count" })],
        }),
      ),
    ).resolves.toBe(groups);
    expect(findGroups).toHaveBeenLastCalledWith(RANGE, PARSED_DATE_FILTER, {
      grouping: [{ field: "year", tags: [] }],
      index,
      sort: levels,
    });

    await resolver.eventGroups(
      Object.assign(new EventsArguments(), { filter: DATE_FILTER }),
    );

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
      resolver.events(
        Object.assign(new EventsArguments(), {
          filter: DATE_FILTER,
          select: Object.assign(new EventSelectionEntity(), {
            columns: ["name"],
            tags: [],
          }),
        }),
      ),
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
    const groups = [
      Object.assign(new EventGroupNodeEntity(), { id: "g" }),
    ] as EventGroupNodeEntity[];

    findGroups.mockResolvedValue(groups);
    sanitizeSelection.mockClear();

    await resolver.eventGroups(
      Object.assign(new EventsArguments(), { filter: DATE_FILTER, grouping }),
    );

    const without = findGroups.mock.lastCall;

    await resolver.eventGroups(
      Object.assign(new EventsArguments(), {
        filter: DATE_FILTER,
        grouping,
        select: Object.assign(new EventSelectionEntity(), {
          columns: ["name"],
          tags: [],
        }),
      }),
    );

    expect(findGroups.mock.lastCall).toStrictEqual(without);
    expect(sanitizeSelection).not.toHaveBeenCalled();
  });

  describe("eventPage", () => {
    const toEvent = (id: string): EventRecord => createEventRecord({ id });
    const toNode = (id: string, events: EventRecord[]): GroupNode =>
      Object.assign(new EventGroupNodeEntity(), {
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

      const result = await resolver.eventPage(
        Object.assign(new EventPageArguments(), {
          filter: DATE_FILTER,
          page: Object.assign(new EventPageInputEntity(), {
            number: 2,
            size: 2,
          }),
        }),
      );

      expect(result).toStrictEqual(
        Object.assign(new EventPageEntity(), {
          events: [toEvent("c")],
          groups: [],
          page: Object.assign(new EventPageInfoEntity(), {
            count: 2,
            number: 2,
            size: 2,
          }),
          total: 3,
        }),
      );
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

      const result = await resolver.eventPage(
        Object.assign(new EventPageArguments(), {
          filter: DATE_FILTER,
          grouping: Object.assign(new EventGroupingEntity(), {
            levels: [
              Object.assign(new EventGroupLevelEntity(), { field: "year" }),
            ],
          }),
          page: Object.assign(new EventPageInputEntity(), {
            number: 1,
            size: 1,
          }),
          sort: levels,
        }),
      );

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

      const result = await resolver.eventPage(
        Object.assign(new EventPageArguments(), {
          filter: DATE_FILTER,
          grouping: Object.assign(new EventGroupingEntity(), {
            levels: [
              Object.assign(new EventGroupLevelEntity(), { field: "year" }),
            ],
          }),
          page: Object.assign(new EventPageInputEntity(), {
            flat: true,
            number: 1,
            size: 2,
          }),
        }),
      );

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
        resolver.eventPage(
          Object.assign(new EventPageArguments(), { filter: DATE_FILTER }),
        ),
      ).resolves.toMatchObject({
        page: { count: 1, number: 1, size: 100 },
        total: 0,
      });
    });
  });
});
