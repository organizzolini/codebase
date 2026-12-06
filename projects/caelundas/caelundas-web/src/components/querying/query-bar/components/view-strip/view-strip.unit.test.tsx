import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import { renderWithSearch } from "../../../../../../testing/render-with-search";
import { resolveViews } from "../../../../../hooks/params/use-query-params/hooks/use-view-strip/use-view-strip.utilities";
import { EMPTY_EVENT_FILTER } from "../filter-strip/components/event-filter-model/event-filter-tree.constants";
import { toLinkedEventFilter } from "../filter-strip/components/event-filter-model/event-filter-tree.utilities";

import { ViewStrip } from "./view-strip";

import type { EventFilterQuery } from "../filter-strip/components/event-filter-model/event-filters.types";
import type { EventGrouping } from "../group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../group-strip/components/event-group-tree/event-group-tree.types";

const FACETS = [
  facet({
    id: "lunar",
    name: "Lunar",
    values: [
      facetValue({
        count: 4,
        depth: 1,
        id: "monthly",
        name: "Phase",
        path: "Phase",
      }),
    ],
  }),
];

const [LUNAR] = resolveViews(FACETS);

async function renderStrip(
  query: EventFilterQuery,
  selection?: Readonly<{
    group?: EventGrouping | undefined;
    sort?: readonly GroupSort[] | undefined;
  }>,
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(
    <ViewStrip
      effectiveFilter={query}
      facets={FACETS}
    />,
    {
      filter: query,
      group: selection?.group,
      sort: selection?.sort,
    },
  );
}

describe(ViewStrip, () => {
  // The list scrolls its active item into view, which jsdom cannot do.
  beforeAll(() => {
    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
  });

  it("applies its class name", async () => {
    await renderWithSearch(
      <ViewStrip
        className="view-strip"
        facets={FACETS}
      />,
    );

    expect(screen.getByTestId("view-strip").className).toBe("view-strip");
  });

  it("names the view the filter, group and sort match", async () => {
    await renderStrip(LUNAR?.filter ?? EMPTY_EVENT_FILTER, {
      group: LUNAR?.group,
      sort: LUNAR?.sort,
    });

    expect(screen.getByRole("group", { name: "Saved view" }).textContent).toBe(
      "ViewLunar Phases",
    );
  });

  it("names All Events when nothing is filtered, grouped or sorted", async () => {
    await renderStrip(EMPTY_EVENT_FILTER);

    expect(screen.getByRole("group", { name: "Saved view" }).textContent).toBe(
      "ViewAll Events",
    );
  });

  it("names a change away from a view Custom", async () => {
    await renderStrip(LUNAR?.filter ?? EMPTY_EVENT_FILTER);

    expect(screen.getByRole("group", { name: "Saved view" }).textContent).toBe(
      "ViewCustom",
    );
  });

  it("applies the filter, group and sort of the view picked", async () => {
    const { getSearch } = await renderStrip(EMPTY_EVENT_FILTER);

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(
      await screen.findByRole("treeitem", { name: /Lunar Phases/u }),
    );

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual(LUNAR?.sort);
    });

    expect(getSearch().filter).toStrictEqual(
      toLinkedEventFilter(LUNAR?.filter ?? EMPTY_EVENT_FILTER),
    );
    expect(getSearch().group).toStrictEqual(LUNAR?.group);
  });

  it("clears all three when All Events is picked", async () => {
    const { getSearch } = await renderStrip(
      LUNAR?.filter ?? EMPTY_EVENT_FILTER,
      {
        group: LUNAR?.group,
        sort: LUNAR?.sort,
      },
    );

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(
      await screen.findByRole("treeitem", { name: /All Events/u }),
    );

    await waitFor(() => {
      expect(getSearch().sort).toBeUndefined();
    });

    expect(getSearch().filter).toStrictEqual(
      toLinkedEventFilter(EMPTY_EVENT_FILTER),
    );
    expect(getSearch().group).toBeUndefined();
  });

  it("opens its list from the chip as well as the button", async () => {
    await renderStrip(EMPTY_EVENT_FILTER);
    fireEvent.click(screen.getByRole("button", { name: "All Events" }));

    await expect(screen.findByTestId("query-cascader")).resolves.toBeDefined();
  });
});
