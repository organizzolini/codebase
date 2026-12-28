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
        options={{}}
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
    expect(
      screen
        .getByRole("menuitem", { name: "Remove" })
        .getAttribute("aria-disabled"),
    ).toBe("true");

    fireEvent.click(screen.getByRole("menuitem", { name: "Replace…" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Shape/u }));

    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("moves up and down in a sheet", async () => {
    const onMoveLeft = vi.fn<() => void>();
    const onMoveRight = vi.fn<() => void>();
    render(
      <SelectActions
        label="Color"
        options={{ onMoveLeft, onMoveRight }}
        trigger={<button type="button">Color</button>}
        isSheet
      />,
    );

    for (const name of ["Move up", "Move down"]) {
      fireEvent.click(screen.getByRole("button", { name: "Color" }));
      await screen.findByRole("menu");
      fireEvent.click(screen.getByRole("menuitem", { name }));
    }

    expect(onMoveLeft).toHaveBeenCalledTimes(1);
    expect(onMoveRight).toHaveBeenCalledTimes(1);
  });
});
