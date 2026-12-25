import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createChartBar } from "../../../../../../../../../../../testing/metrics/chart-bars";

import { ChartTooltipRow } from "./chart-tooltip-row";

describe(ChartTooltipRow, () => {
  it("applies its class name", () => {
    render(
      <ChartTooltipRow
        bar={createChartBar()}
        className="chart-tooltip-row"
        previousText=""
      />,
    );

    expect(screen.getByTestId("chart-tooltip-row").className).toBe(
      "chart-tooltip-row",
    );
  });

  it("lists a bar with its value and share", () => {
    render(
      <ChartTooltipRow
        bar={createChartBar()}
        previousText=""
      />,
    );

    expect(screen.getByText("Alpha")).toBeDefined();
    expect(screen.getByText("6 (75%)")).toBeDefined();
  });

  it("lists a value alone when it has no share, in the default color", () => {
    render(
      <ChartTooltipRow
        bar={createChartBar({ color: undefined, share: "" })}
        previousText=""
      />,
    );

    expect(screen.getByText("6")).toBeDefined();
  });

  it("draws the swatch black with a white border when colors are off", () => {
    const { container } = render(
      <ChartTooltipRow
        bar={createChartBar({ color: undefined })}
        previousText=""
        plain
      />,
    );
    const swatch = container.querySelector<HTMLElement>("div > span");

    expect(swatch?.style.backgroundColor).toBe("rgb(0, 0, 0)");
    expect(swatch?.style.border).toContain("rgb(255, 255, 255)");
  });

  it("lists the previous period when there is no bar", () => {
    render(
      <ChartTooltipRow
        bar={undefined}
        previousText="5"
      />,
    );

    expect(screen.getByText("Previous period")).toBeDefined();
    expect(screen.getByText("5")).toBeDefined();
  });
});
