import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import { createSearchWrapper } from "../../../../../../testing/render-with-search";
import { useTable } from "../../../../skyfield/use-table/use-table";

import { useSelectStrip } from "./use-select-strip";

import type { RenderedSearch } from "../../../../../../testing/render-with-search";
import type { CalendarEventRecord } from "../../../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { UseSelectStripResult } from "./use-select-strip.types";

const { getCellText } = renderHook(() => useTable()).result.current;

const FACETS: FacetFieldsFragment[] = [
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
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major",
        path: "Aspect / Major",
      }),
    ],
  }),
];

/**
 * Renders the hook on a link naming the columns, with the router a page gives it.
 */
async function renderStrip(columns?: readonly string[]): Promise<{
  getSearch: RenderedSearch["getSearch"];
  result: { current: UseSelectStripResult };
}> {
  const { getSearch, wrapper } = await createSearchWrapper({
    "select.columns": columns,
  });
  const { result } = renderHook(() => useSelectStrip(FACETS), { wrapper });

  return { getSearch, result };
}

const TREE_FACETS: FacetFieldsFragment[] = [
  facet({
    id: "aspect",
    name: "Aspect",
    values: [
      facetValue({
        count: 3,
        depth: 1,
        id: "simple",
        name: "Simple",
        path: "Simple",
      }),
      facetValue({
        count: 2,
        depth: 2,
        id: "major",
        name: "Major",
        path: "Simple / Major",
      }),
      facetValue({
        count: 1,
        depth: 3,
        id: "square",
        name: "Square",
        path: "Simple / Major / Square",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "minor",
        name: "Minor",
        path: "Simple / Minor",
      }),
      facetValue({
        count: 1,
        depth: 3,
        id: "quincunx",
        name: "Quincunx",
        path: "Simple / Minor / Quincunx",
      }),
    ],
  }),
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({
        count: 2,
        depth: 1,
        id: "planet",
        name: "Planet",
        path: "Planet",
      }),
      facetValue({
        count: 2,
        depth: 2,
        id: "personal",
        name: "Personal",
        path: "Planet / Personal",
      }),
      facetValue({
        count: 1,
        depth: 3,
        id: "venus",
        name: "Venus",
        path: "Planet / Personal / Venus",
      }),
      facetValue({
        count: 1,
        depth: 1,
        id: "point",
        name: "Point",
        path: "Point",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "node",
        name: "Node",
        path: "Point / Node",
      }),
    ],
  }),
];
const EVENT: CalendarEventRecord = {
  color: null,
  durationMinutes: 60,
  end: new Date("2026-03-04T11:00:00.000Z"),
  groups: [],
  id: "e",
  name: "Venus square Mars",
  note: "",
  start: new Date("2026-03-04T10:00:00.000Z"),
  tags: [
    {
      depth: 3,
      id: "square",
      name: "Square",
      path: "Aspect / Simple / Major / Square",
    },
    {
      depth: 3,
      id: "quincunx",
      name: "Quincunx",
      path: "Aspect / Simple / Minor / Quincunx",
    },
    {
      depth: 3,
      id: "venus",
      name: "Venus",
      path: "Body / Planet / Personal / Venus",
    },
    {
      depth: 3,
      id: "venus-again",
      name: "Venus",
      path: "Body / Planet / Personal / Venus",
    },
    { depth: 2, id: "node", name: "Node", path: "Body / Point / Node" },
  ],
  timezone: "UTC",
};

/**
 * The label and cell text of each column the link names, over the tree facets.
 */
async function cells(ids: readonly string[]): Promise<string[][]> {
  const result = await renderFor(TREE_FACETS, ids);

  await waitFor(() => {
    expect(result.current.ids).toStrictEqual(
      ids.length === 0 ? ["name", "start", "end"] : ids,
    );
  });

  return result.current.shown.map((column) => [
    column.label,
    getCellText(EVENT, column, "UTC"),
  ]);
}

/**
 * Renders the hook on a bare link over some facets.
 */
async function renderFor(
  facets: readonly FacetFieldsFragment[],
  columns?: readonly string[],
): Promise<{ current: UseSelectStripResult }> {
  const { wrapper } = await createSearchWrapper({ "select.columns": columns });

  return renderHook(() => useSelectStrip(facets), { wrapper }).result;
}

const TYPE_FACETS: FacetFieldsFragment[] = [
  facet({
    id: "type",
    name: "Type",
    values: [
      facetValue({
        count: 2,
        depth: 1,
        id: "aspect",
        name: "Aspect",
        path: "Aspect",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major",
        path: "Aspect / Major",
      }),
    ],
  }),
];

const ANY_ARRAY: unknown = expect.any(Array);
const ANY_FUNCTION: unknown = expect.any(Function);

describe(useSelectStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(() => useSelectStrip(FACETS), { wrapper });

    expect(result.current).toStrictEqual({
      handleColumnReplace: ANY_FUNCTION,
      handleColumnsPick: ANY_FUNCTION,
      handleMove: ANY_FUNCTION,
      handleOnly: ANY_FUNCTION,
      handleRemove: ANY_FUNCTION,
      ids: ANY_ARRAY,
      isColumnChoice: ANY_FUNCTION,
      items: ANY_ARRAY,
      shown: ANY_ARRAY,
    });
  });

  it("shows the name, start and end when the link names no column", async () => {
    const { result } = await renderStrip();

    await waitFor(() => {
      expect(result.current.shown.map((column) => column.id)).toStrictEqual([
        "name",
        "start",
        "end",
      ]);
    });

    expect(result.current.ids).toStrictEqual(["name", "start", "end"]);
  });

  it("shows the columns the link names, in its order", async () => {
    const { result } = await renderStrip(["end", "name"]);

    await waitFor(() => {
      expect(result.current.shown.map((column) => column.id)).toStrictEqual([
        "end",
        "name",
      ]);
    });
  });

  it("offers the event's own columns, then the tag roots", async () => {
    const { result } = await renderStrip();

    await waitFor(() => {
      expect(result.current.items.length).toBeGreaterThan(3);
    });

    expect(result.current.items.map((item) => item.value)).toContain("name");
  });

  it("moves a column along the order, and writes it to the link", async () => {
    const { getSearch, result } = await renderStrip(["name", "start", "end"]);

    await waitFor(() => {
      expect(result.current.shown).toHaveLength(3);
    });

    result.current.handleMove(0, 1);

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual([
        "start",
        "name",
        "end",
      ]);
    });
  });

  it("keeps one column and drops the rest", async () => {
    const { getSearch, result } = await renderStrip(["name", "start", "end"]);

    await waitFor(() => {
      expect(result.current.shown).toHaveLength(3);
    });

    result.current.handleOnly("start");

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual(["start"]);
    });
  });

  it("drops the column at an index, and the defaults return when none is left", async () => {
    const { getSearch, result } = await renderStrip(["name", "start"]);

    await waitFor(() => {
      expect(result.current.shown).toHaveLength(2);
    });

    result.current.handleRemove(1);

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual(["name"]);
    });
  });

  describe("the column choices", () => {
    it("lists the name and times first, then each tag root with tags beneath it", async () => {
      const result = await renderFor(TYPE_FACETS);
      const { isColumnChoice, items } = result.current;

      expect(items.slice(0, 4).map((item) => item.value)).toStrictEqual([
        "name",
        "start",
        "end",
        "duration",
      ]);
      expect(items[3]?.description).toBe("How long the event lasts.");
      expect(items[4]?.value).toBe("tag:*");
      expect(items[4]?.label).toBe("Tag");
      expect(
        items[4]?.children?.some((item) => item.value === "tag:type"),
      ).toBe(true);
      expect(isColumnChoice({ label: "Tag", value: "tag:*" })).toBe(false);
      expect(isColumnChoice({ label: "Name", value: "name" })).toBe(true);
    });

    it("offers only the selectable tags, keeping a left-out tag as a folder that cannot be ticked", async () => {
      const facets = [
        facet({
          id: "body",
          name: "Body",
          values: [
            facetValue({
              count: 2,
              depth: 1,
              id: "planet",
              isSelectable: false,
              name: "Planet",
              path: "Planet",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "inner",
              name: "Inner",
              path: "Planet / Inner",
            }),
            facetValue({
              count: 1,
              depth: 3,
              id: "venus",
              name: "Venus",
              path: "Planet / Inner / Venus",
            }),
            facetValue({
              count: 1,
              depth: 1,
              id: "benefic",
              isSelectable: false,
              name: "Benefic",
              path: "Benefic",
            }),
            facetValue({
              count: 1,
              depth: 2,
              id: "sun",
              name: "Sun",
              path: "Benefic / Sun",
            }),
          ],
        }),
      ];
      const result = await renderFor(facets);
      const tag = result.current.items[4];
      const [body] = tag?.children ?? [];
      const [planet, benefic] = body?.children ?? [];

      expect(planet?.label).toBe("Planet");
      expect(
        result.current.isColumnChoice(planet ?? { label: "", value: "" }),
      ).toBe(false);
      expect(planet?.children?.map((item) => item.value)).toStrictEqual([
        "inner",
      ]);
      expect(benefic).toBeUndefined();
    });

    it("leaves a derived field out, since it has no tags to show", async () => {
      const result = await renderFor(TYPE_FACETS);

      expect(result.current.items.some((item) => item.value === "day")).toBe(
        false,
      );
    });

    it("draws an icon beside each base column", async () => {
      const result = await renderFor(TYPE_FACETS);
      const [name] = result.current.items;

      expect(name?.icon).toBeDefined();
      expect(name?.label).toBe("Name");
    });

    it("offers each root with its tags that have tags beneath, nested", async () => {
      const result = await renderFor(TREE_FACETS);
      const aspect = result.current.items[4]?.children?.find(
        (item) => item.value === "tag:aspect",
      );
      const simple = aspect?.children?.[0];

      expect(simple?.value).toBe("simple");
      expect(simple?.children?.map((child) => child.value)).toStrictEqual([
        "major",
        "minor",
      ]);
    });
  });

  describe("the columns a pick leaves", () => {
    it("keeps the ticked columns in place and appends the newly ticked", async () => {
      const { getSearch, result } = await renderStrip(["name", "start"]);

      result.current.handleColumnsPick(["end", "name", "start"]);

      await waitFor(() => {
        expect(getSearch()["select.columns"]).toStrictEqual([
          "name",
          "start",
          "end",
        ]);
      });
    });

    it("drops a column that was unchecked", async () => {
      const { getSearch, result } = await renderStrip(["name", "start"]);

      result.current.handleColumnsPick(["start"]);

      await waitFor(() => {
        expect(getSearch()["select.columns"]).toStrictEqual(["start"]);
      });
    });

    it("returns the defaults when no column is left", async () => {
      const { getSearch, result } = await renderStrip(["name"]);

      result.current.handleColumnsPick([]);

      await waitFor(() => {
        expect(getSearch()["select.columns"]).toBeUndefined();
      });
    });

    it("keeps ticked parents and children independently", async () => {
      const { getSearch, result } = await renderStrip(["name", "simple"]);

      result.current.handleColumnsPick(["name", "simple", "major"]);

      await waitFor(() => {
        expect(getSearch()["select.columns"]).toStrictEqual([
          "name",
          "simple",
          "major",
        ]);
      });
    });
  });

  describe("tag columns of different levels", () => {
    it("shows a root everything beneath it", async () => {
      await expect(cells(["tag:aspect"])).resolves.toStrictEqual([
        ["Aspect", "Simple / Major / Square, Simple / Minor / Quincunx"],
      ]);
    });

    it("shows a node only its descendants, below its own path", async () => {
      await expect(cells(["simple", "major", "minor"])).resolves.toStrictEqual([
        ["Aspect › Simple", "Major / Square, Minor / Quincunx"],
        ["Aspect › Simple › Major", "Square"],
        ["Aspect › Simple › Minor", "Quincunx"],
      ]);
    });

    it("names a grandchild node by its whole path", async () => {
      await expect(
        cells(["personal", "planet", "point"]),
      ).resolves.toStrictEqual([
        ["Body › Planet › Personal", "Venus"],
        ["Body › Planet", "Personal / Venus"],
        ["Body › Point", "Node"],
      ]);
    });

    it("mixes a node of one root with another root, in the order given", async () => {
      await expect(cells(["tag:body", "major", "name"])).resolves.toStrictEqual(
        [
          ["Body", "Planet / Personal / Venus, Point / Node"],
          ["Aspect › Simple › Major", "Square"],
          ["Name", "Venus square Mars"],
        ],
      );
    });

    it("keeps a parent and its child as columns of their own", async () => {
      const rows = await cells(["simple", "tag:aspect", "major"]);

      expect(rows.map(([label]) => label)).toStrictEqual([
        "Aspect › Simple",
        "Aspect",
        "Aspect › Simple › Major",
      ]);
    });

    it("shows a tag once however often the event repeats it", async () => {
      await expect(cells(["personal"])).resolves.toStrictEqual([
        ["Body › Planet › Personal", "Venus"],
      ]);
    });

    it("shows no column for a tag the data repeats beneath a folder", async () => {
      await expect(cells(["venus"])).resolves.toStrictEqual([]);
    });

    it("ignores an id the data does not have", async () => {
      const rows = await cells(["tag:gone", "simple"]);

      expect(rows.map(([label]) => label)).toStrictEqual(["Aspect › Simple"]);
    });

    it("lists a column once however often its id is named", async () => {
      const rows = await cells(["simple", "simple", "end"]);

      expect(rows.map(([label]) => label)).toStrictEqual([
        "Aspect › Simple",
        "End",
      ]);
    });
  });
});
