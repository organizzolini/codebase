import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMenuRows } from "../use-menu-rows/use-menu-rows";
import { useMenuValues } from "../use-menu-values/use-menu-values";

import { useMenuKeys } from "./use-menu-keys";

import type { QueryMenuNode } from "../../query-menu-tree.types";

const { listRows } = renderHook(() => useMenuRows()).result.current;
const { pressInputOrLink, readKey: readKeyWith } = renderHook(() =>
  useMenuKeys(),
).result.current;
const { hasBox } = renderHook(() => useMenuValues()).result.current;

const readKey = (
  key: Parameters<typeof readKeyWith>[0],
  rows: Parameters<typeof readKeyWith>[1],
  at: number,
): ReturnType<typeof readKeyWith> => readKeyWith(key, rows, { at, hasBox });

const PARITY: QueryMenuNode = {
  children: [
    { label: "Even", value: "even" },
    {
      children: [{ label: "Deep", value: "deep" }],
      label: "Odd",
      value: "odd",
    },
  ],
  label: "Parity",
  value: "parity",
};
const ITEMS: readonly QueryMenuNode[] = [
  PARITY,
  { label: "Prime", note: "Only itself", value: "prime" },
  { children: [], label: "Later", value: "later" },
];

describe("query-menu-tree utilities", () => {
  describe("readKey", () => {
    const rows = listRows(ITEMS, { open: ["parity"], query: "" }).rows;
    const at = (value: string): number =>
      rows.findIndex((row) => row.node.value === value);

    it("moves down and up, and not past either end", () => {
      expect(readKey("ArrowDown", rows, 0)).toStrictEqual({
        key: "parity\u001Feven",
        kind: "move",
      });
      expect(readKey("ArrowUp", rows, 1)).toStrictEqual({
        key: "parity",
        kind: "move",
      });
      expect(readKey("ArrowUp", rows, 0)).toBeUndefined();
      expect(readKey("ArrowDown", rows, rows.length - 1)).toBeUndefined();
    });

    it("opens a closed branch with Right and enters an open one", () => {
      expect(readKey("ArrowRight", rows, at("later"))).toStrictEqual({
        kind: "press",
      });
      expect(readKey("ArrowRight", rows, at("parity"))).toStrictEqual({
        key: "parity\u001Feven",
        kind: "move",
      });
      expect(readKey("ArrowRight", rows, at("prime"))).toBeUndefined();
    });

    it("does not enter an open branch that holds nothing", () => {
      const empty = listRows(
        [
          { children: [], label: "E", value: "e" },
          { label: "F", value: "f" },
        ],
        { open: ["e"], query: "" },
      ).rows;

      expect(readKey("ArrowRight", empty, 0)).toBeUndefined();
    });

    it("closes an open branch with Left, else goes to the parent", () => {
      expect(readKey("ArrowLeft", rows, at("parity"))).toStrictEqual({
        kind: "press",
      });
      expect(readKey("ArrowLeft", rows, at("even"))).toStrictEqual({
        key: "parity",
        kind: "move",
      });
      expect(readKey("ArrowLeft", rows, at("prime"))).toBeUndefined();
    });

    it("presses with Enter and Space, and ignores other keys and missing rows", () => {
      expect(readKey("Enter", rows, 0)).toStrictEqual({ kind: "press" });
      expect(readKey(" ", rows, 0)).toStrictEqual({ kind: "press" });
      expect(readKey("a", rows, 0)).toBeUndefined();
      expect(readKey("Enter", rows, -1)).toBeUndefined();
    });
  });

  describe(pressInputOrLink, () => {
    it("leaves a row with neither an input nor a link", () => {
      const [row] = listRows(ITEMS, { open: [], query: "" }).rows;

      expect(
        row &&
          pressInputOrLink(document.createElement("div"), row, {
            altKey: false,
            ctrlKey: false,
            metaKey: false,
            shiftKey: false,
          }),
      ).toBe(false);
    });
  });
});
