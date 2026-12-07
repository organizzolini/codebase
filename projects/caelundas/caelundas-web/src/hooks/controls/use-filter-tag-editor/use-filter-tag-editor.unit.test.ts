import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFilterTagEditor } from "./use-filter-tag-editor";

import type { TagTreeRow } from "../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";

const { describeAlsoUnder, describeHandle, toBoxState } = renderHook(() =>
  useFilterTagEditor(),
).result.current;

describe(useFilterTagEditor, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterTagEditor());

    expect(result.current).toStrictEqual({
      describeAlsoUnder: expect.any(Function),
      describeHandle: expect.any(Function),
      toBoxState: expect.any(Function),
    });
  });

  it("notes the other parents of a tag under several, by name and by path", () => {
    expect(
      describeAlsoUnder({
        data: {
          alsoUnder: ["Planet / Benefic", "Luminary"],
          depth: 1,
          name: "x",
        },
        label: "x",
        value: "x",
      }),
    ).toStrictEqual({
      text: "also Benefic, Luminary",
      title: "Also under Planet / Benefic, Luminary",
    });
  });

  it("notes nothing for a tag under one parent", () => {
    expect(describeAlsoUnder({ label: "x", value: "x" })).toBeUndefined();
  });

  it("names the handle by what it does", () => {
    const row: TagTreeRow = {
      depth: 0,
      hasChildren: true,
      isExpanded: true,
      isFolder: false,
      item: { label: "Sign", value: "sign" },
      name: "Sign",
      nodeStates: {
        children: "unchecked",
        descendants: "unchecked",
        leaves: "unchecked",
      },
      selectedBelow: 0,
      state: "unchecked",
      totalBelow: 0,
    };

    expect(describeHandle(row)).toBe("Collapse Sign");
    expect(describeHandle({ ...row, isExpanded: false })).toBe("Expand Sign");
  });

  it("shows a partly picked tag as a dash", () => {
    expect(toBoxState("partial")).toBe("indeterminate");
    expect(toBoxState("checked")).toBe("checked");
    expect(toBoxState("unchecked")).toBe("unchecked");
  });
});
