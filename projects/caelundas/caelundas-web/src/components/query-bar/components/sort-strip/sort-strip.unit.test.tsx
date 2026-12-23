import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../testing/calendar/calendar-builders";
import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../testing/render-with-search";

import { SortStrip } from "./sort-strip";

import type { UrlSort } from "../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import type { StripFold } from "../query-strip/query-strip.types";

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
];
const NO_SORT = undefined satisfies readonly UrlSort[] | undefined;
const NAME_ASC: UrlSort = { direction: "asc", key: "name" };
const COUNT_DESC: UrlSort = { direction: "desc", key: "count" };

async function renderStrip(
  sort: readonly UrlSort[] | undefined,
  options: Readonly<{
    layout?:
      | "calendar-day"
      | "calendar-month"
      | "calendar-week"
      | "charts"
      | "timeline"
      | "totals";
    metrics?: readonly string[];
  }> = {},
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(
    <SortStrip
      facets={FACETS}
      layout={options.layout ?? "timeline"}
    />,
    {
      "select.metrics": options.metrics,
      sort,
    },
  );
}

describe(SortStrip, () => {
  // The list scrolls its active item into view, which jsdom cannot do.
  beforeAll(() => {
    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
  });

  afterAll(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  });

  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();
    render(
      <SortStrip
        className="sort-strip"
        layout="timeline"
      />,
      { wrapper },
    );
    await screen.findByTestId("sort-strip");

    expect(screen.getByTestId("sort-strip").className).toBe("sort-strip");
  });

  it("draws its button and facets as one strip, as the filter strip does", async () => {
    await renderStrip(NO_SORT);

    const strip = screen.getByRole("group", { name: "Sort" });

    expect(strip.querySelector("[data-attached]")).not.toBeNull();
    expect(strip.querySelector("[data-strip-item]")).not.toBeNull();
    expect(
      strip.querySelectorAll("[data-slot=query-facet]").length,
    ).toBeGreaterThan(0);
  });

  it.each(["calendar-month", "calendar-week", "calendar-day"] as const)(
    "draws on the %s, ordering its groups",
    async (layout) => {
      await renderStrip(NO_SORT, { layout });

      expect(screen.getByRole("group", { name: "Sort" })).toBeDefined();
    },
  );

  it("shows a default Tag order facet while nothing is sorted", async () => {
    await renderStrip(NO_SORT);

    expect(screen.getByText("Tag order")).toBeDefined();
  });

  it("offers the default facet every menu action but removing it", async () => {
    await renderStrip(NO_SORT);

    fireEvent.click(screen.getByRole("button", { name: "Tag order options" }));

    const remove = await screen.findByRole("menuitem", { name: "Remove" });

    expect(remove.getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("menuitem", { name: "Descending" })).toBeDefined();
  });

  it("reverses a sort from its ellipsis menu", async () => {
    const { getSearch } = await renderStrip([NAME_ASC]);

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Descending" }),
    );

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([
        { direction: "desc", key: "name" },
      ]);
    });
  });

  it("names a tag sort after its root and tag", async () => {
    await renderStrip([{ direction: "asc", key: "tag", tag: "tag:type" }]);

    expect(screen.getByText("Type")).toBeDefined();
  });

  it("opens a tag sort's facet on the whole tree, and replaces it with the pick", async () => {
    const tag: UrlSort = { direction: "asc", key: "tag", tag: "tag:type" };
    const { getSearch } = await renderWithSearch(
      <SortStrip
        facets={[
          facet({
            ...FACETS[0],
            id: "type",
            name: "Type",
            values: [
              ...(FACETS[0]?.values ?? []),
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
        ]}
        layout="timeline"
      />,
      { sort: [tag] },
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Type, ascending" }),
    );
    fireEvent.change(await screen.findByPlaceholderText("Sort by..."), {
      target: { value: "Aspect" },
    });
    fireEvent.click(await screen.findByText("Aspect"));

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([
        { direction: "asc", key: "tag", tag: "aspect" },
      ]);
    });
  });

  it("sorts by a facet branch's leaves without losing other sorts", async () => {
    expect.hasAssertions();

    const { getSearch } = await renderWithSearch(
      <SortStrip
        facets={[
          facet({
            id: "type",
            name: "Type",
            values: [
              facetValue({
                count: 2,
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
              facetValue({
                count: 1,
                depth: 3,
                id: "conjunction",
                name: "Conjunction",
                names: ["Aspect", "Major", "Conjunction"],
                path: "aspect_major_conjunction",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "minor",
                name: "Minor",
                names: ["Aspect", "Minor"],
                path: "aspect_minor",
              }),
              facetValue({
                count: 1,
                depth: 3,
                id: "semisextile",
                name: "Semisextile",
                names: ["Aspect", "Minor", "Semisextile"],
                path: "aspect_minor_semisextile",
              }),
            ],
          }),
        ]}
        layout="timeline"
      />,
      { sort: [COUNT_DESC, NAME_ASC] },
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Count, descending" }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "Expand Type" }));
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Sort by tags beneath Aspect",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", { name: "Sort by leaves" }),
    );

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([
        COUNT_DESC,
        NAME_ASC,
        { direction: "asc", key: "tag", tag: "major" },
        { direction: "asc", key: "tag", tag: "minor" },
      ]);
    });

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Sort by tags beneath Aspect",
      }),
    );
    const leaves = await screen.findByRole("menuitemcheckbox", {
      name: "Sort by leaves",
    });

    expect(leaves.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(leaves);
    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([COUNT_DESC, NAME_ASC]);
    });
  });

  it("sorts the default facet's groups the other way from its ellipsis menu", async () => {
    const { getSearch } = await renderStrip(NO_SORT);

    fireEvent.click(screen.getByRole("button", { name: "Tag order options" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Descending" }),
    );

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([
        { direction: "desc", key: "order" },
      ]);
    });
  });

  it("offers Ascending for a descending sort, and does not reverse it when the facet is pressed", async () => {
    const { getSearch } = await renderStrip([COUNT_DESC]);

    fireEvent.click(screen.getByText("Count"));

    expect(getSearch().sort).toStrictEqual([COUNT_DESC]);

    fireEvent.click(screen.getByRole("button", { name: "Count options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Ascending" }));

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([
        { direction: "asc", key: "count" },
      ]);
    });
  });

  it("lists the Tag order and a Metrics row holding the measurable keys, with no First event", async () => {
    await renderStrip(NO_SORT);
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));

    await expect(screen.findByText("Metrics")).resolves.toBeDefined();

    for (const name of ["Name", "Count", "Duration", "Start", "End"]) {
      expect(screen.getByText(name)).toBeDefined();
    }

    expect(screen.queryByText("First event")).toBeNull();
  });

  it("adds a sort from the list", async () => {
    const { getSearch } = await renderStrip([NAME_ASC]);

    fireEvent.click(screen.getByRole("button", { name: "Sort" }));
    fireEvent.click(await screen.findByText("Count"));

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([
        NAME_ASC,
        { direction: "asc", key: "count" },
      ]);
    });
  });

  it("moves a sort right, and left, from its ellipsis menu", async () => {
    const { getSearch } = await renderStrip([NAME_ASC, COUNT_DESC]);

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Move right" }),
    );

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([COUNT_DESC, NAME_ASC]);
    });

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Move left" }));

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([NAME_ASC, COUNT_DESC]);
    });
  });

  it("removes a sort from its ellipsis menu, and clears the last one", async () => {
    const { getSearch } = await renderStrip([NAME_ASC, COUNT_DESC]);

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([COUNT_DESC]);
    });
  });

  it("clears the sorts when the only one is removed", async () => {
    const { getSearch } = await renderStrip([NAME_ASC]);

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(getSearch().sort).toBeUndefined();
    });
  });

  it.each(["charts", "totals"] as const)(
    "draws in the %s, defaulting to the Tag order facet",
    async (layout) => {
      await renderWithSearch(<SortStrip layout={layout} />);

      expect(screen.getByText("Tag order")).toBeDefined();
    },
  );

  it("in the Charts offers the tag order, the name and each metric measured", async () => {
    await renderStrip(NO_SORT, {
      layout: "charts",
      metrics: ["events", "progressive-events"],
    });
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));

    await expect(
      screen.findByText("Progressive events"),
    ).resolves.toBeDefined();
    expect(screen.getAllByText("Tag order").length).toBeGreaterThan(0);
    expect(screen.getByText("Name")).toBeDefined();
    expect(screen.getByText("Events")).toBeDefined();
    expect(screen.queryByText("Count")).toBeNull();
    expect(screen.queryByText("Unique names")).toBeNull();
  });

  it("in the Totals offers the layout's metrics when it is given none", async () => {
    await renderStrip(NO_SORT, { layout: "totals" });
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));

    await expect(screen.findByText("Average duration")).resolves.toBeDefined();
  });

  it("sorts by a metric picked from the list, after the sorts already on", async () => {
    const { getSearch } = await renderStrip([NAME_ASC], {
      layout: "charts",
      metrics: ["events", "progressive-events"],
    });

    fireEvent.click(screen.getByRole("button", { name: "Sort" }));
    fireEvent.click(await screen.findByText("Progressive events"));

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([
        NAME_ASC,
        { direction: "asc", key: "metric", metric: "progressive-events" },
      ]);
    });
  });

  it("names a metric sort after the metric, and reverses it", async () => {
    const { getSearch } = await renderStrip(
      [{ direction: "desc", key: "metric", metric: "progressive-events" }],
      { layout: "charts", metrics: ["progressive-events"] },
    );

    expect(screen.getByText("Progressive events")).toBeDefined();

    fireEvent.click(
      screen.getByRole("button", { name: "Progressive events options" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Ascending" }));

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([
        { direction: "asc", key: "metric", metric: "progressive-events" },
      ]);
    });
  });

  it("in the table offers only the sorts of the selected columns, and keeps one already on", async () => {
    const { getSearch } = await renderWithSearch(
      <SortStrip
        facets={FACETS}
        layout="table"
      />,
      {
        "select.columns": ["name"],
        sort: [{ direction: "asc", key: "tag", tag: "tag:type" }],
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));

    await expect(screen.findByText("Count")).resolves.toBeDefined();
    expect(screen.getByText("Name")).toBeDefined();
    expect(screen.queryByText("First event")).toBeNull();

    fireEvent.click(screen.getByText("Count"));

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([
        { direction: "asc", key: "tag", tag: "tag:type" },
        { direction: "asc", key: "count" },
      ]);
    });
  });

  it("keeps only a sort from its ellipsis menu", async () => {
    const { getSearch } = await renderStrip([NAME_ASC, COUNT_DESC]);

    fireEvent.click(screen.getByRole("button", { name: "Count options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Only" }));

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual([COUNT_DESC]);
    });
  });

  describe("folding", () => {
    const TWO = [NAME_ASC, COUNT_DESC];

    async function renderFolded(
      isFolded: boolean,
      sort?: readonly UrlSort[],
    ): Promise<StripFold> {
      const fold: StripFold = {
        isFolded,
        onFold: vi.fn<() => void>(),
        onUnfold: vi.fn<() => void>(),
      };

      await renderWithSearch(
        <SortStrip
          facets={FACETS}
          fold={fold}
          layout="timeline"
        />,
        { sort },
      );

      return fold;
    }

    it("shows the Sort button and a count of its facets, and unfolds when it is pressed", async () => {
      const fold = await renderFolded(true, TWO);
      const strip = screen.getByRole("group", { name: "Sort" });

      expect(strip.querySelectorAll("button")).toHaveLength(2);
      expect(screen.queryByRole("button", { name: "Name options" })).toBeNull();

      const count = screen.getByRole("button", { name: /2 Facets/u });

      expect(count.title).toBe("Name, Count");

      fireEvent.click(count);

      expect(fold.onUnfold).toHaveBeenCalledTimes(1);
    });

    it("counts the default Tag order sort as one facet", async () => {
      await renderFolded(true);

      expect(screen.getByRole("button", { name: /1 Facet,/u }).title).toBe(
        "Tag order",
      );
    });

    it("folds from a facet's menu while it is unfolded", async () => {
      const fold = await renderFolded(false, TWO);

      fireEvent.click(screen.getByRole("button", { name: "Name options" }));
      fireEvent.click(await screen.findByRole("menuitem", { name: "Fold" }));

      expect(fold.onFold).toHaveBeenCalledTimes(1);
    });
  });
});
