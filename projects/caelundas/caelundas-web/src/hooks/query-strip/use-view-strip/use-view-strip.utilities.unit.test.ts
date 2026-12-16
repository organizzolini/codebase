import { describe, expect, it } from "vitest";

import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import { listPickedTagIds, toViewFilter } from "./use-view-strip.utilities";

import type { EventFilterNode } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

const KEPT: EventFilterNode = {
  id: "kept",
  operator: "is_any_of",
  path: ["tag:aspect"],
  type: "rule",
  value: ["major"],
};

const OMITTED: EventFilterNode = {
  id: "omitted",
  operator: "is_none_of",
  path: ["tag:temporality"],
  type: "rule",
  value: ["boundary"],
};

describe("use-view-strip utilities", () => {
  describe(toViewFilter, () => {
    it("writes the opening filter for a view with no kept tags and nothing omitted", () => {
      expect.hasAssertions();

      expect(toViewFilter("all", [], [])).toBe(EMPTY_EVENT_FILTER);
    });

    it("joins several kept tags with an or, and a single one with an and", () => {
      expect.hasAssertions();

      expect(toViewFilter("two", [KEPT, OMITTED], [])).toMatchObject({
        combinator: "or",
        id: "view-two",
        rules: [KEPT, OMITTED],
      });
      expect(toViewFilter("one", [KEPT], [])).toMatchObject({
        combinator: "and",
        rules: [KEPT],
      });
    });

    it("ands the kept tags with each omitted tag", () => {
      expect.hasAssertions();

      expect(toViewFilter("one", [KEPT], [OMITTED])).toMatchObject({
        combinator: "and",
        id: "view-one",
        rules: [
          { combinator: "and", id: "view-one-kept", rules: [KEPT] },
          OMITTED,
        ],
      });
    });

    it("keeps only the omitted tags when the view keeps none", () => {
      expect.hasAssertions();

      expect(toViewFilter("none", [], [OMITTED])).toMatchObject({
        combinator: "and",
        rules: [OMITTED],
      });
    });
  });

  describe(listPickedTagIds, () => {
    const VALUES = [
      { id: "simple", path: "Simple" },
      { id: "major", path: "Simple / Major" },
      { id: "trine", path: "Simple / Major / Trine" },
      { id: "square", path: "Simple / Major / Square" },
      { id: "triple", path: "Compound / Triple" },
      { id: "yod", path: "Compound / Triple / Yod" },
      { id: "kite", path: "Compound / Quadruple / Kite" },
      { id: "venus", path: "Planet / Venus" },
      { id: "venus", path: "Planet / Polarity / Benefic / Venus" },
    ];

    it("picks the tag at each path, in path order, leaving out paths the data lacks", () => {
      expect(
        listPickedTagIds(VALUES, {
          paths: ["Compound / Triple", "Simple / Major", "Simple / Minor"],
          root: "Aspect",
        }),
      ).toStrictEqual(["triple", "major"]);
    });

    it("picks the leaves beneath each path with leaves, never a tag between", () => {
      expect(
        listPickedTagIds(VALUES, {
          leaves: true,
          paths: ["Simple", "Compound / Triple"],
          root: "Aspect",
        }),
      ).toStrictEqual(["trine", "square", "yod"]);
    });

    it("picks a tag under several paths once", () => {
      expect(
        listPickedTagIds(VALUES, {
          leaves: true,
          paths: ["Planet"],
          root: "Body",
        }),
      ).toStrictEqual(["venus"]);
    });
  });
});
