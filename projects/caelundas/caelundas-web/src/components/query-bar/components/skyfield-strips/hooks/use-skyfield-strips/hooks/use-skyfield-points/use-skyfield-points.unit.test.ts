import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldPoints } from "./use-skyfield-points";

describe(useSkyfieldPoints, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldPoints({
        bodies: ["all"],
        change: vi.fn(),
        details: { bodies: [], constellations: [] },
        stars: true,
      }),
    );

    expect(result.current).toStrictEqual({
      points: expect.objectContaining({ title: "Points" }) as unknown,
    });
  });
});
