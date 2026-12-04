import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NodeMenu } from "./node-menu";
import {
  addNodeValues,
  countPicked,
  isNodeRelationSpent,
  toCountBadge,
  toCountText,
  toNodeMenuLabel,
  toSpentRelations,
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

  it("grays an item that would change nothing and never takes it", async () => {
    const onSelect = vi.fn<(relation: string) => void>();

    render(
      <NodeMenu
        disabled={{ children: true, descendants: false, leaves: false }}
        name="Planet"
        onSelect={onSelect}
        verb="Group"
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Group by tags beneath Planet" }),
    );
    const spent = await screen.findByRole("menuitem", {
      name: "Group by children",
    });

    fireEvent.click(spent);

    expect(spent.getAttribute("aria-disabled")).toBe("true");
    expect(
      screen
        .getByRole("menuitem", { name: "Group by leaves" })
        .getAttribute("aria-disabled"),
    ).toBeNull();
    expect(onSelect).not.toHaveBeenCalled();
  });

  describe(toSpentRelations, () => {
    it("marks an item spent when every tag it adds is already picked", () => {
      expect(
        toSpentRelations(["a", "b"], {
          children: ["a"],
          descendants: ["a", "c"],
          leaves: [],
        }),
      ).toStrictEqual({ children: true, descendants: false, leaves: true });
    });
  });

  describe(isNodeRelationSpent, () => {
    it("agrees with what the item adds: spent exactly when adding changes nothing", () => {
      const added = ["a", "b"];

      for (const value of [[], ["a"], ["a", "b"], ["b", "a", "z"]]) {
        expect(isNodeRelationSpent(value, added)).toBe(
          addNodeValues(value, added).length === value.length,
        );
      }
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
