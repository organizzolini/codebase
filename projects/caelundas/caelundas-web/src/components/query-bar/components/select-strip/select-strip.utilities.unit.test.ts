import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { restrictSortKeys, toColumnsSearch } from "./select-strip.utilities";

const FIELDS = createEventGroupFields([
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "planet",
        name: "Planet",
        path: "planet",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "venus",
        name: "Venus",
        path: "planet_venus",
      }),
    ],
  }),
  facet({ id: "zodiac", name: "Zodiac" }),
]);
describe("select strip utilities", () => {
  describe("sorts of hidden columns", () => {
    const sortsLeft = (
      fields: readonly string[],
      columns: readonly string[],
    ): string[] | undefined =>
      toColumnsSearch(
        {
          sort: fields.map((field) => ({
            field,
            order: "ASCENDING" as const,
          })),
        },
        columns,
        FIELDS,
      ).sort?.map((level) => level.field);

    it("takes the sorts of an unselected column away, whichever it is", () => {
      const sorts = ["name", "duration", "start"];

      expect(sortsLeft(sorts, ["name"])).toStrictEqual(["name"]);
      expect(sortsLeft(sorts, ["duration"])).toStrictEqual(["duration"]);
      expect(sortsLeft(["start"], ["name"])).toBeUndefined();
    });

    it("keeps Tags, Event count and metrics, which depend on no column", () => {
      const sorts = ["group", "count", "progressive-events"];

      expect(sortsLeft(sorts, ["name"])).toStrictEqual(sorts);
    });

    it("takes a tag sort away with its root's column, and keeps it with the root or the tag", () => {
      const sorts = ["body", "planet"];

      expect(sortsLeft(sorts, ["name"])).toBeUndefined();
      expect(sortsLeft(sorts, ["body"])).toStrictEqual(sorts);
      expect(sortsLeft(sorts, ["planet"])).toStrictEqual(sorts);
      expect(sortsLeft(sorts, ["zodiac"])).toBeUndefined();
    });

    it("offers Tags and Event count always, the rest with their column", () => {
      expect(restrictSortKeys([])).toStrictEqual(["group", "count"]);
      expect(restrictSortKeys(["duration", "start"])).toStrictEqual([
        "group",
        "count",
        "duration",
        "start",
      ]);
    });
  });
});
