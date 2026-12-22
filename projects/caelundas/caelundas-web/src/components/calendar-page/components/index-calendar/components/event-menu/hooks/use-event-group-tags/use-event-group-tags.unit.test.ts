import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useEventGroupTags } from "./use-event-group-tags";

const { listChildTags, listLeafIds, pluralize, summarizeTags } = renderHook(
  () => useEventGroupTags(),
).result.current;

const [BODY] = createEventGroupFields([
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({
        count: 9,
        depth: 1,
        id: "planet",
        name: "Planet",
        names: ["Planet"],
        path: "planet",
      }),
      facetValue({
        count: 5,
        depth: 2,
        id: "inner",
        name: "Inner",
        names: ["Planet", "Inner"],
        path: "planet_inner",
      }),
      facetValue({
        count: 2,
        depth: 3,
        id: "jupiter",
        name: "Jupiter",
        names: ["Planet", "Inner", "Jupiter"],
        path: "planet_inner_jupiter",
      }),
      facetValue({
        count: 2,
        depth: 2,
        id: "neptune",
        name: "Neptune",
        names: ["Planet", "Neptune"],
        path: "planet_neptune",
      }),
      facetValue({
        count: 2,
        depth: 1,
        id: "social",
        name: "Social",
        names: ["Social"],
        path: "social",
      }),
      facetValue({
        count: 2,
        depth: 2,
        id: "jupiter",
        name: "Jupiter",
        names: ["Social", "Jupiter"],
        parents: ["Inner"],
        path: "social_jupiter",
      }),
    ],
  }),
]);

if (BODY === undefined) {
  throw new Error("The fixture has a field.");
}

describe(useEventGroupTags, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventGroupTags());

    expect(result.current).toStrictEqual({
      listChildTags: expect.any(Function),
      listDescendantIds: expect.any(Function),
      listLeafIds: expect.any(Function),
      pluralize: expect.any(Function),
      summarizeTags: expect.any(Function),
    });
  });

  describe("tags of a group level", () => {
    describe(listChildTags, () => {
      it("lists the tags directly beneath a tag, or the root", () => {
        expect(listChildTags(BODY, "planet")).toStrictEqual([
          "inner",
          "neptune",
        ]);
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
          facet({
            id: "lunar",
            name: "Lunar",
            values: [
              facetValue({
                count: 1,
                depth: 1,
                id: "phase",
                name: "Phase",
                names: ["Phase"],
                path: "phase",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "new",
                name: "New",
                names: ["Phase", "New"],
                path: "phase_new",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "full",
                name: "Full",
                names: ["Phase", "Full"],
                path: "phase_full",
              }),
              facetValue({
                count: 1,
                depth: 1,
                id: "apsis",
                name: "Apsis",
                names: ["Apsis"],
                path: "apsis",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "peri",
                name: "Peri",
                names: ["Apsis", "Peri"],
                path: "apsis_peri",
              }),
            ],
          }),
        ]);

        if (lunar === undefined) {
          throw new Error("The fixture has a field.");
        }

        expect(summarizeTags(lunar, ["new", "full", "peri"]).label).toBe(
          "3 Lunars",
        );
        expect(summarizeTags(lunar, ["new", "peri"]).label).toBe(
          "2 of 3 Lunars",
        );
        expect(summarizeTags(lunar, ["new", "full"]).label).toBe("2 Phases");
        expect(summarizeTags(lunar, ["phase"]).label).toBe("Phase");
      });

      it("counts picked parents out of the tags beside them, as leaves are counted", () => {
        const [aspect] = createEventGroupFields([
          facet({
            id: "aspect",
            name: "Aspect",
            values: [
              facetValue({
                count: 1,
                depth: 1,
                id: "simple",
                name: "Simple",
                names: ["Simple"],
                path: "simple",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "major",
                name: "Major",
                names: ["Simple", "Major"],
                path: "simple_major",
              }),
              facetValue({
                count: 1,
                depth: 3,
                id: "trine",
                name: "Trine",
                names: ["Simple", "Major", "Trine"],
                path: "simple_major_trine",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "minor",
                name: "Minor",
                names: ["Simple", "Minor"],
                path: "simple_minor",
              }),
              facetValue({
                count: 1,
                depth: 3,
                id: "quintile",
                name: "Quintile",
                names: ["Simple", "Minor", "Quintile"],
                path: "simple_minor_quintile",
              }),
              facetValue({
                count: 1,
                depth: 1,
                id: "compound",
                name: "Compound",
                names: ["Compound"],
                path: "compound",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "triple",
                name: "Triple",
                names: ["Compound", "Triple"],
                path: "compound_triple",
              }),
              facetValue({
                count: 1,
                depth: 3,
                id: "yod",
                name: "Yod",
                names: ["Compound", "Triple", "Yod"],
                path: "compound_triple_yod",
              }),
            ],
          }),
        ]);

        if (aspect === undefined) {
          throw new Error("The fixture has a field.");
        }

        expect(
          summarizeTags(aspect, ["major", "minor", "triple"]),
        ).toMatchObject({
          label: "3 Aspects",
          names: ["Major", "Minor", "Triple"],
        });
        expect(summarizeTags(aspect, ["major", "triple"]).label).toBe(
          "2 of 3 Aspects",
        );
        expect(summarizeTags(BODY, ["inner", "neptune"]).label).toBe(
          "2 Planets",
        );
        expect(
          summarizeTags(BODY, ["planet", "jupiter", "neptune"]).label,
        ).toBe("3 of 5 Bodies");
      });

      it("lists the leaves under each tag, once", () => {
        expect(listLeafIds(BODY.values, "")).toStrictEqual([
          "jupiter",
          "neptune",
        ]);
        expect(listLeafIds(BODY.values, "planet")).toStrictEqual([
          "jupiter",
          "neptune",
        ]);
      });
    });
  });
});
