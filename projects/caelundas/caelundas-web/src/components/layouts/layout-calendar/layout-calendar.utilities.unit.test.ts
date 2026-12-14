import { describe, expect, it } from "vitest";

import { createLoadedGroup } from "../../../../testing/calendar/calendar-groups";
import {
  createRecord,
  createRootKey,
} from "../../../../testing/calendar/calendar-records";

import {
  listGroupIds,
  listLoadedEvents,
  toDayGroups,
  toKeyedGroups,
} from "./layout-calendar.utilities";

const DAY = "2026-03-10";
const VIEW = {
  banded: new Set<string>(),
  colorOf: undefined,
  colors: undefined,
  expanded: new Set<string>(),
  timeZone: "UTC",
};

describe("layout calendar utilities", () => {
  describe(toDayGroups, () => {
    it("keeps the groups with events that day, counting that day's alone", () => {
      const groups = [
        createLoadedGroup("Aspect", { days: { "2026-03-11": 5, [DAY]: 2 } }),
        createLoadedGroup("Sign", { days: { "2026-03-11": 1 } }),
      ];

      expect(toDayGroups(groups, DAY, VIEW)).toMatchObject([
        { count: 2, id: "/0:Aspect", label: "Aspect" },
      ]);
    });

    it("gives a closed group no children and no events", () => {
      const events = [createRecord("a", "2026-03-10T10:00:00Z")];
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            children: [
              createLoadedGroup("Fire", { days: { [DAY]: 1 }, level: 1 }),
            ],
            days: { [DAY]: 1 },
            events,
          }),
        ],
        DAY,
        VIEW,
      );

      expect(node?.children).toStrictEqual([]);
      expect(node?.events).toStrictEqual([]);
    });

    it("holds an open group's children that have events that day", () => {
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            children: [
              createLoadedGroup("Fire", { days: { [DAY]: 1 }, level: 1 }),
              createLoadedGroup("Earth", {
                days: { "2026-03-11": 1 },
                level: 1,
              }),
            ],
            days: { "2026-03-11": 1, [DAY]: 1 },
          }),
        ],
        DAY,
        { ...VIEW, expanded: new Set(["/0:Aspect"]) },
      );

      expect(node?.children.map(({ label }) => label)).toStrictEqual(["Fire"]);
    });

    it("lists an open group's events that run through the day, colored when asked", () => {
      const through = createRecord(
        "through",
        "2026-03-09T10:00:00Z",
        "2026-03-11T10:00:00Z",
      );
      const before = createRecord("before", "2026-03-01T10:00:00Z");
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            days: { [DAY]: 1 },
            events: [through, before],
          }),
        ],
        DAY,
        {
          ...VIEW,
          banded: new Set<string>(),
          colorOf: () => "red",
          expanded: new Set(["/0:Aspect"]),
        },
      );

      expect(node?.events).toStrictEqual([{ ...through, color: "red" }]);
    });

    it("draws nothing for groups the API counted no days for", () => {
      expect(
        toDayGroups([createLoadedGroup("Aspect")], DAY, VIEW),
      ).toStrictEqual([]);
    });
  });

  describe("toDayGroups with banded events", () => {
    it("leaves a banded event out of its group's count and events", () => {
      const band = createRecord(
        "band",
        "2026-03-08T00:00:00Z",
        "2026-03-14T00:00:00Z",
      );
      const other = createRecord("other", "2026-03-10T10:00:00Z");
      const [node] = toDayGroups(
        [
          createLoadedGroup("Aspect", {
            days: { [DAY]: 2 },
            events: [band, other],
          }),
        ],
        DAY,
        {
          ...VIEW,
          banded: new Set(["band"]),
          expanded: new Set(["/0:Aspect"]),
        },
      );

      expect(node).toMatchObject({ count: 1, events: [{ id: "other" }] });
    });

    it("draws no group whose events the bands all draw", () => {
      const band = createRecord(
        "band",
        "2026-03-08T00:00:00Z",
        "2026-03-14T00:00:00Z",
      );

      expect(
        toDayGroups(
          [createLoadedGroup("Aspect", { days: { [DAY]: 1 }, events: [band] })],
          DAY,
          { ...VIEW, banded: new Set(["band"]) },
        ),
      ).toStrictEqual([]);
    });
  });

  describe(listLoadedEvents, () => {
    it("lists the events of every loaded group, each once", () => {
      const shared = createRecord("shared", "2026-03-10T10:00:00Z");
      const only = createRecord("only", "2026-03-11T10:00:00Z");
      const child = createLoadedGroup("Child", { events: [only], level: 1 });
      const parent = createLoadedGroup("Parent", {
        children: [child],
        events: null,
      });
      const twin = createLoadedGroup("Twin", { events: [shared] });
      const again = createLoadedGroup("Again", { events: [shared] });

      expect(
        listLoadedEvents([parent, twin, again])
          .map(({ id }) => id)
          .toSorted(),
      ).toStrictEqual(["only", "shared"]);
    });

    it("lists nothing for groups that have read no events", () => {
      expect(listLoadedEvents([createLoadedGroup("Aspect")])).toStrictEqual([]);
    });
  });

  describe(listGroupIds, () => {
    it("lists a group's id and those nested beneath it", () => {
      const [node] = toDayGroups(
        [
          createLoadedGroup("Parent", {
            children: [
              createLoadedGroup("Child", { days: { [DAY]: 1 }, level: 1 }),
            ],
            days: { [DAY]: 1 },
          }),
        ],
        DAY,
        { ...VIEW, expanded: new Set(["/0:Parent"]) },
      );

      expect(
        listGroupIds(node === undefined ? [] : [node]).toSorted(),
      ).toStrictEqual(["/0:Parent", "/1:Child"]);
    });
  });

  describe(toKeyedGroups, () => {
    const VIEW_KEYED = {
      colorOf: undefined,
      colors: undefined,
      fields: [],
      grouping: [{ field: "tag:*", tags: ["a"] }],
    };

    it("puts an event in the group of each key it has, sorted by rank", () => {
      const both = createRecord("both", "2026-03-10T10:00:00Z", undefined, [
        "Sign",
        "Aspect",
      ]);

      expect(
        toKeyedGroups([both], VIEW_KEYED).map(({ count, id, label }) => ({
          count,
          id,
          label,
        })),
      ).toStrictEqual([
        { count: 1, id: "/0:id-Aspect", label: "Aspect" },
        { count: 1, id: "/0:id-Sign", label: "Sign" },
      ]);
    });

    it("names the events with no key as the table does, last, with no key", () => {
      const keyless = {
        ...createRecord("none", "2026-03-10T10:00:00Z"),
        groups: [[]],
      };
      const keyed = createRecord("some", "2026-03-10T10:00:00Z");

      expect(
        toKeyedGroups([keyless, keyed], VIEW_KEYED).map(
          ({ id, key, label }) => ({
            id,
            key,
            label,
          }),
        ),
      ).toStrictEqual([
        { id: "/0:id-Aspect", key: "id-Aspect", label: "Aspect" },
        { id: "/0:", key: null, label: "No Tags" },
      ]);
    });

    it("nests the next level from each event's own keys", () => {
      const fire = {
        ...createRecord("fire", "2026-03-10T10:00:00Z"),
        groups: [
          [createRootKey("Aspect")],
          [{ key: "fire", label: "Fire", path: "Fire", rank: "Fire" }],
        ],
      };
      const [aspect] = toKeyedGroups([fire], {
        ...VIEW_KEYED,
        grouping: [{ field: "tag:*", tags: ["a"] }, { field: "tag:s" }],
      });

      expect(
        aspect?.children.map(({ id, label }) => ({ id, label })),
      ).toStrictEqual([{ id: "/0:id-Aspect/1:fire", label: "Fire" }]);
    });

    it("colors a group by its key, and its events as the loaded ones are", () => {
      const [node] = toKeyedGroups(
        [createRecord("a", "2026-03-10T10:00:00Z")],
        {
          ...VIEW_KEYED,
          colorOf: () => "red",
          colors: new Map([["id-Aspect", "blue"]]),
        },
      );

      expect(node).toMatchObject({
        color: "blue",
        events: [{ color: "red", id: "a" }],
      });
    });

    it("draws nothing for no events", () => {
      expect(toKeyedGroups([], VIEW_KEYED)).toStrictEqual([]);
    });
  });
});
