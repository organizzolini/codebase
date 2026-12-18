import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import { toKeyedGroups } from "./use-layout-calendar-groups.utilities";

describe("event group tree utilities", () => {
  describe(toKeyedGroups, () => {
    const VIEW_KEYED = {
      colorOf: undefined,
      colors: undefined,
      fields: [],
      grouping: [{ field: "tag:*", tags: ["id-Aspect", "id-Sign"] }],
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
      const keyless = createRecord(
        "none",
        "2026-03-10T10:00:00Z",
        undefined,
        [],
      );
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

    it("nests the next level from each event's own tags", () => {
      const base = createRecord("fire", "2026-03-10T10:00:00Z");
      const fire = {
        ...base,
        tags: [
          ...base.tags,
          { depth: 1, id: "fire", name: "Fire", path: "Fire" },
        ],
      };
      const [aspect] = toKeyedGroups([fire], {
        ...VIEW_KEYED,
        grouping: [
          { field: "tag:*", tags: ["id-Aspect", "id-Sign"] },
          { field: "tag:s", tags: ["fire"] },
        ],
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

    it("gives a nested group with no color of its own its parent's", () => {
      const base = createRecord("fire", "2026-03-10T10:00:00Z");
      const fire = {
        ...base,
        tags: [
          ...base.tags,
          { depth: 1, id: "fire", name: "Fire", path: "Fire" },
        ],
      };
      const [aspect] = toKeyedGroups([fire], {
        ...VIEW_KEYED,
        colors: new Map([["id-Aspect", "blue"]]),
        grouping: [
          { field: "tag:*", tags: ["id-Aspect", "id-Sign"] },
          { field: "tag:s", tags: ["fire"] },
        ],
      });

      expect(aspect?.children).toMatchObject([{ color: "blue" }]);
    });

    it("draws nothing for no events", () => {
      expect(toKeyedGroups([], VIEW_KEYED)).toStrictEqual([]);
    });
  });
});
