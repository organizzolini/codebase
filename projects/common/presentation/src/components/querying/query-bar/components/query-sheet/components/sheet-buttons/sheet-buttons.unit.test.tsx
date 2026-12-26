import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SheetButtons } from "./sheet-buttons";

const COUNTS = { filter: 0, group: 2, sort: 0 };

describe(SheetButtons, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name", () => {
    render(
      <SheetButtons
        className="sheet-buttons"
        counts={COUNTS}
        current={undefined}
        onPick={vi.fn<() => void>()}
      />,
    );

    expect(screen.getByTestId("sheet-buttons").className).toBe("sheet-buttons");
  });

  it("counts on each button and tells which was pressed", () => {
    const onPick = vi.fn<(strip: string, button: HTMLElement) => void>();
    render(
      <SheetButtons
        counts={COUNTS}
        current="group"
        onPick={onPick}
      />,
    );
    const group = screen.getByRole("button", { name: /^Group/u });

    fireEvent.click(group);

    expect(group.textContent).toBe("Group2");
    expect(group.getAttribute("aria-expanded")).toBe("true");
    expect(onPick).toHaveBeenCalledWith("group", group);
  });

  it("says which tab is shown", () => {
    render(
      <SheetButtons
        counts={COUNTS}
        current="sort"
        onPick={vi.fn<() => void>()}
        isTabs
      />,
    );

    expect(
      screen.getByRole("button", { name: "Sort" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });
});
