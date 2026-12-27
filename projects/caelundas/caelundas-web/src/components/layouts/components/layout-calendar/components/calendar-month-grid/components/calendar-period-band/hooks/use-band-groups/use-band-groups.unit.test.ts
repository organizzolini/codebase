import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useBandGroups } from "./use-band-groups";

const SPAN = { first: "2026-03-01", last: "2026-03-31" };

describe(useBandGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useBandGroups({
        groupColors: undefined,
        kind: "month",
        span: SPAN,
        timeZone: "UTC",
      }),
    );

    expect(result.current).toStrictEqual({ groups: [] });
  });
});
