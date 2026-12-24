import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createChartBar } from "../../../../../../../../../../../testing/metrics/chart-bars";

import { ChartTooltipHeading } from "./chart-tooltip-heading";

describe(ChartTooltipHeading, () => {
  it("applies its class name", () => {
    render(
      <ChartTooltipHeading
        bar={createChartBar()}
        className="chart-tooltip-heading"
      />,
    );

    expect(screen.getByTestId("chart-tooltip-heading").className).toBe(
      "chart-tooltip-heading",
    );
  });

  it("names the group alone when it is not compared", () => {
    render(<ChartTooltipHeading bar={createChartBar()} />);

    expect(screen.getByText("Alpha")).toBeDefined();
    expect(screen.queryByTestId("chart-tooltip-change")).toBeNull();
  });

  it("gives the change with its percent", () => {
    render(
      <ChartTooltipHeading
        bar={createChartBar({
          change: {
            direction: "up",
            percent: 50,
            percentText: "+50%",
            text: "+2 events",
          },
        })}
      />,
    );

    expect(screen.getByTestId("chart-tooltip-change").textContent).toBe(
      "+2 events (+50%)",
    );
  });

  it("gives the change alone when it has no percent", () => {
    render(
      <ChartTooltipHeading
        bar={createChartBar({
          change: {
            direction: "flat",
            percent: null,
            percentText: "",
            text: "No change",
          },
        })}
      />,
    );

    expect(screen.getByTestId("chart-tooltip-change").textContent).toBe(
      "No change",
    );
  });
});
