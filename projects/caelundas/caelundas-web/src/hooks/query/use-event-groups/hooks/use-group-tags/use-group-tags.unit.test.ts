import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createEventGroupFields } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";

import { useGroupTags } from "./use-group-tags";

const [BODY] = createEventGroupFields([
  {
    id: "body",
    name: "Body",
    values: [
      { count: 9, depth: 1, id: "planet", name: "Planet", path: "Planet" },
      {
        count: 5,
        depth: 2,
        id: "inner",
        name: "Inner",
        path: "Planet / Inner",
      },
      {
        count: 2,
        depth: 3,
        id: "jupiter",
        name: "Jupiter",
        path: "Planet / Inner / Jupiter",
      },
      {
        count: 2,
        depth: 2,
        id: "neptune",
        name: "Neptune",
        path: "Planet / Neptune",
      },
      {
        count: 2,
        depth: 1,
        id: "social",
        name: "Social",
        path: "Social",
      },
      {
        alsoUnder: ["Planet / Inner"],
        count: 2,
        depth: 2,
        id: "jupiter",
        name: "Jupiter",
        path: "Social / Jupiter",
      },
    ],
  },
]);

if (BODY === undefined) {
  throw new Error("The fixture has a field.");
}

const { listChildTags, listLeafIds, pluralize, summarizeTags } = renderHook(
  () => useGroupTags(),
).result.current;

describe(useGroupTags, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupTags());

    expect(result.current).toStrictEqual({
      listChildTags: expect.any(Function) as unknown,
      listLeafIds: expect.any(Function) as unknown,
      pluralize: expect.any(Function) as unknown,
      summarizeTags: expect.any(Function) as unknown,
    });
  });

  describe(listChildTags, () => {
    it("lists the tags directly beneath a tag, or the root", () => {
      expect(listChildTags(BODY, "planet")).toStrictEqual(["inner", "neptune"]);
      expect(listChildTags(BODY)).toStrictEqual(["planet", "social"]);
      expect(listChildTags(BODY, "neptune")).toStrictEqual([]);
    });
  });

  describe(pluralize, () => {
    it("changes a consonant and y to ies, and adds an s otherwise", () => {
      expect(pluralize("Body")).toBe("Bodies");
      expect(pluralize("Planet")).toBe("Planets");
      expect(pluralize("Day")).toBe("Days");
    });
  });

  describe(summarizeTags, () => {
    it("names one tag by itself, with its name listed", () => {
      expect(summarizeTags(BODY, ["neptune"])).toMatchObject({
        label: "Neptune",
        names: ["Neptune"],
      });
    });

    it("counts leaves only as the plural of the root", () => {
      expect(summarizeTags(BODY, ["jupiter", "neptune"]).label).toBe(
        "2 Bodies",
      );
    });

    it("counts leaves out of the leaves beneath their nearest shared tag, never the tags between", () => {
      const [lunar] = createEventGroupFields([
        {
          id: "lunar",
          name: "Lunar",
          values: [
            { count: 1, depth: 1, id: "phase", name: "Phase", path: "Phase" },
            { count: 1, depth: 2, id: "new", name: "New", path: "Phase / New" },
            {
              count: 1,
              depth: 2,
              id: "full",
              name: "Full",
              path: "Phase / Full",
            },
            { count: 1, depth: 1, id: "apsis", name: "Apsis", path: "Apsis" },
            {
              count: 1,
              depth: 2,
              id: "peri",
              name: "Peri",
              path: "Apsis / Peri",
            },
          ],
        },
      ]);

      if (lunar === undefined) {
        throw new Error("The fixture has a field.");
      }

      expect(summarizeTags(lunar, ["new", "full", "peri"]).label).toBe(
        "3 Lunars",
      );
      expect(summarizeTags(lunar, ["new", "peri"]).label).toBe("2 of 3 Lunars");
      expect(summarizeTags(lunar, ["new", "full"]).label).toBe("2 Phases");
      expect(summarizeTags(lunar, ["phase"]).label).toBe("Phase");
    });

    it("names a parent picked itself beside the leaves picked", () => {
      expect(summarizeTags(BODY, ["planet", "jupiter", "neptune"]).label).toBe(
        "Planet, 2 Bodies",
      );
      expect(summarizeTags(BODY, ["inner", "neptune"]).label).toBe(
        "Inner, Neptune",
      );
    });

    it("lists the leaves under each tag, once", () => {
      expect(listLeafIds(BODY.values, "")).toStrictEqual([
        "jupiter",
        "neptune",
      ]);
      expect(listLeafIds(BODY.values, "Planet")).toStrictEqual([
        "jupiter",
        "neptune",
      ]);
    });
  });
});
