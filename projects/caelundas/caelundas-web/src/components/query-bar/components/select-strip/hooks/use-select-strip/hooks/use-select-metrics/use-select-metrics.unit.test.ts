import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import { useSelectQuery } from "../../../../../../../../hooks/use-select-query/use-select-query";

import { useSelectMetrics } from "./use-select-metrics";

import type { RenderedSearch } from "../../../../../../../../../testing/render-with-search";
import type { UseSelectMetricsResult } from "./use-select-metrics.types";

async function renderMetrics(metrics?: readonly string[]): Promise<{
  getSearch: RenderedSearch["getSearch"];
  result: { current: UseSelectMetricsResult };
}> {
  const { getSearch, wrapper } = await createSearchWrapper({
    "select.metrics": metrics,
  });
  const { result } = renderHook(
    () => {
      const { onChange, value } = useSelectQuery("totals");

      return useSelectMetrics({ layout: "totals", onChange, value });
    },
    { wrapper },
  );

  await act(async () => {
    await Promise.resolve();
  });

  return { getSearch, result };
}

describe(useSelectMetrics, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({
      "select.metrics": ["events"],
    });
    const { result } = renderHook(
      () =>
        useSelectMetrics({
          layout: "totals",
          onChange: vi.fn<() => void>(),
          value: ["events"],
        }),
      { wrapper },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      facets: [expect.objectContaining({ label: "Events" })],
      menu: expect.objectContaining({ placeholder: "Select metrics" }),
      names: ["Events"],
    });
  });

  it("falls back to the layout's metrics when the link names none", async () => {
    const { result } = await renderMetrics();

    expect(result.current.names.length).toBeGreaterThan(0);
    expect(result.current.menu.items.length).toBeGreaterThan(0);
  });

  it("forgets a value that names no metric, and keeps the last metric", async () => {
    const { getSearch, result } = await renderMetrics(["events"]);

    act(() => {
      result.current.menu.onValueChange(["events", "STALE"]);
    });

    expect(getSearch()["select.metrics"]).toStrictEqual(["events"]);
  });
});
