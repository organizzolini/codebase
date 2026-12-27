import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";
import { findFixtureFacets } from "../../../../../../../../../../../testing/calendar/calendar-facets";
import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";
import { createEventGroupFields } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { defaultGroup } from "../../../../../../../../../query-bar/query-string.utilities";

import { useKeyedGroups } from "./use-keyed-groups";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

const { toKeyedGroups } = renderHook(() => useKeyedGroups()).result.current;

describe(useKeyedGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useKeyedGroups());

    expect(result.current).toStrictEqual({
      toKeyedGroups: expect.any(Function),
    });
  });

  describe("toKeyedGroups", () => {
    const SUBTYPES = createEventGroupFields([
      facet({
        id: "event-subtype",
        name: "Event Subtype",
        values: [
          facetValue({
            count: 1,
            id: "event-subtype-direction",
            name: "Direction",
          }),
          facetValue({
            count: 1,
            id: "event-subtype-eclipse",
            name: "Eclipse",
          }),
        ],
      }),
    ]);
    const VIEW_KEYED = {
      colorOf: undefined,
      colors: undefined,
      fields: SUBTYPES,
      grouping: {
        levels: ["event-subtype"],
      },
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
        { count: 1, id: "/0:event-subtype-direction", label: "Direction" },
        { count: 1, id: "/0:event-subtype-eclipse", label: "Eclipse" },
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
          id: "/0:event-subtype-direction",
          key: "event-subtype-direction",
          label: "Direction",
        },
        { id: "/0:", key: null, label: "Other" },
      ]);
    });

    it("nests the next level from each event's own attributes", () => {
      const base = createRecord("fire", "2026-03-10T10:00:00Z", undefined, [
        "Direction",
      ]);
      const fire = {
        ...base,
        attributes: [
          ...base.attributes,
          { depth: 1, id: "fire", name: "Fire", names: ["Fire"], path: "fire" },
        ],
      };
      const [direction] = toKeyedGroups([fire], {
        ...VIEW_KEYED,
        grouping: {
          levels: ["event-subtype", "fire"],
        },
      });

      expect(
        direction?.children.map(({ id, label }) => ({ id, label })),
      ).toStrictEqual([
        { id: "/0:event-subtype-direction/1:fire", label: "Fire" },
      ]);
    });

    it("colors a group by its key, and its events as the loaded ones are", () => {
      const [node] = toKeyedGroups(
        [createRecord("a", "2026-03-10T10:00:00Z", undefined, ["Direction"])],
        {
          ...VIEW_KEYED,
          colorOf: () => "red",
          colors: new Map([["event-subtype-direction", "blue"]]),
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
        attributes: [
          ...base.attributes,
          { depth: 1, id: "fire", name: "Fire", names: ["Fire"], path: "fire" },
        ],
      };
      const [direction] = toKeyedGroups([fire], {
        ...VIEW_KEYED,
        colors: new Map([["event-subtype-direction", "blue"]]),
        grouping: {
          levels: ["event-subtype", "fire"],
        },
      });

      expect(direction?.children).toMatchObject([{ color: "blue" }]);
    });

    it("draws nothing for no events", () => {
      expect(toKeyedGroups([], VIEW_KEYED)).toStrictEqual([]);
    });

    const attributed = (
      id: string,
      attributeIds: readonly string[],
    ): CalendarEventRecord => ({
      ...createRecord(id, "2026-03-04T15:20:00Z", undefined, []),
      attributes: attributeIds.map((attributeId) => ({
        depth: 1,
        id: attributeId,
        name: attributeId,
        names: [attributeId],
        path: attributeId,
      })),
    });
    const headers = (
      nodes: readonly EventGroupNode[],
    ): { count: number; key: null | string; label: string }[] =>
      nodes.map(({ count, key, label }) => ({ count, key, label }));

    it("heads a field's groups with their names and counts, an event of two values in both", async () => {
      const tree = toKeyedGroups(
        [
          attributed("conjunction", ["body-mars", "body-venus"]),
          attributed("ingress", ["body-venus"]),
          attributed("unattributed", []),
        ],
        {
          colorOf: undefined,
          colors: undefined,
          fields: createEventGroupFields(await findFixtureFacets()),
          grouping: { levels: ["body"] },
        },
      );

      expect(headers(tree)).toStrictEqual([
        { count: 2, key: "body-venus", label: "Venus" },
        { count: 1, key: "body-mars", label: "Mars" },
        { count: 1, key: null, label: "Other" },
      ]);
    });

    it("groups by Event Subtype by default, then nests another field's values beneath", async () => {
      const fields = createEventGroupFields(await findFixtureFacets());
      const tree = toKeyedGroups(
        [
          attributed("square", [
            "event-subtype-simple-aspect",
            "body-mars",
            "body-saturn",
          ]),
        ],
        {
          colorOf: undefined,
          colors: undefined,
          fields,
          grouping: { levels: [...defaultGroup(fields).levels, "body"] },
        },
      );

      expect(headers(tree)).toStrictEqual([
        {
          count: 1,
          key: "event-subtype-simple-aspect",
          label: "Simple Aspect",
        },
      ]);
      expect(headers(tree[0]?.children ?? [])).toStrictEqual([
        { count: 1, key: "body-mars", label: "Mars" },
        { count: 1, key: "body-saturn", label: "Saturn" },
      ]);
    });
  });
});
