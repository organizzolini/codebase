import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { findFixtureAttributes } from "../../../../../../../../../../../testing/calendar/calendar-attributes";
import {
  attributeValue,
  valuedAttribute,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";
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
      valuedAttribute({
        id: "kind",
        name: "Kind",
        values: [
          attributeValue({
            count: 1,
            id: "kind-planetary",
            name: "Planetary",
          }),
          attributeValue({
            count: 1,
            id: "kind-eclipse",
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
        facets: ["kind"],
      },
    };

    it("puts an event in the group of each key it has, sorted by rank", () => {
      const both = createRecord("both", "2026-03-10T10:00:00Z", undefined, [
        "Eclipse",
        "Planetary",
      ]);

      expect(
        toKeyedGroups([both], VIEW_KEYED).map(({ count, id, label }) => ({
          count,
          id,
          label,
        })),
      ).toStrictEqual([
        { count: 1, id: "/0:kind-planetary", label: "Planetary" },
        { count: 1, id: "/0:kind-eclipse", label: "Eclipse" },
      ]);
    });

    it.each([
      ["kind", "ASCENDING", ["Planetary", "Eclipse", "Other"]],
      ["kind", "DESCENDING", ["Eclipse", "Planetary", "Other"]],
      ["count", "ASCENDING", ["Planetary", "Eclipse", "Other"]],
      ["count", "DESCENDING", ["Eclipse", "Planetary", "Other"]],
    ] as const)(
      "orders the groups by %s %s, those with no key last",
      (field, order, labels) => {
        const events = ["Planetary", "Eclipse", "Eclipse", undefined].map(
          (kind, index) =>
            createRecord(
              String(index),
              "2026-03-10T10:00:00Z",
              undefined,
              kind === undefined ? [] : [kind],
            ),
        );

        expect(
          toKeyedGroups(events, {
            ...VIEW_KEYED,
            sort: [{ field, order }],
          }).map(({ label }) => label),
        ).toStrictEqual(labels);
      },
    );

    it("names the events with no key as Other, last, with no key", () => {
      const keyless = createRecord(
        "none",
        "2026-03-10T10:00:00Z",
        undefined,
        [],
      );
      const keyed = createRecord("some", "2026-03-10T10:00:00Z", undefined, [
        "Planetary",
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
          id: "/0:kind-planetary",
          key: "kind-planetary",
          label: "Planetary",
        },
        { id: "/0:", key: null, label: "Other" },
      ]);
    });

    it("nests the next facet from each event's own attributes", () => {
      const base = createRecord("fire", "2026-03-10T10:00:00Z", undefined, [
        "Planetary",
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
          facets: ["kind", "fire"],
        },
      });

      expect(
        direction?.children.map(({ id, label }) => ({ id, label })),
      ).toStrictEqual([{ id: "/0:kind-planetary/1:fire", label: "Fire" }]);
    });

    it("colors a group by its key, and its events as the loaded ones are", () => {
      const [node] = toKeyedGroups(
        [createRecord("a", "2026-03-10T10:00:00Z", undefined, ["Planetary"])],
        {
          ...VIEW_KEYED,
          colorOf: () => "red",
          colors: new Map([["kind-planetary", "blue"]]),
        },
      );

      expect(node).toMatchObject({
        color: "blue",
        events: [{ color: "red", id: "a" }],
      });
    });

    it("gives a nested group with no color of its own its parent's", () => {
      const base = createRecord("fire", "2026-03-10T10:00:00Z", undefined, [
        "Planetary",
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
        colors: new Map([["kind-planetary", "blue"]]),
        grouping: {
          facets: ["kind", "fire"],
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
          fields: createEventGroupFields(await findFixtureAttributes()),
          grouping: { facets: ["body"] },
        },
      );

      expect(headers(tree)).toStrictEqual([
        { count: 2, key: "body-venus", label: "Venus" },
        { count: 1, key: "body-mars", label: "Mars" },
        { count: 1, key: null, label: "Other" },
      ]);
    });

    it("groups by Kind by default, then nests another field's values beneath", async () => {
      const fields = createEventGroupFields(await findFixtureAttributes());
      const tree = toKeyedGroups(
        [attributed("square", ["kind-aspect", "body-mars", "body-saturn"])],
        {
          colorOf: undefined,
          colors: undefined,
          fields,
          grouping: { facets: [...defaultGroup(fields).facets, "body"] },
        },
      );

      expect(headers(tree)).toStrictEqual([
        {
          count: 1,
          key: "kind-aspect",
          label: "Aspect",
        },
      ]);
      expect(headers(tree[0]?.children ?? [])).toStrictEqual([
        { count: 1, key: "body-mars", label: "Mars" },
        { count: 1, key: "body-saturn", label: "Saturn" },
      ]);
    });
  });
});
