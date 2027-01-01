import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ResultCards } from "./result-cards";

import type { ResultCardsProperties } from "./result-cards";

const CARDS = [
  { key: "a", node: "First" },
  { key: "b", node: "Second" },
];

/** The list the cards are drawn in. */
function drawList(
  properties: Partial<ResultCardsProperties> &
    Pick<ResultCardsProperties, "holds" | "layout">,
): HTMLElement {
  render(
    <ResultCards
      cards={CARDS}
      {...properties}
    />,
  );

  return screen.getByRole("list");
}

describe(ResultCards, () => {
  it("applies its class name", () => {
    drawList({ className: "result-cards", holds: "rows", layout: "list" });

    expect(screen.getByTestId("result-cards").className).toBe("result-cards");
  });

  it("draws the cards in order, then what follows them", () => {
    drawList({ children: "Pager", holds: "rows", layout: "grid" });

    expect(
      screen.getAllByRole("listitem").map((card) => card.textContent),
    ).toStrictEqual(["First", "Second"]);
    expect(screen.getByTestId("result-cards").textContent).toBe(
      "FirstSecondPager",
    );
  });

  it("draws only what follows when there are no cards", () => {
    render(
      <ResultCards
        cards={[]}
        holds="rows"
        layout="list"
      >
        Loading
      </ResultCards>,
    );

    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.getByTestId("result-cards").textContent).toBe("Loading");
  });

  it("stacks a list's headings", () => {
    expect(drawList({ holds: "headings", layout: "list" }).className).toBe(
      "flex flex-col gap-2",
    );
  });

  it.each([
    ["rows", "list", "12rem"],
    ["rows", "grid", "12rem"],
    ["headings", "grid", "max(18rem, 12rem)"],
  ] as const)("gives the %s of a %s columns of %s", (holds, layout, width) => {
    const list = drawList({ holds, layout });

    expect(list.className).toContain("var(--query-card-width)");
    expect(list.style.getPropertyValue("--query-card-width")).toBe(width);
  });

  it("packs a grid's cards", () => {
    expect(drawList({ holds: "rows", layout: "grid" }).dataset["masonry"]).toBe(
      "",
    );
  });

  it("leaves a list's cards in rows", () => {
    expect(
      drawList({ holds: "rows", layout: "list" }).dataset["masonry"],
    ).toBeUndefined();
  });

  it("draws a handle beside each card of a grid that keeps widths", () => {
    drawList({
      holds: "rows",
      layout: "grid",
      widths: new Map([["b", 2]]),
    });

    expect(
      screen
        .getAllByRole("separator")
        .map((handle) => handle.getAttribute("aria-label")),
    ).toStrictEqual(["Width of card 1", "Width of card 2"]);
    expect(
      screen.getAllByRole("listitem").map((card) => card.dataset["width"]),
    ).toStrictEqual([undefined, "2"]);
  });

  it.each([
    ["a list", "list", new Map([["b", 2]])],
    ["a grid that keeps no widths", "grid", undefined],
  ] as const)("draws no handles in %s", (_name, layout, widths) => {
    drawList({ holds: "rows", layout, widths });

    expect(screen.queryByRole("separator")).toBeNull();
  });
});
