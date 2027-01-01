import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { DERIVED_ATTRIBUTES } from "../../../../../testing/calendar/calendar-builders";
import {
  dateRule,
  filterRule,
  periodRule,
} from "../../../../../testing/event-filters";
import { createSearchWrapper } from "../../../../../testing/render-with-search";
import { AttributeLead } from "../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { LayoutGroupsContext } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";

import { useGroupCapabilities } from "./use-group-capabilities";

import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { UseGroupCapabilitiesResult } from "./use-group-capabilities.types";

function labelsOf(facets: UseGroupCapabilitiesResult["locked"]): {
  after: (string | undefined)[];
  before: (string | undefined)[];
} {
  return {
    after: (facets?.after ?? []).map((facet) => facet.label),
    before: (facets?.before ?? []).map((facet) => facet.label),
  };
}

async function renderCapabilities(
  layout: LayoutName,
  search: Readonly<Record<string, unknown>> = {},
): Promise<UseGroupCapabilitiesResult> {
  const { wrapper } = await createSearchWrapper(search);
  const { result } = renderHook(
    () => useGroupCapabilities(layout, DERIVED_ATTRIBUTES),
    {
      wrapper,
    },
  );

  await act(async () => {
    await Promise.resolve();
  });

  return result.current;
}

describe(useGroupCapabilities, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () => useGroupCapabilities("table", DERIVED_ATTRIBUTES),
      {
        wrapper,
      },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      canCollapse: expect.any(Function),
      canExpand: expect.any(Function),
      hint: undefined,
      locked: { after: [], before: [] },
      onCollapseAll: expect.any(Function),
      onExpandAll: expect.any(Function),
    });
  });

  it.each([
    { after: [], before: ["Month", "Week", "Day"], layout: "calendar-month" },
    { after: [], before: ["Week", "Day"], layout: "calendar-week" },
    { after: [], before: ["Week", "Day"], layout: "calendar-day" },
    { after: [], before: [], layout: "table" },
    { after: [], before: [], layout: "charts" },
    { after: [], before: [], layout: "totals" },
  ] as const)(
    "puts the $layout layout's periods before the user's groups",
    async ({ after, before, layout }) => {
      const { locked } = await renderCapabilities(layout);

      expect(labelsOf(locked)).toStrictEqual({ after, before });
    },
  );

  const SPANS = {
    day: ["2026-03-04", "2026-03-04"],
    month: ["2026-03-01", "2026-03-31"],
    week: ["2026-03-01", "2026-03-07"],
    year: ["2026-01-01", "2026-12-31"],
  } as const;

  it.each([
    { after: ["Year", "Month"], scale: "year" },
    { after: ["Month", "Week", "Day"], scale: "month" },
    { after: ["Month", "Week", "Day"], scale: "week" },
    { after: ["Day"], scale: "day" },
    { after: ["Month", "Week", "Day"], scale: undefined },
  ] as const)(
    "puts the timeline's periods at scale $scale after the user's groups",
    async ({ after, scale }) => {
      const { locked } = await renderCapabilities(
        "timeline",
        scale === undefined
          ? {}
          : {
              filtering: {
                rules: [dateRule(SPANS[scale][0], SPANS[scale][1])],
              },
            },
      );

      expect(labelsOf(locked)).toStrictEqual({ after, before: [] });
    },
  );

  it("gives each facet the layout's reason, a key and no menu", async () => {
    const { locked } = await renderCapabilities("calendar-month");

    expect(locked?.before?.[0]).toMatchObject({
      key: "locked-month",
      label: "Month",
      lockedReason: "Set by the Month layout",
    });
    expect(locked?.before?.[0]?.menu).toBeUndefined();
  });

  it("leads each period with its glyph's name, and its icon to fall back on", async () => {
    const { locked } = await renderCapabilities("calendar-week");

    expect(locked?.before).toMatchObject([
      {
        icon: {
          props: { icon: "calendar-clock", label: "Week" },
          type: AttributeLead,
        },
      },
      {
        icon: {
          props: { icon: "calendar-1", label: "Day" },
          type: AttributeLead,
        },
      },
    ]);
  });

  it.each([
    { hint: undefined, layout: "table" },
    { hint: undefined, layout: "timeline" },
    { hint: undefined, layout: "totals" },
    { hint: "Colors events by the first group", layout: "calendar-month" },
    {
      hint: "Divides each day into a column per group",
      layout: "calendar-week",
    },
    {
      hint: "Divides each day into a column per group",
      layout: "calendar-day",
    },
  ] as const)("hints $hint in the $layout layout", async ({ hint, layout }) => {
    await expect(renderCapabilities(layout)).resolves.toMatchObject({ hint });
  });

  it("opens and closes the one facet asked about", async () => {
    const groups = {
      canCollapse: vi.fn().mockReturnValue(true),
      canExpand: vi.fn().mockReturnValue(false),
      collapseAll: vi.fn(),
      expandAll: vi.fn(),
    };
    const { wrapper: Search } = await createSearchWrapper();
    const { result } = renderHook(
      () => useGroupCapabilities("table", DERIVED_ATTRIBUTES),
      {
        wrapper: ({ children }) =>
          createElement(
            Search,
            null,
            createElement(
              LayoutGroupsContext,
              { value: groups as never },
              children,
            ),
          ),
      },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.canCollapse?.(1)).toBe(true);
    expect(result.current.canExpand?.(2)).toBe(false);

    result.current.onCollapseAll?.(1);
    result.current.onExpandAll?.(2);

    expect(groups.canCollapse).toHaveBeenCalledWith([1]);
    expect(groups.canExpand).toHaveBeenCalledWith([2]);
    expect(groups.collapseAll).toHaveBeenCalledWith([1]);
    expect(groups.expandAll).toHaveBeenCalledWith([2]);
  });

  it("fits the link's days, the month with none", async () => {
    const scaleOf = async (rule: object): Promise<unknown> => {
      const { locked } = await renderCapabilities("timeline", {
        filtering: { rules: [rule] },
      });

      return labelsOf(locked).after;
    };

    await expect(scaleOf(periodRule("this-year"))).resolves.toStrictEqual([
      "Year",
      "Month",
    ]);
    await expect(scaleOf(periodRule("this-week"))).resolves.toStrictEqual([
      "Month",
      "Week",
      "Day",
    ]);
    await expect(
      scaleOf(filterRule("body", "IS", ["body_sun"])),
    ).resolves.toStrictEqual(["Month", "Week", "Day"]);
  });
});
