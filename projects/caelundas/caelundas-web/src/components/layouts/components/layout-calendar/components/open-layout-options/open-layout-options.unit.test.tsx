import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ContextMenu, ContextMenuContent } from "@codebase/presentation";

import { OpenLayoutOptions } from "./open-layout-options";

import type { DayOpener } from "../../layout-calendar.types";
import type { ReactNode } from "react";

/** Gives the options the open menu they are drawn in. */
function MenuWrapper({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <ContextMenu open>
      <ContextMenuContent>{children}</ContextMenuContent>
    </ContextMenu>
  );
}

describe(OpenLayoutOptions, () => {
  it("applies its class name", () => {
    render(
      <OpenLayoutOptions
        className="open-layout-options"
        current="month"
        day="2026-03-12"
        onOpenDay={() => {}}
      />,
      { wrapper: MenuWrapper },
    );

    expect(screen.getByTestId("open-layout-options").className).toBe(
      "open-layout-options",
    );
  });

  it("opens the day in every layout but the one on screen", () => {
    const onOpenDay = vi.fn<DayOpener>();

    render(
      <OpenLayoutOptions
        current="month"
        day="2026-03-12"
        label="Thu, Mar 12"
        onOpenDay={onOpenDay}
      />,
      { wrapper: MenuWrapper },
    );

    const items = screen.getAllByRole("menuitem");

    expect(screen.getByText("Thu, Mar 12")).toBeDefined();
    expect(items.map((item) => item.textContent)).toStrictEqual([
      "Open day",
      "Open week",
      "Open year",
    ]);

    fireEvent.click(screen.getByRole("menuitem", { name: "Open week" }));

    expect(onOpenDay).toHaveBeenCalledExactlyOnceWith("week", "2026-03-12");
  });
});
