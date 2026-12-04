import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NodeMenu } from "./node-menu";
import { addNodeValues, toNodeMenuLabel } from "./node-menu.utilities";

describe(NodeMenu, () => {
  it("applies its class name", () => {
    render(
      <NodeMenu
        className="node-menu"
        name="Planet"
        onSelect={vi.fn<() => void>()}
        verb="Group"
      />,
    );

    expect(screen.getByTestId("node-menu").className).toBe("node-menu");
  });

  it.each([
    ["Group by children", "children"],
    ["Group by descendants", "descendants"],
    ["Group by leaves", "leaves"],
  ] as const)("offers %s and takes %s", async (label, relation) => {
    const onSelect = vi.fn<(relation: string) => void>();

    render(
      <NodeMenu
        name="Planet"
        onSelect={onSelect}
        verb="Group"
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Group by tags beneath Planet" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: label }));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(relation);
  });

  it("draws nothing when hidden", () => {
    render(
      <NodeMenu
        name="Planet"
        onSelect={vi.fn<() => void>()}
        verb="Group"
        hidden
      />,
    );

    expect(screen.queryByTestId("node-menu")).toBeNull();
  });

  it("does not let a press reach the row beneath it", () => {
    const onRowPress = vi.fn<() => void>();

    render(
      <div
        onClick={onRowPress}
        role="presentation"
      >
        <NodeMenu
          name="Planet"
          onSelect={vi.fn<() => void>()}
          verb="Sort"
        />
      </div>,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Sort by tags beneath Planet" }),
    );

    expect(onRowPress).not.toHaveBeenCalled();
  });

  describe(toNodeMenuLabel, () => {
    it("joins the verb and the relation", () => {
      expect(toNodeMenuLabel("Filter", "leaves")).toBe("Filter by leaves");
    });
  });

  describe(addNodeValues, () => {
    it("keeps the values and adds the others once", () => {
      expect(addNodeValues(["a", "b"], ["b", "c"])).toStrictEqual([
        "a",
        "b",
        "c",
      ]);
    });
  });
});
