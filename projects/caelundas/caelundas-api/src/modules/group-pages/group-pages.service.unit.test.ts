import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../testing/event-record";
import { createTagIndex } from "../../../testing/tag-index";
import { EventsService } from "../events/events.service";
import { FilteringReadService } from "../filtering/modules/read/filtering-read.service";
import { GroupingService } from "../grouping/grouping.service";
import { GroupingExtrasService } from "../grouping/modules/extras/grouping-extras.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { PagingService } from "../paging/paging.service";
import { SelectingService } from "../selecting/selecting.service";
import { SortingService } from "../sorting/sorting.service";
import { TagsService } from "../tags/tags.service";

import { GroupPagesService } from "./group-pages.service";

import type { GroupNode } from "../grouping/grouping.types";
import type { TagIndex } from "../tags/tags.types";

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

describe(GroupPagesService, () => {
  let index: TagIndex;
  let service: GroupPagesService;

  beforeAll(async () => {
    index = await createTagIndex([]);
    ({ instance: service } = await buildTestingModule(GroupPagesService, {
      providers: [
        GroupingExtrasService,
        PagingService,
        {
          provide: EventsService,
          useValue: {
            describeDataset: vi
              .fn<() => Promise<{ timezone: string }>>()
              .mockResolvedValue({ timezone: "UTC" }),
            findEvents: vi.fn<() => Promise<unknown[]>>().mockResolvedValue([]),
            orderEvents: vi.fn<() => unknown[]>(() => []),
            orderGroups: vi.fn<() => GroupNode[]>(() => [TOP]),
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

    const { instance } = await buildTestingModule(GroupPagesService, {
      providers: [
        { provide: EventsService, useValue: {} },
        { provide: FilteringReadService, useValue: {} },
        { provide: GroupableService, useValue: {} },
        { provide: GroupingExtrasService, useValue: {} },
        { provide: GroupingService, useValue: {} },
        { provide: PagingService, useValue: {} },
        { provide: SelectingService, useValue: {} },
        { provide: SortingService, useValue: {} },
        { provide: TagsService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(GroupPagesService);
  });

  it("rejects a depth below one, or one that is not whole", async () => {
    expect.hasAssertions();

    await expect(service.read({ depth: 0 })).rejects.toThrow(/depth/u);
    await expect(service.read({ depth: 1.5 })).rejects.toThrow(/depth/u);
  });

  it("answers the top level closed at the default depth", async () => {
    expect.hasAssertions();

    const [page] = await service.read({});

    expect(page?.parent).toBeNull();
    expect(page?.totalCount).toBe(1);
    expect(page?.nodes[0]).toMatchObject({ children: [], hasChildren: true });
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
});
