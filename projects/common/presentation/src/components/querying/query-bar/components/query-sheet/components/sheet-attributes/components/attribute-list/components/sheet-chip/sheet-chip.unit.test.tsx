import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../../../query-bar.constants";

import { SheetChip } from "./sheet-chip";

import type { AttributeRowModel } from "../../../../../../../attribute-menu/attribute-menu.types";

const ROW: AttributeRowModel = {
  attribute: {
    ...BARE_ATTRIBUTE,
    count: 3,
    name: "A very long name that wraps",
    slug: "long",
  },
  beneath: undefined,
  blocked: undefined,
  box: "on",
  isDisabled: false,
  isExpanded: undefined,
  path: ["look", "color", "long"],
  place: undefined,
  trail: undefined,
};

describe(SheetChip, () => {
  beforeEach(() => {
    cleanup();
  });

  it("is a finger tall, wraps a long name and ticks", () => {
    const onTick = vi.fn<() => void>();
    render(
      <SheetChip
        className="sheet-chip"
        onTick={onTick}
        row={ROW}
      />,
    );
    const chip = screen.getByRole("checkbox");

    fireEvent.click(chip);

    expect(onTick).toHaveBeenCalledTimes(1);
    expect(chip.getAttribute("aria-checked")).toBe("true");
    expect(chip.className).toContain("min-h-11");
    expect(chip.querySelector(".break-words")?.textContent).toBe(
      ROW.attribute.name,
    );
    expect(screen.getByTestId("sheet-chip").className).toContain("sheet-chip");
  });

  it("writes its count with its thousands", () => {
    render(
      <SheetChip
        onTick={vi.fn<() => void>()}
        row={{ ...ROW, attribute: { ...ROW.attribute, count: 17_737 } }}
      />,
    );

    expect(screen.getByText("17,737")).toBeDefined();
  });

  it("says why it is blocked, and takes no tick", () => {
    const onTick = vi.fn<() => void>();
    render(
      <SheetChip
        onTick={onTick}
        row={{ ...ROW, blocked: "Filter limit reached: 1 parts." }}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox"));

    expect(onTick).not.toHaveBeenCalled();
    expect(screen.getByText("Filter limit reached: 1 parts.")).toBeDefined();
  });
});
