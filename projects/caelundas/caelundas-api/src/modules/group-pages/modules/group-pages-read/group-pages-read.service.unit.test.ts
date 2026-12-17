import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../testing/event-record";
import { createTagIndex } from "../../../../../testing/tags/tag-index";
import { CalendarEventsService } from "../../../events/modules/calendar-events/calendar-events.service";
import { EventsReadService } from "../../../events/modules/events-read/events-read.service";
import { FilteringReadService } from "../../../events/modules/filtering/modules/filtering-read/filtering-read.service";
import { MAXIMUM_GROUP_LEVELS } from "../../../events/modules/grouping/grouping.constants";
import { GroupingService } from "../../../events/modules/grouping/grouping.service";
import { GroupableService } from "../../../events/modules/grouping/modules/groupable/groupable.service";
import { GroupingPeriodsService } from "../../../events/modules/grouping/modules/grouping-periods/grouping-periods.service";
import { PagingService } from "../../../events/modules/paging/paging.service";
import { SelectingService } from "../../../events/modules/selecting/selecting.service";
import { SortingService } from "../../../events/modules/sorting/sorting.service";
import { TagsService } from "../../../events/modules/tags/tags.service";
import { MetricsReadService } from "../../../metrics/modules/metrics-read/metrics-read.service";
import { MAXIMUM_GROUP_PARENTS } from "../../group-pages.constants";
import { GroupPagesMetricsService } from "../group-pages-metrics/group-pages-metrics.service";
import { GroupingExtrasService } from "../grouping-extras/grouping-extras.service";

import { GroupPagesReadService } from "./group-pages-read.service";

import type { GroupNode } from "../../../events/modules/grouping/grouping.types";
import type { TagIndex } from "../../../events/modules/tags/tags.types";

/** A group of the given events, with the groups beneath it. */
function toGroup(id: string, level: number, children: GroupNode[]): GroupNode {
  const events = children.flatMap((child) => child.events);

  return {
    children,
    count: events.length,
    events,
    hasChildren: children.length > 0,
    id,
    key: id,
    label: id,
    level,
    rank: id,
  };
}

/** A last-level group of events named by id. */
function toLeaf(id: string, level: number, names: string[]): GroupNode {
  const events = names.map((name) => createEventRecord({ id: name }));

  return { ...toGroup(id, level, []), count: events.length, events };
}

const LEAF_ONE = toLeaf("one", 1, ["a", "b", "c"]);
const LEAF_TWO = toLeaf("two", 1, ["d"]);
const TOP = toGroup("top", 0, [LEAF_ONE, LEAF_TWO]);

const findMetrics = vi.fn<(query: unknown) => Promise<{ groups: unknown[] }>>();
const toQuery = vi.fn<(input: unknown) => Promise<{ metrics: string[] }>>();
const describeDataset = vi
  .fn<() => Promise<null | { timezone: string }>>()
  .mockResolvedValue({ timezone: "UTC" });

describe(GroupPagesReadService, () => {
  let index: TagIndex;
  let service: GroupPagesReadService;

  beforeAll(async () => {
    index = await createTagIndex([]);
    ({ instance: service } = await buildTestingModule(GroupPagesReadService, {
      providers: [
        EventsReadService,
        GroupPagesMetricsService,
        GroupingExtrasService,
        GroupingPeriodsService,
        PagingService,
        {
          provide: MetricsReadService,
          useValue: { findMetrics, toQuery },
        },
        {
          provide: CalendarEventsService,
          useValue: {
            describeDataset,
            readOrdered: vi
              .fn<() => Promise<{ events: unknown[]; groups: GroupNode[] }>>()
              .mockResolvedValue({ events: [], groups: [TOP] }),
          },
        },
        {
          provide: FilteringReadService,
          useValue: {
            read: () => ({ dates: ["2026-03-01", "2026-03-31"], filter: null }),
          },
        },
        {
          provide: GroupableService,
          useValue: { sanitize: () => ({ colorBy: undefined, levels: [] }) },
        },
        {
          provide: GroupingService,
          useValue: {
            level: (
              tree: GroupNode[],
              options: { depth: number; parents: string[] },
            ) => [
              {
                nodes:
                  options.depth === 1
                    ? tree.map((node) => ({ ...node, children: [] }))
                    : tree,
                parent: null,
              },
            ],
            parse: () => [],
          },
        },
        {
          provide: SelectingService,
          useValue: {
            apply: (events: unknown[]) => events,
            sanitize: () => ({ columns: null, tagPaths: null }),
          },
        },
        { provide: SortingService, useValue: { sanitize: () => [] } },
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

    const { instance } = await buildTestingModule(GroupPagesReadService, {
      providers: [
        { provide: EventsReadService, useValue: {} },
        { provide: CalendarEventsService, useValue: {} },
        { provide: GroupingExtrasService, useValue: {} },
        { provide: GroupingService, useValue: {} },
        { provide: GroupPagesMetricsService, useValue: {} },
        { provide: MetricsReadService, useValue: {} },
        { provide: PagingService, useValue: {} },
        { provide: SelectingService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(GroupPagesReadService);
  });

  it("rejects a depth below one, or one that is not whole", async () => {
    expect.hasAssertions();

    await expect(service.read({ depth: 0 })).rejects.toThrow(/depth/u);
    await expect(service.read({ depth: 1.5 })).rejects.toThrow(/depth/u);
  });

  it("rejects a depth beyond the most levels a grouping nests", async () => {
    expect.hasAssertions();

    await expect(
      service.read({ depth: MAXIMUM_GROUP_LEVELS + 1 }),
    ).rejects.toThrow(/depth/u);
    await expect(
      service.read({ depth: MAXIMUM_GROUP_LEVELS }),
    ).resolves.toBeDefined();
  });

  it("rejects more parents than a query may name", async () => {
    expect.hasAssertions();

    const parents = Array.from(
      { length: MAXIMUM_GROUP_PARENTS + 1 },
      (_, position) => `parent-${String(position)}`,
    );

    await expect(service.read({ parents })).rejects.toThrow(/parents/u);
    await expect(
      service.read({ parents: parents.slice(1) }),
    ).resolves.toBeDefined();
  });

  it("answers the top level closed at the default depth", async () => {
    expect.hasAssertions();

    const [page] = await service.read({});

    expect(page?.parent).toBeNull();
    expect(page?.totalCount).toBe(1);
    expect(page?.nodes[0]).toMatchObject({ hasChildren: true });
    expect(page?.nodes[0]?.childPage).toBeUndefined();
    expect(page?.nodes[0]?.eventPage).toBeUndefined();
  });

  it("opens a group into its next level, and the last level into its events", async () => {
    expect.hasAssertions();

    const [page] = await service.read({ depth: 3, page: { limit: 2 } });
    const child = page?.nodes[0]?.childPage;

    expect(child?.parent).toBe("top");
    expect(child?.nodes.map((node) => node.id)).toStrictEqual(["one", "two"]);
    expect(child?.nodes[0]?.eventPage).toMatchObject({
      pageInfo: { count: 2, limit: 2, page: 1 },
      totalCount: 3,
    });
    expect(child?.nodes[0]?.eventPage?.nodes).toHaveLength(2);
  });

  it("reads a leaf's first page of events whatever page of groups was asked for", async () => {
    expect.hasAssertions();

    const [page] = await service.read({
      depth: 3,
      page: { limit: 1, page: 2 },
    });
    const leaf = page?.nodes[0]?.childPage?.nodes[0];

    expect(leaf?.id).toBe("one");
    expect(leaf?.eventPage?.pageInfo.page).toBe(1);
    expect(leaf?.eventPage?.nodes.map((node) => node.id)).toStrictEqual(["a"]);
  });

  it("counts columns and days only when asked", async () => {
    expect.hasAssertions();

    const [page] = await service.read({
      extras: { columns: ["name"], days: true },
    });

    expect(page?.nodes[0]?.columnCounts).toStrictEqual([4]);
    expect(page?.nodes[0]?.dayCounts).toBeDefined();

    const [plain] = await service.read({});

    expect(plain?.nodes[0]?.columnCounts).toBeUndefined();
  });

  it("writes the column counts' times in UTC when the dataset has no zone", async () => {
    expect.hasAssertions();

    describeDataset.mockResolvedValueOnce(null);
    const countColumns = vi.spyOn(
      GroupingExtrasService.prototype,
      "countColumns",
    );

    await service.read({ extras: { columns: ["start"] } });

    expect(countColumns).toHaveBeenCalledWith(
      expect.anything(),
      ["start"],
      expect.objectContaining({ timeZone: "UTC" }),
    );

    countColumns.mockRestore();
  });

  it("gives each group the values and previews the metrics measured, only when asked", async () => {
    expect.hasAssertions();

    const preview = { children: [], id: "top/1:x", isPreview: true };
    const values = [{ metric: "events", previous: null, value: 4 }];

    findMetrics.mockResolvedValueOnce({
      groups: [
        {
          children: [preview],
          id: "top",
          isPreview: false,
          values,
        },
      ],
    });

    toQuery.mockResolvedValueOnce({ metrics: ["events"] });

    const [page] = await service.read({
      depth: 2,
      extras: { compareToPrevious: true, metrics: ["events"], tagRoot: "root" },
    });

    expect(page?.nodes[0]?.values).toStrictEqual(values);
    expect(page?.nodes[0]?.previews).toStrictEqual([preview]);
    // A group the metrics hold no entry for is unknown, not empty.
    expect(page?.nodes[0]?.childPage?.nodes[0]?.values).toBeNull();
    expect(page?.nodes[0]?.childPage?.nodes[0]?.previews).toBeNull();
    expect(toQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        compareToPrevious: true,
        metrics: ["events"],
        tagRoot: "root",
      }),
    );
    expect(findMetrics).toHaveBeenCalledWith({ metrics: ["events"] });

    findMetrics.mockClear();

    const [plain] = await service.read({});

    expect(plain?.nodes[0]?.values).toBeUndefined();
    expect(findMetrics).not.toHaveBeenCalled();
  });
});
