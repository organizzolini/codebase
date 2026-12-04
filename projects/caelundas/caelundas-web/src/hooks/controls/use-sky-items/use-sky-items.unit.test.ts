import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyItems } from "./use-sky-items";

const { createSkyItems } = renderHook(() => useSkyItems()).result.current;

const LISTING = [
  { name: "Aries", zodiac: true },
  { name: "Orion", zodiac: false },
];

describe(useSkyItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyItems());

    expect(result.current).toStrictEqual({
      createSkyItems: expect.any(Function) as unknown,
    });
  });

  describe(createSkyItems, () => {
    it("files the figures under the zodiac's and the others'", () => {
      const constellations = createSkyItems(LISTING).find(
        (item) => item.label === "Constellations",
      );
      const folder = (label: string): string[] =>
        constellations?.children
          ?.find((item) => item.label === label)
          ?.children?.map((item) => item.value) ?? [];

      expect(folder("Zodiac figures")).toStrictEqual(["constellation:Aries"]);
      expect(folder("Other figures")).toStrictEqual(["constellation:Orion"]);
    });

    it("offers each setting a few values, each color a few swatches", () => {
      const sky = createSkyItems(LISTING);
      const opacity = sky.find((item) => item.label === "Opacity");
      const background = sky.find((item) => item.label === "Background");

      expect(opacity?.children?.length).toBeGreaterThan(1);
      expect(opacity?.children?.[0]?.value).toMatch(
        /^setting:skyfield\.opacity=/u,
      );
      expect(sky.some((item) => item.label === "Calendar opacity")).toBe(false);
      expect(background?.children?.[0]?.children?.[0]?.icon).toBeDefined();
    });
  });
});
