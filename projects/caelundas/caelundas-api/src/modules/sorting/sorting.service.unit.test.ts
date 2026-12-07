import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTagIndex, TAGS_PROVIDERS } from "../../../testing/tag-index";
import { TagsService } from "../tags/tags.service";

import { SortDirection, SortKey } from "./event-sort-level.entities";
import { SortingOrderService } from "./modules/order/sorting-order.service";
import { SortingService } from "./sorting.service";

import type { TagSpec } from "../../../testing/tag-index";

const SIGN: TagSpec = {
  children: [
    { id: "element", name: "Element", rank: 1 },
    { id: "zodiac", name: "Zodiac", rank: 2 },
    { id: "polarity", name: "Polarity", rank: 3 },
  ],
  id: "sign",
  name: "Sign",
  rank: 1,
};
const HIDDEN: TagSpec = {
  flags: { isSortable: false },
  id: "hidden",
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

  it("offers the sort facets of the tags the isSortable flag allows", async () => {
    expect.hasAssertions();

    const { service, tags } = await create();
    const index = await createTagIndex([SIGN, HIDDEN]);
    const facets = service.facets(tags.toFacetRows(index));

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual(["Sign"]);
    expect(facets[0]?.operation).toBe("sort");
    expect(facets[0]?.children.map((child) => child.tag.name)).toStrictEqual([
      "Zodiac",
    ]);
    expect(
      facets[0]?.children[0]?.children.map((child) => child.tag.name),
    ).toStrictEqual(["Element", "Polarity"]);
  });

  describe("sanitize", () => {
    it("is no levels for no sort", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(service.sanitize(undefined, index)).toStrictEqual([]);
      expect(service.sanitize(null, index)).toStrictEqual([]);
    });

    it("defaults the direction to ascending", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(
        service.sanitize(
          [
            { key: "count" },
            { direction: "desc", key: "name", metric: "events" },
          ],
          index,
        ),
      ).toStrictEqual([
        { direction: "asc", key: "count", metric: undefined, tag: undefined },
        { direction: "desc", key: "name", metric: "events", tag: undefined },
      ]);
    });

    it("reads the enum sort key and direction as the string ones", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(
        service.sanitize(
          [{ sortDirection: SortDirection.DESC, sortKey: SortKey.START }],
          index,
        ),
      ).toStrictEqual([
        { direction: "desc", key: "start", metric: undefined, tag: undefined },
      ]);
      expect(
        service.sanitize([{ direction: "desc", key: "start" }], index),
      ).toStrictEqual([
        { direction: "desc", key: "start", metric: undefined, tag: undefined },
      ]);
    });

    it("reads the enum sort key over the string one when both are sent", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(
        service.sanitize(
          [{ direction: "asc", key: "name", sortKey: SortKey.COUNT }],
          index,
        ),
      ).toStrictEqual([
        { direction: "asc", key: "count", metric: undefined, tag: undefined },
      ]);
    });

    it("defaults the direction to ascending for an enum key alone", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(
        service.sanitize([{ sortKey: SortKey.COUNT }], index),
      ).toStrictEqual([
        { direction: "asc", key: "count", metric: undefined, tag: undefined },
      ]);
    });

    it("rejects a level with neither a sort key nor a key", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(() => service.sanitize([{ direction: "desc" }], index)).toThrow(
        "orders by one of",
      );
    });

    it("rejects a key or a direction the sort lacks", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(() => service.sanitize([{ key: "shade" }], index)).toThrow(
        "orders by one of",
      );
      expect(() =>
        service.sanitize([{ direction: "up", key: "name" }], index),
      ).toThrow("orders by one of");
    });

    it("rejects a sort by metric, which events and groups cannot yet be ordered by", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([]);

      expect(() =>
        service.sanitize([{ key: "metric", metric: "events" }], index),
      ).toThrow("metric");
    });

    it("rejects a sort by a tag, or a root, the isSortable flag keeps out", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([HIDDEN]);

      expect(() =>
        service.sanitize([{ key: "tag", tag: "tag:hidden" }], index),
      ).toThrow("isSortable");
      expect(() =>
        service.sanitize([{ key: "tag", tag: "hidden" }], index),
      ).toThrow("isSortable");
    });

    it("keeps a sort by a sortable tag", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([SIGN, HIDDEN]);

      expect(
        service.sanitize([{ key: "tag", tag: "tag:sign" }], index),
      ).toStrictEqual([
        { direction: "asc", key: "tag", metric: undefined, tag: "tag:sign" },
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
