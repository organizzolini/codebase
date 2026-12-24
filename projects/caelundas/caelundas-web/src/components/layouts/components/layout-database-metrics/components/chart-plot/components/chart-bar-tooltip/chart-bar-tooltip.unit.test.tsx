import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ChartContainer } from "@codebase/presentation";

import { createChartBar } from "../../../../../../../../../testing/metrics/chart-bars";
import { stubChartSize } from "../../../../../../../../../testing/metrics/chart-size";

import { ChartBarTooltip } from "./chart-bar-tooltip";

import type { ReactNode } from "react";
import type { TooltipContentProps } from "recharts";

function ChartFrame(properties: { children: ReactNode }): ReactNode {
  return (
    <ChartContainer config={{}}>
      <div>{properties.children}</div>
    </ChartContainer>
  );
}

function createTooltip(
  label: string,
  payload: readonly { name: string; value: number }[],
): TooltipContentProps {
  return { active: true, label, payload } as TooltipContentProps;
}

function renderTooltip(
  label: string,
  payload: readonly { name: string; value: number }[],
  bar = createChartBar(),
): void {
  render(
    <ChartBarTooltip
      bars={[bar]}
      tooltip={createTooltip(label, payload)}
    />,
    { wrapper: ChartFrame },
  );
}

describe(ChartBarTooltip, () => {
  beforeEach(() => {
    stubChartSize();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("applies its class name", () => {
    render(
      <ChartBarTooltip
        bars={[createChartBar()]}
        className="chart-bar-tooltip"
        tooltip={createTooltip("/0:alpha", [{ name: "value", value: 6 }])}
      />,
      { wrapper: ChartFrame },
    );

    expect(screen.getByTestId("chart-bar-tooltip").className).toBe(
      "chart-bar-tooltip",
    );
  });

  it("names the hovered group, with its value and share", () => {
    renderTooltip("/0:alpha", [{ name: "value", value: 6 }]);

    expect(screen.getAllByText("Alpha")).toHaveLength(2);
    expect(screen.getByText("6 (75%)")).toBeDefined();
  });

  it("lists the previous period", () => {
    renderTooltip(
      "/0:alpha",
      [{ name: "previous", value: 5 }],
      createChartBar({ previous: 5, previousText: "5" }),
    );

    expect(screen.getByText("Previous period")).toBeDefined();
  });

  it("draws nothing for a bar it does not know", () => {
    renderTooltip("/0:other", [{ name: "value", value: 6 }]);

    expect(screen.queryByText("Alpha")).toBeNull();
  });
});
