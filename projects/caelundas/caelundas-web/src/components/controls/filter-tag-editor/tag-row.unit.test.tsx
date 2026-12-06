import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TagRow } from "./tag-row";

import type { TagTreeRow } from "./event-filter-tag-tree.types";

const ROW: TagTreeRow = {
  depth: 0,
  hasChildren: true,
  isExpanded: false,
  isFolder: false,
  item: { description: "400 events", label: "Aspect", value: "aspect" },
  name: "Aspect",
  nodeStates: {
    children: "unchecked",
    descendants: "indeterminate",
    leaves: "checked",
  },
  selectedBelow: 2,
  state: "partial",
  totalBelow: 5,
};

function renderRow(
  overrides: Partial<{
    onOpenChange: (id: string, open: boolean) => void;
    onToggle: (id: string) => void;
    row: TagTreeRow;
  }> = {},
): void {
  render(
    <TagRow
      className="tag-row"
      onKeyDown={vi.fn<() => void>()}
      onOpenChange={overrides.onOpenChange ?? vi.fn<() => void>()}
      onRelation={vi.fn<() => void>()}
      onToggle={overrides.onToggle ?? vi.fn<() => void>()}
      row={overrides.row ?? ROW}
    />,
  );
}

describe(TagRow, () => {
  it("offers a menu to filter by the tags beneath it", async () => {
    const onRelation = vi.fn<(id: string, relation: string) => void>();

    render(
      <TagRow
        onKeyDown={vi.fn<() => void>()}
        onOpenChange={vi.fn<() => void>()}
        onRelation={onRelation}
        onToggle={vi.fn<() => void>()}
        row={ROW}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Filter by tags beneath Aspect" }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Filter by children",
      }),
    );

    expect(onRelation).toHaveBeenCalledExactlyOnceWith("aspect", "children");
  });

  it("draws the tag's icon before its name", () => {
    renderRow({
      row: {
        ...ROW,
        item: { ...ROW.item, icon: <svg data-testid="row-icon" /> },
      },
    });

    expect(screen.getByTestId("row-icon")).toBeInstanceOf(SVGElement);
  });

  it("has no menu for a tag with nothing beneath it", () => {
    renderRow({ row: { ...ROW, hasChildren: false } });

    expect(screen.queryByTestId("node-menu")).toBeNull();
  });

  it("applies its class name", () => {
    render(
      <TagRow
        className="tag-row"
        onKeyDown={vi.fn<() => void>()}
        onOpenChange={vi.fn<() => void>()}
        onRelation={vi.fn<() => void>()}
        onToggle={vi.fn<() => void>()}
        row={ROW}
      />,
    );

    expect(screen.getByTestId("tag-row").className).toBe("tag-row");
  });

  it("ticks the tag on a click and opens it from its handle", () => {
    const onOpenChange = vi.fn<(id: string, open: boolean) => void>();
    const onToggle = vi.fn<(id: string) => void>();

    renderRow({ onOpenChange, onToggle });
    fireEvent.click(screen.getByRole("option"));
    fireEvent.click(screen.getByRole("button", { name: "Expand Aspect" }));

    expect(onToggle).toHaveBeenCalledExactlyOnceWith("aspect");
    expect(onOpenChange).toHaveBeenCalledWith("aspect", true);
  });

  it("opens a folder on a click and draws no checkbox", () => {
    const onOpenChange = vi.fn<(id: string, open: boolean) => void>();
    const onToggle = vi.fn<(id: string) => void>();

    render(
      <TagRow
        onKeyDown={vi.fn<() => void>()}
        onOpenChange={onOpenChange}
        onRelation={vi.fn<() => void>()}
        onToggle={onToggle}
        row={{ ...ROW, isFolder: true }}
      />,
    );
    fireEvent.click(screen.getByRole("option"));

    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith("aspect", true);
    expect(onToggle).not.toHaveBeenCalled();
  });

  it("reserves no room for a checkbox on a folder, so it shows only its caret, icon and name", () => {
    render(
      <TagRow
        onKeyDown={vi.fn<() => void>()}
        onOpenChange={vi.fn<() => void>()}
        onRelation={vi.fn<() => void>()}
        onToggle={vi.fn<() => void>()}
        row={{ ...ROW, isFolder: true }}
      />,
    );
    const row = screen.getByRole("option");

    expect(row.querySelector("span.size-4")).toBeNull();
    expect(row.querySelector("[data-slot=checkbox]")).toBeNull();
  });

  it("counts the picks beneath a tag over all its tags, open or closed", () => {
    renderRow({ row: { ...ROW, isExpanded: true } });

    expect(screen.getByText("2/5")).toBeDefined();
  });

  it("draws no count while nothing beneath is picked", () => {
    renderRow({ row: { ...ROW, selectedBelow: 0 } });

    expect(document.querySelector("[data-slot=branch-count]")).toBeNull();
  });

  it("checks, dashes or leaves empty each menu item by its tags picked", async () => {
    renderRow();
    fireEvent.click(
      screen.getByRole("button", { name: "Filter by tags beneath Aspect" }),
    );

    const children = await screen.findByRole("menuitemcheckbox", {
      name: "Filter by children",
    });

    expect(children.getAttribute("aria-checked")).toBe("false");
    expect(
      screen
        .getByRole("menuitemcheckbox", { name: "Filter by descendants" })
        .getAttribute("aria-checked"),
    ).toBe("mixed");
    expect(
      screen
        .getByRole("menuitemcheckbox", { name: "Filter by leaves" })
        .getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("says where else a tag under two parents sits, with the full paths on hover", () => {
    render(
      <TagRow
        onKeyDown={vi.fn<() => void>()}
        onOpenChange={vi.fn<() => void>()}
        onRelation={vi.fn<() => void>()}
        onToggle={vi.fn<() => void>()}
        row={{
          ...ROW,
          hasChildren: false,
          item: {
            data: { alsoUnder: ["Body / Benefic"], depth: 2, name: "Venus" },
            label: "Venus",
            value: "venus",
          },
          name: "Venus",
          selectedBelow: 0,
          state: "unchecked",
          totalBelow: 0,
        }}
      />,
    );

    const cue = screen.getByTestId("tag-also-under");

    expect(cue.textContent).toBe("also Benefic");
    expect(cue.getAttribute("title")).toBe("Also under Body / Benefic");
  });

  it("shows no cue on a tag with one parent", () => {
    renderRow();

    expect(screen.queryByTestId("tag-also-under")).toBeNull();
  });
});
