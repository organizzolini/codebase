import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MetricsPending } from "./metrics-pending";

describe(MetricsPending, () => {
  it("applies its class name", () => {
    render(
      <MetricsPending
        className="metrics-pending"
        error={undefined}
        layout="charts"
        onRetry={vi.fn<() => void>()}
        isLoading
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
        error={undefined}
        layout="charts"
        onRetry={vi.fn<() => void>()}
        isLoading
      />,
    );

    const region = screen.getByRole("region", { name: "Loading charts" });

    expect(region.className).toBe("pending");
    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(screen.getAllByTestId("skeleton-chart-card")).toHaveLength(4);
  });

  it("draws the skeleton of the Totals for the totals layout", () => {
    render(
      <MetricsPending
        error={undefined}
        layout="totals"
        onRetry={vi.fn<() => void>()}
        isLoading
      />,
    );

    expect(
      screen.getByRole("region", { name: "Loading totals" }),
    ).toBeDefined();
    expect(screen.getAllByTestId("skeleton-total-card")).toHaveLength(6);
  });

  it("says why the catalog could not be read, and offers a retry", () => {
    const onRetry = vi.fn<() => void>();

    render(
      <MetricsPending
        error={new Error("The catalog is down")}
        isLoading={false}
        layout="charts"
        onRetry={onRetry}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(screen.getByRole("alert").textContent).toContain(
      "The catalog is down",
    );
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("region")).toBeNull();
    expect(
      screen.getByTestId("metrics-pending").getAttribute("aria-busy"),
    ).toBe("false");
  });
});
