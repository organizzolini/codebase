import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SheetTabs } from "./sheet-tabs";

import type { SheetTabsProperties } from "./sheet-tabs";

describe(SheetTabs, () => {
  it("applies its class name, and turns to a tab or back", () => {
    const onView = vi.fn<SheetTabsProperties["onView"]>();
    render(
      <SheetTabs
        className="sheet-tabs"
        current="Sort"
        hasList
        onView={onView}
        rows={[
          { count: 0, name: "Filter", view: { menu: "filter" } },
          { count: 0, name: "Sort", view: { menu: "sort" } },
          { count: 0, name: "View", view: { entry: "View", menu: "list" } },
        ]}
      />,
    );

    expect(screen.getByTestId("sheet-tabs").className).toBe("sheet-tabs");
    expect(screen.queryByRole("button", { name: "View" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    fireEvent.click(screen.getByRole("button", { name: "All options" }));

    expect(onView.mock.calls).toStrictEqual([
      [{ menu: "filter" }],
      [{ left: "Sort", menu: "list" }],
    ]);
  });
});
