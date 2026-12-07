import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NodeMenu } from "./node-menu";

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
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", { name: label }),
    );

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(relation);
  });

  it("lists descendants first, with children and leaves indented beneath it", async () => {
    render(
      <NodeMenu
        name="Planet"
        onSelect={vi.fn<() => void>()}
        verb="Group"
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Group by tags beneath Planet" }),
    );

    const items = await screen.findAllByRole("menuitemcheckbox");

    expect(items.map((item) => item.textContent)).toStrictEqual([
      "Group by descendants",
      "Group by children",
      "Group by leaves",
    ]);
    expect(items[0]?.className).not.toContain("ms-6");
    expect(items[1]?.className).toContain("ms-6");
    expect(items[2]?.className).toContain("ms-6");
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

  it("draws each item's box as checked, dashed or empty, and still takes a checked one", async () => {
    const onSelect = vi.fn<(relation: string) => void>();

    render(
      <NodeMenu
        name="Planet"
        onSelect={onSelect}
        states={{
          children: "checked",
          descendants: "indeterminate",
          leaves: "unchecked",
        }}
        verb="Group"
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Group by tags beneath Planet" }),
    );

    const children = await screen.findByRole("menuitemcheckbox", {
      name: "Group by children",
    });

    expect(children.getAttribute("aria-checked")).toBe("true");
    expect(
      screen
        .getByRole("menuitemcheckbox", { name: "Group by descendants" })
        .getAttribute("aria-checked"),
    ).toBe("mixed");
    expect(
      screen
        .getByRole("menuitemcheckbox", { name: "Group by leaves" })
        .getAttribute("aria-checked"),
    ).toBe("false");

    fireEvent.click(children);

    expect(onSelect).toHaveBeenCalledExactlyOnceWith("children");
  });
});
