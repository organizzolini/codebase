import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FacetSkeleton } from "./facet-skeleton";

const SHAPE = {
  columnCount: 2,
  depth: 1,
  holds: "rows",
  layout: "list",
  size: 50,
} as const;

/** What the skeletons drawn are shaped like, in order. */
function shapes(): (string | undefined)[] {
  return [...document.querySelectorAll<HTMLElement>("[data-skeleton]")].map(
    (skeleton) => skeleton.dataset["skeleton"],
  );
}

describe(FacetSkeleton, () => {
  it("applies its class name", () => {
    render(
      <FacetSkeleton
        {...SHAPE}
        className="facet-skeleton"
      />,
    );

    expect(screen.getByTestId("facet-skeleton").className).toBe(
      "facet-skeleton",
    );
  });

  it.each([
    ["rows", 50, "cards", 12],
    ["rows", 3, "cards", 3],
    ["headings", 25, "headings", 12],
  ] as const)(
    "draws %s of a page of %i as hidden %s, twelve at most",
    (holds, size, shape, count) => {
      render(
        <FacetSkeleton
          {...SHAPE}
          holds={holds}
          size={size}
        />,
      );

      expect(shapes()).toStrictEqual(
        Array.from({ length: count }, () => shape),
      );
      expect(screen.queryByRole("list")).toBeNull();
    },
  );

  it("lays card skeletons out as wide as the cards, pulsing only if wanted", () => {
    render(
      <FacetSkeleton
        {...SHAPE}
        cardMinimumWidth="30rem"
      />,
    );
    const list = screen.getByRole("list", { hidden: true });

    expect(list.style.getPropertyValue("--query-card-width")).toBe("30rem");
    expect(list.querySelector("[data-slot='skeleton']")?.className).toContain(
      "motion-reduce:animate-none",
    );
  });

  it.each([
    ["rows", false, 2],
    ["rows", true, 3],
    ["headings", true, 2],
  ] as const)(
    "draws table %s, a carets' column %s, in %i cells",
    (holds, isGrouped, cells) => {
      render(
        <table>
          <tbody>
            <FacetSkeleton
              {...SHAPE}
              holds={holds}
              isGrouped={isGrouped}
              layout="table"
              size={2}
            />
          </tbody>
        </table>,
      );

      const rows = [...document.querySelectorAll("tr")];

      expect(rows.map((row) => row.children.length)).toStrictEqual([
        cells,
        cells,
      ]);
      expect(rows.map((row) => row.getAttribute("aria-hidden"))).toStrictEqual([
        "true",
        "true",
      ]);
      expect(screen.queryByRole("row")).toBeNull();
    },
  );
});
