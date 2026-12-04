import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useStickyRows } from "./use-sticky-rows";

const { clipUnderStickyStack } = renderHook(() => useStickyRows()).result
  .current;

describe(useStickyRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStickyRows());

    expect(result.current).toStrictEqual({
      clipUnderStickyStack: expect.any(Function) as unknown,
    });
  });

  describe(clipUnderStickyStack, () => {
    function mount(): { container: HTMLElement; rows: HTMLElement[] } {
      const container = document.createElement("div");
      const table = document.createElement("table");
      const tbody = document.createElement("tbody");
      const edges: [number, number, string | undefined][] = [
        [0, 36, "0"],
        [2, 30, undefined],
        [18, 54, undefined],
        [100, 136, undefined],
      ];
      const rows = edges.map(([top, bottom, depth]) => {
        const row = document.createElement("tr");

        if (depth !== undefined) {
          row.dataset["depth"] = depth;
        }

        row.getBoundingClientRect = (): DOMRect => ({ bottom, top }) as DOMRect;
        tbody.append(row);

        return row;
      });

      container.getBoundingClientRect = (): DOMRect => ({ top: 0 }) as DOMRect;
      table.append(tbody);
      container.append(table);

      return { container, rows };
    }

    it("clips each row and hides the dividers the stack covers", () => {
      const { container, rows } = mount();

      clipUnderStickyStack(container);

      expect(rows.map((row) => row.style.clipPath)).toStrictEqual([
        "",
        "inset(100%)",
        "inset(50% 0px 0px)",
        "",
      ]);
      expect(rows.map((row) => row.style.borderBottomColor)).toStrictEqual([
        "",
        "transparent",
        "",
        "",
      ]);
    });

    it("does nothing without a scroller", () => {
      expect(() => {
        clipUnderStickyStack(null);
      }).not.toThrow();
    });
  });
});
