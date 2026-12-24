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

import { useGroupStripLevels } from "./use-group-strip-levels";

import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";

const { iconStripLevel, labelStripLevel, listGroupFacetNames, pathStripLevel } =
  renderHook(() => useGroupStripLevels()).result.current;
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

describe(useGroupStripLevels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupStripLevels());

    expect(result.current).toStrictEqual({
      getCollapseHandlers: expect.any(Function),
      iconStripLevel: expect.any(Function),
      labelStripLevel: expect.any(Function),
      listGroupFacetNames: expect.any(Function),
      moveListItem: expect.any(Function),
      pathStripLevel: expect.any(Function),
      toGroupValue: expect.any(Function),
    });
  });

  describe("group levels", () => {
    const level = (tags?: string[]): EventGroupLevelInput => ({
      field: BODY,
      ...(tags === undefined ? {} : { tags }),
    });

    describe("the name of a level", () => {
      it("reads the field alone, never a count, when the whole field is on", () => {
        expect(labelStripLevel(level(), FIELDS)).toBe("Body");
        expect(pathStripLevel(level(), FIELDS)).toBe("Body");
        expect(iconStripLevel(level(), FIELDS)).toBe(FIELDS[1]?.icon);
      });

      it("reads one value by its own name and icon", () => {
        expect(labelStripLevel(level(["body_mars"]), FIELDS)).toBe("Mars");
        expect(pathStripLevel(level(["body_mars"]), FIELDS)).toBe(
          "Body › Mars",
        );
        expect(iconStripLevel(level(["body_mars"]), FIELDS)).not.toBe(
          FIELDS[1]?.icon,
        );
      });

      it("counts several values out of the field's, listing each in the tooltip", () => {
        const some = level(["body_sun", "body_mars"]);

        expect(labelStripLevel(some, FIELDS)).toBe("2 of 3 Bodies");
        expect(pathStripLevel(some, FIELDS)).toBe("Body › Sun, Mars");
        expect(iconStripLevel(some, FIELDS)).toBe(FIELDS[1]?.icon);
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
          pathStripLevel(
            { field: "tag:twilight", tags: ["twilight_dusk"] },
            fields,
          ),
        ).toBe("Twilight");
      });

      it("writes a field the data lacks by its id, in the path and the label", () => {
        const gone = { field: "tag:gone" };

        expect(pathStripLevel(gone, FIELDS)).toBe("tag:gone");
        expect(labelStripLevel(gone, FIELDS)).toBe("tag:gone");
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
      it("names a facet for each level", () => {
        expect(
          listGroupFacetNames({
            fields: FIELDS,
            grouping: [{ field: BODY }, { field: "year" }],
          }),
        ).toStrictEqual(["Body", "Start / Year"]);
      });
    });
  });
});
