import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { filterRule } from "../../../../../../../../../../../testing/event-filters";

import { useEventQueryFilterRules } from "./use-event-query-filter-rules";

describe(useEventQueryFilterRules, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventQueryFilterRules());

    expect(result.current).toStrictEqual({
      isPickOn: expect.anything(),
      togglePick: expect.anything(),
    });
  });

  it.each([
    { held: ["body-mars"], picked: "body", written: ["body"] },
    { held: ["body"], picked: "body-mars", written: ["body-mars"] },
  ])(
    "swaps $held for $picked, a field's key and its values replacing each other",
    ({ held, picked, written }) => {
      const { togglePick } = renderHook(() => useEventQueryFilterRules()).result
        .current;
      const next = togglePick([filterRule("body", "IS_ANY_OF", held)], {
        fieldId: "body",
        multi: true,
        operator: "IS_ANY_OF",
        values: [picked],
      });

      expect(next).toStrictEqual([filterRule("body", "IS_ANY_OF", written)]);
    },
  );
});
