import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LayoutSkeleton } from "./layout-skeleton";

describe(LayoutSkeleton, () => {
  it("applies its class name", () => {
    render(
      <LayoutSkeleton
        className="layout-skeleton"
        layout="charts"
      />,
    );

    expect(screen.getByTestId("layout-skeleton").className).toBe(
      "layout-skeleton",
    );
  });

  it.each(["charts", "totals"] as const)(
    "holds no box of its own for the %s",
    (layout) => {
      render(<LayoutSkeleton layout={layout} />);

      expect(screen.getByTestId("layout-skeleton").style.display).toBe(
        "contents",
      );
    },
  );

  describe("charts", () => {
    it("draws four charts in a grid that is one wide on a phone and two on a tablet", () => {
      render(<LayoutSkeleton layout="charts" />);

      const [grid] = screen.getByTestId("layout-skeleton").children;

      expect(grid?.children).toHaveLength(4);
      expect(screen.getAllByTestId("skeleton-chart-card")).toHaveLength(4);
      expect(screen.queryByTestId("skeleton-total-card")).toBeNull();
      expect(grid?.className).toContain("grid-cols-1");
      expect(grid?.className).toContain("lg:grid-cols-2");
    });

    it("hides its blocks from a screen reader and names what is loading", () => {
      render(<LayoutSkeleton layout="charts" />);

      const [grid, label] = screen.getByTestId("layout-skeleton").children;

      expect(grid?.getAttribute("aria-hidden")).toBe("true");
      expect(label?.textContent).toBe("Loading charts");
      expect(label?.className).toBe("sr-only");
    });

    it("gives its announcement the id it is handed", () => {
      render(
        <LayoutSkeleton
          labelId="charts-label"
          layout="charts"
        />,
      );

      expect(screen.getByText("Loading charts").id).toBe("charts-label");
    });
  });

  describe("totals", () => {
    it("draws six cards in the columns the Totals have", () => {
      render(<LayoutSkeleton layout="totals" />);

      const [grid] = screen.getByTestId("layout-skeleton").children;

      expect(grid?.children).toHaveLength(6);
      expect(screen.getAllByTestId("skeleton-total-card")).toHaveLength(6);
      expect(screen.queryByTestId("skeleton-chart-card")).toBeNull();
      expect(grid?.className).toContain(
        "grid-cols-1 gap-4 overflow-hidden p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4",
      );
    });

    it("hides its blocks from a screen reader and names what is loading", () => {
      render(<LayoutSkeleton layout="totals" />);

      const [grid, label] = screen.getByTestId("layout-skeleton").children;

      expect(grid?.getAttribute("aria-hidden")).toBe("true");
      expect(label?.textContent).toBe("Loading totals");
      expect(label?.className).toBe("sr-only");
    });

    it("gives its announcement the id it is handed", () => {
      render(
        <LayoutSkeleton
          labelId="totals-label"
          layout="totals"
        />,
      );

      expect(screen.getByText("Loading totals").id).toBe("totals-label");
    });
  });
});
