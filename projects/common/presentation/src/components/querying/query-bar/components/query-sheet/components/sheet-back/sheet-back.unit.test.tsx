import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SheetBack } from "./sheet-back";

describe(SheetBack, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name, takes the focus and goes back", () => {
    const onBack = vi.fn<() => void>();
    render(
      <SheetBack
        className="sheet-back"
        onBack={onBack}
      />,
    );
    const back = screen.getByRole("button", { name: "All options" });

    fireEvent.click(back);

    expect(back.className).toContain("sheet-back");
    expect(back.textContent).toBe("All options");
    expect(document.activeElement).toBe(back);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("draws its arrow alone, still named", () => {
    render(
      <SheetBack
        onBack={vi.fn<() => void>()}
        isIconOnly
      />,
    );

    expect(
      screen.getByRole("button", { name: "All options" }).textContent,
    ).toBe("");
  });
});
