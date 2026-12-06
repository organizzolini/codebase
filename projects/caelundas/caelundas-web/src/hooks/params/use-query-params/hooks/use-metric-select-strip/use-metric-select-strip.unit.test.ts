import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../testing/render-with-search";

import { useMetricSelectStrip } from "./use-metric-select-strip";

import type { RenderedSearch } from "../../../../../../testing/render-with-search";
import type { UseMetricSelectStripResult } from "./use-metric-select-strip.types";

/**
 * Renders the hook for the totals layout on a link naming the metrics, over the loaded catalog.
 */
async function renderStrip(metrics?: readonly string[]): Promise<{
  getSearch: RenderedSearch["getSearch"];
  result: { current: UseMetricSelectStripResult };
}> {
  const { getSearch, wrapper } = await createSearchWrapper({
    "select.metrics": metrics,
  });
  const { result } = renderHook(
    () => useMetricSelectStrip({ layout: "totals" }),
    { wrapper },
  );

  return { getSearch, result };
}

const ANY_ARRAY: unknown = expect.any(Array);
const ANY_FUNCTION: unknown = expect.any(Function);
const ANY_OBJECT: unknown = expect.any(Object);

describe(useMetricSelectStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(
      () => useMetricSelectStrip({ layout: "totals" }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      catalog: ANY_OBJECT,
      expanded: ANY_ARRAY,
      handleMove: ANY_FUNCTION,
      handleOnly: ANY_FUNCTION,
      handlePick: ANY_FUNCTION,
      handleRemove: ANY_FUNCTION,
      items: ANY_ARRAY,
      metrics: ANY_ARRAY,
      value: ANY_ARRAY,
    });
  });

  it("falls back to the layout's metrics when the link names none", async () => {
    const { result } = await renderStrip();

    await waitFor(() => {
      expect(result.current.metrics.length).toBeGreaterThan(0);
    });

    expect(result.current.value).toStrictEqual(
      expect.arrayContaining([...result.current.metrics]),
    );
  });

  it("lists the metrics the catalog offers, in branches that open at first", async () => {
    const { result } = await renderStrip(["events"]);

    await waitFor(() => {
      expect(result.current.items.length).toBeGreaterThan(0);
    });

    expect(result.current.expanded.length).toBeGreaterThan(0);
    expect(result.current.metrics).toStrictEqual(["events"]);
  });

  it("writes the metrics a pick leaves ticked", async () => {
    const { getSearch, result } = await renderStrip(["events"]);

    await waitFor(() => {
      expect(result.current.items.length).toBeGreaterThan(0);
    });

    result.current.handlePick(["events", "unique-names"]);

    await waitFor(() => {
      expect(getSearch()["select.metrics"]).toStrictEqual([
        "events",
        "unique-names",
      ]);
    });
  });

  it("moves, keeps only, and drops metrics in the link", async () => {
    const { getSearch, result } = await renderStrip(["events", "unique-names"]);

    await waitFor(() => {
      expect(result.current.metrics).toHaveLength(2);
    });

    result.current.handleMove(0, 1);

    await waitFor(() => {
      expect(getSearch()["select.metrics"]).toStrictEqual([
        "unique-names",
        "events",
      ]);
    });

    result.current.handleOnly("events");

    await waitFor(() => {
      expect(getSearch()["select.metrics"]).toStrictEqual(["events"]);
    });
  });

  it("drops the metric at an index", async () => {
    const { getSearch, result } = await renderStrip(["events", "unique-names"]);

    await waitFor(() => {
      expect(result.current.metrics).toHaveLength(2);
    });

    result.current.handleRemove(0);

    await waitFor(() => {
      expect(getSearch()["select.metrics"]).toStrictEqual(["unique-names"]);
    });
  });

  it("keeps the ticked metrics in their place, and adds the new after them", async () => {
    const { getSearch, result } = await renderStrip([
      "events",
      "progressive-events",
    ]);

    result.current.handlePick([
      "progressive-events",
      "events",
      "perfective-events",
    ]);

    await waitFor(() => {
      expect(getSearch()["select.metrics"]).toStrictEqual([
        "events",
        "progressive-events",
        "perfective-events",
      ]);
    });
  });

  it("drops a metric that was cleared", async () => {
    const { getSearch, result } = await renderStrip([
      "events",
      "progressive-events",
    ]);

    result.current.handlePick(["progressive-events"]);

    await waitFor(() => {
      expect(getSearch()["select.metrics"]).toStrictEqual([
        "progressive-events",
      ]);
    });
  });

  it("keeps the last metric when it is cleared, and forgets a value that names no metric", async () => {
    const { getSearch, result } = await renderStrip(["events"]);

    result.current.handlePick([]);
    result.current.handlePick(["events", "STALE"]);

    await waitFor(() => {
      expect(getSearch()["select.metrics"]).toStrictEqual(["events"]);
    });
  });
});
