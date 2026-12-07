import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { SelectBaseButton } from "./select-base-button";

import type { CascaderNode } from "@codebase/presentation";

const isColumnChoice = (): boolean => true;
const ITEMS: CascaderNode[] = [
  { label: "Name", value: "name" },
  { label: "Start", value: "start" },
];

describe(SelectBaseButton, () => {
  // The list scrolls its active item into view, which jsdom cannot do.
  beforeAll(() => {
    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
  });

  it("opens the selections with those shown ticked", async () => {
    render(
      <SelectBaseButton
        ids={["name"]}
        isColumnChoice={isColumnChoice}
        items={ITEMS}
        onColumnsPick={vi.fn<(next: readonly string[]) => void>()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Select" }));

    const name = await screen.findByRole("treeitem", { name: /Name/u });

    expect(name.getAttribute("aria-selected")).toBe("true");
    expect(
      screen
        .getByRole("treeitem", { name: /Start/u })
        .getAttribute("aria-selected"),
    ).toBe("false");
  });

  it("hands the list ticked to the pick handler", async () => {
    const onColumnsPick = vi.fn<(next: readonly string[]) => void>();

    render(
      <SelectBaseButton
        ids={["name"]}
        isColumnChoice={isColumnChoice}
        items={ITEMS}
        onColumnsPick={onColumnsPick}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /Start/u }));

    expect(onColumnsPick).toHaveBeenCalledWith(["name", "start"]);
  });
});
