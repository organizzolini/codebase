import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useNightSkyInput } from "../../calendar/use-night-sky/hooks/use-night-sky-input/use-night-sky-input";

import { useSkyLeaf } from "./use-sky-leaf";
const { readNightSkyOverrides } = renderHook(() => useNightSkyInput()).result
  .current;

const { applySkyLeaf } = renderHook(() => useSkyLeaf()).result.current;

const LISTING = [
  { name: "Aries", zodiac: true },
  { name: "Orion", zodiac: false },
];

describe(useSkyLeaf, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyLeaf());

    expect(result.current).toStrictEqual({
      applySkyLeaf: expect.any(Function) as unknown,
    });
  });

  describe(applySkyLeaf, () => {
    const settings = readNightSkyOverrides({});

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
