import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ALL_TAGS_FIELD } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";
import { createEventGroupFields } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";

import { useStripReplace } from "./use-strip-replace";

import type { EventGroupLevel } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

const FIELDS = createEventGroupFields([
  {
    id: "type",
    name: "Type",
    values: [
      { count: 2, depth: 1, id: "aspect", name: "Aspect", path: "Aspect" },
      {
        count: 1,
        depth: 2,
        id: "major",
        name: "Major Aspect",
        path: "Aspect / Major Aspect",
      },
      { count: 1, depth: 1, id: "ingress", name: "Ingress", path: "Ingress" },
    ],
  },
  {
    id: "body",
    name: "Body",
    values: [
      { count: 1, depth: 1, id: "sun", name: "Sun", path: "Sun" },
      { count: 1, depth: 1, id: "moon", name: "Moon", path: "Moon" },
    ],
  },
]);
const DAY: EventGroupLevel = { field: "day" };
const WEEKDAY: EventGroupLevel = { field: "weekday" };
const IN_ASPECT: EventGroupLevel = { field: "tag:type", parent: "aspect" };
const TYPES: EventGroupLevel = { field: "tag:type", tags: ["aspect", "major"] };

const { createGroupHandlers, replaceGroupRun } = renderHook(() =>
  useStripReplace(),
).result.current;

describe(useStripReplace, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStripReplace());

    expect(result.current).toStrictEqual({
      createGroupHandlers: expect.any(Function) as unknown,
      replaceGroupRun: expect.any(Function) as unknown,
    });
  });

  describe(replaceGroupRun, () => {
    it("puts the ticked tags in the chip's place, one level a root", () => {
      expect(
        replaceGroupRun(["aspect", "major"], {
          fields: FIELDS,
          grouping: [IN_ASPECT, WEEKDAY],
          levels: [0],
        }),
      ).toStrictEqual([TYPES, WEEKDAY]);
      expect(
        replaceGroupRun(["major", "sun", "day"], {
          fields: FIELDS,
          grouping: [WEEKDAY],
          levels: [0],
        }),
      ).toStrictEqual([
        { field: "tag:type", tags: ["major"] },
        { field: "tag:body", tags: ["sun"] },
        DAY,
      ]);
    });

    it("moves a period another chip holds, leaving no copy", () => {
      expect(
        replaceGroupRun(["day"], {
          fields: FIELDS,
          grouping: [DAY, IN_ASPECT],
          levels: [1],
        }),
      ).toStrictEqual([DAY]);
      expect(
        replaceGroupRun(["day"], {
          fields: FIELDS,
          grouping: [IN_ASPECT, DAY],
          levels: [0],
        }),
      ).toStrictEqual([DAY]);
    });

    it("brings in the tags another chip holds of a root now picked here, so a root keeps one level", () => {
      expect(
        replaceGroupRun(["sun", "moon"], {
          fields: FIELDS,
          grouping: [
            { field: "tag:type", tags: ["aspect"] },
            { field: "tag:body", tags: ["sun"] },
          ],
          levels: [0],
        }),
      ).toStrictEqual([{ field: "tag:body", tags: ["sun", "moon"] }]);
    });

    it("replaces only the chip's levels, keeping the others in order", () => {
      expect(
        replaceGroupRun(["day"], {
          fields: FIELDS,
          grouping: [IN_ASPECT, WEEKDAY],
          levels: [0],
        }),
      ).toStrictEqual([DAY, WEEKDAY]);
    });

    it("removes the chip when nothing is ticked, the default once none is left", () => {
      expect(
        replaceGroupRun([], {
          fields: FIELDS,
          grouping: [TYPES, WEEKDAY],
          levels: [0],
        }),
      ).toStrictEqual([WEEKDAY]);
      expect(
        replaceGroupRun([], { fields: FIELDS, grouping: [TYPES], levels: [0] }),
      ).toStrictEqual([]);
    });

    it("means the default for the Tag row", () => {
      expect(
        replaceGroupRun([ALL_TAGS_FIELD], {
          fields: FIELDS,
          grouping: [DAY],
          levels: [0],
        }),
      ).toStrictEqual([]);
    });

    it("picks a root alone as its own children", () => {
      expect(
        replaceGroupRun(["tag:type"], {
          fields: FIELDS,
          grouping: [WEEKDAY, DAY],
          levels: [0],
        }),
      ).toStrictEqual([{ field: "tag:type" }, DAY]);
    });
  });

  describe(createGroupHandlers, () => {
    const DEFAULT = {
      fields: FIELDS,
      grouping: [],
      isDefaultGrouping: true,
      items: [],
    };

    it("ticks the tag roots while the grouping is the default", () => {
      const { rowValues } = createGroupHandlers({
        ...DEFAULT,
        onGroupingChange: vi.fn<() => void>(),
      });

      expect(rowValues).toStrictEqual(["tag:type", "tag:body"]);
    });

    it("replaces the default's roots with a pick, and ignores a press on a root's own box", () => {
      const onGroupingChange = vi.fn<(grouping: EventGroupLevel[]) => void>();
      const { applyValues } = createGroupHandlers({
        ...DEFAULT,
        onGroupingChange,
      });

      applyValues(["tag:type", "tag:body"]);

      expect(onGroupingChange).not.toHaveBeenCalled();

      applyValues(["tag:type", "tag:body", "major"]);

      expect(onGroupingChange).toHaveBeenCalledWith([
        { field: "tag:type", tags: ["major"] },
      ]);
    });

    it("edits the levels of a grouping that is not the default", () => {
      const onGroupingChange = vi.fn<(grouping: EventGroupLevel[]) => void>();
      const { applyValues } = createGroupHandlers({
        ...DEFAULT,
        grouping: [DAY],
        isDefaultGrouping: false,
        onGroupingChange,
      });

      applyValues([]);

      expect(onGroupingChange).toHaveBeenCalledTimes(1);
    });
  });

  describe("replaceGroupRun appending", () => {
    it("adds the ticked tags at the end when the chip holds no level", () => {
      expect(
        replaceGroupRun(["sun"], {
          fields: FIELDS,
          grouping: [DAY],
          levels: [],
        }),
      ).toStrictEqual([DAY, { field: "tag:body", tags: ["sun"] }]);
    });
  });
});
