import { fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createChartBar } from "../../../../../../../testing/metrics/chart-bars";
import { stubChartSize } from "../../../../../../../testing/metrics/chart-size";
import { getMetric } from "../../../../../../../testing/metrics/metric-catalog";

import { ChartPlot } from "./chart-plot";

import type { ChartBar } from "../layout-database-charts/layout-database-charts.types";
import type { ComponentProps } from "react";
import type * as Recharts from "recharts";
import type { BarProps, BarShapeProps, TooltipContentProps } from "recharts";

// A drawn element, whose class name is what a test reads.
interface ClassNameOf {
  props: { className?: string };
}

// Each bar's props are recorded as it renders, so a test can call the shape a bar is drawn with.
const recordedBars = vi.hoisted(() => [] as BarProps[]);

vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof Recharts>();

  return {
    ...actual,
    Bar: (properties: ComponentProps<typeof actual.Bar>) => {
      recordedBars.push(properties);

      return createElement(actual.Bar, properties);
    },
  };
});

vi.hoisted(() => {
  vi.resetModules();
});

// The pointer cannot hover in jsdom, so the chart's tooltip is handed the props a hover would give it.
vi.mock("@codebase/presentation", async () => {
  const sizing =
    await import("../../../../../../../testing/metrics/chart-size");

  return sizing.mockChartTooltip({
    active: true,
    label: "/0:alpha",
    payload: [{ name: "value", value: 6 }],
  } as unknown as TooltipContentProps);
});

function renderPlot(bars: readonly ChartBar[]): {
  onToggle: ReturnType<typeof vi.fn>;
} {
  const onToggle = vi.fn<(id: string, color?: string) => void>();

  render(
    <ChartPlot
      bars={bars}
      metric={getMetric("events")}
      onToggle={onToggle}
    />,
  );

  return { onToggle };
}

describe(ChartPlot, () => {
  beforeEach(() => {
    stubChartSize();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("applies its class name", () => {
    render(
      <ChartPlot
        bars={[createChartBar()]}
        className="chart-plot"
        metric={getMetric("events")}
        onToggle={vi.fn<(id: string, color?: string) => void>()}
      />,
    );

    expect(screen.getByTestId("chart-plot").className).toBe("chart-plot");
  });

  it("draws a column for each group", () => {
    renderPlot([createChartBar(), createChartBar({ id: "/0:beta" })]);

    expect(document.querySelector(".recharts-surface")).not.toBeNull();
    expect(document.querySelectorAll(".recharts-bar-rectangle")).toHaveLength(
      2,
    );
  });

  it("draws every bar when colors are off, compared or not", () => {
    renderPlot([
      createChartBar({
        color: undefined,
        previous: 5,
        previousText: "5",
      }),
    ]);

    expect(document.querySelectorAll(".recharts-bar")).toHaveLength(2);
  });

  it("draws one series however many groups show, so opening many stays fast", () => {
    // The freeze this guards against came from a series per id.
    const bars = Array.from({ length: 50 }, (_, index) =>
      createChartBar({ id: `/0:group-${String(index)}` }),
    );

    renderPlot(bars);

    expect(document.querySelectorAll(".recharts-bar")).toHaveLength(1);
  });

  it("draws a pending bar with the pulse class, and a loaded bar with none", () => {
    recordedBars.length = 0;
    renderPlot([
      createChartBar({ pending: true }),
      createChartBar({ id: "/0:beta", pending: false }),
    ]);
    const first = recordedBars.find((bar) => bar.dataKey === "value");

    if (typeof first?.shape !== "function") {
      throw new TypeError("No shape drawn");
    }

    const drawShape = first.shape;
    const at = (index: number): ClassNameOf =>
      drawShape({
        height: 1,
        index,
        width: 1,
        x: 0,
        y: 0,
      } as BarShapeProps) as ClassNameOf;

    expect(at(0).props.className).toBe("animate-pulse");
    expect(at(1).props.className).toBe("");
  });

  it("draws the previous period beside the bars when compared", () => {
    renderPlot([createChartBar({ previous: 5, previousText: "5" })]);

    expect(document.querySelectorAll(".recharts-bar")).toHaveLength(2);
  });

  it("toggles the group a click on its bar names, and nothing when it names none", () => {
    const { onToggle } = renderPlot([
      createChartBar(),
      createChartBar({ id: "/0:beta", target: undefined }),
    ]);

    for (const rectangle of document.querySelectorAll(
      ".recharts-bar-rectangle",
    )) {
      fireEvent.click(rectangle);
    }

    expect(onToggle).toHaveBeenCalledWith("/0:alpha", "red");
    expect(onToggle).not.toHaveBeenCalledWith(undefined, expect.anything());
  });

  it("toggles the bar's group from the previous period's bar", () => {
    const { onToggle } = renderPlot([
      createChartBar({ previous: 5, previousText: "5" }),
    ]);

    const previous = document.querySelectorAll(".recharts-bar")[1];

    for (const rectangle of previous?.querySelectorAll(
      ".recharts-bar-rectangle",
    ) ?? []) {
      fireEvent.click(rectangle);
    }

    expect(onToggle).toHaveBeenCalledExactlyOnceWith("/0:alpha", "red");
  });

  it("gives the tooltip the group's bar to describe", () => {
    renderPlot([createChartBar()]);

    expect(screen.getAllByText("Alpha").length).toBeGreaterThan(0);
    expect(screen.getByText("6 (75%)")).toBeDefined();
  });
});
