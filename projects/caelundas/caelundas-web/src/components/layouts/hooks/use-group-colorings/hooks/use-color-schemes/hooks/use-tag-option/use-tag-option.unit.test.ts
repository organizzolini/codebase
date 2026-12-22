import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagOption } from "./use-tag-option";

import type { EventFilterOption } from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";

const { readDepth } = renderHook(() => useTagOption()).result.current;

const PLAIN: EventFilterOption = { label: "Plain", value: "plain" };
const TAG: EventFilterOption = {
  data: { depth: 2 },
  label: "Venus",
  value: "venus",
};

describe(useTagOption, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagOption());

    expect(result.current).toStrictEqual({
      readDepth: expect.any(Function),
    });
  });

  it("reads a tag's depth, and 0 for an option with none", () => {
    expect(readDepth(TAG)).toBe(2);
    expect(readDepth(PLAIN)).toBe(0);
  });
});
