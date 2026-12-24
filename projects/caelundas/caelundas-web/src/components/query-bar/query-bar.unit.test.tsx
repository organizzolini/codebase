import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { facet, facetValue } from "../../../testing/calendar/calendar-builders";
import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../testing/render-with-search";

import { QueryBar } from "./query-bar";

import type { QueryBarProperties } from "./query-bar";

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

function listGroups(): string[] {
  return screen
    .getAllByRole("group")
    .flatMap((group) => group.getAttribute("aria-label") ?? []);
}

async function openDisplay(): Promise<void> {
  fireEvent.click(
    within(screen.getByTestId("display-strip")).getByRole("button", {
      name: "Display",
    }),
  );
  await screen.findByRole("tree");
}

async function renderBar(
  properties: Partial<QueryBarProperties> = {},
  search: Readonly<Record<string, unknown>> = {},
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(
    <QueryBar
      facets={FACETS}
      layout="timeline"
      {...properties}
    />,
    search,
  );
}

async function renderFolded(
  fold: string[],
): ReturnType<typeof renderWithSearch> {
  return renderBar({ layout: "table" }, { filter: [], fold });
}

function row(name: RegExp): HTMLElement {
  return screen.getByRole("treeitem", { name });
}

describe(QueryBar, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <QueryBar
        className="query-bar"
        facets={FACETS}
        layout="timeline"
      />,
      {
        wrapper,
      },
    );

    expect(screen.getByTestId("query-bar").className).toBe("query-bar");
  });

  it("draws Layout, Display, View, Group, Sort, then Filter in the timeline", async () => {
    await renderBar();

    expect(listGroups()).toStrictEqual([
      "Layout",
      "Display",
      "View",
      "Group",
      "Sort",
      "Filter",
    ]);
  });

  it("draws Group in every view, the month's only coloring events", async () => {
    await renderBar({ layout: "calendar-week" });

    expect(screen.queryByRole("group", { name: "Group" })).not.toBeNull();
  });

  it("draws Select, for the table's columns, in the table only", async () => {
    await renderBar({ layout: "table" });

    expect(screen.getByTestId("select-strip")).toBeDefined();
  });

  it("draws Layout, Display, View, Filter, and Skyfield strips in the skyfield layout", async () => {
    await renderBar({ layout: "skyfield" });

    expect(listGroups()).toStrictEqual([
      "Layout",
      "Display",
      "View",
      "Filter",
      "Altitude",
      "Longitude",
      "Zoom",
      "Focus",
      "Play",
    ]);
  });

  it.each(["charts", "totals"] as const)(
    "draws Select, Group, Sort and Filter, but no Page, in the %s",
    async (layout) => {
      await renderBar({ layout }, { select: ["events", "progressive-events"] });

      expect(listGroups()).toStrictEqual([
        "Layout",
        "Display",
        "View",
        "Select",
        "Group",
        "Sort",
        "Filter",
      ]);
      expect(screen.getByText("Progressive events")).toBeDefined();
    },
  );

  it("writes a change of the metrics to the link", async () => {
    const { getSearch } = await renderBar(
      { layout: "charts" },
      { select: ["events", "progressive-events"] },
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Progressive events options" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(getSearch().select).toStrictEqual(["events"]);
    });
  });

  it("draws Layout, Display, View, then the rest, in that order", async () => {
    await renderBar({
      layout: "table",
      page: { count: 2, page: 1, size: 100, total: 150 },
    });

    const names = listGroups();

    expect(names.slice(0, 3)).toStrictEqual(["Layout", "Display", "View"]);
    expect(names.indexOf("Page")).toBe(3);
  });

  it("draws Page after View and before Select, in the table only", async () => {
    await renderBar({
      layout: "table",
      page: { count: 2, page: 1, size: 100, total: 150 },
    });

    // The shared Page strip groups its arrows apart.
    expect(listGroups()).toStrictEqual([
      "Layout",
      "Display",
      "View",
      "Page",
      "Page pager",
      "Select",
      "Group",
      "Sort",
      "Filter",
    ]);
  });

  it("words the sort menu's search, and opens its tag order and Metrics", async () => {
    await renderBar({ layout: "table" });

    fireEvent.click(
      within(screen.getByTestId("sort-strip")).getByRole("button", {
        name: "Sort",
      }),
    );

    await expect(
      screen.findByPlaceholderText("Sort by..."),
    ).resolves.toBeDefined();
    expect(
      screen
        .getByRole("treeitem", { name: /^Metrics/u })
        .getAttribute("aria-expanded"),
    ).toBe("true");
  });

  describe("display", () => {
    it("draws a facet per ticked display, colors on by default", async () => {
      await renderBar({ layout: "table" });

      expect(screen.getByRole("group", { name: "Display" }).textContent).toBe(
        "DisplayColors",
      );
    });

    it("lists Emojis, Colors and Skyfield, then the all-day states on a calendar", async () => {
      await renderBar({ layout: "calendar-week" });
      await openDisplay();

      expect(row(/^Emojis/u)).toBeDefined();
      expect(row(/^Colors/u)).toBeDefined();
      expect(row(/^All-day icons/u)).toBeDefined();
      expect(row(/^All-day cards/u)).toBeDefined();
      expect(row(/^Skyfield/u)).toBeDefined();
      expect(
        screen.queryByRole("treeitem", { name: /Compare to previous/u }),
      ).toBeNull();
    });

    it("ticks the emojis and clears the colors, in the link", async () => {
      const { getSearch } = await renderBar({ layout: "table" });

      await openDisplay();
      fireEvent.click(row(/^Emojis/u));

      await waitFor(() => {
        expect(getSearch().display).toStrictEqual(["colors", "emojis"]);
      });

      fireEvent.click(row(/^Colors/u));

      await waitFor(() => {
        expect(getSearch().display).toStrictEqual(["emojis"]);
      });
    });

    it("writes a skyfield row's tick to its own key, not the display", async () => {
      const { getSearch } = await renderBar({ layout: "skyfield" });

      await openDisplay();
      fireEvent.click(within(row(/^Stars/u)).getByTestId("query-option-box"));

      await waitFor(() => {
        expect(getSearch()["skyfield.stars"]).toBe(false);
      });

      expect(getSearch().display).toBeUndefined();
    });

    it("opens the Skyfield to its opacity slider, color pickers and figure boxes", async () => {
      await renderBar({ layout: "table" });
      await openDisplay();
      fireEvent.click(row(/^Skyfield/u));

      const opacity = await screen.findByRole("treeitem", { name: /Opacity/u });

      expect(
        within(opacity)
          .getByRole("slider", { hidden: true })
          .getAttribute("step"),
      ).toBe("0.05");

      fireEvent.click(row(/^Background/u));

      expect(
        within(
          await screen.findByRole("treeitem", { name: /Skyfield top color/u }),
        ).getByTestId("query-option-color"),
      ).toBeDefined();
    });

    it("offers the comparison on a metric layout, disabled while grouped by dates", async () => {
      await renderBar(
        { layout: "charts" },
        { group: [["month"]], layout: "charts" },
      );
      await openDisplay();

      const compare = row(/^Compare to previous period/u);

      expect(compare.getAttribute("aria-disabled")).toBe("true");
      expect(compare.textContent).toContain(
        "Not available while grouped by dates",
      );
    });

    it("folds where the link says, beside the other strips", async () => {
      await renderBar({ layout: "table" }, { fold: ["display"] });

      expect(
        within(screen.getByTestId("display-strip")).getByRole("button", {
          name: /1 facet,/u,
        }),
      ).toBeDefined();
    });
  });

  describe("folding", () => {
    it("folds the strips the link names, and no others", async () => {
      await renderFolded(["select", "sort"]);

      expect(
        within(screen.getByTestId("select-strip")).getAllByRole("button"),
      ).toHaveLength(2);
      expect(
        within(screen.getByTestId("sort-strip")).getByRole("button", {
          name: /1 facet,/u,
        }),
      ).toBeDefined();
      expect(
        within(screen.getByTestId("group-strip")).queryByTestId(
          "strip-fold-button",
        ),
      ).toBeNull();
    });

    it("writes a strip folded from a facet's menu beside the ones already folded", async () => {
      const { getSearch } = await renderFolded(["select"]);

      fireEvent.click(
        within(screen.getByTestId("sort-strip")).getByRole("button", {
          name: "Tag order options",
        }),
      );
      fireEvent.click(await screen.findByRole("menuitem", { name: "Fold" }));

      await waitFor(() => {
        expect(getSearch().fold).toStrictEqual(["select", "sort"]);
      });
    });

    it("writes the link without a strip once it is unfolded, and drops it when none is left", async () => {
      const { getSearch } = await renderFolded(["select"]);

      fireEvent.click(screen.getByRole("button", { name: /3 facets,/u }));

      await waitFor(() => {
        expect(getSearch().fold).toBeUndefined();
      });
    });
  });
});

describe("the Filter strip's date range", () => {
  const navigation = {
    next: vi.fn<() => void>(),
    prev: vi.fn<() => void>(),
    title: "2026-03-01 – 2026-03-31",
    today: vi.fn<() => void>(),
  };
  const picker = {
    onApply: vi.fn<() => void>(),
    range: { from: "2026-03-01", to: "2026-03-31" },
    timeZone: "UTC",
  };

  function getButton(name: string): HTMLElement | null {
    return within(screen.getByTestId("filter-strip")).queryByRole("button", {
      name,
    });
  }

  function press(name: string): void {
    const button = getButton(name);

    expect(button).not.toBeNull();
    fireEvent.click(button ?? document.body);
  }

  it("moves by one period from the arrows and jumps to today", async () => {
    await renderBar({ date: { navigation, picker } });

    press("Previous");
    press("Next");
    press("Today");

    expect(navigation.prev).toHaveBeenCalledOnce();
    expect(navigation.next).toHaveBeenCalledOnce();
    expect(navigation.today).toHaveBeenCalledOnce();
  });

  it("hides Today while the days shown include today", async () => {
    await renderBar({
      date: { navigation: { ...navigation, isToday: true }, picker },
    });

    expect(getButton("Today")).toBeNull();
  });

  it("opens the date picker from the range, and nothing without a picker", async () => {
    await renderBar({ date: { navigation, picker } });

    press(navigation.title);

    await expect(screen.findByRole("dialog")).resolves.toBeDefined();

    cleanup();
    await renderBar({ date: { navigation } });
    press(navigation.title);

    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
