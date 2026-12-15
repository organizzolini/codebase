import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ChartContainer } from "@codebase/presentation";

import { createChartBar } from "../../../../../../../../../testing/metrics/chart-bars";
import { stubChartSize } from "../../../../../../../../../testing/metrics/chart-size";

import { ChartBarTooltip } from "./chart-bar-tooltip";

import type { TooltipContentProps } from "recharts";

function renderTooltip(
  label: string,
  payload: readonly { name: string; value: number }[],
  bar = createChartBar(),
  className?: string,
): void {
  const tooltip = { active: true, label, payload } as TooltipContentProps;

  render(
    <ChartContainer config={{}}>
      <div>
        <ChartBarTooltip
          bars={[bar]}
          {...(className === undefined ? {} : { className })}
          tooltip={tooltip}
        />
      </div>
    </ChartContainer>,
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
    renderTooltip(
      "/0:alpha",
      [{ name: "0", value: 4 }],
      createChartBar(),
      "chart-bar-tooltip",
    );

    expect(document.querySelector(".chart-bar-tooltip")).not.toBeNull();
  });

  it("names the hovered group and lists its pieces", () => {
    renderTooltip("/0:alpha", [
      { name: "0", value: 4 },
      { name: "1", value: 2 },
    ]);

    expect(screen.getByText("Alpha")).toBeDefined();
    expect(screen.getByText("One")).toBeDefined();
    expect(screen.getByText("4 (67%)")).toBeDefined();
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
    renderTooltip("/0:other", [{ name: "0", value: 4 }]);

    expect(screen.queryByText("Alpha")).toBeNull();
  });
});
