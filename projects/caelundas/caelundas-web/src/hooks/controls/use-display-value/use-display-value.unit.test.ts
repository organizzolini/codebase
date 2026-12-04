import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useNightSkyInput } from "../../calendar/use-night-sky/hooks/use-night-sky-input/use-night-sky-input";

import { useDisplayValue } from "./use-display-value";

import type { DisplayChoices } from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.types";
const { readNightSkyOverrides } = renderHook(() => useNightSkyInput()).result
  .current;

const {
  describeConstellations,
  findToggledLeaf,
  isDisplayChoice,
  toDisplayValue,
} = renderHook(() => useDisplayValue()).result.current;

const LISTING = [
  { name: "Aries", zodiac: true },
  { name: "Orion", zodiac: false },
];
const CHOICES: DisplayChoices = {
  colors: true,
  compare: false,
  listing: LISTING,
  sky: readNightSkyOverrides({}),
  symbols: "glyphs",
  view: "timeline",
};

describe(useDisplayValue, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDisplayValue());

    expect(result.current).toStrictEqual({
      describeConstellations: expect.any(Function) as unknown,
      findToggledLeaf: expect.any(Function) as unknown,
      isDisplayChoice: expect.any(Function) as unknown,
      toDisplayValue: expect.any(Function) as unknown,
    });
  });

  describe(describeConstellations, () => {
    it("names all, the zodiac and none, and anything else custom", () => {
      expect(describeConstellations(["all"])).toBe("all");
      expect(describeConstellations(["zodiac"])).toBe("zodiac");
      expect(describeConstellations([])).toBe("none");
      expect(describeConstellations(["leo"])).toBe("custom");
    });
  });

  describe(toDisplayValue, () => {
    it("ticks each choice that is on", () => {
      const value = toDisplayValue(CHOICES);

      for (const leaf of [
        "symbols:glyphs",
        "colors",
        "constellations:all",
        "sky:visible",
        "sky:ecliptic",
      ]) {
        expect(value).toContain(leaf);
      }
    });

    it("ticks the comparison only on the metric layouts", () => {
      expect(
        toDisplayValue({ ...CHOICES, compare: true, view: "charts" }),
      ).toContain("compare");
      expect(
        toDisplayValue({ ...CHOICES, compare: true, view: "table" }),
      ).not.toContain("compare");
      expect(
        toDisplayValue({ ...CHOICES, compare: false, view: "totals" }),
      ).not.toContain("compare");
    });

    it("leaves out what is off", () => {
      const value = toDisplayValue({
        ...CHOICES,
        colors: false,
        sky: readNightSkyOverrides({
          skyfield: "off",
          "skyfield.ecliptic": false,
        }),
        view: "week",
      });

      expect(value).not.toContain("colors");
      expect(value).not.toContain("sky:visible");
      expect(value).not.toContain("sky:ecliptic");
    });
  });

  describe(isDisplayChoice, () => {
    it("lets every row be picked but the grouping branches", () => {
      expect(isDisplayChoice({ label: "Skyfield", value: "branch:sky" })).toBe(
        false,
      );
      expect(isDisplayChoice({ label: "Colors", value: "colors" })).toBe(true);
    });
  });

  describe(findToggledLeaf, () => {
    it("finds the one leaf a click added or took away", () => {
      expect(findToggledLeaf(["a"], ["a", "b"])).toBe("b");
      expect(findToggledLeaf(["a", "b"], ["a"])).toBe("b");
      expect(findToggledLeaf(["a"], ["a"])).toBeUndefined();
    });
  });
});
