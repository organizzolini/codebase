import { describe, expect, it, vi } from "vitest";

import { focusColumn, leaveOnKey } from "./use-menu-navigation.utilities";

/** A search box, a column of rows and one of inputs. */
const toMenu = (): HTMLElement => {
  const root = document.createElement("div");
  root.innerHTML = `<input role="combobox">
    <div data-level="1"><div role="treeitem" tabindex="0">row</div></div>
    <div data-level="2" data-typed="true"><input value="3"><button></button></div>`;
  document.body.replaceChildren(root);

  return root;
};

describe(focusColumn, () => {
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
