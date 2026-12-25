import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MetricsPending } from "./metrics-pending";

describe(MetricsPending, () => {
  it("applies its class name", () => {
    render(
      <MetricsPending
        className="metrics-pending"
        layout="charts"
      />,
    );

    expect(screen.getByTestId("metrics-pending").className).toBe(
      "metrics-pending",
    );
  });

  it("draws the skeleton of the Charts, named by what it announces, while loading", () => {
    render(
      <MetricsPending
        className="pending"
        layout="charts"
      />,
    );

    const region = screen.getByRole("region", { name: "Loading charts" });

    expect(region.className).toBe("pending");
    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(screen.getAllByTestId("skeleton-chart-card")).toHaveLength(4);
  });

  it("draws the skeleton of the Totals for the totals layout", () => {
    render(<MetricsPending layout="totals" />);

    expect(
      screen.getByRole("region", { name: "Loading totals" }),
    ).toBeDefined();
    expect(screen.getAllByTestId("skeleton-total-card")).toHaveLength(6);
  });
});
