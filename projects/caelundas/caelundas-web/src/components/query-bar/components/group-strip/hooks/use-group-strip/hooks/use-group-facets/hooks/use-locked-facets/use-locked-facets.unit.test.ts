import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../../../testing/render-with-search";

import { useLockedFacets } from "./use-locked-facets";

import type { LayoutName } from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

async function renderLocked(
  layout: LayoutName,
  search: Readonly<Record<string, unknown>> = {},
): Promise<{ after: string[]; before: string[] }> {
  const { wrapper } = await createSearchWrapper(search);
  const { result } = renderHook(() => useLockedFacets(layout), { wrapper });

  await act(async () => {
    await Promise.resolve();
  });

  return {
    after: result.current.after.map((facet) => facet.label),
    before: result.current.before.map((facet) => facet.label),
  };
}

describe(useLockedFacets, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(() => useLockedFacets("table"), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      after: [],
      before: [],
      names: { after: [], before: [] },
    });
  });

  it.each([
    { after: [], before: ["Month", "Week", "Day"], layout: "calendar-month" },
    { after: [], before: ["Week", "Day"], layout: "calendar-week" },
    { after: [], before: ["Day"], layout: "calendar-day" },
    { after: [], before: [], layout: "table" },
    { after: [], before: [], layout: "charts" },
    { after: [], before: [], layout: "totals" },
  ] as const)(
    "puts the $layout layout's periods before the user's groups",
    async ({ after, before, layout }) => {
      await expect(renderLocked(layout)).resolves.toStrictEqual({
        after,
        before,
      });
    },
  );

  it.each([
    { after: ["Year", "Month"], scale: "year" },
    { after: ["Month", "Day"], scale: "month" },
    { after: ["Week", "Day"], scale: "week" },
    { after: ["Day"], scale: "day" },
    { after: ["Month", "Day"], scale: undefined },
  ] as const)(
    "puts the timeline's periods at scale $scale after the user's groups",
    async ({ after, scale }) => {
      await expect(
        renderLocked(
          "timeline",
          scale === undefined ? {} : { "layout.scale": scale },
        ),
      ).resolves.toStrictEqual({ after, before: [] });
    },
  );

  it("names the facets for a folded strip to count", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(() => useLockedFacets("calendar-week"), {
      wrapper,
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.names).toStrictEqual({
      after: [],
      before: ["Week", "Day"],
    });
  });

  it("gives each facet the layout's reason, a key and no menu", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(() => useLockedFacets("calendar-month"), {
      wrapper,
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.before[0]).toMatchObject({
      key: "locked-month",
      label: "Month",
      lockedReason: "Set by the Month layout",
    });
    expect(result.current.before[0]?.menu).toBeUndefined();
  });
});
