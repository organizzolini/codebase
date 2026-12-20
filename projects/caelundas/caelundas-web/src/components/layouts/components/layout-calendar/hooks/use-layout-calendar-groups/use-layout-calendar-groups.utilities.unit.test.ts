import { describe, expect, it } from "vitest";

import { findFixtureFacets } from "../../../../../../../testing/calendar/calendar-facets";
import { DAG_FIXTURE_TAGS } from "../../../../../../../testing/calendar/calendar-fixture";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";
import {
  createEventGroupFields,
  getDefaultGrouping,
} from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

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

    it("names the events with no key as Other, last, with no key", () => {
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
        { id: "/0:", key: null, label: "Other" },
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

    it("nests default scoped tag:* grouping with real facets and preserves below-root paths", async () => {
      const fields = createEventGroupFields(await findFixtureFacets());
      const grouping = getDefaultGrouping(fields);
      const event = {
        ...createRecord("conjunction", "2026-03-04T15:20:00Z", undefined, []),
        tags: [
          {
            depth: 3,
            id: "aspect_harmonic_harmonic-1_conjunct",
            name: "Conjunct",
            path: "Aspect / Simple / Major / Conjunct",
          },
          {
            depth: 1,
            id: "body_planet_mars",
            name: "Mars",
            path: "Body / Mars",
          },
          {
            depth: 1,
            id: "body_planet_venus",
            name: "Venus",
            path: "Body / Venus",
          },
        ],
      };

      const tree = toKeyedGroups([event], {
        colorOf: undefined,
        colors: undefined,
        fields,
        grouping,
      });

      expect(
        tree.map(({ key, label, path }) => ({ key, label, path })),
      ).toStrictEqual([
        { key: "aspect", label: "Aspect", path: [] },
        { key: "body", label: "Body", path: [] },
      ]);

      const [aspect, body] = tree;

      expect(
        aspect?.children.map(({ key, label, path }) => ({ key, label, path })),
      ).toStrictEqual([
        { key: "aspect_simple", label: "Simple", path: ["Simple"] },
      ]);
      expect(
        aspect?.children[0]?.children.map(({ key, label, path }) => ({
          key,
          label,
          path,
        })),
      ).toStrictEqual([
        {
          key: "aspect_simple_major",
          label: "Major",
          path: ["Simple", "Major"],
        },
      ]);
      expect(
        aspect?.children[0]?.children[0]?.children.map(
          ({ key, label, path }) => ({ key, label, path }),
        ),
      ).toStrictEqual([
        {
          key: "aspect_harmonic_harmonic-1_conjunct",
          label: "Conjunct",
          path: ["Simple", "Major", "Conjunct"],
        },
      ]);
      expect(
        body?.children.map(({ key, label, path }) => ({ key, label, path })),
      ).toStrictEqual([
        { key: "body_planet_mars", label: "Mars", path: ["Mars"] },
        { key: "body_planet_venus", label: "Venus", path: ["Venus"] },
      ]);
    });

    it("keeps multi-parent alsoUnder tags under every matching parent with the scoped path", async () => {
      const fields = createEventGroupFields(
        await findFixtureFacets({ tags: DAG_FIXTURE_TAGS }),
      );
      const grouping = getDefaultGrouping(fields);
      const event = {
        ...createRecord("dag", "2026-03-04T15:20:00Z", undefined, []),
        tags: [
          {
            depth: 1,
            id: "body_planet_venus",
            name: "Venus",
            path: "Body / Venus",
          },
          {
            depth: 2,
            id: "body_planet_venus",
            name: "Venus",
            path: "Body / Benefic / Venus",
          },
        ],
      };

      const [body] = toKeyedGroups([event], {
        colorOf: undefined,
        colors: undefined,
        fields,
        grouping,
      });

      expect(
        body?.children.map(({ key, label, path }) => ({ key, label, path })),
      ).toStrictEqual([
        {
          key: "body_planet_polarity_benefic",
          label: "Benefic",
          path: ["Benefic"],
        },
        { key: "body_planet_venus", label: "Venus", path: ["Venus"] },
      ]);

      const [benefic, directVenus] = body?.children ?? [];

      expect(
        benefic?.children.map(({ key, label, path }) => ({ key, label, path })),
      ).toStrictEqual([
        {
          key: "body_planet_venus",
          label: "Venus",
          path: ["Benefic", "Venus"],
        },
      ]);
      expect(directVenus?.children).toStrictEqual([]);
    });

    it("supports single-root explicit tags and depth-2 grouping with shallower-leaf fallback", async () => {
      const fields = createEventGroupFields(await findFixtureFacets());
      const conjunct = {
        ...createRecord("conjunct", "2026-03-04T15:20:00Z", undefined, []),
        tags: [
          {
            depth: 3,
            id: "aspect_harmonic_harmonic-1_conjunct",
            name: "Conjunct",
            path: "Aspect / Simple / Major / Conjunct",
          },
        ],
      };
      const simpleOnly = {
        ...createRecord("simple", "2026-03-05T15:20:00Z", undefined, []),
        tags: [
          {
            depth: 1,
            id: "aspect_simple",
            name: "Simple",
            path: "Aspect / Simple",
          },
        ],
      };

      const singleRoot = toKeyedGroups([conjunct], {
        colorOf: undefined,
        colors: undefined,
        fields,
        grouping: [{ field: "tag:*", tags: ["aspect"] }],
      });

      expect(
        singleRoot.map(({ key, label }) => ({ key, label })),
      ).toStrictEqual([{ key: "aspect", label: "Aspect" }]);

      const depthTwo = toKeyedGroups([conjunct, simpleOnly], {
        colorOf: undefined,
        colors: undefined,
        fields,
        grouping: [{ depth: 2, field: "tag:aspect" }],
      });

      expect(
        depthTwo.map(({ key, label, path }) => ({ key, label, path })),
      ).toStrictEqual([
        { key: "aspect_simple", label: "Simple", path: ["Simple"] },
        {
          key: "aspect_simple_major",
          label: "Major",
          path: ["Simple", "Major"],
        },
      ]);
    });
  });
});
