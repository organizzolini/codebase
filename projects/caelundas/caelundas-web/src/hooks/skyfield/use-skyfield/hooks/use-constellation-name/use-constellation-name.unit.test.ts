import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useConstellationName } from "./use-constellation-name";

describe(useConstellationName, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useConstellationName());

    expect(result.current).toStrictEqual({
      normalizeConstellationName: expect.any(Function),
    });
  });

  it("lower-cases and joins words with underscores", () => {
    const { normalizeConstellationName } = renderHook(() =>
      useConstellationName(),
    ).result.current;

    expect(normalizeConstellationName(" Corona  Borealis ")).toBe(
      "corona_borealis",
    );
    expect(normalizeConstellationName("Ursa-Minor")).toBe("ursa_minor");
  });
});
