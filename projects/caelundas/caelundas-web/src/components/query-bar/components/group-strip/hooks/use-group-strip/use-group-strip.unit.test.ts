import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useGroupStrip } from "./use-group-strip";

import type { LayoutName } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { StripFold } from "../../../query-strip/query-strip.types";

const FACETS = [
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
    ],
  }),
  ...DERIVED_FACETS,
];

async function renderStrip(
  group: readonly { field: string }[] | undefined,
  layout: LayoutName = "table",
  fold?: StripFold,
): Promise<ReturnType<typeof useGroupStrip>> {
  const { wrapper } = await createSearchWrapper(
    group === undefined ? {} : { group },
  );
  const { result } = renderHook(
    () => useGroupStrip({ facets: FACETS, fold, layout }),
    { wrapper },
  );

  await act(async () => {
    await Promise.resolve();
  });

  return result.current;
}

describe(useGroupStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () => useGroupStrip({ facets: FACETS, layout: "timeline" }),
      {
        wrapper,
      },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      facets: [
        expect.objectContaining({ label: "Tags" }),
        expect.objectContaining({
          label: "Month",
          lockedReason: "Set by the Timeline layout",
        }),
        expect.objectContaining({ label: "Day" }),
      ],
      hint: undefined,
      icon: expect.anything(),
      menu: expect.objectContaining({ verb: "Group" }),
      names: ["Tags", "Month", "Day"],
      title: "Group",
    });
  });

  it("lists a facet for each run of levels the link names", async () => {
    const result = await renderStrip([
      { field: "tag:type" },
      { field: "year" },
    ]);

    expect(result.names).toStrictEqual(["Type", "Start / Year"]);
    expect(result.facets.map((item) => item.label)).toStrictEqual([
      "Type",
      "Start / Year",
    ]);
  });

  it("says where the first group only colors, in a layout with no rows", async () => {
    const result = await renderStrip(undefined, "calendar-month");

    expect(result.hint).toBe("Colors events by the first group");
  });

  it("offers no Collapse all while no group is loaded", async () => {
    const result = await renderStrip([{ field: "tag:type" }], "calendar-month");

    const type = result.facets.find((item) => item.label === "Type");

    expect(type?.ellipsis).toBeDefined();
    expect(type?.ellipsis?.onCollapseAll).toBeUndefined();
    expect(type?.ellipsis?.onExpandAll).toBeUndefined();
  });

  it("hands the strip's fold to each facet's ellipsis", async () => {
    const fold: StripFold = {
      isFolded: false,
      onFold: vi.fn<() => void>(),
      onUnfold: vi.fn<() => void>(),
    };
    const result = await renderStrip([{ field: "tag:type" }], "timeline", fold);

    result.facets[0]?.ellipsis?.onFold?.();

    expect(fold.onFold).toHaveBeenCalledTimes(1);
  });

  it("moves a run only where there is a neighbor to move past", async () => {
    const result = await renderStrip([
      { field: "tag:type" },
      { field: "year" },
    ]);

    expect(result.facets[0]?.ellipsis?.onMoveLeft).toBeUndefined();
    expect(result.facets[0]?.ellipsis?.onMoveRight).toBeDefined();
    expect(result.facets[1]?.ellipsis?.onMoveRight).toBeUndefined();
  });

  it("keeps only a run when there are others, and not when it is alone", async () => {
    const several = await renderStrip([
      { field: "tag:type" },
      { field: "year" },
    ]);
    const alone = await renderStrip([{ field: "tag:type" }]);

    expect(several.facets[0]?.ellipsis?.onOnly).toBeDefined();
    expect(alone.facets[0]?.ellipsis?.onOnly).toBeUndefined();
  });

  it("names only the groups the layout offers, the others waiting in the link", async () => {
    const group = [{ field: "year" }, { field: "tag:type" }];

    const month = await renderStrip(group, "calendar-month");
    const table = await renderStrip(group, "table");

    expect(month.names).toStrictEqual(["Month", "Week", "Day", "Type"]);
    expect(table.names).toStrictEqual(["Start / Year", "Type"]);
  });

  it("reads as the default where the link names only groups the layout does not offer", async () => {
    const result = await renderStrip([{ field: "year" }], "calendar-month");

    expect(result.names).toStrictEqual(["Month", "Week", "Day", "Tags"]);
  });
});
