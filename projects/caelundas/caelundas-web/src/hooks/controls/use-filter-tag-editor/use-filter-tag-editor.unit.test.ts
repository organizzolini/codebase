import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFilterTagEditor } from "./use-filter-tag-editor";

const { describeAlsoUnder } = renderHook(() => useFilterTagEditor()).result
  .current;

describe(useFilterTagEditor, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterTagEditor());

    expect(result.current).toStrictEqual({
      describeAlsoUnder: expect.any(Function),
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
});
