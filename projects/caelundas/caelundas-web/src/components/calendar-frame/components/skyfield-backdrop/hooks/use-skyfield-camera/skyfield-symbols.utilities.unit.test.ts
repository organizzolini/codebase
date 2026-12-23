import { describe, expect, it } from "vitest";

import {
  resolveSkyfieldIconFiles,
  splitEventLabelSymbols,
} from "./skyfield-symbols.utilities";

describe("skyfield-symbols.utilities", () => {
  it("resolves single, composite, variation-selector, and unknown symbols to icon files", () => {
    expect(resolveSkyfieldIconFiles("☀\uFE0F")).toStrictEqual([
      expect.objectContaining({ file: "sun-icon.svg" }),
    ]);
    expect(resolveSkyfieldIconFiles("🌚")).toStrictEqual([
      expect.objectContaining({ file: "moon-icon.svg" }),
      expect.objectContaining({ file: "apoapsis-icon.svg" }),
    ]);
    expect(resolveSkyfieldIconFiles("?")).toStrictEqual([]);
  });

  it("splits leading event symbols from English event labels", () => {
    expect(splitEventLabelSymbols("♃↩️ Jupiter Retrograde")).toStrictEqual({
      label: "Jupiter Retrograde",
      symbols: "♃↩️",
    });
    expect(splitEventLabelSymbols("Total Solar Eclipse")).toStrictEqual({
      label: "Total Solar Eclipse",
      symbols: "",
    });
  });
});
