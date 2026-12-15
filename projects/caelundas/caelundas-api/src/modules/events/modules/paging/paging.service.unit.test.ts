import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../testing/event-record";

import { PagingService } from "./paging.service";

import type { GroupNode } from "../../../grouping/grouping.types";
import type { EventRecord } from "../../events.types";

function toEvent(id: string): EventRecord {
  return createEventRecord({ id });
}

function toGroup(id: string, events: EventRecord[]): GroupNode {
  return {
    children: [],
    count: events.length,
    events,
    hasChildren: false,
    id,
    key: id,
    label: id,
    level: 0,
    rank: id,
  };
}

const a = toEvent("a");
const b = toEvent("b");
const c = toEvent("c");
const d = toEvent("d");
const e = toEvent("e");
const events = [a, b, c, d, e];

describe(PagingService, () => {
  let service: PagingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PagingService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PagingService);

    expect(instance).toBeInstanceOf(PagingService);
  });

  describe("cut", () => {
    it("cuts one page of any rows, with the counts of the whole list", () => {
      expect(
        service.cut(["a", "b", "c", "d", "e"], { limit: 2, page: 2 }),
      ).toStrictEqual({
        count: 3,
        limit: 2,
        page: 2,
        rows: ["c", "d"],
        total: 5,
      });
    });

    it("reads a page past the last as the last, and no rows as one empty page", () => {
      expect(
        service.cut(["a", "b", "c"], { limit: 2, page: 9 }).rows,
      ).toStrictEqual(["c"]);
      expect(service.cut([], { limit: 2, page: 1 })).toStrictEqual({
        count: 1,
        limit: 2,
        page: 1,
        rows: [],
        total: 0,
      });
    });
  });

  describe("sanitize", () => {
    it("defaults to the first page of a hundred", () => {
      expect(service.sanitize(null)).toStrictEqual({ limit: 100, page: 1 });
      expect(service.sanitize(undefined)).toStrictEqual({
        limit: 100,
        page: 1,
      });
    });

    it("keeps a page in range", () => {
      expect(service.sanitize({ limit: 1000, page: 3 })).toStrictEqual({
        limit: 1000,
        page: 3,
      });
    });

    it("defaults whichever of the page and limit is missing", () => {
      expect(service.sanitize({ page: 2 })).toStrictEqual({
        limit: 100,
        page: 2,
      });
      expect(service.sanitize({ limit: 5 })).toStrictEqual({
        limit: 5,
        page: 1,
      });
    });

    it("keeps a flat page", () => {
      expect(service.sanitize({ flat: true, limit: 5, page: 1 })).toStrictEqual(
        { flat: true, limit: 5, page: 1 },
      );
    });

    it.each([
      { limit: 10, page: 0 },
      { limit: 0, page: 1 },
      { limit: 1001, page: 1 },
      { limit: 10, page: 1.5 },
    ])("rejects %j", (page) => {
      expect(() => service.sanitize(page)).toThrow("A page starts at 1");
    });
  });

  describe("apply", () => {
    it("pages the events one by one when ungrouped", () => {
      const paged = service.apply(events, [], { limit: 2, page: 2 });

      expect(paged.events).toStrictEqual([c, d]);
      expect(paged).toMatchObject({
        count: 3,
        groups: [],
        limit: 2,
        page: 2,
        total: 5,
      });
    });

    it("reads a page past the last as the last", () => {
      const paged = service.apply(events, [], { limit: 2, page: 9 });

      expect(paged.events).toStrictEqual([e]);
      expect(paged.page).toBe(3);
    });

    it("answers an empty list with one empty page", () => {
      expect(service.apply([], [], { limit: 10, page: 1 })).toStrictEqual({
        count: 1,
        events: [],
        groups: [],
        limit: 10,
        page: 1,
        total: 0,
      });
    });

    it("counts the groups, not the events, when grouped", () => {
      const groups = [
        toGroup("x", [a, b, c]),
        toGroup("y", [d]),
        toGroup("z", [e]),
      ];
      const paged = service.apply(events, groups, { limit: 2, page: 1 });

      expect(paged.groups).toStrictEqual([groups[0], groups[1]]);
      expect(paged).toMatchObject({ count: 2, total: 3 });
    });

    it("holds the events of the page's groups in the order they came in, each once", () => {
      const groups = [
        toGroup("x", [e, a]),
        toGroup("y", [a, b]),
        toGroup("z", [d]),
      ];
      const paged = service.apply(events, groups, { limit: 2, page: 1 });

      expect(paged.events).toStrictEqual([a, b, e]);
    });

    it("lets the order of the groups decide which fall on a page", () => {
      const groups = [toGroup("z", [d]), toGroup("y", [b]), toGroup("x", [a])];
      const paged = service.apply(events, groups, { limit: 2, page: 2 });

      expect(paged.groups.map((group) => group.id)).toStrictEqual(["x"]);
      expect(paged.events).toStrictEqual([a]);
    });
  });
});
