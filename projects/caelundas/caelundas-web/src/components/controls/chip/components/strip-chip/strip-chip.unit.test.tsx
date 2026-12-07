import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryStripFacet } from "../../../../../hooks/query-strip/use-query-strip-facet/use-query-strip-facet";

import { StripChip } from "./strip-chip";

import type { FacetMenu } from "../../../../querying/query-bar/components/query-strip-facet/query-strip-facet.types";

const { createTagsMenu } = renderHook(() => useQueryStripFacet()).result
  .current;

const MENU: FacetMenu = {
  items: [{ label: "Planet", value: "planet" }],
  onValueChange: () => {},
  value: [],
};

describe(StripChip, () => {
  it("applies its class name", () => {
    render(
      <StripChip
        className="strip-chip"
        label="Type"
        placeholder="Group by..."
      />,
    );

    expect(screen.getByTestId("strip-chip").className).toContain("strip-chip");
  });

  it("shows its name as plain text without a menu", () => {
    render(
      <StripChip
        label="Type"
        placeholder="Group by..."
      />,
    );

    expect(screen.getByText("Type")).toBeDefined();
    expect(screen.queryByText("ascending")).toBeNull();
  });

  it("names its sort and direction as plain text", () => {
    const onReverse = vi.fn<() => void>();

    render(
      <StripChip
        direction="asc"
        label="Name"
        onReverse={onReverse}
        placeholder="Sort by..."
      />,
    );

    expect(screen.getByText("ascending")).toBeDefined();

    fireEvent.click(screen.getByText("Name"));

    expect(onReverse).not.toHaveBeenCalled();
  });

  it("says descending when it is", () => {
    render(
      <StripChip
        direction="desc"
        label="Name"
        placeholder="Sort by..."
      />,
    );

    expect(screen.getByText("descending")).toBeDefined();
  });

  it("opens the tags beneath it, without reversing, when pressed", async () => {
    const onReverse = vi.fn<() => void>();

    render(
      <StripChip
        direction="asc"
        label="Body"
        menu={MENU}
        onReverse={onReverse}
        placeholder="Sort by..."
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Body, ascending" }),
    );

    await expect(screen.findByText("Planet")).resolves.toBeDefined();
    expect(onReverse).not.toHaveBeenCalled();
  });

  it("opens the tags beneath an unsorted chip", async () => {
    render(
      <StripChip
        label="Body"
        menu={MENU}
        placeholder="Sort by..."
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Body" }));

    await expect(screen.findByText("Planet")).resolves.toBeDefined();
  });

  it("groups a branch's children from a facet menu", async () => {
    expect.hasAssertions();

    const onPick = vi.fn<(values: string[]) => void>();
    const menu = createTagsMenu(
      [
        {
          children: [
            { label: "Planet", value: "planet" },
            { label: "Point", value: "point" },
          ],
          label: "Body",
          value: "body",
        },
      ],
      { onPick, value: [], verb: "Group" },
    );

    render(
      <StripChip
        label="Tags"
        menu={menu}
        placeholder="Group by..."
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Tags" }));
    fireEvent.click(
      await screen.findByRole("button", { name: "Group by tags beneath Body" }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Group by children",
      }),
    );

    expect(onPick).toHaveBeenCalledExactlyOnceWith(["planet", "point"]);
  });

  it("disables removing without a way to remove it", async () => {
    render(
      <StripChip
        label="Name"
        placeholder="Sort by..."
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Name options" }));

    const remove = await screen.findByRole("menuitem", { name: "Remove" });

    expect(remove.getAttribute("aria-disabled")).toBe("true");
  });

  it("offers Descending from the ellipsis menu while ascending, and reverses", async () => {
    const onReverse = vi.fn<() => void>();

    render(
      <StripChip
        direction="asc"
        label="Name"
        onReverse={onReverse}
        placeholder="Sort by..."
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Name options" }));

    expect(screen.queryByRole("menuitem", { name: "Reverse" })).toBeNull();

    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Descending" }),
    );

    expect(onReverse).toHaveBeenCalledExactlyOnceWith();
  });

  it("offers Ascending from the ellipsis menu while descending", async () => {
    render(
      <StripChip
        direction="desc"
        label="Name"
        onReverse={() => {}}
        placeholder="Sort by..."
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Name options" }));

    await expect(
      screen.findByRole("menuitem", { name: "Ascending" }),
    ).resolves.toBeDefined();
    expect(screen.queryByRole("menuitem", { name: "Descending" })).toBeNull();
  });

  it("removes itself from the ellipsis menu", async () => {
    const onRemove = vi.fn<() => void>();

    render(
      <StripChip
        label="Type"
        onRemove={onRemove}
        placeholder="Sort by..."
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Type options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(onRemove).toHaveBeenCalledExactlyOnceWith();
  });

  it("moves left or right from the menu", async () => {
    const onMoveLeft = vi.fn<() => void>();
    const onMoveRight = vi.fn<() => void>();

    render(
      <StripChip
        label="Type"
        onMoveLeft={onMoveLeft}
        onMoveRight={onMoveRight}
        onRemove={() => {}}
        placeholder="Sort by..."
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Type options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Move left" }));
    fireEvent.click(screen.getByRole("button", { name: "Type options" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Move right" }),
    );

    expect(onMoveLeft).toHaveBeenCalledExactlyOnceWith();
    expect(onMoveRight).toHaveBeenCalledExactlyOnceWith();
  });
});
