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
  attributeRow,
  DERIVED_ATTRIBUTE_ROWS,
  ROOT_ROW,
} from "../../../../../testing/calendar/calendar-builders";
import {
  openAttributeRow,
  openStripMenu,
  tickAttributeRow,
} from "../../../../../testing/calendar/calendar-page";
import { renderWithSearch } from "../../../../../testing/render-with-search";
import { toValuedAttributes } from "../../../calendar-frame/events-api.utilities";
import { QueryBar } from "../../query-bar";

import type { SortingFacetInput } from "../../../../graphql/generated/operations";

/** A value of an attribute. */
const value = (
  parent: string,
  slug: string,
  name: string,
): ReturnType<typeof attributeRow> =>
  attributeRow({
    isGroupable: false,
    isSelectable: false,
    isSortable: false,
    name,
    operators: [],
    parents: [{ order: 1, slug: parent }],
    slug,
    valueType: null,
  });

const ROWS = [
  ROOT_ROW,
  { ...ROOT_ROW, name: "Kind", slug: "root-kind" },
  { ...ROOT_ROW, name: "Sky", slug: "root-sky" },
  attributeRow({
    isGroupingDefault: true,
    name: "Type",
    parents: [{ order: 1, slug: "root-kind" }],
    slug: "type",
  }),
  attributeRow({
    name: "Body",
    parents: [{ order: 1, slug: "root-sky" }],
    slug: "body",
  }),
  ...DERIVED_ATTRIBUTE_ROWS,
  value("type", "type_aspect", "Aspect"),
  value("body", "body-mars", "Mars"),
];
const VALUED_ATTRIBUTES = toValuedAttributes(ROWS);
const NAME: SortingFacetInput = { field: "name", order: "ASCENDING" };
const COUNT: SortingFacetInput = { field: "count", order: "DESCENDING" };

async function choose(facetName: string, action: string): Promise<void> {
  fireEvent.click(
    within(strip()).getByRole("button", {
      name: new RegExp(`^Sorted by ${facetName},`, "u"),
    }),
  );
  fireEvent.click(await screen.findByRole("menuitem", { name: action }));
}

async function open(): Promise<void> {
  await openStripMenu("Sort");
}

async function renderStrip(
  sort?: readonly SortingFacetInput[],
  search: Readonly<Record<string, unknown>> = {},
  layout: "charts" | "table" | "timeline" = "timeline",
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(
    createElement(QueryBar, {
      attributes: ROWS,
      layout,
      valuedAttributes: VALUED_ATTRIBUTES,
    }),
    {
      ...search,
      ...(sort === undefined ? {} : { sorting: { facets: sort } }),
    },
  );
}

function strip(): HTMLElement {
  return screen.getByRole("group", { name: "Sort" });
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

const COUNT_NAMES = [
  "days-with-events",
  "events",
  "perfective-events",
  "progressive-events",
  "unique-attributes",
  "unique-names",
];
const METRIC_NAMES = new Set([...COUNT_NAMES, "total-duration"]);

describe("query strips", () => {
  describe("sort strip", () => {
    // The list scrolls its active item into view, which jsdom cannot do.
    beforeAll(() => {
      globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
    });

    afterAll(() => {
      Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    });

    it("names a sort by a value the menu does not offer", async () => {
      await renderStrip(
        [
          { field: "type", order: "ASCENDING" },
          { field: "type_aspect", order: "ASCENDING" },
        ],
        {},
        "table",
      );

      for (const name of ["Type", "Aspect"]) {
        const facet = within(strip()).getByRole("button", {
          name: new RegExp(`^Sorted by ${name},`, "u"),
        });

        expect(facet.querySelector("svg")).not.toBeNull();
      }
    });

    it("picks the first match on Enter in the search box", async () => {
      const { getSearch } = await renderStrip();

      await open();
      const box = screen.getByRole("combobox");
      fireEvent.change(box, { target: { value: "name" } });
      fireEvent.keyDown(box, { key: "ArrowDown" });
      fireEvent.keyDown(box, { key: "Enter" });

      await waitFor(() => {
        expect(getSearch().sorting?.facets).toStrictEqual([NAME]);
      });
    });

    it("draws the default Attribute order, which can be turned but not removed", async () => {
      const { getSearch } = await renderStrip();

      await choose("Attribute order", "Descending");

      await waitFor(() => {
        expect(getSearch().sorting?.facets).toStrictEqual([
          { field: "group", order: "DESCENDING" },
        ]);
      });
    });

    it("keeps only a sort", async () => {
      const { getSearch } = await renderStrip([NAME, COUNT]);

      await choose("Count", "Only");

      await waitFor(() => {
        expect(getSearch().sorting?.facets).toStrictEqual([COUNT]);
      });
    });

    it.each(["charts", "table"] as const)(
      "stands on the default Attribute order in the %s",
      async (layout) => {
        await renderStrip(undefined, {}, layout);

        expect(
          within(strip()).getByRole("button", {
            name: /^Sorted by Attribute order,/u,
          }),
        ).toBeDefined();
      },
    );

    it.each([
      ["Descending", [NAME, COUNT], [{ ...NAME, order: "DESCENDING" }, COUNT]],
      ["Ascending", [{ ...NAME, order: "DESCENDING" }, COUNT], [NAME, COUNT]],
      ["Move right", [NAME, COUNT], [COUNT, NAME]],
      ["Move left", [COUNT, NAME], [NAME, COUNT]],
      ["Remove", [NAME, COUNT], [COUNT]],
      ["Remove", [NAME], undefined],
    ] satisfies [
      string,
      SortingFacetInput[],
      SortingFacetInput[] | undefined,
    ][])(
      "applies %s to a sort, and the link follows",
      async (action, before, after) => {
        const { getSearch } = await renderStrip(before);

        await choose("Name", action);

        await waitFor(() => {
          expect(getSearch().sorting?.facets).toStrictEqual(after);
        });
      },
    );

    it("names an attribute sort after its field, and adds a ticked sort after it", async () => {
      const type: SortingFacetInput = { field: "type", order: "ASCENDING" };
      const { getSearch } = await renderStrip([type]);

      await open();
      await openAttributeRow("sorting-results");
      await tickAttributeRow("count");

      await waitFor(() => {
        expect(getSearch().sorting?.facets).toStrictEqual([
          type,
          { field: "count", order: "ASCENDING" },
        ]);
      });
    });

    it("replaces the standing Attribute order with a ticked sort", async () => {
      const { getSearch } = await renderStrip();

      await open();
      await openAttributeRow("sorting-results");
      await tickAttributeRow("name");

      await waitFor(() => {
        expect(getSearch().sorting?.facets).toStrictEqual([NAME]);
      });
    });

    it("offers the charts the name and each metric measured, and reverses one", async () => {
      const events: SortingFacetInput = { field: "events", order: "ASCENDING" };
      const { getSearch } = await renderStrip(
        [events],
        {
          layout: "charts",
          selecting: toSelecting(["events", "progressive-events"]),
        },
        "charts",
      );

      await open();
      await openAttributeRow("sorting-results");

      await expect(
        screen.findByRole("treeitem", { name: /Progressive events/u }),
      ).resolves.toBeDefined();
      expect(screen.queryByRole("treeitem", { name: /^Count/u })).toBeNull();

      fireEvent.keyDown(document.activeElement ?? document.body, {
        key: "Escape",
      });
      await choose("Events", "Descending");

      await waitFor(() => {
        expect(getSearch().sorting?.facets).toStrictEqual([
          { field: "events", order: "DESCENDING" },
        ]);
      });
    });

    it("sorts by a root's attributes, and lists no value", async () => {
      const { getSearch } = await renderStrip([COUNT]);

      await open();
      await openAttributeRow("root-sky");

      expect(screen.queryByRole("treeitem", { name: /^Mars/u })).toBeNull();

      await tickAttributeRow("root-sky");

      await waitFor(() => {
        expect(getSearch().sorting?.facets).toStrictEqual([
          COUNT,
          { field: "root-sky", order: "ASCENDING" },
        ]);
      });

      expect(
        within(strip()).getByRole("button", {
          name: /^Sorted by Sky \(1\),/u,
        }),
      ).toBeDefined();
    });
  });

  describe("filter strip", () => {
    it("searches down to an attribute's values", async () => {
      await renderStrip();

      await openStripMenu("Filter");
      fireEvent.change(screen.getByRole("combobox", { name: "Search" }), {
        target: { value: "mars" },
      });

      expect(screen.getByRole("treeitem", { name: /^Mars/u })).toBeDefined();
    });
  });

  describe("group strip", () => {
    async function renderGroup(): ReturnType<typeof renderWithSearch> {
      return renderStrip(undefined, {}, "table");
    }

    function groupStrip(): HTMLElement {
      return screen.getByRole("group", { name: "Group" });
    }

    it("offers no Remove on the default grouping's only facet", async () => {
      await renderGroup();

      fireEvent.click(
        within(groupStrip()).getByRole("button", { name: "Type" }),
      );

      await expect(
        screen.findByRole("menuitem", { name: "Only" }),
      ).resolves.toBeDefined();
      expect(screen.queryByRole("menuitem", { name: "Remove" })).toBeNull();
    });

    it("replaces the default grouping when an attribute is picked", async () => {
      const { getSearch } = await renderGroup();

      await openStripMenu("Group");
      await openAttributeRow("root-sky");
      await tickAttributeRow("body");

      await waitFor(() => {
        expect(getSearch().grouping?.facets).toStrictEqual(["body"]);
      });
    });

    it("writes a root ticked over the default as the root alone", async () => {
      const { getSearch } = await renderGroup();

      await openStripMenu("Group");
      await tickAttributeRow("root-sky");

      await waitFor(() => {
        expect(getSearch().grouping?.facets).toStrictEqual(["root-sky"]);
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
        createElement(QueryBar, {
          attributes: ROWS,
          layout,
          valuedAttributes: VALUED_ATTRIBUTES,
        }),
        {
          ...search,
          selecting: toSelecting(select),
        },
      );
    }

    function selectStrip(): HTMLElement {
      return screen.getByRole("group", { name: "Select" });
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

      expect(screen.queryByRole("group", { name: "Select" })).toBeNull();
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

      expect(facetNames()).toStrictEqual(["Mars"]);
    });

    it.each([
      ["Move right", ["name", "start"], ["start", "name"]],
      ["Move left", ["start", "name"], ["name", "start"]],
      ["Remove", ["name"], undefined],
    ])("applies %s to a column", async (action, before, after) => {
      const { getSearch } = await renderSelect(before);

      await act("Name", action);

      await waitFor(() => {
        expect(getSearch().selecting).toStrictEqual(toSelecting(after));
      });
    });

    it("keeps only a column, dropping the sort it takes away", async () => {
      const { getSearch } = await renderSelect(["name", "start"], "table", {
        sorting: { facets: [{ field: "start", order: "ASCENDING" }] },
      });

      await act("Name", "Only");

      await waitFor(() => {
        expect(getSearch().selecting).toStrictEqual(toSelecting(["name"]));
      });

      expect(getSearch().sorting?.facets).toBeUndefined();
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

    it("ticks every metric of a unit from its box, after those selected", async () => {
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
    });

    it("clears every metric of a unit from its box, leaving the others", async () => {
      const { getSearch } = await renderSelect(
        [...COUNT_NAMES, "total-duration"],
        "totals",
      );

      await openMenu();

      expect(getRow(/^Counts/u).getAttribute("aria-checked")).toBe("true");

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

    it.each([
      [
        "Move right",
        ["events", "progressive-events"],
        ["progressive-events", "events"],
      ],
      [
        "Move left",
        ["progressive-events", "events"],
        ["events", "progressive-events"],
      ],
      ["Only", ["events", "progressive-events"], ["events"]],
    ])("applies %s to a metric", async (action, before, after) => {
      const { getSearch } = await renderSelect(before, "totals");

      await act("Events", action);

      await waitFor(() => {
        expect(getSearch().selecting).toStrictEqual(toSelecting(after));
      });
    });

    it("cannot remove the last metric", async () => {
      await renderSelect(["events"], "totals");

      fireEvent.click(
        within(selectStrip()).getByRole("button", { name: "Events" }),
      );
      const remove = await screen.findByRole("menuitem", { name: "Remove" });

      expect(remove.getAttribute("aria-disabled")).toBe("true");
    });

    it("lists the columns and attributes under their roots' names", async () => {
      await renderSelect(["name"]);
      await openMenu();
      fireEvent.click(getRow(/^Kind/u));

      expect(getRow(/^Name/u).getAttribute("aria-level")).toBe("2");
      expect(getRow(/^Type/u).getAttribute("aria-level")).toBe("2");
    });

    it("shows columns and attributes mixed in the link's order, and moves across them", async () => {
      const { getSearch } = await renderSelect(["name", "end", "body"]);

      expect(facetNames()).toStrictEqual(["Name", "End", "Body"]);

      await act("Name", "Move right");

      await waitFor(() => {
        expect(getSearch().selecting).toStrictEqual(
          toSelecting(["end", "name", "body"]),
        );
      });

      expect(facetNames()).toStrictEqual(["End", "Name", "Body"]);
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
