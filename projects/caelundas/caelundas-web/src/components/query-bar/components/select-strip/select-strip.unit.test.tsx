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

import { SelectStrip } from "./select-strip";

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
];

async function renderStrip(
  columns: readonly string[] | undefined,
  layout: "table" | "timeline" = "table",
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(
    <SelectStrip
      facets={FACETS}
      layout={layout}
    />,
    {
      "select.columns": columns,
    },
  );
}

describe(SelectStrip, () => {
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
      <SelectStrip
        className="select-strip"
        layout="table"
      />,
      {
        wrapper,
      },
    );
    await screen.findByTestId("select-strip");

    expect(screen.getByTestId("select-strip").className).toBe("select-strip");
  });

  it("draws nothing outside the table, the only view with columns", async () => {
    await renderStrip(undefined, "timeline");

    expect(screen.queryByTestId("select-strip")).toBeNull();
  });

  it.each(["charts", "totals"] as const)(
    "draws the metrics' strip in the %s, not the columns'",
    async (layout) => {
      await renderWithSearch(<SelectStrip layout={layout} />, {
        "select.metrics": ["events"],
      });

      expect(screen.getByTestId("select-strip")).toBeDefined();
      expect(screen.getByText("Events")).toBeDefined();
      expect(screen.queryByText("Start")).toBeNull();
    },
  );

  it("shows a facet for each default column while none are picked", async () => {
    await renderStrip([]);

    expect(screen.getByText("Name")).toBeDefined();
    expect(screen.getByText("Start")).toBeDefined();
    expect(screen.getByText("End")).toBeDefined();
  });

  it("shows the picked columns in their order, tags included", async () => {
    await renderStrip(["tag:type", "name"]);

    expect(screen.getByText("Type")).toBeDefined();
    expect(screen.getByText("Name")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Start" })).toBeNull();
  });

  it("removes a column from its ellipsis menu", async () => {
    const { getSearch } = await renderStrip(["name", "start"]);

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual(["start"]);
    });
  });

  it("clears the columns when the last one is removed", async () => {
    const { getSearch } = await renderStrip(["name"]);

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toBeUndefined();
    });
  });

  it("moves a column right, and left, from its ellipsis menu", async () => {
    const { getSearch } = await renderStrip(["name", "start"]);

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Move right" }),
    );

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual(["start", "name"]);
    });

    fireEvent.click(screen.getByRole("button", { name: "Name options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Move left" }));

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual(["name", "start"]);
    });
  });

  it("keeps only a column from its ellipsis menu, and offers none for the last", async () => {
    const { getSearch } = await renderStrip(["name", "start"]);

    fireEvent.click(screen.getByRole("button", { name: "Start options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Only" }));

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual(["start"]);
    });
  });

  it("names a deep tag column by its own name, its path as the tooltip", async () => {
    await renderStrip(["aspect"]);

    expect(screen.getByText("Aspect")).toBeDefined();
    expect(screen.getByTitle("Type › Aspect")).toBeDefined();
  });

  it("holds the tag roots under a Tag row open from the start", async () => {
    await renderStrip(["name"]);
    fireEvent.click(screen.getByRole("button", { name: "Select" }));

    await expect(screen.findByText("Tag")).resolves.toBeDefined();
    expect(screen.getByText("Type")).toBeDefined();
  });

  it("selects a tag's children from the Select menu without losing other selections", async () => {
    const { getSearch } = await renderStrip(["name"]);

    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Select by tags beneath Type",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Select by children",
      }),
    );

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual(["name", "aspect"]);
    });
  });

  it("selects a tag's children from the Select menu when no columns are chosen yet", async () => {
    const { getSearch } = await renderWithSearch(
      <SelectStrip
        facets={FACETS}
        layout="table"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Select by tags beneath Type",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Select by children",
      }),
    );

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toContain("aspect");
    });
  });

  it("replaces a selected facet from its menu while preserving other selections", async () => {
    const { getSearch } = await renderStrip(["name", "tag:type"]);

    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /Start/u }));

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual([
        "start",
        "tag:type",
      ]);
    });
  });

  it("selects a tag's children from a facet without replacing that facet", async () => {
    const { getSearch } = await renderStrip(["name"]);

    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Select by tags beneath Type",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Select by children",
      }),
    );

    await waitFor(() => {
      expect(getSearch()["select.columns"]).toStrictEqual(["name", "aspect"]);
    });
  });

  describe("folding", () => {
    async function renderFolded(isFolded: boolean): Promise<StripFold> {
      const fold: StripFold = {
        isFolded,
        onFold: vi.fn<() => void>(),
        onUnfold: vi.fn<() => void>(),
      };

      await renderWithSearch(
        <SelectStrip
          facets={FACETS}
          fold={fold}
          layout="table"
        />,
        {
          "select.columns": ["name", "start"],
        },
      );

      return fold;
    }

    it("shows the Select button and a count of its facets, and unfolds when it is pressed", async () => {
      const fold = await renderFolded(true);
      const strip = screen.getByTestId("select-strip");

      expect(strip.querySelectorAll("button")).toHaveLength(2);
      expect(
        screen.queryByRole("button", { name: "Start options" }),
      ).toBeNull();

      const count = screen.getByRole("button", { name: /2 Facets/u });

      expect(count.title).toBe("Name, Start");

      fireEvent.click(count);

      expect(fold.onUnfold).toHaveBeenCalledTimes(1);
    });

    it("folds from a facet's menu while it is unfolded", async () => {
      const fold = await renderFolded(false);

      fireEvent.click(screen.getByRole("button", { name: "Start options" }));
      fireEvent.click(await screen.findByRole("menuitem", { name: "Fold" }));

      expect(fold.onFold).toHaveBeenCalledTimes(1);
    });
  });
});
