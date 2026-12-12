import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionEllipsis } from "./query-option-ellipsis";

import type { NodeRelation } from "../../../../hooks/use-query-menu-tree/hooks/use-node-menu/use-node-menu.types";

const STATES = {
  children: "unchecked",
  descendants: "checked",
  leaves: "indeterminate",
} as const;

describe(QueryOptionEllipsis, () => {
  it("applies its class name", () => {
    render(
      <QueryOptionEllipsis
        className="query-option-ellipsis"
        ellipsis={{ onSelect: vi.fn<() => void>(), states: STATES }}
        name="Planet"
        verb="Group"
      />,
    );

    expect(screen.getByTestId("query-option-ellipsis").className).toBe(
      "query-option-ellipsis",
    );
  });

  it("draws nothing for a row with no tags beneath it or no verb", () => {
    const { rerender } = render(
      <QueryOptionEllipsis
        ellipsis={undefined}
        name="Aries"
        verb="Group"
      />,
    );

    expect(screen.queryByTestId("query-option-ellipsis")).toBeNull();

    rerender(
      <QueryOptionEllipsis
        ellipsis={{ onSelect: vi.fn<() => void>(), states: STATES }}
        name="Planet"
        verb={undefined}
      />,
    );

    expect(screen.queryByTestId("query-option-ellipsis")).toBeNull();
  });

  it("opens a menu of the three relations when its button is pressed", () => {
    render(
      <QueryOptionEllipsis
        ellipsis={{ onSelect: vi.fn<() => void>(), states: STATES }}
        name="Planet"
        verb="Filter"
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Filter by tags beneath Planet" }),
    );

    expect(
      screen.getAllByRole("menuitemcheckbox").map((item) => item.textContent),
    ).toStrictEqual([
      "Filter by descendants",
      "Filter by children",
      "Filter by leaves",
    ]);
  });

  it("draws each item's box from its state and takes the tags when one is chosen", () => {
    const onSelect = vi.fn<(relation: NodeRelation) => void>();

    render(
      <QueryOptionEllipsis
        ellipsis={{ onSelect, states: STATES }}
        name="Planet"
        verb="Group"
      />,
    );
    fireEvent.click(screen.getByRole("button"));

    expect(
      screen
        .getByRole("menuitemcheckbox", { name: "Group by descendants" })
        .getAttribute("aria-checked"),
    ).toBe("true");

    fireEvent.click(
      screen.getByRole("menuitemcheckbox", { name: "Group by leaves" }),
    );

    expect(onSelect).toHaveBeenCalledWith("leaves");
  });

  it("lets the release over its button reach the document, or the menu would press an item twice", () => {
    const onRelease = vi.fn<() => void>();

    render(
      <QueryOptionEllipsis
        ellipsis={{ onSelect: vi.fn<() => void>(), states: STATES }}
        name="Planet"
        verb="Select"
      />,
    );
    document.addEventListener("mouseup", onRelease);
    fireEvent.mouseUp(screen.getByRole("button"));
    document.removeEventListener("mouseup", onRelease);

    expect(onRelease).toHaveBeenCalledTimes(1);
  });
});
