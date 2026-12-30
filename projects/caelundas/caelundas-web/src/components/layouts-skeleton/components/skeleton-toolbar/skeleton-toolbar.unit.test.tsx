import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkeletonToolbar } from "./skeleton-toolbar";
import { TOOLBAR_FACETS } from "./skeleton-toolbar.constants";

describe(SkeletonToolbar, () => {
  it("applies its class name", () => {
    render(
      <SkeletonToolbar
        className="skeleton-toolbar"
        layout="table"
      />,
    );

    expect(screen.getByTestId("skeleton-toolbar").className).toBe(
      "skeleton-toolbar",
    );
  });

  it("draws a valuedAttribute for each control, none of them interactive", () => {
    render(<SkeletonToolbar layout="table" />);

    const toolbar = screen.getByTestId("skeleton-toolbar");

    expect(toolbar.children).toHaveLength(TOOLBAR_FACETS.length);
    expect(toolbar.querySelectorAll("button, a, input")).toHaveLength(0);
  });

  it.each([
    ["table", "md:h-47"],
    ["charts", "md:h-38"],
    ["totals", "md:h-38"],
    ["calendar-month", "md:h-38"],
    ["calendar-week", "md:h-38"],
    ["timeline", "md:h-38"],
  ] as const)(
    "is hidden on a phone and holds the %s view's rows on a tablet, fewer on a desktop",
    (layout, height) => {
      render(<SkeletonToolbar layout={layout} />);

      const { className } = screen.getByTestId("skeleton-toolbar");

      expect(className).toContain("hidden");
      expect(className).toContain(height);
      expect(className).toContain("lg:h-29");
      expect(className).toContain("h-20");
    },
  );
});
