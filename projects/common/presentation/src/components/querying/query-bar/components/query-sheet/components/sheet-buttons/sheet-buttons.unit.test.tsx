import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Filter } from "lucide-react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SheetButtons } from "./sheet-buttons";

import type { SheetButtonsProperties } from "./sheet-buttons";

const FILTER = {
  count: 2,
  icon: Filter,
  name: "Filter",
  view: { menu: "filter" },
} as const;
const SORT = { count: 0, name: "Sort", view: { menu: "sort" } } as const;

/** The buttons of Filter, which has an icon, and Sort, which has none. */
function draw(
  properties: Partial<SheetButtonsProperties> = {},
): ReturnType<typeof vi.fn<SheetButtonsProperties["onPick"]>> {
  const onPick = vi.fn<SheetButtonsProperties["onPick"]>();
  render(
    <SheetButtons
      current="Filter"
      onPick={onPick}
      rows={[FILTER, SORT]}
      {...properties}
    />,
  );

  return onPick;
}

describe(SheetButtons, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name", () => {
    draw({ className: "sheet-buttons" });

    expect(screen.getByTestId("sheet-buttons").className).toBe("sheet-buttons");
  });

  it("counts on each button and tells which was pressed", () => {
    const onPick = draw();
    const filter = screen.getByRole("button", { name: /^Filter/u });

    fireEvent.click(filter);

    expect(filter.textContent).toBe("Filter2");
    expect(filter.getAttribute("aria-expanded")).toBe("true");
    expect(onPick).toHaveBeenCalledExactlyOnceWith(FILTER, filter);
  });

  it.each([
    [undefined, ["Filter", "Sort"]],
    [true, ["Sort"]],
  ])(
    "fitted %s, shows the name of each button without an icon in its place",
    (isFitted, shown) => {
      draw({ isFitted });

      expect(
        ["Filter", "Sort"].filter(
          (name) => screen.getByText(name).className !== "sr-only",
        ),
      ).toStrictEqual(shown);
      // Hidden from sight alone.
      expect(screen.getByRole("button", { name: /^Filter/u })).toBeDefined();
      expect(
        screen.getByTestId("sheet-buttons").querySelectorAll("svg"),
      ).toHaveLength(1);
    },
  );

  it("says which tab is shown", () => {
    draw({ current: "Sort", isTabs: true });

    expect(
      screen.getByRole("button", { name: "Sort" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });
});
