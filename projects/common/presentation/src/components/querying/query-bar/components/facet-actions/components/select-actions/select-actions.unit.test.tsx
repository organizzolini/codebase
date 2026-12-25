import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SelectActions } from "./select-actions";

describe(SelectActions, () => {
  beforeEach(() => {
    cleanup();
  });

  it("opens the tree Replace offers, telling the pick", async () => {
    const onValueChange = vi.fn<(values: string[]) => void>();
    render(
      <SelectActions
        className="select-actions"
        label="Color"
        options={{ isKept: true }}
        replace={{
          items: [{ label: "Shape", value: "shape" }],
          multiple: false,
          onValueChange,
          value: ["color"],
        }}
        trigger={<button type="button">Color</button>}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Color" }));
    const menu = await screen.findByRole("menu");

    expect(menu.className).toContain("select-actions");
    expect(screen.queryByRole("menuitem", { name: "Remove" })).toBeNull();

    fireEvent.click(screen.getByRole("menuitem", { name: "Replace…" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Shape/u }));

    expect(onValueChange).toHaveBeenCalledTimes(1);
  });
});
