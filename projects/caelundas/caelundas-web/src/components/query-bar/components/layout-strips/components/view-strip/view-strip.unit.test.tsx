import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../filter-strip/hooks/use-filter-query/event-filters.constants";

import { useViewStrip } from "./hooks/use-view-strip/use-view-strip";
import { useViews } from "./hooks/use-views/use-views";
import { ViewStrip } from "./view-strip";

import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { UrlSort } from "../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";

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

const LUNAR_LINK = await createSearchWrapper({});
const { result: LUNAR_STRIP } = renderHook(
  () => useViewStrip({ ...useViews({ facets: FACETS }), facets: FACETS }),
  { wrapper: LUNAR_LINK.wrapper },
);

act(() => {
  LUNAR_STRIP.current.menu.onValueChange([
    LUNAR_STRIP.current.menu.items.find((item) => item.label === "Lunar")
      ?.value ?? "",
  ]);
});
await waitFor(() => {
  if (LUNAR_LINK.getSearch().filter === undefined) {
    throw new Error("The link has no filter yet");
  }
});

const LUNAR = LUNAR_LINK.getSearch();

async function renderStrip(
  query: EventFilterQuery,
  selection?: Readonly<{
    group?: readonly EventGroupLevelInput[] | undefined;
    sort?: readonly UrlSort[] | undefined;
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
    const { wrapper } = await createSearchWrapper();
    render(
      <ViewStrip
        className="view-strip"
        facets={FACETS}
      />,
      { wrapper },
    );
    await screen.findByTestId("view-strip");

    expect(screen.getByTestId("view-strip").className).toBe("view-strip");
  });

  it("names the view the filter, group and sort match", async () => {
    await renderStrip(LUNAR.filter ?? EMPTY_EVENT_FILTER, {
      group: LUNAR.group,
      sort: LUNAR.sort,
    });

    expect(screen.getByRole("group", { name: "View" }).textContent).toBe(
      "ViewLunar",
    );
  });

  it("names All Events when nothing is filtered, grouped or sorted", async () => {
    await renderStrip(EMPTY_EVENT_FILTER);

    expect(screen.getByRole("group", { name: "View" }).textContent).toBe(
      "ViewAll Events",
    );
  });

  it("names a change away from a view Custom", async () => {
    await renderStrip(LUNAR.filter ?? EMPTY_EVENT_FILTER);

    expect(screen.getByRole("group", { name: "View" }).textContent).toBe(
      "ViewCustom",
    );
  });

  it("applies the filter, group and sort of the view picked", async () => {
    const { getSearch } = await renderStrip(EMPTY_EVENT_FILTER);

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Lunar/u }));

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual(LUNAR.sort);
    });

    expect(getSearch().filter).toStrictEqual(
      LUNAR.filter ?? EMPTY_EVENT_FILTER,
    );
    expect(getSearch().group).toStrictEqual(LUNAR.group);
  });

  it("clears all three when All Events is picked", async () => {
    const { getSearch } = await renderStrip(
      LUNAR.filter ?? EMPTY_EVENT_FILTER,
      {
        group: LUNAR.group,
        sort: LUNAR.sort,
      },
    );

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(
      await screen.findByRole("treeitem", { name: /All Events/u }),
    );

    await waitFor(() => {
      expect(getSearch().sort).toBeUndefined();
    });

    expect(getSearch().filter).toStrictEqual(EMPTY_EVENT_FILTER);
    expect(getSearch().group).toBeUndefined();
  });

  it("opens its list from the facet as well as the button", async () => {
    await renderStrip(EMPTY_EVENT_FILTER);
    fireEvent.click(screen.getByRole("button", { name: "All Events" }));

    await expect(screen.findByTestId("query-menu-tree")).resolves.toBeDefined();
  });

  it("searches views, and gives its one facet no ellipsis", async () => {
    await renderStrip(EMPTY_EVENT_FILTER);
    fireEvent.click(screen.getByRole("button", { name: "View" }));

    await expect(
      screen.findByPlaceholderText("Search views..."),
    ).resolves.toBeDefined();
    expect(screen.queryByTestId("query-facet-ellipsis")).toBeNull();
  });

  it("closes its menu once a view is picked", async () => {
    await renderStrip(EMPTY_EVENT_FILTER);
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Lunar/u }));

    await waitFor(() => {
      expect(screen.queryByLabelText("View menu")).toBeNull();
    });
  });

  it("closes the menu the facet opened once a view is picked", async () => {
    await renderStrip(EMPTY_EVENT_FILTER);
    fireEvent.click(screen.getByRole("button", { name: "All Events" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Lunar/u }));

    await waitFor(() => {
      expect(screen.queryByLabelText("All Events menu")).toBeNull();
    });
  });
});
