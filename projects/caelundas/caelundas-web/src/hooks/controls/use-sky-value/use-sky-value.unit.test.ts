import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readNightSkyOverrides } from "../../calendar/use-night-sky/use-night-sky.utilities";

import { useSkyValue } from "./use-sky-value";

const { toSkyValue } = renderHook(() => useSkyValue()).result.current;

const LISTING = [
  { name: "Aries", zodiac: true },
  { name: "Orion", zodiac: false },
];

describe(useSkyValue, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyValue());

    expect(result.current).toStrictEqual({
      toSkyValue: expect.any(Function) as unknown,
    });
  });

  describe(toSkyValue, () => {
    it("ticks the switches, the figures drawn, the nearest value and the swatch set", () => {
      const value = toSkyValue(
        readNightSkyOverrides({ "skyfield.top": "#04060f" }),
        LISTING,
      );

      expect(value).toContain("sky:visible");
      expect(value).toContain("sky:ecliptic");
      expect(value).toContain("constellation:Aries");
      expect(value).toContain("constellation:Orion");
      expect(value).toContain("setting:skyfield.top=#04060f");
      expect(
        value.some((leaf) => leaf.startsWith("setting:skyfield.opacity=")),
      ).toBe(true);
    });

    it("leaves out what is off", () => {
      const value = toSkyValue(
        readNightSkyOverrides({ skyfield: "off", "skyfield.ecliptic": false }),
        LISTING,
      );

      expect(value).not.toContain("sky:visible");
      expect(value).not.toContain("sky:ecliptic");
    });
  });
});
