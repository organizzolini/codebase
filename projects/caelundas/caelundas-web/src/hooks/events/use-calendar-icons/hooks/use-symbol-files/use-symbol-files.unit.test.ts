import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSymbolFiles } from "./use-symbol-files";

const { findSymbolFiles, readSymbol, toIcons } = renderHook(() =>
  useSymbolFiles(),
).result.current;

describe(useSymbolFiles, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSymbolFiles());

    expect(result.current).toStrictEqual({
      findSymbolFiles: expect.anything(),
      readSymbol: expect.anything(),
      toIcons: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useSymbolFiles());
    const first = result.current;

    rerender();

    expect(result.current.readSymbol).toBe(first.readSymbol);
    expect(result.current.findSymbolFiles).toBe(first.findSymbolFiles);
    expect(result.current.toIcons).toBe(first.toIcons);
  });

  describe(findSymbolFiles, () => {
    it("finds one file for a plain symbol", () => {
      expect(findSymbolFiles(["♀"], 0, false)).toStrictEqual({
        files: ["venus-icon.svg"],
        length: 1,
      });
    });

    it("finds two files for a composite symbol", () => {
      expect(findSymbolFiles(["🐉"], 0, false)).toStrictEqual({
        files: ["north-node-icon.svg", "south-node-icon.svg"],
        length: 1,
      });
    });

    it("takes the keycap with a decan digit", () => {
      expect(
        findSymbolFiles(["1", "\uFE0F", "\u20E3"], 0, false),
      ).toStrictEqual({
        files: ["ingress-first-decan-icon.svg"],
        length: 3,
      });
    });

    it("uses the leading arrow icon only when leading", () => {
      expect(findSymbolFiles(["➡"], 0, true).files).toStrictEqual([
        "waxing-icon.png",
      ]);
      expect(findSymbolFiles(["➡"], 0, false).files).toStrictEqual([
        "east-elongation-icon.svg",
      ]);
    });
  });

  describe(readSymbol, () => {
    it("reads a symbol's icons and length", () => {
      expect(readSymbol(["♀"], 0, false)).toMatchObject({
        icons: [{ file: "venus-icon.svg" }],
        length: 1,
      });
    });

    it("reads nothing for a symbol with no icon", () => {
      expect(readSymbol(["x"], 0, false)).toBeUndefined();
    });
  });

  describe(toIcons, () => {
    it("gives no icons when a file is missing", () => {
      expect(toIcons([undefined])).toBeUndefined();
      expect(toIcons(["nope.svg"])).toBeUndefined();
    });

    it("gives an icon per file", () => {
      expect(toIcons(["venus-icon.svg"])).toMatchObject([
        { file: "venus-icon.svg" },
      ]);
    });
  });
});
