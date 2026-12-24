import { describe, expect, it } from "vitest";

import { findFixtureFacets } from "../../../../../../../testing/calendar/calendar-facets";
import { DAG_FIXTURE_TAGS } from "../../../../../../../testing/calendar/calendar-fixture";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";
import { createEventGroupFields } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { defaultGroup } from "../../../../../query-bar/query-string.utilities";

import { toKeyedGroups } from "./use-layout-calendar-groups.utilities";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

describe("event group tree utilities", () => {
  describe(toKeyedGroups, () => {
    const VIEW_KEYED = {
      colorOf: undefined,
      colors: undefined,
      fields: [],
      grouping: [["id-Aspect", "id-Sign"]],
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
          { depth: 1, id: "fire", name: "Fire", names: ["Fire"], path: "fire" },
        ],
      };
      const [aspect] = toKeyedGroups([fire], {
        ...VIEW_KEYED,
        grouping: [["id-Aspect", "id-Sign"], ["fire"]],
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
          { depth: 1, id: "fire", name: "Fire", names: ["Fire"], path: "fire" },
        ],
      };
      const [aspect] = toKeyedGroups([fire], {
        ...VIEW_KEYED,
        colors: new Map([["id-Aspect", "blue"]]),
        grouping: [["id-Aspect", "id-Sign"], ["fire"]],
      });

      expect(aspect?.children).toMatchObject([{ color: "blue" }]);
    });

    it("draws nothing for no events", () => {
      expect(toKeyedGroups([], VIEW_KEYED)).toStrictEqual([]);
    });

    it("nests default scoped tags grouping with real facets and preserves below-root paths", async () => {
      const fields = createEventGroupFields(await findFixtureFacets());
      const grouping = defaultGroup(fields);
      const event = {
        ...createRecord("conjunction", "2026-03-04T15:20:00Z", undefined, []),
        tags: [
          {
            depth: 3,
            id: "aspect_harmonic_harmonic-1_conjunct",
            name: "Conjunct",
            names: ["Aspect", "Simple", "Major", "Conjunct"],
            path: "aspect_simple_major_conjunct",
          },
          {
            depth: 1,
            id: "body_planet_mars",
            name: "Mars",
            names: ["Body", "Mars"],
            path: "body_mars",
          },
          {
            depth: 1,
            id: "body_planet_venus",
            name: "Venus",
            names: ["Body", "Venus"],
            path: "body_venus",
          },
        ],
      };

      const tree = toKeyedGroups([event], {
        colorOf: undefined,
        colors: undefined,
        fields,
        grouping,
      });

      expect(tree.map(({ key, label }) => ({ key, label }))).toStrictEqual([
        { key: "aspect", label: "Aspect" },
        { key: "body", label: "Body" },
      ]);

      const [aspect, body] = tree;

      expect(
        aspect?.children.map(({ key, label }) => ({ key, label })),
      ).toStrictEqual([{ key: "aspect_simple", label: "Simple" }]);
      expect(
        aspect?.children[0]?.children.map(({ key, label }) => ({ key, label })),
      ).toStrictEqual([
        {
          key: "aspect_simple_major",
          label: "Major",
        },
      ]);
      expect(
        aspect?.children[0]?.children[0]?.children.map(({ key, label }) => ({
          key,
          label,
        })),
      ).toStrictEqual([
        {
          key: "aspect_harmonic_harmonic-1_conjunct",
          label: "Conjunct",
        },
      ]);
      expect(
        body?.children.map(({ key, label }) => ({ key, label })),
      ).toStrictEqual([
        { key: "body_planet_mars", label: "Mars" },
        { key: "body_planet_venus", label: "Venus" },
      ]);
    });

    it("keeps multi-parent tags under every matching parent", async () => {
      const fields = createEventGroupFields(
        await findFixtureFacets({ tags: DAG_FIXTURE_TAGS }),
      );
      const grouping = defaultGroup(fields);
      const event = {
        ...createRecord("dag", "2026-03-04T15:20:00Z", undefined, []),
        tags: [
          {
            depth: 1,
            id: "body_planet_venus",
            name: "Venus",
            names: ["Body", "Venus"],
            path: "body_venus",
          },
          {
            depth: 2,
            id: "body_planet_venus",
            name: "Venus",
            names: ["Body", "Benefic", "Venus"],
            path: "body_benefic_venus",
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
        body?.children.map(({ key, label }) => ({ key, label })),
      ).toStrictEqual([
        {
          key: "body_planet_polarity_benefic",
          label: "Benefic",
        },
        { key: "body_planet_venus", label: "Venus" },
      ]);

      const [benefic, directVenus] = body?.children ?? [];

      expect(
        benefic?.children.map(({ key, label }) => ({ key, label })),
      ).toStrictEqual([
        {
          key: "body_planet_venus",
          label: "Venus",
        },
      ]);
      expect(directVenus?.children).toStrictEqual([]);
    });

    it("splits a level of one slug by the tags beneath it, a shallower leaf going to Other", async () => {
      const fields = createEventGroupFields(await findFixtureFacets());
      const conjunct = {
        ...createRecord("conjunct", "2026-03-04T15:20:00Z", undefined, []),
        tags: [
          {
            depth: 3,
            id: "aspect_harmonic_harmonic-1_conjunct",
            name: "Conjunct",
            names: ["Aspect", "Simple", "Major", "Conjunct"],
            path: "aspect_simple_major_conjunct",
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
            names: ["Aspect", "Simple"],
            path: "aspect_simple",
          },
        ],
      };

      const depthTwo = toKeyedGroups([conjunct, simpleOnly], {
        colorOf: undefined,
        colors: undefined,
        fields,
        grouping: [["aspect_simple"]],
      });

      expect(depthTwo.map(({ key, label }) => ({ key, label }))).toStrictEqual([
        { key: "aspect_simple_major", label: "Major" },
        { key: null, label: "Other" },
      ]);
    });
  });

  describe("levels that refine", () => {
    const tag = (
      id: string,
      path: string,
    ): CalendarEventRecord["tags"][number] => ({
      depth: 1,
      id,
      name: id,
      names: [id],
      path,
    });
    const view = { colorOf: undefined, colors: undefined, fields: [] };
    const event = {
      ...createRecord("a", "2026-03-10T10:00:00Z", undefined, []),
      tags: [
        tag("planet", "body_planet"),
        tag("planet", "sky_planet"),
        tag("planet", "body_planet"),
      ],
    };

    it("names a tag the facets do not hold by itself, once for every path it is at", () => {
      expect(
        toKeyedGroups([event], { ...view, grouping: [["planet"]] }),
      ).toMatchObject([{ key: "planet", label: "planet" }]);
    });

    it("leaves a parent whole at a level that holds nothing", () => {
      const [node] = toKeyedGroups([event], {
        ...view,
        grouping: [["planet"], []],
      });

      expect(node?.events).toHaveLength(1);
    });
  });
});
