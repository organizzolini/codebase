import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useCardWidths } from "./use-card-widths";

import type { CardWidths } from "./use-card-widths.types";
import type { ReactNode } from "react";

/** Each card's left edge, width and height. */
const BOXES: Record<string, [number, number, number]> = {
  a: [0, 100, 50],
  b: [110, 100, 20],
  c: [220, 100, 50],
};

/** Tells the handles of their cards' widths, as the grid's packing does. */
const pack = vi.fn<(grid: Element) => void>((grid) => {
  for (const card of grid.querySelectorAll("li")) {
    const handle = card.querySelector("[role=separator]");
    handle?.setAttribute("aria-valuemax", "3");
    handle?.setAttribute("aria-valuenow", card.dataset["width"] ?? "1");
  }
});

/** Presses a card's handle, and moves it sideways. */
function drag(card: string, distance: number, height = 10): void {
  const handle = screen.getByTestId(`${card} handle`);

  fireEvent.pointerDown(handle, {
    button: 0,
    clientX: 500,
    clientY: height,
    isPrimary: true,
  });
  fireEvent.pointerMove(handle, { clientX: 500 + distance, isPrimary: true });
}

/** Draws the cards at their widths, and gives where those are kept. */
function draw(...wide: readonly [string, number][]): CardWidths {
  const widths: CardWidths = new Map(wide);
  render(<Grid widths={widths} />);
  pack.mockClear();

  return widths;
}

/** A row of cards, the last marked as ending it. */
function Grid({
  widths,
}: Readonly<{ widths: CardWidths | undefined }>): ReactNode {
  const { handle } = useCardWidths({ pack, widths });

  return (
    <ul
      ref={(grid) => {
        if (grid) pack(grid);
      }}
      data-testid="grid"
    >
      {["a", "b", "c"].map((card) => (
        <li
          key={card}
          data-card={card}
          data-last={card === "c" ? "" : undefined}
          data-testid={card}
          data-width={widths?.get(card)}
        >
          <div
            {...handle}
            data-testid={`${card} handle`}
          />
        </li>
      ))}
    </ul>
  );
}

describe(useCardWidths, () => {
  beforeEach(() => {
    HTMLElement.prototype.setPointerCapture = vi.fn<(id: number) => void>();
    vi.spyOn(globalThis, "getComputedStyle").mockReturnValue(
      Object.assign(document.createElement("i").style, {
        columnGap: "10px",
        gridTemplateColumns: "100px 100px 100px",
      }),
    );
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        const [left, width, height] = BOXES[this.dataset["testid"] ?? ""] ?? [
          0, 0, 0,
        ];

        return new DOMRect(left, 0, width, height);
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("widens a card by the columns its gap is dragged across", () => {
    const widths = draw();
    drag("a", 120);

    expect([...widths]).toStrictEqual([["a", 2]]);
    expect(screen.getByTestId("a").dataset["width"]).toBe("2");
    expect(pack).toHaveBeenCalledExactlyOnceWith(screen.getByTestId("grid"));
  });

  it("leaves a card until the drag is nearer the next column", () => {
    const widths = draw();
    drag("a", 50);

    expect([...widths]).toStrictEqual([]);
    expect(pack).not.toHaveBeenCalled();
  });

  it("widens no card past the row", () => {
    const widths = draw();
    drag("a", 2000);

    expect([...widths]).toStrictEqual([["a", 3]]);
  });

  it("forgets a card narrowed to one column", () => {
    const widths = draw(["a", 2]);
    drag("a", -110);

    expect([...widths]).toStrictEqual([]);
    expect(screen.getByTestId("a").dataset["width"]).toBeUndefined();
  });

  it("widens the last card of the row by the gap before it, leftwards", () => {
    const widths = draw();
    drag("b", -110);

    expect([...widths]).toStrictEqual([["c", 2]]);
  });

  it("narrows a card before widening the last one", () => {
    const widths = draw(["b", 2]);
    drag("b", -110);

    expect([...widths]).toStrictEqual([]);
  });

  it("widens no card that is not across the gap where it is held", () => {
    const widths = draw();
    drag("b", -110, 90);
    drag("a", -110);

    expect([...widths]).toStrictEqual([]);
  });

  it("stops once the handle is let go", () => {
    const widths = draw();
    drag("a", 0);
    const handle = screen.getByTestId("a handle");
    fireEvent.lostPointerCapture(handle);
    fireEvent.pointerMove(handle, { clientX: 900, isPrimary: true });

    expect([...widths]).toStrictEqual([]);
  });

  it("drags by the main button alone", () => {
    const widths = draw();
    const handle = screen.getByTestId("a handle");
    fireEvent.pointerDown(handle, { button: 2, clientX: 500, isPrimary: true });
    fireEvent.pointerMove(handle, { clientX: 620, isPrimary: true });

    expect([...widths]).toStrictEqual([]);
  });

  it.each([
    ["ArrowRight", [["a", 3]]],
    ["ArrowLeft", []],
    ["End", [["a", 3]]],
    ["Home", []],
  ])("resizes by %s, which does not scroll the page", (key, expected) => {
    const widths = draw(["a", 2]);

    // False once the key's own work is prevented.
    expect(fireEvent.keyDown(screen.getByTestId("a handle"), { key })).toBe(
      false,
    );
    expect([...widths]).toStrictEqual(expected);
  });

  it("leaves a second finger out of a drag", () => {
    const widths = draw();
    drag("a", 120);
    const handle = screen.getByTestId("a handle");
    fireEvent.pointerDown(handle, { button: 0, clientX: 0, isPrimary: false });
    fireEvent.pointerMove(handle, { clientX: 0, isPrimary: false });

    expect([...widths]).toStrictEqual([["a", 2]]);
  });

  it.each(["altKey", "ctrlKey", "metaKey"])(
    "leaves the browser its own arrows, with %s",
    (modifier) => {
      const widths = draw(["a", 2]);

      expect(
        fireEvent.keyDown(screen.getByTestId("a handle"), {
          key: "ArrowLeft",
          [modifier]: true,
        }),
      ).toBe(true);
      expect([...widths]).toStrictEqual([["a", 2]]);
    },
  );

  it("leaves other keys alone", () => {
    const widths = draw(["a", 2]);

    expect(
      fireEvent.keyDown(screen.getByTestId("a handle"), { key: "Tab" }),
    ).toBe(true);
    expect([...widths]).toStrictEqual([["a", 2]]);
  });

  it("returns a card to one column on a double-click", () => {
    const widths = draw(["a", 3]);
    fireEvent.doubleClick(screen.getByTestId("a handle"));

    expect([...widths]).toStrictEqual([]);
  });

  it("changes nothing with nowhere to keep widths", () => {
    render(<Grid widths={undefined} />);
    pack.mockClear();
    drag("a", 120);

    expect(pack).not.toHaveBeenCalled();
  });
});
