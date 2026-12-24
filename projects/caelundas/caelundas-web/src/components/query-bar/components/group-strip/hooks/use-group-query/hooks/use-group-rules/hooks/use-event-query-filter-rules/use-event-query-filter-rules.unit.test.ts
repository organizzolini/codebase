import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  fieldRule,
  filterGroup,
} from "../../../../../../../../../../../testing/event-filters";

import { useEventQueryFilterRules } from "./use-event-query-filter-rules";

describe(useEventQueryFilterRules, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventQueryFilterRules());

    expect(result.current).toStrictEqual({
      isPickOn: expect.anything(),
      scopeFilter: expect.anything(),
      togglePick: expect.anything(),
    });
  });

  it.each([
    { held: ["body_mars"], picked: "body", written: ["body"] },
    { held: ["body"], picked: "body_mars", written: ["body_mars"] },
  ])(
    "swaps $held for $picked, a field's key and its values replacing each other",
    ({ held, picked, written }) => {
      const { togglePick } = renderHook(() => useEventQueryFilterRules()).result
        .current;
      const next = togglePick(
        filterGroup("and", fieldRule("tag:body", "is_any_of", held)),
        {
          fieldId: "tag:body",
          multi: true,
          operator: "is_any_of",
          value: picked,
        },
      );

      expect(next.rules).toMatchObject([{ value: written }]);
    },
  );
});
