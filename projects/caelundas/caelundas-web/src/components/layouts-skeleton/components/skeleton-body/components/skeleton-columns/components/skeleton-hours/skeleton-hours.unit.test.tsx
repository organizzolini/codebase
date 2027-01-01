import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkeletonHours } from "./skeleton-hours";

describe(SkeletonHours, () => {
  it("applies its class name", () => {
    render(
      <SkeletonHours
        className="skeleton-hours"
        days={["2026-12-30"]}
      />,
    );

    expect(screen.getByTestId("skeleton-hours").className).toBe(
      "skeleton-hours",
    );
  });

  it("labels every hour but midnight, hiding those before seven where the grid scrolls by itself", () => {
    render(<SkeletonHours days={["2026-12-30"]} />);

    expect(screen.queryByText("12 AM")).toBeNull();
    expect(screen.getByText("6 AM").parentElement?.className).toContain(
      "md:in-data-contained:hidden",
    );
    expect(screen.getByText("7 AM").parentElement?.className).not.toContain(
      "hidden",
    );
    expect(screen.getByText("11 PM")).toBeDefined();
  });
});
