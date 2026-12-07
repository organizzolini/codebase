import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../testing/event-record";
import { EventGroupNodeEntity } from "../grouping/event-group-node.entities";

import { EventPageInputEntity } from "./event-page-input.entities";
import { PagingService } from "./paging.service";

import type { EventRecord } from "../events/events.types";
import type { GroupNode } from "../grouping/grouping.types";

function toEvent(id: string): EventRecord {
  return createEventRecord({ id });
}

function toGroup(id: string, events: EventRecord[]): GroupNode {
  return Object.assign(new EventGroupNodeEntity(), {
    children: [],
    count: events.length,
    events,
    id,
    key: id,
    label: id,
    rank: id,
  });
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

  describe("sanitize", () => {
    it("defaults to the first page of a hundred", () => {
      expect(service.sanitize(null)).toStrictEqual({ number: 1, size: 100 });
      expect(service.sanitize(undefined)).toStrictEqual({
        number: 1,
        size: 100,
      });
    });

    it("keeps a page in range", () => {
      expect(
        service.sanitize(
          Object.assign(new EventPageInputEntity(), { number: 3, size: 1000 }),
        ),
      ).toStrictEqual({
        number: 3,
        size: 1000,
      });
    });

    it("keeps a flat page", () => {
      expect(
        service.sanitize(
          Object.assign(new EventPageInputEntity(), {
            flat: true,
            number: 1,
            size: 5,
          }),
        ),
      ).toStrictEqual({ flat: true, number: 1, size: 5 });
    });

    it.each([
      Object.assign(new EventPageInputEntity(), { number: 0, size: 10 }),
      Object.assign(new EventPageInputEntity(), { number: 1, size: 0 }),
      Object.assign(new EventPageInputEntity(), { number: 1, size: 1001 }),
      Object.assign(new EventPageInputEntity(), { number: 1.5, size: 10 }),
    ])("rejects %j", (page) => {
      expect(() => service.sanitize(page)).toThrow("A page starts at 1");
    });
  });

  describe("apply", () => {
    it("pages the events one by one when ungrouped", () => {
      const paged = service.apply(events, [], { number: 2, size: 2 });

      expect(paged.events).toStrictEqual([c, d]);
      expect(paged).toMatchObject({
        count: 3,
        groups: [],
        number: 2,
        size: 2,
        total: 5,
      });
    });

    it("reads a page past the last as the last", () => {
      const paged = service.apply(events, [], { number: 9, size: 2 });

      expect(paged.events).toStrictEqual([e]);
      expect(paged.number).toBe(3);
    });

    it("answers an empty list with one empty page", () => {
      expect(service.apply([], [], { number: 1, size: 10 })).toStrictEqual({
        count: 1,
        events: [],
        groups: [],
        number: 1,
        size: 10,
        total: 0,
      });
    });

    it("counts the groups, not the events, when grouped", () => {
      const groups = [
        toGroup("x", [a, b, c]),
        toGroup("y", [d]),
        toGroup("z", [e]),
      ];
      const paged = service.apply(events, groups, { number: 1, size: 2 });

      expect(paged.groups).toStrictEqual([groups[0], groups[1]]);
      expect(paged).toMatchObject({ count: 2, total: 3 });
    });

    it("holds the events of the page's groups in the order they came in, each once", () => {
      const groups = [
        toGroup("x", [e, a]),
        toGroup("y", [a, b]),
        toGroup("z", [d]),
      ];
      const paged = service.apply(events, groups, { number: 1, size: 2 });

      expect(paged.events).toStrictEqual([a, b, e]);
    });

    it("lets the order of the groups decide which fall on a page", () => {
      const groups = [toGroup("z", [d]), toGroup("y", [b]), toGroup("x", [a])];
      const paged = service.apply(events, groups, { number: 2, size: 2 });

      expect(paged.groups.map((group) => group.id)).toStrictEqual(["x"]);
      expect(paged.events).toStrictEqual([a]);
    });
  });
});
