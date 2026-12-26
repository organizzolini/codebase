import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { createElement } from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../testing/calendar/calendar-builders";
import { renderWithSearch } from "../../../../../testing/render-with-search";
import { QueryBar } from "../../query-bar";

import type { SortLevelInput } from "../../../../graphql/generated/operations";

const FACETS = [
  ...DERIVED_FACETS,
  facet({
    id: "type",
    name: "Type",
    section: "Kind",
    values: [facetValue({ count: 1, id: "type_aspect", name: "Aspect" })],
  }),
  facet({
    id: "body",
    isDefaultGroup: false,
    name: "Body",
    section: "Sky",
    values: [
      facetValue({
        count: 1,
        id: "body-mars",
        name: "Mars",
        section: "Planets",
      }),
    ],
  }),
];
const NAME: SortLevelInput = { field: "name", order: "ASCENDING" };
const COUNT: SortLevelInput = { field: "count", order: "DESCENDING" };

async function choose(facetName: string, action: string): Promise<void> {
  fireEvent.click(
    within(strip()).getByRole("button", { name: `${facetName} options` }),
  );
  fireEvent.click(await screen.findByRole("menuitem", { name: action }));
}

async function open(): Promise<void> {
  fireEvent.click(within(strip()).getByRole("button", { name: "Sort" }));
  await screen.findByRole("treeitem", { name: /Attribute order/u });
}

async function renderStrip(
  sort?: readonly SortLevelInput[],
  search: Readonly<Record<string, unknown>> = {},
  layout: "charts" | "table" | "timeline" = "timeline",
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(createElement(QueryBar, { facets: FACETS, layout }), {
    ...search,
    ...(sort === undefined ? {} : { sorting: { levels: sort } }),
  });
}

function strip(): HTMLElement {
  return screen.getByTestId("sort-strip");
}

/** The link's selection of these names: its columns and attributes apart from its metrics. */
function toSelecting(
  names?: readonly string[],
): undefined | { attributes: string[]; metrics?: string[] } {
  if (names === undefined) return undefined;

  const metrics = names.filter((name) => METRIC_NAMES.has(name));

  return {
    attributes: names.filter((name) => !METRIC_NAMES.has(name)),
    ...(metrics.length === 0 ? {} : { metrics }),
  };
}

const METRIC_NAMES = new Set([
  "events",
  "progressive-events",
  "total-duration",
  "unique-attributes",
  "unique-names",
]);

describe("query strips", () => {
  describe("sort strip", () => {
    // The list scrolls its active item into view, which jsdom cannot do.
    beforeAll(() => {
      globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
    });

    afterAll(() => {
      Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    });

    it("names a sort by a value the menu does not offer, with its field", async () => {
      await renderStrip(
        [
          { field: "type", order: "ASCENDING" },
          { field: "type_aspect", order: "ASCENDING" },
        ],
        {},
        "table",
      );

      const root = within(strip()).getByRole("button", {
        name: /^Sorted by Type,/u,
      });
      const attribute = within(strip()).getByRole("button", {
        name: /^Sorted by Aspect,/u,
      });

      expect(root.querySelector("svg")).not.toBeNull();
      expect(attribute.getAttribute("title")).toBe("Type / Aspect");
      expect(attribute.querySelector("svg")).not.toBeNull();
    });

    it("picks the first match on Enter in the search box", async () => {
      const { getSearch } = await renderStrip();

      await open();
      const box = screen.getByPlaceholderText("Sort by...");
      fireEvent.change(box, { target: { value: "name" } });
      fireEvent.keyDown(box, { key: "Enter" });

      await waitFor(() => {
        expect(getSearch().sorting?.levels).toStrictEqual([NAME]);
      });
    });

    it("draws the default Attribute order, which can be turned but not removed", async () => {
      const { getSearch } = await renderStrip();

      fireEvent.click(
        within(strip()).getByRole("button", {
          name: "Attribute order options",
        }),
      );
      const remove = screen.queryByRole("menuitem", { name: "Remove" });

      expect(remove?.getAttribute("aria-disabled") ?? "true").toBe("true");

      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Descending" }),
      );

      await waitFor(() => {
        expect(getSearch().sorting?.levels).toStrictEqual([
          { field: "group", order: "DESCENDING" },
        ]);
      });
    });

    it("keeps only a sort, and pressing its facet reverses nothing", async () => {
      const { getSearch } = await renderStrip([NAME, COUNT]);

      fireEvent.click(within(strip()).getByText("Count"));

      expect(getSearch().sorting?.levels).toStrictEqual([NAME, COUNT]);

      fireEvent.keyDown(document.activeElement ?? document.body, {
        key: "Escape",
      });
      await choose("Count", "Only");

      await waitFor(() => {
        expect(getSearch().sorting?.levels).toStrictEqual([COUNT]);
      });
    });

    it.each(["charts", "table"] as const)(
      "stands on the default Attribute order in the %s",
      async (layout) => {
        await renderStrip(undefined, {}, layout);

        expect(within(strip()).getByText("Attribute order")).toBeDefined();
      },
    );

    it("reverses, moves and removes a sort, and the link follows", async () => {
      const { getSearch } = await renderStrip([NAME, COUNT]);
      const expectSort = async (sort: unknown): Promise<void> => {
        await waitFor(() => {
          expect(getSearch().sorting?.levels).toStrictEqual(sort);
        });
      };

      await choose("Name", "Descending");
      await expectSort([{ ...NAME, order: "DESCENDING" }, COUNT]);
      await choose("Name", "Ascending");
      await expectSort([NAME, COUNT]);
      await choose("Name", "Move right");
      await expectSort([COUNT, NAME]);
      await choose("Name", "Move left");
      await expectSort([NAME, COUNT]);
      await choose("Name", "Remove");
      await expectSort([COUNT]);
      await choose("Count", "Remove");
      await waitFor(() => {
        expect(getSearch().sorting?.levels).toBeUndefined();
      });

      expect(expect.getState().assertionCalls).toBeGreaterThan(5);
    });

    it("names an attribute sort after its field, and adds a ticked sort after it", async () => {
      const type: SortLevelInput = { field: "type", order: "ASCENDING" };
      const { getSearch } = await renderStrip([type]);

      expect(within(strip()).getByText("Type")).toBeDefined();

      await open();
      fireEvent.click(await screen.findByRole("treeitem", { name: /Count/u }));

      await waitFor(() => {
        expect(getSearch().sorting?.levels).toStrictEqual([
          type,
          { field: "count", order: "ASCENDING" },
        ]);
      });
    });

    it("replaces the standing Attribute order with a ticked sort", async () => {
      const { getSearch } = await renderStrip();

      await open();
      fireEvent.click(await screen.findByRole("treeitem", { name: /Name/u }));

      await waitFor(() => {
        expect(getSearch().sorting?.levels).toStrictEqual([NAME]);
      });
    });

    it("offers the charts the name and each metric measured, and reverses one", async () => {
      const events: SortLevelInput = { field: "events", order: "ASCENDING" };
      const { getSearch } = await renderStrip(
        [events],
        {
          layout: "charts",
          selecting: toSelecting(["events", "progressive-events"]),
        },
        "charts",
      );

      await open();

      await expect(
        screen.findByRole("treeitem", { name: /Progressive events/u }),
      ).resolves.toBeDefined();
      expect(screen.queryByRole("treeitem", { name: /Count/u })).toBeNull();

      fireEvent.keyDown(
        screen.getByRole("treeitem", { name: /Attribute order/u }),
        {
          key: "Escape",
        },
      );
      await choose("Events", "Descending");

      await waitFor(() => {
        expect(getSearch().sorting?.levels).toStrictEqual([
          { field: "events", order: "DESCENDING" },
        ]);
      });
    });

    it("lists the fields under their headings, with no values and no ellipsis menu", async () => {
      const { getSearch } = await renderStrip([COUNT]);

      await open();

      expect(screen.getByRole("treeitem", { name: /^Sky/u })).toBeDefined();
      expect(screen.queryByRole("treeitem", { name: /^Mars/u })).toBeNull();
      expect(
        within(screen.getByRole("tree")).queryAllByRole("button", {
          name: / options$/u,
        }),
      ).toHaveLength(0);

      fireEvent.click(screen.getByRole("treeitem", { name: /^Body/u }));

      await waitFor(() => {
        expect(getSearch().sorting?.levels).toStrictEqual([
          COUNT,
          { field: "body", order: "ASCENDING" },
        ]);
      });
    });
  });

  describe("filter and group strips", () => {
    beforeAll(() => {
      globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
    });

    afterAll(() => {
      Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    });

    it.each(["Filter", "Group"])(
      "lists the %s menu's headings, fields and values with no ellipsis menu",
      async (title) => {
        await renderStrip();

        fireEvent.click(
          within(screen.getByTestId(`${title.toLowerCase()}-strip`)).getByRole(
            "button",
            { name: title },
          ),
        );
        fireEvent.change(await screen.findByRole("combobox"), {
          target: { value: "mars" },
        });

        const tree = screen.getByRole("tree");

        expect(
          within(tree).getByRole("treeitem", { name: /^Mars/u }),
        ).toBeDefined();
        expect(
          within(tree).queryAllByRole("button", { name: / options$/u }),
        ).toHaveLength(0);
      },
    );
  });

  describe("group strip", () => {
    async function renderGroup(): ReturnType<typeof renderWithSearch> {
      return renderWithSearch(
        createElement(QueryBar, { facets: FACETS, layout: "table" }),
      );
    }

    function groupStrip(): HTMLElement {
      return screen.getByTestId("group-strip");
    }

    it("cannot remove the default grouping, so some grouping always stays", async () => {
      const { getSearch } = await renderGroup();

      fireEvent.click(
        within(groupStrip()).getByRole("button", { name: "Type options" }),
      );

      const remove = screen.queryByRole("menuitem", { name: "Remove" });

      expect(remove?.getAttribute("aria-disabled") ?? "true").toBe("true");
      expect(getSearch().grouping?.levels).toBeUndefined();
    });

    it("replaces the default grouping when a field is picked", async () => {
      const { getSearch } = await renderGroup();

      fireEvent.click(
        within(groupStrip()).getByRole("button", { name: "Group" }),
      );
      fireEvent.click(
        within(
          await screen.findByRole("treeitem", { name: /^Body/u }),
        ).getByTestId("query-option-box"),
      );

      await waitFor(() => {
        expect(getSearch().grouping?.levels).toStrictEqual(["body"]);
      });
    });
  });

  describe("select strip", () => {
    beforeAll(() => {
      globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
    });

    afterAll(() => {
      Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    });

    async function renderSelect(
      select?: readonly string[],
      layout: "charts" | "table" | "timeline" | "totals" = "table",
      search: Readonly<Record<string, unknown>> = {},
    ): ReturnType<typeof renderWithSearch> {
      return renderWithSearch(
        createElement(QueryBar, { facets: FACETS, layout }),
        {
          ...search,
          selecting: toSelecting(select),
        },
      );
    }

    function selectStrip(): HTMLElement {
      return screen.getByTestId("select-strip");
    }

    function facetNames(): (null | string)[] {
      return [...selectStrip().querySelectorAll("[data-slot=query-facet]")].map(
        (drawn) => drawn.textContent,
      );
    }

    async function act(facetName: string, action: string): Promise<void> {
      fireEvent.click(
        within(selectStrip()).getByRole("button", {
          name: facetName,
        }),
      );
      fireEvent.click(await screen.findByRole("menuitem", { name: action }));
    }

    function getRow(name: RegExp): HTMLElement {
      return screen.getByRole("treeitem", { name });
    }

    async function openMenu(): Promise<void> {
      fireEvent.click(
        within(selectStrip()).getByRole("button", { name: "Select" }),
      );
      await screen.findAllByRole("treeitem");
    }

    it("is drawn only where there is something to select", async () => {
      await renderSelect(undefined, "timeline");

      expect(screen.queryByTestId("select-strip")).toBeNull();
    });

    it("shows the default columns, each with its glyph, and a value with its field", async () => {
      await renderSelect();

      expect(facetNames()).toStrictEqual(["Name", "Start", "End"]);

      for (const drawn of selectStrip().querySelectorAll(
        "[data-slot=query-facet]",
      )) {
        expect(drawn.querySelector("svg")).not.toBeNull();
      }

      cleanup();
      await renderSelect(["body-mars"]);

      expect(within(selectStrip()).getByTitle("Body / Mars")).toBeDefined();
    });

    it("moves, keeps only and removes a column, dropping the sort it takes away", async () => {
      const { getSearch } = await renderSelect(["name", "start"], "table", {
        sorting: { levels: [{ field: "start", order: "ASCENDING" }] },
      });
      const expectSelect = async (
        select?: readonly string[],
      ): Promise<void> => {
        await waitFor(() => {
          expect(getSearch().selecting).toStrictEqual(toSelecting(select));
        });
      };

      await act("Name", "Move right");
      await expectSelect(["start", "name"]);
      await act("Name", "Move left");
      await expectSelect(["name", "start"]);
      await act("Name", "Only");
      await expectSelect(["name"]);

      expect(getSearch().sorting?.levels).toBeUndefined();

      await act("Name", "Remove");
      await expectSelect(undefined);
    });

    it("lists the columns with their notes, and ticks one after the others", async () => {
      const { getSearch } = await renderSelect(["name"]);

      await openMenu();

      expect(screen.getByText("The event's name.")).toBeDefined();

      fireEvent.click(screen.getByRole("treeitem", { name: /Duration/u }));

      await waitFor(() => {
        expect(getSearch().selecting).toStrictEqual(
          toSelecting(["name", "duration"]),
        );
      });
    });

    it("offers the charts each metric under its unit and no date, and writes the duration metric in full", async () => {
      const { getSearch } = await renderSelect(["events"], "charts");

      await openMenu();

      expect(screen.queryByRole("treeitem", { name: /^Metrics/u })).toBeNull();
      expect(getRow(/^Counts/u)).toBeDefined();
      expect(screen.queryByText("Times")).toBeNull();
      expect(screen.queryByText("First start")).toBeNull();

      fireEvent.click(
        screen.getByRole("treeitem", { name: /^Duration(?!s)/u }),
      );

      await waitFor(() => {
        expect(getSearch().selecting).toStrictEqual(
          toSelecting(["events", "total-duration"]),
        );
      });

      expect(facetNames()).toStrictEqual(["Events", "Duration"]);
    });

    it("ticks every metric of a unit from its box, and clears them, leaving the others", async () => {
      const { getSearch } = await renderSelect(
        ["events", "total-duration"],
        "totals",
      );

      await openMenu();

      expect(getRow(/^Counts/u).getAttribute("aria-checked")).toBe("mixed");

      fireEvent.click(
        within(getRow(/^Counts/u)).getByTestId("query-option-box"),
      );

      await waitFor(() => {
        expect(getRow(/^Counts/u).getAttribute("aria-checked")).toBe("true");
      });

      expect(getSearch().selecting?.metrics?.slice(0, 2)).toStrictEqual([
        "events",
        "total-duration",
      ]);
      expect(getSearch().selecting?.metrics).toStrictEqual(
        expect.arrayContaining(["unique-names", "unique-attributes"]),
      );

      fireEvent.click(
        within(getRow(/^Counts/u)).getByTestId("query-option-box"),
      );

      await waitFor(() => {
        expect(getSearch().selecting).toStrictEqual(
          toSelecting(["total-duration"]),
        );
      });

      // The only metric left stays, whatever clears its unit.
      expect(getRow(/^Durations/u).getAttribute("aria-checked")).toBe("mixed");
    });

    it("moves and keeps only a metric, and cannot remove the last", async () => {
      const { getSearch } = await renderSelect(
        ["events", "progressive-events"],
        "totals",
      );
      const expectSelect = async (
        select?: readonly string[],
      ): Promise<void> => {
        await waitFor(() => {
          expect(getSearch().selecting).toStrictEqual(toSelecting(select));
        });
      };

      await act("Events", "Move right");
      await expectSelect(["progressive-events", "events"]);
      await act("Events", "Move left");
      await expectSelect(["events", "progressive-events"]);
      await act("Events", "Only");
      await expectSelect(["events"]);

      fireEvent.click(
        within(selectStrip()).getByRole("button", { name: "Events" }),
      );
      const remove = await screen.findByRole("menuitem", { name: "Remove" });

      expect(remove.getAttribute("aria-disabled")).toBe("true");
    });

    it("lists the columns, then the fields under their headings, open from the start", async () => {
      await renderSelect(["name"]);
      await openMenu();

      expect(screen.queryByRole("treeitem", { name: /^Fields/u })).toBeNull();
      expect(screen.queryByRole("treeitem", { name: /^Metrics/u })).toBeNull();
      expect(getRow(/^Kind/u).getAttribute("aria-expanded")).toBe("true");
      expect(getRow(/^Name/u).getAttribute("aria-level")).toBe("1");
      expect(getRow(/^Type/u).getAttribute("aria-level")).toBe("2");
    });

    it("shows columns and attributes mixed in the link's order, and moves across them", async () => {
      const { getSearch } = await renderSelect(["name", "body", "end"]);

      expect(facetNames()).toStrictEqual(["Name", "Body", "End"]);

      await act("Name", "Move right");

      await waitFor(() => {
        expect(getSearch().selecting).toStrictEqual(
          toSelecting(["body", "name", "end"]),
        );
      });

      expect(facetNames()).toStrictEqual(["Body", "Name", "End"]);
    });

    it("replaces one facet from its menu, the others keeping their places", async () => {
      const { getSearch } = await renderSelect(["name", "body"]);

      fireEvent.click(
        within(selectStrip()).getByRole("button", { name: "Name" }),
      );
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Replace…" }),
      );
      fireEvent.click(await screen.findByRole("treeitem", { name: /^Start/u }));

      await waitFor(() => {
        expect(getSearch().selecting).toStrictEqual(
          toSelecting(["start", "body"]),
        );
      });
    });

    it("removes a metric, keeping the table's columns", async () => {
      const { getSearch } = await renderSelect(
        ["name", "events", "progressive-events"],
        "totals",
      );

      await act("Events", "Remove");

      await waitFor(() => {
        expect(getSearch().selecting).toStrictEqual(
          toSelecting(["name", "progressive-events"]),
        );
      });
    });

    it("leaves the sort menu without the columns", async () => {
      await renderSelect();
      await open();

      expect(screen.queryByRole("treeitem", { name: /^Fields/u })).toBeNull();
    });
  });
});
