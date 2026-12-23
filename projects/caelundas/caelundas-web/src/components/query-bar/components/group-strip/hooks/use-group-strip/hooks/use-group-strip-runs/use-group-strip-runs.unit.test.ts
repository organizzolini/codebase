import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { useGroupStripChange } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/hooks/use-group-strip-change/use-group-strip-change";
import { useGroupLevels } from "../../../../../../hooks/use-group-levels/use-group-levels";
import { createEventGroupFields } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useGroupStripRuns } from "./use-group-strip-runs";

const {
  flattenGroupRuns,
  iconGroupRun,
  labelGroupRun,
  listGroupFacetNames,
  pathGroupRun,
  toGroupRuns,
  toRunLevels,
} = renderHook(() => useGroupStripRuns()).result.current;
const { toGroupValue } = renderHook(() => useGroupLevels()).result.current;
const { toGrouping } = renderHook(() => useGroupStripChange()).result.current;

const FIELDS = createEventGroupFields([
  facet({
    id: "aspect",
    name: "Aspect",
    values: [
      facetValue({
        count: 3,
        depth: 1,
        id: "simple",
        name: "Simple",
        names: ["Simple"],
        path: "simple",
      }),
      facetValue({
        count: 2,
        depth: 2,
        id: "major",
        name: "Major",
        names: ["Simple", "Major"],
        path: "simple_major",
      }),
      facetValue({
        count: 1,
        depth: 3,
        id: "conjunct",
        name: "Conjunct",
        names: ["Simple", "Major", "Conjunct"],
        path: "simple_major_conjunct",
      }),
      facetValue({
        count: 2,
        depth: 1,
        id: "compound",
        name: "Compound",
        names: ["Compound"],
        path: "compound",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "stellium",
        name: "Stellium",
        names: ["Compound", "Stellium"],
        path: "compound_stellium",
      }),
    ],
  }),
  ...DERIVED_FACETS,
]);
const ASPECT = "tag:aspect";

describe(useGroupStripRuns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupStripRuns());

    expect(result.current).toStrictEqual({
      flattenGroupRuns: expect.any(Function),
      getCollapseHandlers: expect.any(Function),
      iconGroupRun: expect.any(Function),
      labelGroupRun: expect.any(Function),
      listGroupFacetNames: expect.any(Function),
      moveListItem: expect.any(Function),
      pathGroupRun: expect.any(Function),
      toGroupRuns: expect.any(Function),
      toGroupValue: expect.any(Function),
      toRunLevels: expect.any(Function),
    });
  });

  describe("group runs", () => {
    describe(toGroupRuns, () => {
      it("gathers consecutive levels of one field into one run", () => {
        const runs = toGroupRuns([
          { field: ASPECT },
          { field: ASPECT, parent: "compound" },
          { field: "period" },
        ]);

        expect(runs.map((run) => run.levels.length)).toStrictEqual([2, 1]);
      });

      it("round-trips through flattenGroupRuns", () => {
        const levels = [{ field: ASPECT }, { field: ASPECT, parent: "simple" }];

        expect(flattenGroupRuns(toGroupRuns(levels))).toStrictEqual(levels);
      });
    });

    describe(toRunLevels, () => {
      it("lists the grouping's level indexes each run covers", () => {
        const runs = toGroupRuns([
          { field: ASPECT },
          { field: ASPECT, parent: "compound" },
          { field: "period" },
        ]);

        expect(toRunLevels(runs)).toStrictEqual([[0, 1], [2]]);
      });
    });

    describe(labelGroupRun, () => {
      it("names a run by the tags it groups beneath, not their path", () => {
        const [run] = toGroupRuns([
          { field: ASPECT },
          { field: ASPECT, parent: "compound" },
        ]);

        expect(run === undefined ? "" : labelGroupRun(run, FIELDS)).toBe(
          "Compound",
        );
      });

      it("names a run of the root's own children by the root", () => {
        const [run] = toGroupRuns([{ field: ASPECT }]);

        expect(run === undefined ? "" : labelGroupRun(run, FIELDS)).toBe(
          "Aspect",
        );
      });
    });

    describe(pathGroupRun, () => {
      it("writes the root, then the tags beneath it", () => {
        const [run] = toGroupRuns([
          { field: ASPECT },
          { field: ASPECT, parent: "compound" },
        ]);

        expect(run === undefined ? "" : pathGroupRun(run, FIELDS)).toBe(
          "Aspect › Compound",
        );
      });

      it("writes the root alone beneath a tag named as the root", () => {
        const fields = createEventGroupFields([
          facet({
            id: "body",
            name: "Body",
            values: [
              facetValue({
                count: 1,
                depth: 1,
                id: "body-tag",
                name: "Body",
                names: ["Body"],
                path: "body",
              }),
            ],
          }),
        ]);
        const [run] = toGroupRuns([{ field: "tag:body", parent: "body-tag" }]);

        expect(run === undefined ? "" : pathGroupRun(run, fields)).toBe("Body");
      });

      it("writes a field the data lacks by its id, in the path and the label", () => {
        const [run] = toGroupRuns([{ field: "tag:gone" }]);

        expect(run === undefined ? "" : pathGroupRun(run, FIELDS)).toBe(
          "tag:gone",
        );
        expect(run === undefined ? "" : labelGroupRun(run, FIELDS)).toBe(
          "tag:gone",
        );
      });

      it("writes the root alone for its own children", () => {
        const [run] = toGroupRuns([{ field: ASPECT }]);

        expect(run === undefined ? "" : pathGroupRun(run, FIELDS)).toBe(
          "Aspect",
        );
      });
    });

    describe(iconGroupRun, () => {
      it("leads with the tag's own icon beneath a tag, else the root's", () => {
        const [beneath] = toGroupRuns([{ field: ASPECT, parent: "compound" }]);
        const [own] = toGroupRuns([{ field: ASPECT }]);
        const compound = FIELDS.find(
          (field) => field.id === ASPECT,
        )?.nodes.find((node) => node.id === "compound");

        expect(beneath === undefined ? "" : iconGroupRun(beneath, FIELDS)).toBe(
          compound?.icon,
        );
        expect(own === undefined ? "" : iconGroupRun(own, FIELDS)).toBe(
          FIELDS.find((field) => field.id === ASPECT)?.icon,
        );
      });
    });

    describe(toGrouping, () => {
      it("keeps one level of picked tags as more are ticked", () => {
        const first = toGrouping(["compound", "simple"], [], FIELDS);
        const second = toGrouping(
          [...toGroupValue(first, FIELDS), "stellium"],
          first,
          FIELDS,
        );

        expect(second).toStrictEqual([
          { field: ASPECT, tags: ["simple", "compound", "stellium"] },
        ]);
      });
    });

    describe("the name of picked tags", () => {
      const every = FIELDS[0]?.values.map((value) => value.id) ?? [];
      const run = (tags: string[]): ReturnType<typeof toGroupRuns>[number] => ({
        field: ASPECT,
        levels: [{ field: ASPECT, tags }],
      });

      it("counts every leaf beneath the root as its plural, with the root's own icon", () => {
        expect(labelGroupRun(run(["conjunct", "stellium"]), FIELDS)).toBe(
          "2 Aspects",
        );
        expect(iconGroupRun(run(["conjunct", "stellium"]), FIELDS)).toBe(
          FIELDS[0]?.icon,
        );
      });

      it("counts picked parents out of the tags beside them, never as their own plural", () => {
        expect(labelGroupRun(run(every), FIELDS)).toBe("5 Aspects");
        expect(
          labelGroupRun(run(["simple", "major", "conjunct"]), FIELDS),
        ).toBe("3 of 4 Aspects");
        expect(labelGroupRun(run(["compound", "stellium"]), FIELDS)).toBe(
          "2 of 3 Aspects",
        );
      });

      it("shows one tag by its own name and lists the names for the tooltip", () => {
        expect(labelGroupRun(run(["stellium"]), FIELDS)).toBe("Stellium");
        expect(pathGroupRun(run(["stellium", "conjunct"]), FIELDS)).toBe(
          "Aspect › Conjunct, Stellium",
        );
      });
    });

    describe(listGroupFacetNames, () => {
      it("names a facet for each run", () => {
        expect(
          listGroupFacetNames({
            fields: FIELDS,
            isDefaultGrouping: false,
            runs: toGroupRuns([{ field: ASPECT }, { field: "year" }]),
          }),
        ).toStrictEqual(["Aspect", "Start / Year"]);
      });

      it("names the one Tags facet of the default grouping", () => {
        expect(
          listGroupFacetNames({
            fields: FIELDS,
            isDefaultGrouping: true,
            runs: [],
          }),
        ).toStrictEqual(["Tags"]);
      });
    });
  });
});
