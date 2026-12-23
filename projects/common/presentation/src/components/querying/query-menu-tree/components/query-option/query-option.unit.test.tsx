import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryMenuTree } from "../../query-menu-tree";

import type { QueryMenuTreeProperties } from "../../query-menu-tree";
import type { QueryMenuNode } from "../../query-menu-tree.types";

// A branch with a leaf, and a branch that has its own box over two more.
const ITEMS: readonly QueryMenuNode[] = [
  {
    checkable: "leaves",
    children: [
      { label: "Two", value: "two" },
      {
        checkable: true,
        children: [
          { label: "Four", value: "four" },
          { label: "Two", value: "two" },
        ],
        label: "Square",
        value: "square",
      },
    ],
    defaultOpen: true,
    label: "Even",
    value: "even",
  },
];

/** The menu item whose words are these. */
function item(name: string): HTMLElement {
  return screen.getByRole("menuitemcheckbox", { name });
}

/** Opens a branch's ellipsis menu from its button. */
function openMenu(label: string): void {
  fireEvent.click(screen.getByRole("button", { name: `${label} options` }));
}

/** Renders the tree and returns its pick handler. */
function renderTree(
  properties: Partial<QueryMenuTreeProperties> = {},
): (value: string[]) => void {
  const onValueChange = vi.fn<(value: string[]) => void>();

  render(
    <QueryMenuTree
      items={ITEMS}
      onValueChange={onValueChange}
      value={[]}
      multiple
      {...properties}
    />,
  );

  return onValueChange;
}

/** A row by the start of its name. */
function row(name: RegExp): HTMLElement {
  return screen.getByRole("treeitem", { name });
}

describe("bulk picking from a branch", () => {
  describe("a branch whose box stands for its leaves", () => {
    it.each([
      [[], ["two", "four"]],
      [
        ["four", "nine"],
        ["four", "nine", "two"],
      ],
      [["two", "four", "nine"], ["nine"]],
    ])("turns the picks %j into %j", (value, expected) => {
      const onValueChange = renderTree({ value });

      fireEvent.keyDown(row(/^Even/), { key: " " });

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(expected);
    });

    it.each([
      [[], "false"],
      [["even"], "false"],
      [["two"], "mixed"],
      [["two", "four"], "true"],
    ])("draws the box for %j as %s", (value, checked) => {
      renderTree({ value });

      expect(row(/^Even/).getAttribute("aria-checked")).toBe(checked);
    });

    it("adds none when the cap blocks one, and says why", () => {
      const onValueChange = renderTree({
        limit: { blocks: (value) => value === "four", reason: "Full." },
      });

      fireEvent.click(screen.getAllByTestId("query-option-box")[0] ?? document);

      expect(onValueChange).not.toHaveBeenCalled();
      expect(screen.getByRole("status").textContent).toBe("Full.");
    });

    it("is not listed in a search", () => {
      renderTree();

      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: "Even" },
      });

      expect(screen.queryByRole("treeitem")).toBeNull();
    });

    it("draws no box in a list picking one", () => {
      renderTree({ multiple: false });

      expect(screen.queryByRole("treeitem", { name: /^Even/ })).not.toBeNull();
      expect(row(/^Even/).hasAttribute("aria-checked")).toBe(false);
    });
  });

  describe("a branch's ellipsis menu", () => {
    it.each([
      ["with no verb", {}],
      ["in a list picking one", { multiple: false, verb: "Filter" }],
    ])("is not drawn %s", (_case, properties) => {
      renderTree(properties);

      expect(screen.queryByRole("button", { name: /options$/ })).toBeNull();
    });

    it("is drawn on branches with loaded children that are not plain", () => {
      renderTree({
        items: [
          ...ITEMS,
          { children: [], label: "Empty", value: "empty" },
          { label: "Later", lazy: true, value: "later" },
          {
            children: [{ label: "One", value: "one" }],
            label: "Plain",
            plain: true,
            value: "plain",
          },
        ],
        verb: "Filter",
      });

      expect(
        screen
          .getAllByRole("button", { name: /options$/ })
          .map((button) => button.getAttribute("aria-label")),
      ).toStrictEqual(["Even options", "Square options"]);
    });

    it("lists three items, each checked by how many of its values are picked", () => {
      renderTree({ value: ["four"], verb: "Sort" });
      openMenu("Even");

      expect(
        screen
          .getAllByRole("menuitemcheckbox")
          .map((entry) => [
            entry.textContent,
            entry.getAttribute("aria-checked"),
          ]),
      ).toStrictEqual([
        ["Sort by descendants", "mixed"],
        ["Sort by children", "false"],
        ["Sort by leaves", "mixed"],
      ]);
    });

    it.each([
      ["Filter by descendants", [], ["two", "square", "four"]],
      ["Filter by children", [], ["two", "square"]],
      ["Filter by leaves", ["nine"], ["nine", "two", "four"]],
      ["Filter by leaves", ["four", "two", "nine"], ["nine"]],
    ])("takes %s from %j", (name, value, expected) => {
      const onValueChange = renderTree({ value, verb: "Filter" });

      openMenu("Even");
      fireEvent.click(item(name));

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(expected);
    });

    it("disables an item with no values, or one the cap blocks", () => {
      renderTree({
        items: [
          {
            children: [{ children: [], label: "Empty", value: "empty" }],
            label: "Hollow",
            value: "hollow",
          },
          ...ITEMS,
        ],
        limit: { blocks: (value) => value === "square", reason: "Full." },
        verb: "Filter",
      });
      openMenu("Hollow");

      expect(
        screen
          .getAllByRole("menuitemcheckbox")
          .map((entry) => entry.getAttribute("aria-disabled")),
      ).toStrictEqual(["true", "true", "true"]);

      fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
      openMenu("Even");

      expect(item("Filter by children").getAttribute("aria-disabled")).toBe(
        "true",
      );
      expect(item("Filter by leaves").getAttribute("aria-disabled")).not.toBe(
        "true",
      );
    });

    it("reads and edits the relations when given, not the tree's picks", () => {
      const onRelate = vi.fn<(value: string[]) => void>();
      const onValueChange = renderTree({
        multiple: false,
        relations: { onValueChange: onRelate, value: ["two", "four"] },
        value: [],
        verb: "Group",
      });

      openMenu("Even");

      expect(item("Group by leaves").getAttribute("aria-checked")).toBe("true");

      fireEvent.click(item("Group by leaves"));

      expect(onRelate).toHaveBeenCalledExactlyOnceWith([]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("closes on a choice, returning focus to the row", async () => {
      renderTree({ verb: "Filter" });
      openMenu("Even");
      fireEvent.click(item("Filter by leaves"));

      await waitFor(() => {
        expect(screen.queryByRole("menu")).toBeNull();
        expect(document.activeElement).toBe(row(/^Even/));
      });
    });

    it.each([{ key: "ContextMenu" }, { key: "F10", shiftKey: true }])(
      "opens from the row with $key, and closing returns to it",
      async (press) => {
        renderTree({ verb: "Filter" });
        row(/^Even/).focus();

        expect(fireEvent.keyDown(row(/^Even/), press)).toBe(false);

        await waitFor(() => {
          expect(screen.getByRole("menu")).toBeDefined();
        });
        fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });

        await waitFor(() => {
          expect(screen.queryByRole("menu")).toBeNull();
          expect(document.activeElement).toBe(row(/^Even/));
        });
      },
    );

    it("leaves the row as it was when its button is pressed, and is no tab stop", () => {
      const onValueChange = renderTree({ verb: "Filter" });
      const button = screen.getByRole("button", { name: "Even options" });

      expect(button.getAttribute("tabindex")).toBe("-1");

      fireEvent.mouseDown(button);
      fireEvent.click(button);
      fireEvent.keyDown(button, { key: "Enter" });

      expect(row(/^Even/).getAttribute("aria-expanded")).toBe("true");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("opens on a touch that sends no mouse-down", () => {
      renderTree({ verb: "Filter" });
      const button = screen.getByRole("button", { name: "Even options" });

      fireEvent.pointerDown(button, { pointerType: "touch" });
      fireEvent.click(button);

      expect(screen.getByRole("menu")).toBeDefined();
    });
  });
});
