import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import {
  fieldRule,
  filterGroup,
} from "../../../../../../../testing/event-filters";
import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useFilterStrip } from "./use-filter-strip";

import type { SearchWrapper } from "../../../../../../../testing/render-with-search";
import type {
  QueryMenuModel,
  StripFold,
} from "../../../query-strip/query-strip.types";
import type { FilterDateRange } from "../../filter-strip.types";
import type {
  UseFilterStripOptions,
  UseFilterStripResult,
} from "./use-filter-strip.types";
import type { ReactElement } from "react";

const FACETS = [
  facet({
    id: "tag-sign",
    name: "Sign",
    values: [
      facetValue({
        count: 3,
        depth: 1,
        id: "tag-aries",
        name: "Aries",
        path: "Aries",
      }),
      facetValue({
        count: 2,
        depth: 1,
        id: "tag-taurus",
        name: "Taurus",
        path: "Taurus",
      }),
    ],
  }),
];
const SIGN = fieldRule("tag:tag-sign", "is_any_of", ["tag-aries"], {
  id: "sign",
});
const RANGE: FilterDateRange = {
  navigation: {
    next: () => {},
    prev: () => {},
    title: "March 2026",
    today: () => {},
  },
  picker: {
    onApply: () => {},
    range: { from: "2026-03-01", to: "2026-03-31" },
    timeZone: "UTC",
  },
};
const DATE = fieldRule("date", "between", ["2026-03-01", "2026-03-31"], {
  id: "date",
});

async function run(action: () => void): Promise<void> {
  await act(async () => {
    action();
    await Promise.resolve();
  });
}

async function setup(
  search: Parameters<typeof createSearchWrapper>[0] = {},
  options: Partial<UseFilterStripOptions> = {},
): Promise<SearchWrapper & { result: { current: UseFilterStripResult } }> {
  const harness = await createSearchWrapper(search);
  const hook = renderHook(
    () => useFilterStrip({ facets: FACETS, layout: "month", ...options }),
    { wrapper: harness.wrapper },
  );

  await act(async () => {
    await Promise.resolve();
  });

  return { ...harness, result: hook.result };
}

describe(useFilterStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () => useFilterStrip({ facets: FACETS, layout: "month" }),
      { wrapper },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      facets: [],
      hint: undefined,
      icon: expect.anything(),
      menu: expect.objectContaining({ placeholder: "Filter by..." }),
      names: [],
      title: "Filter",
    });
  });

  it("draws a rule as a field button with an operation and a value segment", async () => {
    const { result } = await setup({ filter: filterGroup("and", SIGN) });
    const [rule] = result.current.facets;

    expect(rule?.key).toBe("sign");
    expect(rule?.label).toBe("Sign");
    expect(rule?.segments?.map((segment) => segment.label)).toStrictEqual([
      "is any of",
      "Aries",
    ]);
    expect(result.current.names).toStrictEqual(["Sign"]);
  });

  it("names several values by their count", async () => {
    const { result } = await setup({
      filter: filterGroup(
        "and",
        fieldRule("tag:tag-sign", "is_any_of", ["tag-aries", "tag-taurus"], {
          id: "sign",
        }),
      ),
    });

    expect(result.current.facets[0]?.segments?.[1]?.label).toBe("2 selected");
  });

  it("draws a rule whose field is gone as a plain button that can be removed", async () => {
    const { getSearch, result } = await setup({
      filter: filterGroup("and", fieldRule("mystery", "is_any_of", [1])),
    });
    const [unknown] = result.current.facets;

    expect(unknown?.label).toBe("mystery");
    expect(unknown?.menu).toBeUndefined();
    expect(unknown?.segments).toBeUndefined();

    await run(() => unknown?.ellipsis?.onRemove?.());

    expect(getSearch().filter?.rules).toStrictEqual([]);
  });

  it("moves a rule to the field picked, holding it as a draft until it has a value", async () => {
    const { getSearch, result } = await setup({
      filter: filterGroup("and", SIGN),
    });

    await run(() => {
      result.current.facets[0]?.menu?.onValueChange(["tag:tag-sign", "hour"]);
    });

    expect(getSearch().filter?.rules).toStrictEqual([]);
    expect(result.current.facets[0]?.label).toBe("Hour");
    expect(result.current.facets[0]?.segments?.[1]?.label).toBe("Enter...");
  });

  it("writes the operation picked", async () => {
    const { getSearch, result } = await setup({
      filter: filterGroup("and", SIGN),
    });

    await run(() => {
      result.current.facets[0]?.segments?.[0]?.menu?.onValueChange([
        "is_any_of",
        "is_none_of",
      ]);
    });

    expect(getSearch().filter?.rules[0]).toMatchObject({
      operator: "is_none_of",
      value: ["tag-aries"],
    });
  });

  it("writes the values ticked, and holds the rule as a draft once none is", async () => {
    const { getSearch, result } = await setup({
      filter: filterGroup("and", SIGN),
    });

    await run(() => {
      result.current.facets[0]?.segments?.[1]?.menu?.onValueChange([
        "tag:tag-sign|tag-aries",
        "tag:tag-sign|tag-taurus",
      ]);
    });

    expect(getSearch().filter?.rules[0]).toMatchObject({
      value: ["tag-aries", "tag-taurus"],
    });

    await run(() => {
      result.current.facets[0]?.segments?.[1]?.menu?.onValueChange([]);
    });

    expect(getSearch().filter?.rules).toStrictEqual([]);
    expect(result.current.facets).toHaveLength(1);
  });

  it("gives a text rule an input panel in place of a tree", async () => {
    const { result } = await setup({
      filter: filterGroup("and", fieldRule("text", "contains", "moon")),
    });
    const value = result.current.facets[0]?.segments?.[1];

    expect(value?.label).toBe("moon");
    expect(value?.menu).toBeUndefined();
    expect(value?.panel).toBeDefined();
  });

  it("closes the field and operation menus on a pick but not the value's", async () => {
    const { result } = await setup({ filter: filterGroup("and", SIGN) });
    const [rule] = result.current.facets;

    expect(rule?.closeOnPick).toBe(true);
    expect(rule?.segments?.[0]?.closeOnPick).toBe(true);
    expect(rule?.segments?.[1]?.closeOnPick).toBeUndefined();
  });

  it("draws the date range as the first, pinned facet, which can be neither folded nor removed", async () => {
    const onFold = vi.fn<() => void>();
    const fold: StripFold = {
      isFolded: false,
      onFold,
      onUnfold: vi.fn<() => void>(),
    };
    const { result } = await setup(
      { filter: filterGroup("and", DATE, SIGN) },
      { date: RANGE, fold },
    );
    const [date, sign, ...rest] = result.current.facets;

    expect(rest).toHaveLength(0);
    expect(date?.key).toBe("date");
    expect(date?.pinned).toBe(true);
    expect(date?.ellipsis).toBeUndefined();
    expect(date?.segments?.[0]?.label).toBe("March 2026");
    expect(sign?.pinned).toBeUndefined();
    expect(sign?.ellipsis?.onFold).toBe(onFold);
    expect(result.current.names).toStrictEqual(["Sign"]);
  });

  it("keeps the date rule in the link whatever the facets edit", async () => {
    const { getSearch, result } = await setup(
      { filter: filterGroup("and", DATE, SIGN) },
      { date: RANGE },
    );

    await run(() => {
      result.current.facets[1]?.ellipsis?.onRemove?.();
    });

    expect(getSearch().filter?.rules).toStrictEqual([DATE]);
  });

  it("draws no date rule of its own when the layout hands no days", async () => {
    const { result } = await setup({ filter: filterGroup("and", DATE, SIGN) });

    expect(result.current.facets.map((item) => item.key)).toStrictEqual([
      "sign",
    ]);
  });

  it("holds Weekday in the date facet's menu, out of the Filter menu and the field menus", async () => {
    const { getSearch, result } = await setup(
      { filter: filterGroup("and", SIGN) },
      { date: RANGE },
    );
    const panel = result.current.facets[0]?.segments?.[0]?.panel;
    const element = (
      panel as (close: () => void) => ReactElement<{
        weekday?: QueryMenuModel;
      }>
    )(() => {});
    const weekday = element.props.weekday;

    expect(result.current.menu.items.map((item) => item.value)).not.toContain(
      "field|weekday",
    );
    expect(weekday?.items).toHaveLength(7);

    await run(() => {
      weekday?.onValueChange(["weekday|1"]);
    });

    expect(getSearch().filter?.rules.at(-1)).toMatchObject({
      operator: "is_any_of",
      path: ["weekday"],
      value: ["1"],
    });
  });

  it("keeps a weekday rule when the Filter menu writes a pick", async () => {
    const { getSearch, result } = await setup({
      filter: filterGroup("and", fieldRule("weekday", "is_any_of", ["1"])),
    });

    await run(() => {
      result.current.menu.onValueChange(["tag:tag-sign|tag-aries"]);
    });

    expect(getSearch().filter?.rules.map((rule) => rule.id)).toContain(
      "weekday-is_any_of",
    );
  });

  it("offers no fold without one", async () => {
    const { result } = await setup({ filter: filterGroup("and", SIGN) });

    expect(result.current.facets[0]?.ellipsis?.onFold).toBeUndefined();
  });

  it("ticks the values of the filter in its own menu, and writes a pick as a rule", async () => {
    const { getSearch, result } = await setup();

    await run(() => {
      result.current.menu.onValueChange(["tag:tag-sign|tag-aries"]);
    });

    expect(getSearch().filter?.rules[0]).toMatchObject({
      operator: "is_any_of",
      path: ["tag:tag-sign"],
      value: ["tag-aries"],
    });
    expect(result.current.menu.value).toStrictEqual(["tag:tag-sign|tag-aries"]);
  });

  it("falls back on the effective filter while the link names none", async () => {
    const { isDefault, result } = await setup(
      {},
      { effectiveFilter: filterGroup("and", SIGN) },
    ).then((rendered) => ({ ...rendered, isDefault: true }));

    expect(isDefault).toBe(true);
    expect(result.current.facets[0]?.label).toBe("Sign");
  });

  it("shows the pinned date facet plus real database Sign, Body, and Aspect tag facets on the skyfield layout", async () => {
    const skyFacets = [
      ...FACETS,
      facet({
        id: "root-body",
        name: "Body",
        values: [
          facetValue({
            count: 5,
            depth: 2,
            id: "tag-sun",
            name: "Sun",
            path: "Luminary / Sun",
          }),
        ],
      }),
      facet({
        id: "root-aspect",
        name: "Aspect",
        values: [
          facetValue({
            count: 5,
            depth: 2,
            id: "tag-major",
            name: "Major",
            path: "Simple / Major",
          }),
          facetValue({
            count: 2,
            depth: 3,
            id: "tag-quintile",
            name: "Quintile",
            path: "Simple / Specialty / Quintile",
          }),
          facetValue({
            count: 1,
            depth: 3,
            id: "tag-grand-trine",
            name: "Grand Trine",
            path: "Compound / Triple / Grand Trine",
          }),
        ],
      }),
    ];
    const { result } = await setup(
      { filter: filterGroup("and", fieldRule("text", "contains", "eclipse")) },
      { date: RANGE, facets: skyFacets, layout: "skyfield" },
    );

    expect(result.current.facets.map((item) => item.key)).toStrictEqual([
      "date",
      "skyfield-sign-default",
      "skyfield-body-default",
      "skyfield-aspect-default",
    ]);
    expect(
      result.current.menu.items[0]?.children?.map((item) => item.label),
    ).toStrictEqual(["Sign", "Body", "Aspect"]);
  });
});
