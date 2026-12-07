import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldOverrides } from "../../../../skyfield/use-skyfield/hooks/use-skyfield-overrides/use-skyfield-overrides";

import { useCalendarDisplaySky } from "./use-calendar-display-sky";

const { readSkyfieldOverrides } = renderHook(() => useSkyfieldOverrides())
  .result.current;

const LISTING = [
  { name: "Aries", zodiac: true },
  { name: "Orion", zodiac: false },
];

const { applySkyLeaf, createSkyItems, toSkyValue } = renderHook(() =>
  useCalendarDisplaySky(),
).result.current;

describe(useCalendarDisplaySky, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarDisplaySky());

    expect(result.current).toStrictEqual({
      applySkyLeaf: expect.any(Function),
      createSkyItems: expect.any(Function),
      toSkyValue: expect.any(Function),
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

  describe(toSkyValue, () => {
    it("ticks the switches, the figures drawn, the nearest value and the swatch set", () => {
      const value = toSkyValue(
        readSkyfieldOverrides({ "skyfield.top": "#04060f" }),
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
        readSkyfieldOverrides({ skyfield: "off", "skyfield.ecliptic": false }),
        LISTING,
      );

      expect(value).not.toContain("sky:visible");
      expect(value).not.toContain("sky:ecliptic");
    });
  });

  describe(applySkyLeaf, () => {
    const settings = readSkyfieldOverrides({});

    function apply(group: string, value: string): ReturnType<typeof vi.fn> {
      const onSkyChange = vi.fn<(change: unknown) => void>();

      applySkyLeaf(group, value, { listing: LISTING, onSkyChange, settings });

      return onSkyChange;
    }

    it("hides a figure that shows, naming the rest in the fewest words", () => {
      expect(apply("constellation", "Orion")).toHaveBeenCalledWith({
        "skyfield.constellations": "zodiac",
      });
    });

    it("sets a number as a number, and a color as it is", () => {
      expect(apply("setting", "skyfield.lat=45")).toHaveBeenCalledWith({
        "skyfield.lat": 45,
      });
      expect(apply("setting", "skyfield.top=#ffffff")).toHaveBeenCalledWith({
        "skyfield.top": "#ffffff",
      });
    });

    it("puts the sky back to its default", () => {
      expect(apply("sky", "reset")).toHaveBeenCalledWith(
        expect.objectContaining({ "skyfield.lat": undefined }),
      );
    });

    it("ignores a setting it does not know", () => {
      expect(apply("setting", "skyfield.narnia=1")).not.toHaveBeenCalled();
    });
  });
});
