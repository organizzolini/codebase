import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../../attribute-menu.fixtures";
import { useAttributeIndex } from "../../../../components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { useColumnFocus } from "./use-column-focus";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;
const { focusColumn, leaveOnKey, toOpenPath } = renderHook(() =>
  useColumnFocus(),
).result.current;

/** A search box, a column of rows and one of inputs. */
const toMenu = (): HTMLElement => {
  const root = document.createElement("div");
  root.innerHTML = `<input role="combobox">
    <div data-level="1"><div role="treeitem" tabindex="0">row</div></div>
    <div data-level="2" data-typed="true"><input value="3"><button></button></div>`;
  document.body.replaceChildren(root);

  return root;
};

describe("menu navigation utilities", () => {
  describe(toOpenPath, () => {
    it("opens a step's ranges on its number", () => {
      const index = indexAttributes(SAMPLE_ATTRIBUTES);

      expect(toOpenPath(index, "filter", "weight-by-ten")).toStrictEqual([
        "look",
        "weight",
      ]);
    });

    it("opens a filter's attribute before a step of the same slug", () => {
      const index = {
        ...indexAttributes(SAMPLE_ATTRIBUTES),
        steps: new Map([["kind", "weight"]]),
      };

      expect(toOpenPath(index, "filter", "kind")).toStrictEqual([
        "record",
        "kind",
      ]);
      expect(toOpenPath(index, "group", "kind")).toStrictEqual(["look"]);
    });
  });

  describe(focusColumn, () => {
    it("takes the inputs before the rows beneath them", () => {
      const root = document.createElement("div");
      root.innerHTML = `<div data-level="2" data-typed="true"><select></select>
        <div role="treeitem" tabindex="0">row</div></div>`;
      document.body.replaceChildren(root);

      focusColumn(root, { level: 2 });

      expect(document.activeElement?.tagName).toBe("SELECT");
    });

    it("falls back to the column before, then the search box", () => {
      const root = toMenu();

      focusColumn(root, { level: 3 });

      expect(document.activeElement?.tagName).toBe("INPUT");

      focusColumn(root, { level: 0 });

      expect(document.activeElement?.getAttribute("role")).toBe("combobox");

      focusColumn(root, { ifLost: true, level: 1 });

      expect(document.activeElement?.getAttribute("role")).toBe("combobox");
    });

    it("closes on Escape, and leaves the inputs on Left once empty", () => {
      const root = toMenu();
      const onClose = vi.fn<() => void>();
      root.addEventListener("keydown", (event) => {
        leaveOnKey(root, event, onClose);
      });
      const press = (selector: string, key: string): void => {
        const target = root.querySelector<HTMLElement>(selector);
        target?.focus();
        target?.dispatchEvent(
          new KeyboardEvent("keydown", { bubbles: true, key }),
        );
      };

      press("[data-typed] input", "ArrowLeft");

      expect(document.activeElement?.tagName).toBe("INPUT");

      press("button", "ArrowLeft");

      expect(document.activeElement?.textContent).toBe("row");

      press("button", "Escape");

      expect(onClose).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
