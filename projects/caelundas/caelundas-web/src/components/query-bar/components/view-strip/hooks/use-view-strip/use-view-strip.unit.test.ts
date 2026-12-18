import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../filter-strip/hooks/use-filter-query/event-filters.constants";
import {
  CUSTOM_VIEW_ICON,
  OPENING_VIEW_ID,
  OPENING_VIEW_SEARCH,
  VIEWS,
} from "../../view-strip.constants";

import { useViewStrip } from "./use-view-strip";

import type { RenderedSearch } from "../../../../../../../testing/render-with-search";
import type { UseViewStripResult } from "./use-view-strip.types";

const LUNAR = VIEWS.find((view) => view.id === "lunar");
const SIGNS = VIEWS.find((view) => view.id === OPENING_VIEW_ID);
const SYNODIC = VIEWS.find((view) => view.id === "synodic");

const DEFAULT_SEARCH: Readonly<Record<string, unknown>> = {
  filter: EMPTY_EVENT_FILTER,
};

async function renderStrip(
  search: Readonly<Record<string, unknown>> = DEFAULT_SEARCH,
): Promise<{
  getHistoryLength: () => number;
  getSearch: RenderedSearch["getSearch"];
  result: { current: UseViewStripResult };
  setSearch: RenderedSearch["setSearch"];
}> {
  const { getHistoryLength, getSearch, setSearch, wrapper } =
    await createSearchWrapper(search);
  const { result } = renderHook(() => useViewStrip({ views: VIEWS }), {
    wrapper,
  });

  return { getHistoryLength, getSearch, result, setSearch };
}

const ANY_ARRAY: unknown = expect.any(Array);
const ANY_FUNCTION: unknown = expect.any(Function);
const ANY_OBJECT: unknown = expect.any(Object);
const ANY_STRING: unknown = expect.any(String);

describe(useViewStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper(DEFAULT_SEARCH);
    const { result } = renderHook(() => useViewStrip({ views: VIEWS }), {
      wrapper,
    });

    expect(result.current).toStrictEqual({
      closeOnPick: true,
      facets: [
        {
          icon: expect.anything(),
          key: "view",
          label: ANY_STRING,
          menu: expect.objectContaining({
            items: ANY_ARRAY,
            links: ANY_OBJECT,
            multiple: false,
            onValueChange: ANY_FUNCTION,
            placeholder: "Search views...",
            value: ANY_ARRAY,
          }),
        },
      ],
      hint: undefined,
      icon: expect.anything(),
      menu: expect.objectContaining({ items: ANY_ARRAY, links: ANY_OBJECT }),
      names: [ANY_STRING],
      title: "View",
    });
  });

  it("gives every view's menu link its exact constant filter, group and sort", async () => {
    const { result } = await renderStrip();

    expect(result.current.menu.items.map((item) => item.label)).toStrictEqual(
      VIEWS.map((view) => view.name),
    );
    expect(
      result.current.menu.items.every((item) => item.icon !== undefined),
    ).toBe(true);

    for (const view of VIEWS) {
      expect(result.current.menu.links?.[view.id]).toStrictEqual(view.search);
    }
  });

  it("groups Synodic by stage in cycle order, then by body", () => {
    expect(SYNODIC?.search.group).toStrictEqual([
      {
        field: "tag:planetary",
        tags: [
          "planetary_synodic_conjunction",
          "planetary_synodic_rise-and-set",
          "planetary_synodic_visibility",
          "planetary_synodic_widening",
          "planetary_synodic_elongation",
          "planetary_synodic_brightest",
          "planetary_synodic_opposition",
          "planetary_synodic_closing",
        ],
      },
      {
        field: "tag:body",
        tags: SIGNS?.search.group?.[1]?.tags,
      },
    ]);
  });

  it("names the view on the facet only while filter, group and sort all match", async () => {
    const lunarSearch = LUNAR?.search ?? { filter: EMPTY_EVENT_FILTER };
    const { result, setSearch } = await renderStrip({ ...lunarSearch });

    await waitFor(() => {
      expect(result.current.facets[0]?.label).toBe("Lunar");
    });

    expect(result.current.menu.value).toStrictEqual(["lunar"]);

    await setSearch({ ...lunarSearch, filter: EMPTY_EVENT_FILTER });

    await waitFor(() => {
      expect(result.current.facets[0]?.label).toBe("Custom");
    });

    expect(result.current.menu.value).toStrictEqual([]);

    await setSearch({ ...lunarSearch, group: [{ field: "tag:sign" }] });

    await waitFor(() => {
      expect(result.current.facets[0]?.label).toBe("Custom");
    });

    expect(result.current.menu.value).toStrictEqual([]);

    await setSearch({
      ...lunarSearch,
      sort: [{ direction: "desc", key: "count" }],
    });

    await waitFor(() => {
      expect(result.current.facets[0]?.label).toBe("Custom");
    });

    expect(result.current.facets[0]?.icon).toMatchObject({
      props: { name: CUSTOM_VIEW_ICON },
    });
    expect(result.current.menu.value).toStrictEqual([]);
  });

  it("names All Events when nothing is filtered, grouped or sorted", async () => {
    const { result } = await renderStrip({ filter: EMPTY_EVENT_FILTER });

    await waitFor(() => {
      expect(result.current.facets[0]?.label).toBe("All Events");
    });
  });

  it("renders Signs on the first pre-effect render of a bare link without flashing Custom", async () => {
    const labels: (string | undefined)[] = [];
    const { wrapper } = await createSearchWrapper({});

    renderHook(
      () => {
        const strip = useViewStrip({ views: VIEWS });

        labels.push(strip.facets[0]?.label);

        return strip;
      },
      { wrapper },
    );

    expect(labels[0]).toBe("Signs");
  });

  it("opens a link with no filter, group or sort on Signs at once, in place of its entry", async () => {
    const { getHistoryLength, getSearch, result } = await renderStrip({});
    const before = getHistoryLength();

    await waitFor(() => {
      expect(getSearch()).toMatchObject({
        filter: OPENING_VIEW_SEARCH.filter,
        group: OPENING_VIEW_SEARCH.group,
        sort: OPENING_VIEW_SEARCH.sort,
      });
    });

    expect(result.current.facets[0]?.label).toBe("Signs");
    expect(getHistoryLength()).toBe(before);
  });

  it("leaves a link that names a filter as it is", async () => {
    const { getSearch, result } = await renderStrip({
      filter: EMPTY_EVENT_FILTER,
    });

    await waitFor(() => {
      expect(result.current.facets[0]?.label).toBe("All Events");
    });

    expect(getSearch().group).toBeUndefined();
  });

  it("names Custom when the views list lacks the opening view and the link is bare", async () => {
    const withoutSigns = VIEWS.filter((view) => view.id !== OPENING_VIEW_ID);
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(() => useViewStrip({ views: withoutSigns }), {
      wrapper,
    });

    expect(result.current.facets[0]?.label).toBe("Custom");
    expect(result.current.menu.value).toStrictEqual([]);
  });

  it("gives every view an icon, a description and a name", () => {
    for (const view of VIEWS) {
      expect(view.icon).not.toBe("");
      expect(view.description).not.toBe("");
      expect(view.name).not.toBe("");
    }
  });
});
