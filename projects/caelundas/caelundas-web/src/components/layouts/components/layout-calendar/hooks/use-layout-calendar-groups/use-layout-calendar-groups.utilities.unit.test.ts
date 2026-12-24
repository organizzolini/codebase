import { describe, expect, it } from "vitest";

import { findFixtureFacets } from "../../../../../../../testing/calendar/calendar-facets";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";
import {
  createEventGroupFields,
  getDefaultGrouping,
} from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { toKeyedGroups } from "./use-layout-calendar-groups.utilities";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

describe("event group tree utilities", () => {
  describe(toKeyedGroups, () => {
    const VIEW_KEYED = {
      colorOf: undefined,
      colors: undefined,
      fields: [],
      grouping: [
        {
          field: "tag:*",
          tags: ["event-type_direction", "event-type_eclipse"],
        },
      ],
    };

    it("puts an event in the group of each key it has, sorted by rank", () => {
      const both = createRecord("both", "2026-03-10T10:00:00Z", undefined, [
        "Eclipse",
        "Direction",
      ]);

      expect(
        toKeyedGroups([both], VIEW_KEYED).map(({ count, id, label }) => ({
          count,
          id,
          label,
        })),
      ).toStrictEqual([
        { count: 1, id: "/0:event-type_direction", label: "Direction" },
        { count: 1, id: "/0:event-type_eclipse", label: "Eclipse" },
      ]);
    });

    it("names the events with no key as Other, last, with no key", () => {
      const keyless = createRecord(
        "none",
        "2026-03-10T10:00:00Z",
        undefined,
        [],
      );
      const keyed = createRecord("some", "2026-03-10T10:00:00Z", undefined, [
        "Direction",
      ]);

      expect(
        toKeyedGroups([keyless, keyed], VIEW_KEYED).map(
          ({ id, key, label }) => ({
            id,
            key,
            label,
          }),
        ),
      ).toStrictEqual([
        {
          id: "/0:event-type_direction",
          key: "event-type_direction",
          label: "Direction",
        },
        { id: "/0:", key: null, label: "Other" },
      ]);
    });

    it("nests the next level from each event's own tags", () => {
      const base = createRecord("fire", "2026-03-10T10:00:00Z", undefined, [
        "Direction",
      ]);
      const fire = {
        ...base,
        tags: [
          ...base.tags,
          { depth: 1, id: "fire", name: "Fire", names: ["Fire"], path: "fire" },
        ],
      };
      const [direction] = toKeyedGroups([fire], {
        ...VIEW_KEYED,
        grouping: [
          {
            field: "tag:*",
            tags: ["event-type_direction", "event-type_eclipse"],
          },
          { field: "tag:s", tags: ["fire"] },
        ],
      });

      expect(
        direction?.children.map(({ id, label }) => ({ id, label })),
      ).toStrictEqual([
        { id: "/0:event-type_direction/1:fire", label: "Fire" },
      ]);
    });

    it("colors a group by its key, and its events as the loaded ones are", () => {
      const [node] = toKeyedGroups(
        [createRecord("a", "2026-03-10T10:00:00Z", undefined, ["Direction"])],
        {
          ...VIEW_KEYED,
          colorOf: () => "red",
          colors: new Map([["event-type_direction", "blue"]]),
        },
      );

      expect(node).toMatchObject({
        color: "blue",
        events: [{ color: "red", id: "a" }],
      });
    });

    it("gives a nested group with no color of its own its parent's", () => {
      const base = createRecord("fire", "2026-03-10T10:00:00Z", undefined, [
        "Direction",
      ]);
      const fire = {
        ...base,
        tags: [
          ...base.tags,
          { depth: 1, id: "fire", name: "Fire", names: ["Fire"], path: "fire" },
        ],
      };
      const [direction] = toKeyedGroups([fire], {
        ...VIEW_KEYED,
        colors: new Map([["event-type_direction", "blue"]]),
        grouping: [
          {
            field: "tag:*",
            tags: ["event-type_direction", "event-type_eclipse"],
          },
          { field: "tag:s", tags: ["fire"] },
        ],
      });

      expect(direction?.children).toMatchObject([{ color: "blue" }]);
    });

    it("draws nothing for no events", () => {
      expect(toKeyedGroups([], VIEW_KEYED)).toStrictEqual([]);
    });

    const tagged = (
      id: string,
      tagIds: readonly string[],
    ): CalendarEventRecord => ({
      ...createRecord(id, "2026-03-04T15:20:00Z", undefined, []),
      tags: tagIds.map((tagId) => ({
        depth: 1,
        id: tagId,
        name: tagId,
        names: [tagId],
        path: tagId,
      })),
    });
    const headers = (
      nodes: readonly EventGroupNode[],
    ): { count: number; key: null | string; label: string }[] =>
      nodes.map(({ count, key, label }) => ({ count, key, label }));

    it("heads a field's groups with their names and counts, an event of two values in both", async () => {
      const tree = toKeyedGroups(
        [
          tagged("conjunction", ["body_mars", "body_venus"]),
          tagged("ingress", ["body_venus"]),
          tagged("untagged", []),
        ],
        {
          colorOf: undefined,
          colors: undefined,
          fields: createEventGroupFields(await findFixtureFacets()),
          grouping: [{ field: "tag:body" }],
        },
      );

      expect(headers(tree)).toStrictEqual([
        { count: 2, key: "body_venus", label: "Venus" },
        { count: 1, key: "body_mars", label: "Mars" },
        { count: 1, key: null, label: "Other" },
      ]);
    });

    it("groups by Event Type by default, then nests another field's values beneath", async () => {
      const fields = createEventGroupFields(await findFixtureFacets());
      const tree = toKeyedGroups(
        [
          tagged("square", [
            "event-type_simple-aspect",
            "body_mars",
            "body_saturn",
          ]),
        ],
        {
          colorOf: undefined,
          colors: undefined,
          fields,
          grouping: [...getDefaultGrouping(fields), { field: "tag:body" }],
        },
      );

      expect(headers(tree)).toStrictEqual([
        { count: 1, key: "event-type_simple-aspect", label: "Simple Aspect" },
      ]);
      expect(headers(tree[0]?.children ?? [])).toStrictEqual([
        { count: 1, key: "body_mars", label: "Mars" },
        { count: 1, key: "body_saturn", label: "Saturn" },
      ]);
    });
  });
});
