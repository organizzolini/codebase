import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SheetBar } from "./sheet-bar";

import type { SheetBarProperties } from "./sheet-bar";

const ROWS: SheetBarProperties["rows"] = [
  { count: 2, name: "Filter", strip: "filter", view: { menu: "filter" } },
  { count: 0, name: "View", view: { entry: "View", menu: "list" } },
  {
    count: 0,
    isListedOnly: true,
    name: "Page",
    view: { entry: "Page", menu: "list" },
  },
];

/** The names of the bar's buttons, in order. */
function names(): (null | string)[] {
  return screen
    .getAllByRole("button")
    .map((button) => button.getAttribute("aria-label") ?? button.textContent);
}

describe(SheetBar, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name and tells what was pressed", () => {
    const onPick = vi.fn<SheetBarProperties["onPick"]>();
    render(
      <SheetBar
        className="sheet-bar"
        held="list"
        onPick={onPick}
        rows={ROWS}
        isPhone
      />,
    );
    const rest = screen.getByRole("button", { name: "All options" });
    const view = screen.getByRole("button", { name: "View" });

    fireEvent.click(rest);
    fireEvent.click(view);

    expect(rest.getAttribute("aria-expanded")).toBe("true");
    expect(onPick.mock.calls).toStrictEqual([
      [{ menu: "list" }, rest],
      [{ entry: "View", menu: "list" }, view],
    ]);
    expect(screen.getByTestId("query-sheet-bar").className).toContain(
      "sheet-bar",
    );
  });

  it.each([
    { expected: ["Filter2", "View", "All options"], isPhone: true },
    { expected: ["Filter2", "View", "Page"], isPhone: false },
  ])("draws $expected where a phone is $isPhone", ({ expected, isPhone }) => {
    render(
      <SheetBar
        held={undefined}
        isPhone={isPhone}
        onPick={vi.fn<() => void>()}
        rows={ROWS}
      />,
    );

    expect(names()).toStrictEqual(expected);
  });
});
