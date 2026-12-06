import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { SelectBaseButton } from "./select-base-button";

import type { CascaderNode } from "@codebase/presentation";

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
        items={ITEMS}
        onSelectChange={vi.fn<
          (values: readonly string[] | undefined) => void
        >()}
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

  it("hands the selections to the change handler", async () => {
    const onSelectChange =
      vi.fn<(values: readonly string[] | undefined) => void>();

    render(
      <SelectBaseButton
        ids={["name"]}
        items={ITEMS}
        onSelectChange={onSelectChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /Start/u }));

    expect(onSelectChange).toHaveBeenCalledWith(["name", "start"]);
  });
});
