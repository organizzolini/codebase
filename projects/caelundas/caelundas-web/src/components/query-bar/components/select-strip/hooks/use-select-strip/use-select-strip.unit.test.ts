import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useSelectStrip } from "./use-select-strip";

import type { FacetFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { StripFold } from "../../../query-strip/query-strip.types";

const FACETS: FacetFieldsFragment[] = [
  facet({
    id: "type",
    name: "Type",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "aspect",
        name: "Aspect",
        names: ["Aspect"],
        path: "aspect",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major",
        names: ["Aspect", "Major"],
        path: "aspect_major",
      }),
    ],
  }),
];

async function renderStrip(
  layout: LayoutName,
  search: Parameters<typeof createSearchWrapper>[0] = {},
  fold?: StripFold,
): Promise<{
  getSearch: Awaited<ReturnType<typeof createSearchWrapper>>["getSearch"];
  result: { current: ReturnType<typeof useSelectStrip> };
}> {
  const { getSearch, wrapper } = await createSearchWrapper(search);
  const { result } = renderHook(
    () => useSelectStrip({ facets: FACETS, fold, layout }),
    {
      wrapper,
    },
  );

  await act(async () => {
    await Promise.resolve();
  });

  return { getSearch, result };
}

describe(useSelectStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () => useSelectStrip({ facets: FACETS, layout: "table" }),
      {
        wrapper,
      },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      facets: expect.any(Array),
      hint: undefined,
      icon: expect.anything(),
      menu: expect.objectContaining({ verb: "Select" }),
      names: ["Name", "Start", "End"],
      title: "Select",
    });
  });

  describe("on the table", () => {
    it("lists a facet for each column the link names, in its order", async () => {
      const { result } = await renderStrip("table", {
        "select.columns": ["end", "name"],
      });

      expect(result.current.names).toStrictEqual(["End", "Name"]);
    });

    it("names a deep tag column by its name, its path as the title", async () => {
      const { result } = await renderStrip("table", {
        "select.columns": ["aspect"],
      });

      expect(result.current.names).toStrictEqual(["Aspect"]);
      expect(result.current.facets[0]?.title).toBe("Type › Aspect");
    });

    it("offers the event's own columns first, then the tag roots", async () => {
      const { result } = await renderStrip("table");
      const values = result.current.menu.items.map((item) => item.value);

      expect(values.slice(0, 4)).toStrictEqual([
        "name",
        "start",
        "end",
        "duration",
      ]);
      expect(values[4]).toBe("tag:*");
      expect(
        result.current.menu.selectable?.({ label: "Tag", value: "tag:*" }),
      ).toBe(false);
    });

    it("writes the columns a pick leaves, keeping the ticked in place", async () => {
      const { getSearch, result } = await renderStrip("table", {
        "select.columns": ["name", "start"],
      });

      act(() => {
        result.current.menu.onValueChange(["end", "name", "start"]);
      });

      expect(getSearch()["select.columns"]).toStrictEqual([
        "name",
        "start",
        "end",
      ]);
    });

    it("clears the columns when none is left", async () => {
      const { getSearch, result } = await renderStrip("table", {
        "select.columns": ["name"],
      });

      act(() => {
        result.current.menu.onValueChange([]);
      });

      expect(getSearch()["select.columns"]).toBeUndefined();
    });

    it("moves, keeps only and drops a column from its ellipsis", async () => {
      const { getSearch, result } = await renderStrip("table", {
        "select.columns": ["name", "start", "end"],
      });

      act(() => {
        result.current.facets[0]?.ellipsis?.onMoveRight?.();
      });

      expect(getSearch()["select.columns"]).toStrictEqual([
        "start",
        "name",
        "end",
      ]);

      await act(async () => {
        await Promise.resolve();
      });
      act(() => {
        result.current.facets[1]?.ellipsis?.onOnly?.();
      });

      expect(getSearch()["select.columns"]).toStrictEqual(["name"]);
    });

    it("replaces a column from its facet's menu, keeping the others", async () => {
      const { getSearch, result } = await renderStrip("table", {
        "select.columns": ["name", "start"],
      });

      act(() => {
        result.current.facets[0]?.menu?.onValueChange(["name", "end"]);
      });

      expect(getSearch()["select.columns"]).toStrictEqual(["end", "start"]);
    });
  });

  describe("on the metric layouts", () => {
    it("lists a facet for each metric the link names, over the catalog", async () => {
      const { result } = await renderStrip("totals", {
        "select.metrics": ["progressive-events", "events"],
      });

      expect(result.current.names).toStrictEqual([
        "Progressive events",
        "Events",
      ]);
      expect(result.current.menu.branchBoxes).toBe(true);
    });

    it("writes the metrics a pick leaves, after the others", async () => {
      const { getSearch, result } = await renderStrip("charts", {
        "select.metrics": ["events"],
      });

      act(() => {
        result.current.menu.onValueChange(["events", "unique-names"]);
      });

      expect(getSearch()["select.metrics"]).toStrictEqual([
        "events",
        "unique-names",
      ]);
    });

    it("keeps the last metric when it is cleared", async () => {
      const { getSearch, result } = await renderStrip("charts", {
        "select.metrics": ["events"],
      });

      act(() => {
        result.current.menu.onValueChange([]);
      });

      expect(getSearch()["select.metrics"]).toStrictEqual(["events"]);
      expect(result.current.facets[0]?.ellipsis?.onRemove).toBeUndefined();
      expect(result.current.facets[0]?.ellipsis?.onOnly).toBeUndefined();
    });

    it("moves, keeps only and drops a metric from its ellipsis", async () => {
      const { getSearch, result } = await renderStrip("totals", {
        "select.metrics": ["events", "unique-names"],
      });

      act(() => {
        result.current.facets[0]?.ellipsis?.onMoveRight?.();
      });

      expect(getSearch()["select.metrics"]).toStrictEqual([
        "unique-names",
        "events",
      ]);

      await act(async () => {
        await Promise.resolve();
      });
      act(() => {
        result.current.facets[1]?.ellipsis?.onRemove?.();
      });

      expect(getSearch()["select.metrics"]).toStrictEqual(["unique-names"]);
    });
  });

  it("hands the strip's fold to each facet's ellipsis", async () => {
    const fold: StripFold = {
      isFolded: false,
      onFold: vi.fn<() => void>(),
      onUnfold: vi.fn<() => void>(),
    };
    const { result } = await renderStrip("table", {}, fold);

    result.current.facets[0]?.ellipsis?.onFold?.();

    expect(fold.onFold).toHaveBeenCalledTimes(1);
  });
});
