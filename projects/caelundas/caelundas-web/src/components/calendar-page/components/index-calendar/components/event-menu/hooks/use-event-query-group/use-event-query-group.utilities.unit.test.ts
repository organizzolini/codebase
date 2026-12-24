import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryValue } from "../../../../../../../../../testing/calendar/calendar-event-query";
import { useEventGroupTags } from "../use-event-group-tags/use-event-group-tags";

import {
  addPick,
  expandLevel,
  moveToEnd,
  removePick,
  toLinkGrouping,
  toRootGrouping,
} from "./use-event-query-group.utilities";

const { listChildTags } = renderHook(() => useEventGroupTags()).result.current;
const { fields } = createQueryValue();
const CONTEXT = { fields, listChildTags };
const MARS = "body_planet_mars";
const SUN = "body_luminary_sun";

describe("the event menu's grouping changes", () => {
  describe(toRootGrouping, () => {
    it("lists every tag root as a level of its own, and no date group", () => {
      expect(toRootGrouping(fields)).toStrictEqual([["body"], ["aspect"]]);
    });
  });

  describe(toLinkGrouping, () => {
    it("is the default again for every tag root and nothing else", () => {
      expect(toLinkGrouping([["body"], ["aspect"]], fields)).toStrictEqual([]);
      expect(toLinkGrouping([["body"]], fields)).toStrictEqual([["body"]]);
    });
  });

  describe(expandLevel, () => {
    it("stands a root alone for the tags beneath it", () => {
      expect(expandLevel(["body"], CONTEXT)).toStrictEqual([SUN, MARS]);
      expect(expandLevel([MARS], CONTEXT)).toStrictEqual([MARS]);
    });
  });

  describe(moveToEnd, () => {
    it("moves a root's picks with the new one to the innermost level", () => {
      expect(moveToEnd([["body"], ["aspect"]], MARS, CONTEXT)).toStrictEqual([
        ["aspect"],
        [SUN, MARS],
      ]);
    });

    it("puts a root in place of its tags", () => {
      expect(moveToEnd([[MARS], ["month"]], "body", CONTEXT)).toStrictEqual([
        ["month"],
        ["body"],
      ]);
    });
  });

  describe(addPick, () => {
    it("joins a tag to its root's last level, and a period goes last", () => {
      expect(addPick([[SUN], ["month"]], MARS, CONTEXT)).toStrictEqual([
        [SUN, MARS],
        ["month"],
      ]);
      expect(addPick([[SUN]], "month", CONTEXT)).toStrictEqual([
        [SUN],
        ["month"],
      ]);
    });
  });

  describe(removePick, () => {
    it("takes a tag from a root's tags, and drops an emptied level", () => {
      expect(removePick([["body"]], MARS, CONTEXT)).toStrictEqual([[SUN]]);
      expect(removePick([["month"], [MARS]], "month", CONTEXT)).toStrictEqual([
        [MARS],
      ]);
    });
  });
});
