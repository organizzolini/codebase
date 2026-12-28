import { fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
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

const NODES: readonly QueryMenuNode[] = [
  {
    checkable: "leaves",
    children: [
      { icon: <svg data-testid="icon" />, label: "Open", value: "open" },
      { disabled: true, label: "Shut", value: "shut" },
      {
        checkable: true,
        children: [{ label: "Deep", value: "deep" }],
        defaultOpen: true,
        disabled: true,
        label: "Locked",
        value: "locked",
      },
      { label: "Round", radio: true, trailing: "new", value: "round" },
    ],
    defaultOpen: true,
    label: "All",
    value: "all",
  },
];

const LINKED: readonly QueryMenuNode[] = [
  {
    label: "Docs",
    links: [{ href: "/help", label: "Help" }],
    render: createElement("a", { href: "/docs" }),
    value: "docs",
  },
  {
    disabled: true,
    label: "Gone",
    render: createElement("a", { href: "/gone" }),
    value: "gone",
  },
];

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

describe("a tree's rows", () => {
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
        limit: { blocks: (values) => values.includes("four"), reason: "Full." },
      });

      fireEvent.click(screen.getAllByTestId("query-option-box")[0] ?? document);

      expect(onValueChange).not.toHaveBeenCalled();
      expect(screen.getByRole("status").textContent).toBe("Full.");
    });

    it("is not listed in a search", () => {
      renderTree();

      fireEvent.change(screen.getByRole("combobox"), {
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

  describe("what a row can carry", () => {
    it("draws an icon no screen reader meets", () => {
      renderTree({ items: NODES });

      const icon = screen.getByTestId("icon");

      expect(row(/^Open/).contains(icon)).toBe(true);
      expect(icon.closest('[aria-hidden="true"]')).not.toBeNull();
    });

    it.each([/^Shut/, /^Locked/])("never picks or opens %s", (name) => {
      const onValueChange = renderTree({ items: NODES });

      fireEvent.click(row(name));
      fireEvent.keyDown(row(name), { key: "Enter" });
      fireEvent.keyDown(row(name), { key: " " });
      fireEvent.keyDown(row(name), { key: "ArrowRight" });

      expect(row(name).getAttribute("aria-disabled")).toBe("true");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(screen.queryByRole("treeitem", { name: /^Deep/ })).toBeNull();
      expect(screen.getByRole("status").textContent).toBe("");
    });

    it("leaves disabled rows out of a branch's box and count", () => {
      const onValueChange = renderTree({
        items: NODES,
        value: ["open", "round"],
      });

      expect(row(/^All/).getAttribute("aria-checked")).toBe("true");
      expect(screen.getByTestId("query-option-counts").textContent).toBe("2/2");

      fireEvent.click(screen.getAllByTestId("query-option-box")[0] ?? document);

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
    });

    it("lists a disabled branch's leaves in a search, still disabled", () => {
      renderTree({ items: NODES });

      fireEvent.change(screen.getByRole("combobox"), {
        target: { value: "deep" },
      });

      expect(row(/^Deep/).getAttribute("aria-disabled")).toBe("true");
    });

    it("draws a round radio that reports its press", () => {
      const onValueChange = renderTree({ items: NODES, value: ["round"] });
      const radio = row(/^Round/);

      expect(radio.getAttribute("aria-checked")).toBe("true");
      expect(
        within(radio).getByTestId("query-option-check").className,
      ).toContain("rounded-full");
      expect(
        within(row(/^Open/)).getByTestId("query-option-check").className,
      ).not.toContain("rounded-full");

      fireEvent.click(radio);

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
    });

    it("draws trailing text", () => {
      renderTree({ items: NODES });

      expect(
        within(row(/^Round/)).getByTestId("query-option-trailing").textContent,
      ).toBe("new");
    });

    it.each(["Enter", " "])("follows a linked row's link on %j", (key) => {
      const onValueChange = renderTree({ items: LINKED });
      const link = screen.getByRole("link", { name: /^Docs/ });
      const clicked = vi.fn<(event: Event) => void>((event) => {
        event.preventDefault();
      });
      link.addEventListener("click", clicked);

      fireEvent.keyDown(row(/^Docs/), { key });

      expect(clicked).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["docs"]);
    });

    it("keeps a linked row's one tab stop, and its other links apart", () => {
      renderTree({ items: LINKED });
      const link = screen.getByRole("link", { name: /^Docs/ });

      expect(link.getAttribute("href")).toBe("/docs");
      expect(link.tabIndex).toBe(-1);
      expect(link.contains(screen.getByRole("link", { name: "Help" }))).toBe(
        false,
      );

      link.focus();

      expect(document.activeElement).toBe(row(/^Docs/));
    });

    it("draws a disabled linked row without its link", () => {
      renderTree({ items: LINKED });

      expect(screen.queryByRole("link", { name: /^Gone/ })).toBeNull();
    });
  });
});
