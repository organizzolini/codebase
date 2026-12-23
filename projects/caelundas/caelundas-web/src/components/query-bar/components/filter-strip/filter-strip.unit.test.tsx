import { fireEvent, render, screen } from "@testing-library/react";
import { afterAll, describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../testing/calendar/calendar-builders";
import { fieldRule, filterGroup } from "../../../../../testing/event-filters";
import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../testing/render-with-search";

import { FilterStrip } from "./filter-strip";

import type { StripFold } from "../query-strip/query-strip.types";

describe(FilterStrip, () => {
  // One test stands in for the `scrollIntoView` jsdom lacks.
  afterAll(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  });

  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();
    render(
      <FilterStrip
        className="filter-strip"
        facets={[]}
        layout="calendar-month"
      />,
      { wrapper },
    );
    await screen.findByTestId("filter-strip");

    expect(screen.getByTestId("filter-strip").className).toBe("filter-strip");
  });

  it("has no Clear button and shows no count on Filter", async () => {
    await renderWithSearch(
      <FilterStrip
        facets={[]}
        layout="calendar-month"
      />,
    );

    const group = screen.getByRole("group", { name: "Filter" });
    const filter = screen.getByRole("button", { name: "Filter" });

    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    expect(group.contains(filter)).toBe(true);
    expect(filter.textContent).toBe("Filter");
    expect(filter.className).not.toContain("rounded-r-none");
  });

  it("keeps Filter in a head that closes its own line", async () => {
    await renderWithSearch(
      <FilterStrip
        facets={[]}
        layout="calendar-month"
      />,
    );

    const head = document
      .querySelector("[data-strip-trigger]")
      ?.closest<HTMLElement>("[data-strip-item]");

    expect(head).not.toBeNull();
    expect(head?.dataset["lineEnd"]).toBe("");
  });

  describe("views", () => {
    const VIEW = {
      description: "Every ingress.",
      filter: {
        combinator: "and" as const,
        id: "planet-sign-events-0",
        rules: [
          {
            id: "planet-sign-events-0-0",
            operator: "is_any_of",
            path: ["tag:tag-aspect"],
            type: "rule" as const,
            value: ["tag-ingress"],
          },
        ],
        type: "group" as const,
      },
      id: "planet-sign-events",
      name: "Planet-sign events",
    };

    it("clears the filter facets when the link's filter is dropped", async () => {
      const { setSearch } = await renderWithSearch(
        <FilterStrip
          facets={[]}
          layout="calendar-month"
        />,
        {
          filter: VIEW.filter,
        },
      );

      await setSearch({});

      expect(screen.getByRole("button", { name: "Filter" }).textContent).toBe(
        "Filter",
      );
    });
  });

  describe("a value menu", () => {
    it("stays mounted across a tick, keeping its search text", async () => {
      await renderWithSearch(
        <FilterStrip
          facets={[
            facet({
              id: "tag-sign",
              name: "Sign",
              values: [
                facetValue({
                  count: 3,
                  depth: 1,
                  id: "tag-aries",
                  name: "Aries",
                  names: ["Aries"],
                  path: "aries",
                }),
                facetValue({
                  count: 2,
                  depth: 1,
                  id: "tag-taurus",
                  name: "Taurus",
                  names: ["Taurus"],
                  path: "taurus",
                }),
              ],
            }),
          ]}
          layout="calendar-month"
        />,
        {
          filter: filterGroup(
            "and",
            fieldRule("tag:tag-sign", "is_any_of", ["tag-aries"]),
          ),
        },
      );

      fireEvent.click(await screen.findByRole("button", { name: "Aries" }));

      const search = await screen.findByPlaceholderText("Search signs...");

      fireEvent.change(search, { target: { value: "a" } });
      fireEvent.click(
        await screen.findByRole("treeitem", { name: /^Taurus/u }),
      );
      await screen.findByRole("button", { name: "2 selected" });

      expect(screen.getByPlaceholderText("Search signs...")).toBe(search);
      expect(search.isConnected).toBe(true);
      expect((search as HTMLInputElement).value).toBe("a");
    });
  });

  describe("folding", () => {
    const DATE = {
      navigation: {
        next: () => {},
        prev: () => {},
        title: "2026-03-01 – 2026-03-31",
        today: () => {},
      },
    };
    const FACETS = [
      facet({
        id: "tag-aspect",
        name: "Type",
        values: [
          facetValue({
            count: 3,
            depth: 1,
            id: "tag-ingress",
            name: "Ingress",
            names: ["Ingress"],
            path: "ingress",
          }),
        ],
      }),
    ];
    const QUERY = filterGroup(
      "and",
      fieldRule("tag:tag-aspect", "is_any_of", ["tag-ingress"]),
      fieldRule("weekday", "is_any_of", [1]),
      fieldRule("date", "between", ["2026-03-01", "2026-03-31"]),
    );

    async function renderFolded(isFolded: boolean): Promise<StripFold> {
      const fold: StripFold = {
        isFolded,
        onFold: vi.fn<() => void>(),
        onUnfold: vi.fn<() => void>(),
      };

      await renderWithSearch(
        <FilterStrip
          date={DATE}
          facets={FACETS}
          fold={fold}
          layout="calendar-month"
        />,
        { filter: QUERY },
      );

      return fold;
    }

    it("keeps the date range drawn while folded, with no ellipsis to fold or remove it", async () => {
      await renderFolded(true);

      expect(
        screen.getByRole("button", { name: "2026-03-01 – 2026-03-31" }),
      ).toBeDefined();
      expect(screen.getByRole("button", { name: "Previous" })).toBeDefined();
      expect(screen.getByRole("button", { name: "Next" })).toBeDefined();
      expect(
        screen.queryByRole("button", { name: /^Date options/u }),
      ).toBeNull();
    });

    it("shows the Filter button and a count of the facets it hides", async () => {
      const fold = await renderFolded(true);
      const count = screen.getByRole("button", { name: /2 Facets/u });

      expect(count.title).toBe("Type, Weekday");
      expect(
        screen.queryByRole("button", { name: /^Type options/u }),
      ).toBeNull();

      fireEvent.click(count);

      expect(fold.onUnfold).toHaveBeenCalledTimes(1);
    });

    it("draws every facet and no count while unfolded, and folds from a facet's menu", async () => {
      const fold = await renderFolded(false);

      expect(screen.queryByRole("button", { name: /Facets/u })).toBeNull();

      fireEvent.click(
        await screen.findByRole("button", { name: /^Type options/u }),
      );
      fireEvent.click(await screen.findByRole("menuitem", { name: "Fold" }));

      expect(fold.onFold).toHaveBeenCalledTimes(1);
    });

    it("offers no Fold without a fold", async () => {
      await renderWithSearch(
        <FilterStrip
          facets={FACETS}
          layout="calendar-month"
        />,
        {
          filter: QUERY,
        },
      );

      fireEvent.click(
        await screen.findByRole("button", { name: /^Type options/u }),
      );

      const fold = await screen.findByRole("menuitem", { name: "Fold" });

      expect(fold.dataset["disabled"]).toBeDefined();
    });
  });

  it("draws disambiguated API tag labels in the Filter menu while keeping plain labels as before", async () => {
    expect.hasAssertions();

    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();

    await renderWithSearch(
      <FilterStrip
        facets={[
          facet({
            id: "tag-aspect",
            name: "Aspect",
            values: [
              facetValue({
                count: 2,
                depth: 1,
                id: "tag-major",
                name: "Major",
                names: ["Major"],
                path: "major",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "tag-major-conjunction",
                name: "Major Conjunction",
                names: ["Major", "Conjunction"],
                path: "major_conjunction",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "tag-square",
                name: "Square",
                names: ["Major", "Square"],
                path: "major_square",
              }),
            ],
          }),
          facet({
            id: "tag-planetary",
            name: "Planetary",
            values: [
              facetValue({
                count: 1,
                depth: 1,
                id: "tag-synodic",
                name: "Synodic",
                names: ["Synodic"],
                path: "synodic",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "tag-synodic-conjunction",
                name: "Synodic Conjunction",
                names: ["Synodic", "Conjunction"],
                path: "synodic_conjunction",
              }),
            ],
          }),
        ]}
        layout="calendar-month"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    fireEvent.click(await screen.findByText("Aspect"));
    fireEvent.click(await screen.findByText("Major"));
    fireEvent.click(await screen.findByText("Planetary"));
    fireEvent.click(await screen.findByText("Synodic"));

    await expect(
      screen.findByRole("treeitem", { name: /^Major Conjunction/u }),
    ).resolves.toBeDefined();
    await expect(
      screen.findByRole("treeitem", { name: /^Synodic Conjunction/u }),
    ).resolves.toBeDefined();
    await expect(
      screen.findByRole("treeitem", { name: /^Square/u }),
    ).resolves.toBeDefined();
  });
});
