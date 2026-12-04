import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ALL_TAGS_FIELD } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";

import { useDefaultGrouping } from "./use-default-grouping";

const { isDefaultGrouping } = renderHook(() => useDefaultGrouping()).result
  .current;

describe(useDefaultGrouping, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDefaultGrouping());

    expect(result.current).toStrictEqual({
      isDefaultGrouping: expect.any(Function) as unknown,
    });
  });

  it("is the default for every tag root at its first level", () => {
    expect(isDefaultGrouping([{ field: ALL_TAGS_FIELD }])).toBe(true);
  });

  it("is not the default with a depth or no grouping", () => {
    expect(isDefaultGrouping([{ depth: 1, field: ALL_TAGS_FIELD }])).toBe(
      false,
    );
    expect(isDefaultGrouping([])).toBe(false);
  });
});
