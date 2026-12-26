import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SheetBar } from "./sheet-bar";

const COUNTS = { filter: 0, group: 0, sort: 0 };

describe(SheetBar, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name and tells the rest was pressed", () => {
    const onPick = vi.fn<(menu: string, button: HTMLElement) => void>();
    render(
      <SheetBar
        className="sheet-bar"
        counts={COUNTS}
        entries={[{ label: "View", render: () => null }]}
        held="rest"
        onPick={onPick}
        variant="side"
      />,
    );
    const rest = screen.getByRole("button", { name: "1 more: View" });

    fireEvent.click(rest);

    expect(rest.getAttribute("aria-expanded")).toBe("true");
    expect(onPick).toHaveBeenCalledExactlyOnceWith("rest", rest);
    expect(screen.getByTestId("query-sheet-bar").className).toContain(
      "sheet-bar",
    );
  });
});
