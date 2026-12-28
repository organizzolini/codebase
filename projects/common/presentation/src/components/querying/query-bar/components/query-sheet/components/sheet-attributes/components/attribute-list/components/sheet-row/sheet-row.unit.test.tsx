import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../../../query-bar.constants";

import { SheetRow } from "./sheet-row";

import type { AttributeRowModel } from "../../../../../../../attribute-menu/attribute-menu.types";

const ROW: AttributeRowModel = {
  attribute: {
    ...BARE_ATTRIBUTE,
    name: "shape",
    note: "Its outline",
    slug: "shape",
  },
  beneath: "1 picked",
  blocked: undefined,
  box: "partial",
  isDisabled: false,
  isExpanded: false,
  path: ["look", "shape"],
  place: 2,
  trail: undefined,
};

const onOpen = vi.fn<() => void>();
const onTick = vi.fn<() => void>();

describe(SheetRow, () => {
  beforeEach(() => {
    cleanup();
    onOpen.mockClear();
    onTick.mockClear();
  });

  it("ticks by its box and opens by its name, a finger tall", () => {
    render(
      <SheetRow
        className="sheet-row"
        kind="open"
        onOpen={onOpen}
        onTick={onTick}
        row={ROW}
      />,
    );
    const box = screen.getByRole("checkbox", { name: "All of shape" });
    const name = screen.getByRole("button", { name: "shape, values" });

    fireEvent.click(box);
    fireEvent.click(name);

    expect(onTick).toHaveBeenCalledTimes(1);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(box.getAttribute("aria-checked")).toBe("mixed");
    expect(name.textContent).toContain("Its outline1 picked");
    expect([box.className, name.className].join(" ")).toContain("min-h-11");
    expect(screen.getByTestId("sheet-row").className).toContain("sheet-row");
  });

  it("is one box to pick by, saying its place", () => {
    render(
      <SheetRow
        kind="pick"
        onTick={onTick}
        row={{ ...ROW, box: "on", isExpanded: undefined }}
      />,
    );
    const pick = screen.getByRole("checkbox", { name: "shape" });

    fireEvent.click(pick);

    expect(onTick).toHaveBeenCalledTimes(1);
    expect(pick.textContent).toContain("Place 2");
  });

  it("has no box where there is nothing to tick", () => {
    render(
      <SheetRow
        kind="open"
        onOpen={onOpen}
        onTick={onTick}
        row={{ ...ROW, box: undefined }}
      />,
    );

    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("links to what there is to learn, apart from its box", () => {
    render(
      <SheetRow
        kind="pick"
        onTick={onTick}
        row={{
          ...ROW,
          attribute: { ...ROW.attribute, link: "https://example.com/shape" },
        }}
      />,
    );
    const link = screen.getByRole("link", { name: "Learn more about shape" });

    expect(link.getAttribute("href")).toBe("https://example.com/shape");
    expect(screen.getByRole("checkbox").contains(link)).toBe(false);
  });

  it("ends with its arrow, past any link, and opens by it too", () => {
    render(
      <SheetRow
        kind="open"
        onOpen={onOpen}
        onTick={onTick}
        row={{
          ...ROW,
          attribute: { ...ROW.attribute, link: "https://example.com/shape" },
        }}
      />,
    );
    const arrow = screen.getByTestId("sheet-row-arrow");

    fireEvent.click(arrow);

    expect(screen.getByTestId("sheet-row").lastElementChild).toBe(arrow);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("draws no pointer over a disabled row's arrow", () => {
    render(
      <SheetRow
        kind="open"
        onOpen={onOpen}
        onTick={onTick}
        row={{ ...ROW, isDisabled: true }}
      />,
    );
    const arrow = screen.getByTestId("sheet-row-arrow");

    fireEvent.click(arrow);

    expect(arrow.className).not.toContain("cursor-pointer");
    expect(onOpen).not.toHaveBeenCalled();
  });
});
