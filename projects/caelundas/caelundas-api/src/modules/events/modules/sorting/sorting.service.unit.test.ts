import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../testing/tags/tag-index";
import { TagsService } from "../../../tags/tags.service";
import { SortDirection, SortKey } from "../../events.entities";

import { SortingOrderService } from "./modules/sorting-order/sorting-order.service";
import { RESERVED_METRIC_SLUGS } from "./sorting.constants";
import { SortingService } from "./sorting.service";

import type { TagSpec } from "../../../../../testing/tags/tag-index";

const SIGN: TagSpec = {
  children: [
    {
      children: [
        { id: "element", name: "Element", rank: 1 },
        { id: "polarity", name: "Polarity", rank: 2 },
      ],
      id: "zodiac",
      name: "Zodiac",
      rank: 1,
    },
  ],
  id: "sign",
  name: "Sign",
  rank: 1,
};
const HIDDEN: TagSpec = {
  flags: { isSortable: false },
  id: "0199b1a0-0000-7000-8000-000000000099",
  key: "hidden",
  name: "Hidden",
  rank: 2,
};

/** The service under test, with the real tag service beside it. */
async function create(): Promise<{
  service: SortingService;
  tags: TagsService;
}> {
  const { instance, module } = await buildTestingModule(SortingService, {
    providers: [...TAGS_PROVIDERS, SortingOrderService],
  });

  return { service: instance, tags: module.get(TagsService) };
}

describe(SortingService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SortingService, {
      providers: [...TAGS_PROVIDERS, SortingOrderService],
    });

    expect(instance).toBeInstanceOf(SortingService);
  });

  describe("sanitize", () => {
    it("is no levels for no sort", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(service.sanitize(undefined, index)).toStrictEqual([]);
      expect(service.sanitize(null, index)).toStrictEqual([]);
    });

    it("reads a tag sort with no tag as the groups' tag order, and defaults the direction to ascending", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(
        service.sanitize(
          [
            { sortKey: SortKey.TAG },
            { sortDirection: SortDirection.DESC, sortKey: SortKey.TAG },
          ],
          index,
        ),
      ).toStrictEqual([
        { direction: "asc", key: "order", tag: undefined },
        { direction: "desc", key: "order", tag: undefined },
      ]);
    });

    it("reads the reserved metric slugs as name, count, duration, start and end", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(
        service.sanitize(
          RESERVED_METRIC_SLUGS.map((metric) => ({
            metric,
            sortDirection: SortDirection.DESC,
            sortKey: SortKey.METRIC,
          })),
          index,
        ),
      ).toStrictEqual(
        RESERVED_METRIC_SLUGS.map((metric) => ({
          direction: "desc",
          key: metric,
          tag: undefined,
        })),
      );
    });

    it("rejects an invalid sort key or direction", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(() =>
        service.sanitize(
          [
            {
              sortDirection: "sideways" as SortDirection,
              sortKey: SortKey.TAG,
            },
          ],
          index,
        ),
      ).toThrow(/orders by one of/u);
    });

    it("rejects a sort by a catalog metric, or by a metric with no slug, which events and groups cannot yet be ordered by", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(() =>
        service.sanitize(
          [{ metric: "events", sortKey: SortKey.METRIC }],
          index,
        ),
      ).toThrow("metric");
      expect(() =>
        service.sanitize([{ sortKey: SortKey.METRIC }], index),
      ).toThrow("metric");
    });

    it("rejects a sort by a tag, or a root, the isSortable flag keeps out", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([HIDDEN]);

      expect(() =>
        service.sanitize([{ sortKey: SortKey.TAG, tag: "tag:hidden" }], index),
      ).toThrow(/hidden.*isSortable/u);
      expect(() =>
        service.sanitize([{ sortKey: SortKey.TAG, tag: "hidden" }], index),
      ).toThrow(/hidden.*isSortable/u);
    });

    it("rejects an invalid sort key or direction", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(() =>
        service.sanitize([{ sortKey: "BOGUS" as unknown as SortKey }], index),
      ).toThrow("sort level");
    });

    it("keeps a sort by a sortable tag alongside non-tag sort levels", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([SIGN, HIDDEN]);

      expect(
        service.sanitize(
          [
            { metric: "name", sortKey: SortKey.METRIC },
            { sortKey: SortKey.TAG, tag: "tag:sign" },
          ],
          index,
        ),
      ).toStrictEqual([
        { direction: "asc", key: "name", tag: undefined },
        { direction: "asc", key: "tag", tag: "tag:sign" },
      ]);
    });
  });

  it("orders events and groups, and ranks tags from the facets", async () => {
    expect.hasAssertions();

    const { service } = await create();

    expect(service.rank([]).ranks.size).toBe(0);
    expect(service.orderEvents([], [], service.rank([]))).toStrictEqual([]);
    expect(service.orderGroups([], [], service.rank([]))).toStrictEqual([]);
  });
});
