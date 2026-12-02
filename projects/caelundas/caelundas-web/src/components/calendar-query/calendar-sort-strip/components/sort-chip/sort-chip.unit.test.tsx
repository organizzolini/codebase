import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SortChip } from "./sort-chip";

import type { FacetMenu } from "../../../calendar-group-strip/components/facet-chip-menu/facet-chip-menu.types";

const MENU: FacetMenu = {
  items: [{ label: "Planet", value: "planet" }],
  onValueChange: () => {},
  value: [],
};

describe(SortChip, () => {
  it("names its sort and direction as plain text without a menu", () => {
    const onFlip = vi.fn<() => void>();

    render(
      <SortChip
        direction="asc"
        label="Name"
        onFlip={onFlip}
      />,
    );

    expect(screen.getByText("Name")).toBeDefined();
    expect(screen.getByText("ascending")).toBeDefined();

    fireEvent.click(screen.getByText("Name"));

    expect(onFlip).not.toHaveBeenCalled();
  });

  it("says descending when it is", () => {
    render(
      <SortChip
        direction="desc"
        label="Name"
        onFlip={() => {}}
      />,
    );

    expect(screen.getByText("descending")).toBeDefined();
  });

  it("opens the tags beneath it, without reversing, when pressed", async () => {
    const onFlip = vi.fn<() => void>();

    render(
      <SortChip
        direction="asc"
        label="Body"
        menu={MENU}
        onFlip={onFlip}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Body, ascending" }),
    );

    await expect(screen.findByText("Planet")).resolves.toBeDefined();
    expect(onFlip).not.toHaveBeenCalled();
  });

  it("disables removing without a way to remove it", async () => {
    render(
      <SortChip
        direction="asc"
        label="Name"
        onFlip={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Name options" }));

    const remove = await screen.findByRole("menuitem", { name: "Remove" });

    expect(remove.getAttribute("aria-disabled")).toBe("true");
  });

  it("offers Descending from the ellipsis menu while ascending, and reverses", async () => {
    const onFlip = vi.fn<() => void>();

    render(
      <SortChip
        direction="asc"
        label="Name"
        onFlip={onFlip}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Name options" }));

    expect(screen.queryByRole("menuitem", { name: "Reverse" })).toBeNull();

    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Descending" }),
    );

    expect(onFlip).toHaveBeenCalledExactlyOnceWith();
  });

  it("offers Ascending from the ellipsis menu while descending", async () => {
    render(
      <SortChip
        direction="desc"
        label="Name"
        onFlip={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Name options" }));

    await expect(
      screen.findByRole("menuitem", { name: "Ascending" }),
    ).resolves.toBeDefined();
    expect(screen.queryByRole("menuitem", { name: "Descending" })).toBeNull();
  });

  it("removes its sort from the ellipsis menu", async () => {
    const onRemove = vi.fn<() => void>();

    render(
      <SortChip
        direction="asc"
        label="Name"
        onFlip={() => {}}
        onRemove={onRemove}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(onRemove).toHaveBeenCalledExactlyOnceWith();
  });
});
