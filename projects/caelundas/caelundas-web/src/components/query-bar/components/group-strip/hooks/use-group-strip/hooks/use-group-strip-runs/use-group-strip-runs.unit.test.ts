import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { useGroupLevels } from "../../../../../../hooks/use-group-levels/use-group-levels";
import { createEventGroupFields } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useGroupStripChange } from "../use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change";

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
    id: "event-type",
    name: "Event Type",
    values: [
      facetValue({ count: 3, id: "event-type_direction", name: "Direction" }),
    ],
  }),
  facet({
    id: "body",
    isDefaultGroup: false,
    name: "Body",
    values: [
      facetValue({
        count: 2,
        id: "body_sun",
        name: "Sun",
        section: "Luminaries",
      }),
      facetValue({
        count: 2,
        id: "body_mars",
        name: "Mars",
        section: "Planets",
      }),
      facetValue({
        count: 1,
        id: "body_venus",
        name: "Venus",
        section: "Planets",
      }),
    ],
  }),
  ...DERIVED_FACETS,
]);
const BODY = "tag:body";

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
    const run = (tags?: string[]): ReturnType<typeof toGroupRuns>[number] => ({
      field: BODY,
      levels: [{ field: BODY, ...(tags === undefined ? {} : { tags }) }],
    });

    describe(toGroupRuns, () => {
      it("gathers consecutive levels of one field into one run", () => {
        const runs = toGroupRuns([
          { field: BODY },
          { field: BODY },
          { field: "period" },
        ]);

        expect(runs.map((entry) => entry.levels.length)).toStrictEqual([2, 1]);
      });

      it("round-trips through flattenGroupRuns", () => {
        const levels = [{ field: BODY }, { field: "year" }];

        expect(flattenGroupRuns(toGroupRuns(levels))).toStrictEqual(levels);
      });
    });

    describe(toRunLevels, () => {
      it("lists the grouping's level indexes each run covers", () => {
        const runs = toGroupRuns([
          { field: BODY },
          { field: BODY },
          { field: "period" },
        ]);

        expect(toRunLevels(runs)).toStrictEqual([[0, 1], [2]]);
      });
    });

    describe("the name of a run", () => {
      it("reads the field alone, never a count, when the whole field is on", () => {
        expect(labelGroupRun(run(), FIELDS)).toBe("Body");
        expect(pathGroupRun(run(), FIELDS)).toBe("Body");
        expect(iconGroupRun(run(), FIELDS)).toBe(FIELDS[1]?.icon);
      });

      it("reads one value by its own name and icon", () => {
        expect(labelGroupRun(run(["body_mars"]), FIELDS)).toBe("Mars");
        expect(pathGroupRun(run(["body_mars"]), FIELDS)).toBe("Body › Mars");
        expect(iconGroupRun(run(["body_mars"]), FIELDS)).not.toBe(
          FIELDS[1]?.icon,
        );
      });

      it("counts several values out of the field's, listing each in the tooltip", () => {
        const some = run(["body_sun", "body_mars"]);

        expect(labelGroupRun(some, FIELDS)).toBe("2 of 3 Bodies");
        expect(pathGroupRun(some, FIELDS)).toBe("Body › Sun, Mars");
        expect(iconGroupRun(some, FIELDS)).toBe(FIELDS[1]?.icon);
      });

      it("adds nothing for a value named as its field", () => {
        const fields = createEventGroupFields([
          facet({
            id: "twilight",
            name: "Twilight",
            values: [
              facetValue({ count: 1, id: "twilight_dusk", name: "Twilight" }),
            ],
          }),
        ]);

        expect(
          pathGroupRun(
            {
              field: "tag:twilight",
              levels: [{ field: "tag:twilight", tags: ["twilight_dusk"] }],
            },
            fields,
          ),
        ).toBe("Twilight");
      });

      it("writes a field the data lacks by its id, in the path and the label", () => {
        const [gone] = toGroupRuns([{ field: "tag:gone" }]);

        expect(gone === undefined ? "" : pathGroupRun(gone, FIELDS)).toBe(
          "tag:gone",
        );
        expect(gone === undefined ? "" : labelGroupRun(gone, FIELDS)).toBe(
          "tag:gone",
        );
      });
    });

    describe(toGrouping, () => {
      it("keeps one level of picked values as more are ticked", () => {
        const first = toGrouping(["body_mars"], [], FIELDS);
        const second = toGrouping(
          [...toGroupValue(first), "body_sun"],
          first,
          FIELDS,
        );

        expect(second).toStrictEqual([
          { field: BODY, tags: ["body_mars", "body_sun"] },
        ]);
      });
    });

    describe(listGroupFacetNames, () => {
      it("names a facet for each run", () => {
        expect(
          listGroupFacetNames({
            fields: FIELDS,
            runs: toGroupRuns([{ field: BODY }, { field: "year" }]),
          }),
        ).toStrictEqual(["Body", "Start / Year"]);
      });
    });
  });
});
