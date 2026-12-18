import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldLines } from "./use-skyfield-lines";

describe(useSkyfieldLines, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldLines({
        aspects: ["major"],
        change: vi.fn(),
        constellations: ["zodiac"],
        ecliptic: true,
        onSkyPick: vi.fn(),
        signPie: false,
        signs: ["all"],
        skyNodes: [],
        skyValue: [],
      }),
    );

    expect(result.current).toStrictEqual({
      lines: expect.objectContaining({ title: "Lines" }) as unknown,
    });
  });
});
