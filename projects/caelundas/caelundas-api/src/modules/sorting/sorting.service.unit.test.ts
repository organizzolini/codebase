import { getEntityManagerToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SortingService } from "./sorting.service";

import type { EventSortLevelEntity } from "./event-sort-level.entities";

const query = vi.fn<(sql: string) => Promise<unknown[]>>();

describe(SortingService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SortingService, {
      providers: [{ provide: getEntityManagerToken(), useValue: { query } }],
    });

    expect(instance).toBeInstanceOf(SortingService);
  });

  describe("sanitize", () => {
    /** The service, with the flags a query reads. */
    async function create(): Promise<SortingService> {
      query.mockReset();

      const { instance } = await buildTestingModule(SortingService, {
        providers: [{ provide: getEntityManagerToken(), useValue: { query } }],
      });

      return instance;
    }

    it("is no levels for no sort, and reads no flag", async () => {
      expect.hasAssertions();

      const service = await create();

      await expect(service.sanitize(undefined)).resolves.toStrictEqual([]);
      await expect(service.sanitize(null)).resolves.toStrictEqual([]);
      expect(query).not.toHaveBeenCalled();
    });

    it("defaults the direction to ascending and reads no flag without a tag", async () => {
      expect.hasAssertions();

      const service = await create();

      await expect(
        service.sanitize([
          { key: "count" },
          { direction: "desc", key: "name", metric: "events" },
        ]),
      ).resolves.toStrictEqual([
        { direction: "asc", key: "count", metric: undefined, tag: undefined },
        { direction: "desc", key: "name", metric: "events", tag: undefined },
      ]);
      expect(query).not.toHaveBeenCalled();
    });

    it("rejects a key or a direction the sort lacks", async () => {
      expect.hasAssertions();

      const service = await create();

      await expect(service.sanitize([{ key: "shade" }])).rejects.toThrow(
        "orders by one of",
      );
      await expect(
        service.sanitize([{ direction: "up", key: "name" }]),
      ).rejects.toThrow("orders by one of");
    });

    it("rejects a sort by metric, which events and groups cannot yet be ordered by", async () => {
      expect.hasAssertions();

      const service = await create();

      await expect(
        service.sanitize([{ key: "metric", metric: "events" }]),
      ).rejects.toThrow("metric");
      expect(query).not.toHaveBeenCalled();
    });

    it("rejects a sort by a tag, or a root, the isSortable flag keeps out", async () => {
      expect.hasAssertions();

      const service = await create();
      const levels: EventSortLevelEntity[] = [
        { key: "tag", tag: "tag:hidden" },
      ];

      query.mockResolvedValue([{ id: "hidden" }]);

      await expect(service.sanitize(levels)).rejects.toThrow("isSortable");
      await expect(
        service.sanitize([{ key: "tag", tag: "hidden" }]),
      ).rejects.toThrow("isSortable");
    });

    it("keeps a sort by a sortable tag", async () => {
      expect.hasAssertions();

      const service = await create();

      query.mockResolvedValue([{ id: "hidden" }]);

      await expect(
        service.sanitize([{ key: "tag", tag: "tag:shown" }]),
      ).resolves.toStrictEqual([
        {
          direction: "asc",
          key: "tag",
          metric: undefined,
          tag: "tag:shown",
        },
      ]);
    });
  });

  it("orders events and groups, and ranks tags from the facets", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SortingService, {
      providers: [{ provide: getEntityManagerToken(), useValue: { query } }],
    });

    expect(instance.rank([]).ranks.size).toBe(0);
    expect(instance.orderEvents([], [], instance.rank([]))).toStrictEqual([]);
    expect(instance.orderGroups([], [], instance.rank([]))).toStrictEqual([]);
  });
});
