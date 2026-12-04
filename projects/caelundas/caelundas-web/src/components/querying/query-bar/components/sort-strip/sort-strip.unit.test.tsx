import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import { renderWithCatalog } from "../../../../../../testing/metrics/metric-catalog";

import { SortStrip } from "./sort-strip";

import type { GroupSort } from "../group-strip/components/event-group-tree/event-group-tree.types";
import type { StripFold } from "../query-strip-base/query-strip-base.types";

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
        path: "Aspect",
      }),
    ],
  }),
];
const NO_SORT = undefined satisfies readonly GroupSort[] | undefined;
const NAME_ASC: GroupSort = { direction: "asc", key: "name" };
const COUNT_DESC: GroupSort = { direction: "desc", key: "count" };

function renderStrip(
  sort: readonly GroupSort[] | undefined,
  options: Readonly<{
    layout?: "charts" | "day" | "month" | "timeline" | "totals" | "week";
    metrics?: readonly string[];
  }> = {},
): {
  onSortChange: ReturnType<
    typeof vi.fn<(sort: GroupSort[] | undefined) => void>
  >;
} {
  const onSortChange = vi.fn<(sort: GroupSort[] | undefined) => void>();

  renderWithCatalog(
    <SortStrip
      facets={FACETS}
      layout={options.layout ?? "timeline"}
      metrics={options.metrics}
      onSortChange={onSortChange}
      sort={sort}
    />,
  );

  return { onSortChange };
}

describe(SortStrip, () => {
  // The list scrolls its active item into view, which jsdom cannot do.
  beforeAll(() => {
    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
  });

  it("applies its class name", () => {
    render(
      <SortStrip
        className="sort-strip"
        layout="timeline"
        onSortChange={() => {}}
        sort={undefined}
      />,
    );

    expect(screen.getByTestId("sort-strip").className).toBe("sort-strip");
  });

  it("flags each of its buttons as an item of one wrapping strip", () => {
    renderStrip(NO_SORT);

    const strip = screen.getByRole("group", { name: "Sort" });

    expect(Object.hasOwn(strip.dataset, "stripButtons")).toBe(true);
    expect(strip.className).toContain("flex-wrap");
    expect(strip.className).toContain("[&>[data-line-start]]:border-l!");
  });

  it.each(["month", "week", "day"] as const)(
    "draws on the %s, ordering its groups",
    (layout) => {
      renderStrip(NO_SORT, { layout });

      expect(screen.getByTestId("sort-strip")).toBeDefined();
    },
  );

  it("shows a default Tags chip while nothing is sorted", () => {
    renderStrip(NO_SORT);

    expect(screen.getByText("Tags")).toBeDefined();
  });

  it("offers the default chip every menu action but removing it", async () => {
    renderStrip(NO_SORT);

    fireEvent.click(screen.getByRole("button", { name: "Tags options" }));

    const remove = await screen.findByRole("menuitem", { name: "Remove" });

    expect(remove.getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("menuitem", { name: "Descending" })).toBeDefined();
  });

  it("reverses a sort from its ellipsis menu", async () => {
    const { onSortChange } = renderStrip([NAME_ASC]);

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Descending" }),
    );

    expect(onSortChange).toHaveBeenCalledWith([
      { direction: "desc", key: "name" },
    ]);
  });

  it("names a tag sort after its root and tag", () => {
    renderStrip([{ direction: "asc", key: "tag", tag: "tag:type" }]);

    expect(screen.getByText("Type")).toBeDefined();
  });

  it("opens a tag sort's chip on the whole tree, and replaces it with the pick", async () => {
    const tag: GroupSort = { direction: "asc", key: "tag", tag: "tag:type" };
    const onSortChange = vi.fn<(sort: GroupSort[] | undefined) => void>();

    renderWithCatalog(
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
                path: "Aspect / Major",
              }),
            ],
          }),
        ]}
        layout="timeline"
        onSortChange={onSortChange}
        sort={[tag]}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Type, ascending" }),
    );
    fireEvent.change(await screen.findByPlaceholderText("Sort by..."), {
      target: { value: "Aspect" },
    });
    fireEvent.click(await screen.findByText("Aspect"));

    expect(onSortChange).toHaveBeenCalledWith([
      { direction: "asc", key: "tag", tag: "aspect" },
    ]);
  });

  it("sorts the default chip's groups the other way from its ellipsis menu", async () => {
    const { onSortChange } = renderStrip(NO_SORT);

    fireEvent.click(screen.getByRole("button", { name: "Tags options" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Descending" }),
    );

    expect(onSortChange).toHaveBeenCalledWith([
      { direction: "desc", key: "order" },
    ]);
  });

  it("offers Ascending for a descending sort, and does not reverse it when the chip is pressed", async () => {
    const { onSortChange } = renderStrip([COUNT_DESC]);

    fireEvent.click(screen.getByText("Event count"));

    expect(onSortChange).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole("button", { name: "Event count options" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Ascending" }));

    expect(onSortChange).toHaveBeenCalledWith([
      { direction: "asc", key: "count" },
    ]);
  });

  it("adds a sort from the list", async () => {
    const { onSortChange } = renderStrip([NAME_ASC]);

    fireEvent.click(screen.getByRole("button", { name: "Sort" }));
    fireEvent.click(await screen.findByText("Event count"));

    expect(onSortChange).toHaveBeenCalledWith([
      NAME_ASC,
      { direction: "asc", key: "count" },
    ]);
  });

  it("moves a sort right, and left, from its ellipsis menu", async () => {
    const { onSortChange } = renderStrip([NAME_ASC, COUNT_DESC]);

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Move right" }),
    );

    expect(onSortChange).toHaveBeenLastCalledWith([COUNT_DESC, NAME_ASC]);

    fireEvent.click(
      screen.getByRole("button", { name: "Event count options" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Move left" }));

    expect(onSortChange).toHaveBeenLastCalledWith([COUNT_DESC, NAME_ASC]);
  });

  it("removes a sort from its ellipsis menu, and clears the last one", async () => {
    const { onSortChange } = renderStrip([NAME_ASC, COUNT_DESC]);

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(onSortChange).toHaveBeenLastCalledWith([COUNT_DESC]);
  });

  it("clears the sorts when the only one is removed", async () => {
    const { onSortChange } = renderStrip([NAME_ASC]);

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(onSortChange.mock.lastCall).toStrictEqual([undefined]);
  });

  it("draws in the Charts and Totals, defaulting to the Tags chip", () => {
    for (const layout of ["charts", "totals"] as const) {
      const { unmount } = renderWithCatalog(
        <SortStrip
          layout={layout}
          onSortChange={() => {}}
          sort={undefined}
        />,
      );

      expect(screen.getByText("Tags")).toBeDefined();

      unmount();
    }
  });

  it("in the Charts offers the tag order, the name and each metric measured", async () => {
    renderStrip(NO_SORT, {
      layout: "charts",
      metrics: ["events", "progressive-events"],
    });
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));

    await expect(
      screen.findByText("Progressive events"),
    ).resolves.toBeDefined();
    expect(screen.getAllByText("Tags").length).toBeGreaterThan(0);
    expect(screen.getByText("Name")).toBeDefined();
    expect(screen.getByText("Events")).toBeDefined();
    expect(screen.queryByText("Event count")).toBeNull();
    expect(screen.queryByText("Unique names")).toBeNull();
  });

  it("in the Totals offers the layout's metrics when it is given none", async () => {
    renderStrip(NO_SORT, { layout: "totals" });
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));

    await expect(screen.findByText("Average duration")).resolves.toBeDefined();
  });

  it("sorts by a metric picked from the list, after the sorts already on", async () => {
    const { onSortChange } = renderStrip([NAME_ASC], {
      layout: "charts",
      metrics: ["events", "progressive-events"],
    });

    fireEvent.click(screen.getByRole("button", { name: "Sort" }));
    fireEvent.click(await screen.findByText("Progressive events"));

    expect(onSortChange).toHaveBeenCalledWith([
      NAME_ASC,
      { direction: "asc", key: "metric", metric: "progressive-events" },
    ]);
  });

  it("names a metric sort after the metric, and reverses it", async () => {
    const { onSortChange } = renderStrip(
      [{ direction: "desc", key: "metric", metric: "progressive-events" }],
      { layout: "charts", metrics: ["progressive-events"] },
    );

    expect(screen.getByText("Progressive events")).toBeDefined();

    fireEvent.click(
      screen.getByRole("button", { name: "Progressive events options" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Ascending" }));

    expect(onSortChange).toHaveBeenCalledWith([
      { direction: "asc", key: "metric", metric: "progressive-events" },
    ]);
  });

  it("in the table offers only the sorts of the selected columns, and keeps one already on", async () => {
    const onSortChange = vi.fn<(sort: GroupSort[] | undefined) => void>();

    renderWithCatalog(
      <SortStrip
        columns={["name"]}
        facets={FACETS}
        layout="table"
        onSortChange={onSortChange}
        sort={[{ direction: "asc", key: "tag", tag: "tag:type" }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));

    await expect(screen.findByText("Event count")).resolves.toBeDefined();
    expect(screen.getByText("Name")).toBeDefined();
    expect(screen.queryByText("First event")).toBeNull();

    fireEvent.click(screen.getByText("Event count"));

    expect(onSortChange).toHaveBeenCalledWith([
      { direction: "asc", key: "tag", tag: "tag:type" },
      { direction: "asc", key: "count" },
    ]);
  });

  it("keeps only a sort from its ellipsis menu", async () => {
    const { onSortChange } = renderStrip([NAME_ASC, COUNT_DESC]);

    fireEvent.click(
      screen.getByRole("button", { name: "Event count options" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Only" }));

    expect(onSortChange).toHaveBeenLastCalledWith([COUNT_DESC]);
  });

  describe("folding", () => {
    const TWO = [NAME_ASC, COUNT_DESC];

    function renderFolded(
      isFolded: boolean,
      sort?: readonly GroupSort[],
    ): StripFold {
      const fold: StripFold = {
        isFolded,
        onFold: vi.fn<() => void>(),
        onUnfold: vi.fn<() => void>(),
      };

      renderWithCatalog(
        <SortStrip
          facets={FACETS}
          fold={fold}
          layout="timeline"
          onSortChange={() => {}}
          sort={sort}
        />,
      );

      return fold;
    }

    it("shows the Sort button and a count of its chips, and unfolds when it is pressed", () => {
      const fold = renderFolded(true, TWO);
      const strip = screen.getByRole("group", { name: "Sort" });

      expect(strip.querySelectorAll("button")).toHaveLength(2);
      expect(screen.queryByRole("button", { name: "Name options" })).toBeNull();

      const count = screen.getByRole("button", { name: /2 Facets/u });

      expect(count.title).toBe("Name, Event count");

      fireEvent.click(count);

      expect(fold.onUnfold).toHaveBeenCalledTimes(1);
    });

    it("counts the default Tags sort as one facet", () => {
      renderFolded(true);

      expect(screen.getByRole("button", { name: /1 Facet,/u }).title).toBe(
        "Tags",
      );
    });

    it("folds from a chip's menu while it is unfolded", async () => {
      const fold = renderFolded(false, TWO);

      fireEvent.click(screen.getByRole("button", { name: "Name options" }));
      fireEvent.click(await screen.findByRole("menuitem", { name: "Fold" }));

      expect(fold.onFold).toHaveBeenCalledTimes(1);
    });
  });
});
