import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useNightSkyInput } from "../../calendar/use-night-sky/hooks/use-night-sky-input/use-night-sky-input";

import { useDisplayLeaf } from "./use-display-leaf";

import type { DisplayChoices } from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.types";
import type { UseCalendarDisplayResult } from "../../calendar/use-calendar-display/use-calendar-display.types";
const { readNightSkyOverrides } = renderHook(() => useNightSkyInput()).result
  .current;

const { applyDisplayLeaf } = renderHook(() => useDisplayLeaf()).result.current;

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

/**
 * Applies a leaf against the choices, returning what was called.
 */
function apply(
  leaf: string,
  choices: DisplayChoices = CHOICES,
): {
  handlers: UseCalendarDisplayResult["handlers"];
  onSkyChange: ReturnType<typeof vi.fn<(change: unknown) => void>>;
} {
  const handlers = createHandlers();
  const onSkyChange = vi.fn<(change: unknown) => void>();

  applyDisplayLeaf(leaf, { choices, handlers, onSkyChange });

  return { handlers, onSkyChange };
}

/**
 * The handlers a leaf may call, each a spy.
 */
function createHandlers(): UseCalendarDisplayResult["handlers"] {
  return {
    handleColorsChange: vi.fn<(enabled: boolean) => void>(),
    handleCompareChange: vi.fn<(enabled: boolean) => void>(),
    handleScaleChange: vi.fn<() => void>(),
    handleSymbolsChange: vi.fn<() => void>(),
    handleViewChange: vi.fn<() => void>(),
  };
}

describe(useDisplayLeaf, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDisplayLeaf());

    expect(result.current).toStrictEqual({
      applyDisplayLeaf: expect.any(Function) as unknown,
    });
  });

  describe(applyDisplayLeaf, () => {
    it("sets the symbols", () => {
      expect(
        apply("symbols:emojis").handlers.handleSymbolsChange,
      ).toHaveBeenCalledWith("emojis");
      expect(
        apply("symbols:glyphs").handlers.handleSymbolsChange,
      ).toHaveBeenCalledWith("glyphs");
    });

    it("leaves the layout to its own menu", () => {
      expect(
        apply("calendar:week").handlers.handleViewChange,
      ).not.toHaveBeenCalled();
      expect(
        apply("scale:year").handlers.handleScaleChange,
      ).not.toHaveBeenCalled();
    });

    it("flips colors from what they are now", () => {
      expect(apply("colors").handlers.handleColorsChange).toHaveBeenCalledWith(
        false,
      );
      expect(
        apply("colors", { ...CHOICES, colors: false }).handlers
          .handleColorsChange,
      ).toHaveBeenCalledWith(true);
    });

    it("flips the comparison from what it is now", () => {
      expect(
        apply("compare").handlers.handleCompareChange,
      ).toHaveBeenCalledWith(true);
      expect(
        apply("compare", { ...CHOICES, compare: true }).handlers
          .handleCompareChange,
      ).toHaveBeenCalledWith(false);
    });

    it("writes the sky's visibility, its ecliptic and its figures", () => {
      expect(apply("sky:visible").onSkyChange).toHaveBeenCalledWith({
        skyfield: "off",
      });
      expect(apply("sky:ecliptic").onSkyChange).toHaveBeenCalledWith({
        "skyfield.ecliptic": false,
      });
      expect(apply("constellations:zodiac").onSkyChange).toHaveBeenCalledWith({
        "skyfield.constellations": "zodiac",
      });
      expect(apply("constellations:narnia").onSkyChange).not.toHaveBeenCalled();
    });

    it("does nothing for a branch or a leaf it does not know", () => {
      const { handlers, onSkyChange } = apply("branch:layout");

      expect(onSkyChange).not.toHaveBeenCalled();

      for (const handler of Object.values(handlers)) {
        expect(handler).not.toHaveBeenCalled();
      }
    });
  });
});
