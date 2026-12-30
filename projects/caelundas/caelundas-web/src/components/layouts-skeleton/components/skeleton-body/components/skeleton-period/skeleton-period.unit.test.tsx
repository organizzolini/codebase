import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkeletonPeriod } from "./skeleton-period";

describe(SkeletonPeriod, () => {
  it("applies its class name", () => {
    render(
      <SkeletonPeriod
        className="skeleton-period"
        label="Week 53"
      />,
    );

    expect(screen.getByTestId("skeleton-period").className).toBe(
      "skeleton-period",
    );
  });

  it("names its period", () => {
    render(<SkeletonPeriod label="Week 53" />);

    expect(screen.getByText("Week 53")).toBeDefined();
  });

  it("draws a block in place of a period not known yet", () => {
    render(<SkeletonPeriod label={undefined} />);

    expect(screen.getByTestId("skeleton-period").textContent).toBe("");
  });
});
