import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRunMenu } from "./use-run-menu";

const { createRunMenu, toRowValues } = renderHook(() =>
  useRunMenu({ replaceGroupRun: () => [] }),
).result.current;

describe(useRunMenu, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useRunMenu({ replaceGroupRun: () => [] }),
    );

    expect(result.current).toStrictEqual({
      createRunMenu: expect.any(Function) as unknown,
      toRowValues: expect.any(Function) as unknown,
    });
  });

  describe(createRunMenu, () => {
    it("lists the whole tree, ticking the value given", () => {
      const menu = createRunMenu([0], ["a"], {
        fields: [],
        grouping: [],
        isDefaultGrouping: false,
        items: [],
        onGroupingChange: () => undefined,
      });

      expect(menu).toMatchObject({ items: [], many: true, value: ["a"] });
    });
  });

  describe(toRowValues, () => {
    it("lists no values for no levels", () => {
      expect(toRowValues([], [])).toStrictEqual([]);
    });
  });
});
