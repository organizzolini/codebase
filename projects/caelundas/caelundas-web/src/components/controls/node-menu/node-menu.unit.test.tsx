import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NodeMenu } from "./node-menu";
import {
  countPicked,
  toAriaChecked,
  toCountBadge,
  toCountText,
  toggleNodeValues,
  toNodeMenuLabel,
  toNodeState,
  toNodeStates,
} from "./node-menu.utilities";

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

  describe(toNodeStates, () => {
    it("reads each item as all, some or none of its tags picked", () => {
      expect(
        toNodeStates(["a", "b"], {
          children: ["a"],
          descendants: ["a", "c"],
          leaves: ["c"],
        }),
      ).toStrictEqual({
        children: "checked",
        descendants: "indeterminate",
        leaves: "unchecked",
      });
    });
  });

  describe(toNodeState, () => {
    it("reads all, some or none", () => {
      expect(toNodeState(["a", "b"], ["a", "b"])).toBe("checked");
      expect(toNodeState(["a"], ["a", "b"])).toBe("indeterminate");
      expect(toNodeState(["z"], ["a", "b"])).toBe("unchecked");
    });
  });

  describe(toAriaChecked, () => {
    it("says mixed for some", () => {
      expect(toAriaChecked("indeterminate")).toBe("mixed");
      expect(toAriaChecked("checked")).toBe(true);
      expect(toAriaChecked("unchecked")).toBe(false);
    });
  });

  describe(countPicked, () => {
    it("counts the tags in the picks", () => {
      expect(countPicked(["a", "b", "c"], ["b", "c", "z"])).toBe(2);
    });
  });

  describe(toCountText, () => {
    it("reads picked over total, and nothing for none", () => {
      expect(toCountText(3, 12)).toBe("3/12");
      expect(toCountText(0, 12)).toBeUndefined();
    });
  });

  describe(toCountBadge, () => {
    it("draws a chip for some and nothing for none", () => {
      expect(toCountBadge(0, 2)).toBeNull();
      expect(toCountBadge(1, 3)).toMatchObject({
        props: { children: "1/3" },
      });
    });
  });

  describe(toNodeMenuLabel, () => {
    it("joins the verb and the relation", () => {
      expect(toNodeMenuLabel("Filter", "leaves")).toBe("Filter by leaves");
    });
  });

  describe(toggleNodeValues, () => {
    it("adds the tags once unless all are picked, then clears them", () => {
      expect(toggleNodeValues(["a", "b"], ["b", "c"])).toStrictEqual([
        "a",
        "b",
        "c",
      ]);
      expect(toggleNodeValues(["a", "b", "c"], ["b", "c"])).toStrictEqual([
        "a",
      ]);
    });
  });
});
