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
  facet,
  facetValue,
} from "../../../../../testing/calendar/calendar-builders";
import { renderWithSearch } from "../../../../../testing/render-with-search";
import { QueryBar } from "../../query-bar";

import type {
  FacetValueFieldsFragment,
  SortLevelInput,
} from "../../../../graphql/generated/operations";

// Aspect has two levels beneath it, so it can be sorted by its leaves.
const VALUES = [
  ["aspect", ["Aspect"], "aspect"],
  ["major", ["Aspect", "Major"], "aspect_major"],
  ["conjunction", ["Aspect", "Major", "Conjunction"], "aspect_major_x"],
  ["minor", ["Aspect", "Minor"], "aspect_minor"],
  ["semisextile", ["Aspect", "Minor", "Semisextile"], "aspect_minor_y"],
] as const;

const FACETS = [
  facet({
    id: "type",
    name: "Type",
    values: VALUES.map(([id, names, path]) =>
      facetValue({
        count: 1,
        depth: names.length,
        id,
        name: names.at(-1) ?? id,
        names: [...names],
        path,
      }),
    ),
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
  await screen.findByRole("treeitem", { name: /Tag order/u });
}

async function renderStrip(
  sort?: readonly SortLevelInput[],
  search: Readonly<Record<string, unknown>> = {},
  layout: "charts" | "table" | "timeline" = "timeline",
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(createElement(QueryBar, { facets: FACETS, layout }), {
    ...search,
    sort,
  });
}

function strip(): HTMLElement {
  return screen.getByTestId("sort-strip");
}

function toRootValue(id: string, name: string): FacetValueFieldsFragment {
  return facetValue({
    count: 1,
    depth: 1,
    id,
    name,
    names: [name],
    path: id,
  });
}

// Sort lists a tag that has tags beneath, so each Stellium has one.
function toStelliumValues(
  path: string,
  parent: string,
): FacetValueFieldsFragment[] {
  return [
    facetValue({
      count: 1,
      depth: 2,
      id: "stellium",
      name: "Stellium",
      names: [parent, "Stellium"],
      path,
    }),
    facetValue({
      count: 1,
      depth: 3,
      id: "triple",
      name: "Triple",
      names: [parent, "Stellium", "Triple"],
      path: `${path}_triple`,
    }),
  ];
}

describe("query strips", () => {
  describe("sort strip", () => {
    // The list scrolls its active item into view, which jsdom cannot do.
    beforeAll(() => {
      globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
    });

    afterAll(() => {
      Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    });

    it("names a sort by a tag the menu does not offer, with its path", async () => {
      await renderStrip(
        [
          { field: "type", order: "ASCENDING" },
          { field: "semisextile", order: "ASCENDING" },
        ],
        {},
        "table",
      );

      const root = within(strip()).getByRole("button", {
        name: /^Sorted by Type,/u,
      });
      const tag = within(strip()).getByRole("button", {
        name: /^Sorted by Semisextile,/u,
      });

      expect(root.querySelector("svg")).not.toBeNull();
      expect(tag.getAttribute("title")).toBe("Type › Semisextile");
      expect(tag.querySelector("svg")).not.toBeNull();
    });

    it("picks the first match on Enter in the search box", async () => {
      const { getSearch } = await renderStrip();

      await open();
      const box = screen.getByPlaceholderText("Sort by...");
      fireEvent.change(box, { target: { value: "name" } });
      fireEvent.keyDown(box, { key: "Enter" });

      await waitFor(() => {
        expect(getSearch().sort).toStrictEqual([NAME]);
      });
    });

    it("draws the default Tag order, which can be turned but not removed", async () => {
      const { getSearch } = await renderStrip();

      fireEvent.click(
        within(strip()).getByRole("button", { name: "Tag order options" }),
      );
      const remove = screen.queryByRole("menuitem", { name: "Remove" });

      expect(remove?.getAttribute("aria-disabled") ?? "true").toBe("true");

      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Descending" }),
      );

      await waitFor(() => {
        expect(getSearch().sort).toStrictEqual([
          { field: "group", order: "DESCENDING" },
        ]);
      });
    });

    it("keeps only a sort, and pressing its facet reverses nothing", async () => {
      const { getSearch } = await renderStrip([NAME, COUNT]);

      fireEvent.click(within(strip()).getByText("Count"));

      expect(getSearch().sort).toStrictEqual([NAME, COUNT]);

      fireEvent.keyDown(document.activeElement ?? document.body, {
        key: "Escape",
      });
      await choose("Count", "Only");

      await waitFor(() => {
        expect(getSearch().sort).toStrictEqual([COUNT]);
      });
    });

    it.each(["charts", "table"] as const)(
      "stands on the default Tag order in the %s",
      async (layout) => {
        await renderStrip(undefined, {}, layout);

        expect(within(strip()).getByText("Tag order")).toBeDefined();
      },
    );

    it("reverses, moves and removes a sort, and the link follows", async () => {
      const { getSearch } = await renderStrip([NAME, COUNT]);
      const expectSort = async (sort: unknown): Promise<void> => {
        await waitFor(() => {
          expect(getSearch().sort).toStrictEqual(sort);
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
        expect(getSearch().sort).toBeUndefined();
      });

      expect(expect.getState().assertionCalls).toBeGreaterThan(5);
    });

    it("names a tag sort after its tag, and adds a ticked sort after it", async () => {
      const aspect: SortLevelInput = { field: "aspect", order: "ASCENDING" };
      const { getSearch } = await renderStrip([aspect]);

      expect(within(strip()).getByText("Aspect")).toBeDefined();

      await open();
      fireEvent.click(await screen.findByRole("treeitem", { name: /Count/u }));

      await waitFor(() => {
        expect(getSearch().sort).toStrictEqual([
          aspect,
          { field: "count", order: "ASCENDING" },
        ]);
      });
    });

    it("replaces the standing Tag order with a ticked sort", async () => {
      const { getSearch } = await renderStrip();

      await open();
      fireEvent.click(await screen.findByRole("treeitem", { name: /Name/u }));

      await waitFor(() => {
        expect(getSearch().sort).toStrictEqual([NAME]);
      });
    });

    it("offers the charts the name and each metric measured, and reverses one", async () => {
      const events: SortLevelInput = { field: "events", order: "ASCENDING" };
      const { getSearch } = await renderStrip(
        [events],
        { layout: "charts", select: ["events", "progressive-events"] },
        "charts",
      );

      await open();

      await expect(
        screen.findByRole("treeitem", { name: /Progressive events/u }),
      ).resolves.toBeDefined();
      expect(screen.queryByRole("treeitem", { name: /Count/u })).toBeNull();

      fireEvent.keyDown(screen.getByRole("treeitem", { name: /Tag order/u }), {
        key: "Escape",
      });
      await choose("Events", "Descending");

      await waitFor(() => {
        expect(getSearch().sort).toStrictEqual([
          { field: "events", order: "DESCENDING" },
        ]);
      });
    });

    it("sorts by the leaves beneath a tag, after the sorts already on", async () => {
      const { getSearch } = await renderStrip([COUNT]);

      await open();
      for (const name of [/Tag order/u, /Type/u]) {
        fireEvent.keyDown(await screen.findByRole("treeitem", { name }), {
          key: "ArrowRight",
        });
      }

      fireEvent.click(
        await screen.findByRole("button", { name: "Aspect options" }),
      );
      fireEvent.click(
        await screen.findByRole("menuitemcheckbox", { name: /leaves/u }),
      );

      await waitFor(() => {
        expect(getSearch().sort).toStrictEqual([
          COUNT,
          { field: "major", order: "ASCENDING" },
          { field: "minor", order: "ASCENDING" },
        ]);
      });
    });

    it("lists a tag with several parents once, with one key", async () => {
      const errors = vi.spyOn(console, "error");
      const { getSearch } = await renderWithSearch(
        createElement(QueryBar, {
          facets: [
            facet({
              id: "type",
              name: "Type",
              values: [
                toRootValue("aspect", "Aspect"),
                ...toStelliumValues("aspect_stellium", "Aspect"),
                toRootValue("sign", "Sign"),
                ...toStelliumValues("sign_stellium", "Sign"),
              ],
            }),
          ],
          layout: "timeline",
        }),
      );

      await open();
      for (const name of [/Tag order/u, /Type/u, /Aspect/u, /Sign/u]) {
        fireEvent.keyDown(await screen.findByRole("treeitem", { name }), {
          key: "ArrowRight",
        });
      }
      const rows = screen.getAllByRole("treeitem", { name: /Stellium/u });

      // Sort lists each tag once, so no key can repeat.
      expect(rows).toHaveLength(1);

      fireEvent.click(within(rows[0] ?? document.body).getByText("Stellium"));

      await waitFor(() => {
        expect(getSearch().sort).toStrictEqual([
          { field: "stellium", order: "ASCENDING" },
        ]);
      });

      expect(
        within(strip()).getAllByRole("button", { name: "Stellium options" }),
      ).toHaveLength(1);
      expect(errors).not.toHaveBeenCalledWith(
        expect.stringContaining("same key"),
        expect.anything(),
        expect.anything(),
      );

      errors.mockRestore();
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
      "draws the %s menu's rows of a tag with several parents with no repeated key",
      async (title) => {
        const errors = vi.spyOn(console, "error");
        await renderWithSearch(
          createElement(QueryBar, {
            facets: [
              facet({
                id: "type",
                name: "Type",
                values: [
                  toRootValue("aspect", "Aspect"),
                  ...toStelliumValues("aspect_stellium", "Aspect"),
                  toRootValue("sign", "Sign"),
                  ...toStelliumValues("sign_stellium", "Sign"),
                ],
              }),
            ],
            layout: "timeline",
          }),
        );

        fireEvent.click(
          within(screen.getByTestId(`${title.toLowerCase()}-strip`)).getByRole(
            "button",
            { name: title },
          ),
        );
        for (const name of [/^Type/u, /^Aspect/u, /^Sign/u]) {
          const [row] = await screen.findAllByRole("treeitem", { name });

          fireEvent.keyDown(row ?? document.body, { key: "ArrowRight" });
        }

        await expect(
          screen.findAllByRole("treeitem", { name: /^Stellium/u }),
        ).resolves.not.toHaveLength(0);
        expect(errors).not.toHaveBeenCalledWith(
          expect.stringContaining("same key"),
          expect.anything(),
          expect.anything(),
        );

        errors.mockRestore();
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

    it("cannot remove the Tags facet, so some grouping always stays", async () => {
      const { getSearch } = await renderGroup();

      fireEvent.click(
        within(groupStrip()).getByRole("button", { name: "Tags options" }),
      );

      const remove = screen.queryByRole("menuitem", { name: "Remove" });

      expect(remove?.getAttribute("aria-disabled") ?? "true").toBe("true");
      expect(getSearch().group).toBeUndefined();
    });

    it("replaces the default grouping when a root is picked", async () => {
      const { getSearch } = await renderGroup();

      fireEvent.click(
        within(groupStrip()).getByRole("button", { name: "Group" }),
      );
      fireEvent.click(
        within(
          await screen.findByRole("treeitem", { name: /^Type/u }),
        ).getByTestId("query-option-box"),
      );

      await waitFor(() => {
        expect(getSearch().group).toStrictEqual([["type"]]);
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
        { ...search, select },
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
          name: `${facetName} options`,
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

    it("shows the default columns, each with its glyph, and a deep tag's path", async () => {
      await renderSelect();

      expect(facetNames()).toStrictEqual(["Name", "Start", "End"]);

      for (const drawn of selectStrip().querySelectorAll(
        "[data-slot=query-facet]",
      )) {
        expect(drawn.querySelector("svg")).not.toBeNull();
      }

      cleanup();
      await renderSelect(["major"]);

      expect(
        within(selectStrip()).getByTitle("Type › Aspect › Major"),
      ).toBeDefined();
    });

    it("moves, keeps only and removes a column, dropping the sort it takes away", async () => {
      const { getSearch } = await renderSelect(["name", "start"], "table", {
        sort: [{ field: "start", order: "ASCENDING" }],
      });
      const expectSelect = async (select: unknown): Promise<void> => {
        await waitFor(() => {
          expect(getSearch().select).toStrictEqual(select);
        });
      };

      await act("Name", "Move right");
      await expectSelect(["start", "name"]);
      await act("Name", "Move left");
      await expectSelect(["name", "start"]);
      await act("Name", "Only");
      await expectSelect(["name"]);

      expect(getSearch().sort).toBeUndefined();

      await act("Name", "Remove");
      await expectSelect(undefined);
    });

    it("lists the columns with their notes, and ticks one after the others", async () => {
      const { getSearch } = await renderSelect(["name"]);

      await openMenu();

      expect(screen.getByText("The event's name.")).toBeDefined();

      fireEvent.click(screen.getByRole("treeitem", { name: /Duration/u }));

      await waitFor(() => {
        expect(getSearch().select).toStrictEqual(["name", "duration"]);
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
        expect(getSearch().select).toStrictEqual(["events", "total-duration"]);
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

      expect(getSearch().select?.slice(0, 2)).toStrictEqual([
        "events",
        "total-duration",
      ]);
      expect(getSearch().select).toStrictEqual(
        expect.arrayContaining(["unique-names", "unique-tags"]),
      );

      fireEvent.click(
        within(getRow(/^Counts/u)).getByTestId("query-option-box"),
      );

      await waitFor(() => {
        expect(getSearch().select).toStrictEqual(["total-duration"]);
      });

      // The only metric left stays, whatever clears its unit.
      expect(getRow(/^Durations/u).getAttribute("aria-checked")).toBe("mixed");
    });

    it("moves and keeps only a metric, and cannot remove the last", async () => {
      const { getSearch } = await renderSelect(
        ["events", "progressive-events"],
        "totals",
      );
      const expectSelect = async (select: unknown): Promise<void> => {
        await waitFor(() => {
          expect(getSearch().select).toStrictEqual(select);
        });
      };

      await act("Events", "Move right");
      await expectSelect(["progressive-events", "events"]);
      await act("Events", "Move left");
      await expectSelect(["events", "progressive-events"]);
      await act("Events", "Only");
      await expectSelect(["events"]);

      fireEvent.click(
        within(selectStrip()).getByRole("button", { name: "Events options" }),
      );
      const remove = await screen.findByRole("menuitem", { name: "Remove" });

      expect(remove.getAttribute("aria-disabled")).toBe("true");
    });

    it("lists the columns, then the tags under a Tag row open from the start", async () => {
      await renderSelect(["name"]);
      await openMenu();

      expect(screen.queryByRole("treeitem", { name: /^Fields/u })).toBeNull();
      expect(screen.queryByRole("treeitem", { name: /^Metrics/u })).toBeNull();
      expect(getRow(/^Tag(?!s)/u).getAttribute("aria-expanded")).toBe("true");
      expect(getRow(/^Name/u).getAttribute("aria-level")).toBe("1");
      expect(getRow(/^Type/u).getAttribute("aria-level")).toBe("2");
    });

    it("shows columns and tags mixed in the link's order, and moves across them", async () => {
      const { getSearch } = await renderSelect(["name", "major", "end"]);

      expect(facetNames()).toStrictEqual(["Name", "Major", "End"]);

      await act("Name", "Move right");

      await waitFor(() => {
        expect(getSearch().select).toStrictEqual(["major", "name", "end"]);
      });

      expect(facetNames()).toStrictEqual(["Major", "Name", "End"]);
    });

    it("replaces one facet from its menu, the others keeping their places", async () => {
      const { getSearch } = await renderSelect(["name", "major"]);

      fireEvent.click(
        within(selectStrip()).getByRole("button", { name: "Name" }),
      );
      fireEvent.click(await screen.findByRole("treeitem", { name: /^Start/u }));

      await waitFor(() => {
        expect(getSearch().select).toStrictEqual(["start", "major"]);
      });
    });

    it("selects a tag's children without losing the other picks", async () => {
      const { getSearch } = await renderSelect(["name"]);

      await openMenu();
      fireEvent.click(screen.getByRole("button", { name: "Type options" }));
      fireEvent.click(
        await screen.findByRole("menuitemcheckbox", {
          name: "Select by children",
        }),
      );

      await waitFor(() => {
        expect(getSearch().select).toStrictEqual(["name", "aspect"]);
      });
    });

    it("removes a metric, keeping the table's columns", async () => {
      const { getSearch } = await renderSelect(
        ["name", "events", "progressive-events"],
        "totals",
      );

      await act("Events", "Remove");

      await waitFor(() => {
        expect(getSearch().select).toStrictEqual([
          "name",
          "progressive-events",
        ]);
      });
    });

    it("leaves the sort menu without the columns", async () => {
      await renderSelect();
      await open();

      expect(screen.queryByRole("treeitem", { name: /^Fields/u })).toBeNull();
    });

    it("draws one facet for a tag with several parents, with no repeated key", async () => {
      const errors = vi.spyOn(console, "error");
      const { getSearch } = await renderWithSearch(
        createElement(QueryBar, {
          facets: [
            facet({
              id: "type",
              name: "Type",
              values: [
                toRootValue("aspect", "Aspect"),
                ...toStelliumValues("aspect_stellium", "Aspect"),
                toRootValue("sign", "Sign"),
                ...toStelliumValues("sign_stellium", "Sign"),
              ],
            }),
          ],
          layout: "table",
        }),
      );

      await openMenu();
      for (const name of [/Type/u, /Aspect/u, /Sign/u]) {
        fireEvent.keyDown(await screen.findByRole("treeitem", { name }), {
          key: "ArrowRight",
        });
      }
      const [row] = screen.getAllByRole("treeitem", { name: /Stellium/u });
      fireEvent.click(within(row ?? document.body).getByText("Stellium"));

      await waitFor(() => {
        expect(getSearch().select).toStrictEqual([
          "name",
          "start",
          "end",
          "stellium",
        ]);
      });

      expect(
        within(selectStrip()).getAllByRole("button", {
          name: "Stellium options",
        }),
      ).toHaveLength(1);
      expect(errors).not.toHaveBeenCalledWith(
        expect.stringContaining("same key"),
        expect.anything(),
        expect.anything(),
      );

      errors.mockRestore();
    });
  });
});
