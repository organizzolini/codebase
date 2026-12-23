import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventGroupFields } from "./use-event-group-fields";

import type { EventGroupField } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

const { getRootGrouping } = renderHook(() => useEventGroupFields()).result
  .current;

function fieldOf(id: string): EventGroupField {
  return {
    description: "",
    id,
    isDerived: id === "month",
    label: id,
    levels: [],
    menus: {
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
    },
    nodes: [],
    options: [],
    values: [],
  };
}

describe(useEventGroupFields, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventGroupFields());

    expect(result.current).toStrictEqual({ getRootGrouping });
  });

  describe(getRootGrouping, () => {
    it("lists every tag root as a level of its own, in order", () => {
      const fields = [
        fieldOf("tag-body"),
        fieldOf("month"),
        fieldOf("tag-aspect"),
      ];

      expect(getRootGrouping(fields)).toStrictEqual([
        { field: "tag-body" },
        { field: "tag-aspect" },
      ]);
    });

    it("lists none without a tag root", () => {
      expect(getRootGrouping([fieldOf("month")])).toStrictEqual([]);
    });
  });
});
