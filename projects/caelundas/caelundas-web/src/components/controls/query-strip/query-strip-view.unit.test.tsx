import { fireEvent, render, screen } from "@testing-library/react";
import { ArrowUpDown } from "lucide-react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { QueryStripView } from "./query-strip-view";

import type { QueryStripModel } from "./query-strip.types";

function createModel(): QueryStripModel {
  return {
    facets: [
      {
        direction: "ASC",
        ellipsis: { onRemove: vi.fn<() => void>() },
        key: "name",
        label: "Name",
        menu: {
          items: [{ label: "Pick me", value: "pick" }],
          onValueChange: vi.fn<(value: string[]) => void>(),
          value: [],
        },
      },
      { ellipsis: {}, key: "plain", label: "Plain" },
    ],
    hint: "Orders groups",
    icon: ArrowUpDown,
    menu: {
      items: [{ label: "Opener row", value: "opener" }],
      onValueChange: vi.fn<(value: string[]) => void>(),
      value: [],
    },
    names: ["Name", "Plain"],
    title: "Sort",
  };
}

describe(QueryStripView, () => {
  // The list scrolls its active item into view, which jsdom cannot do.
  beforeAll(() => {
    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
  });

  it("applies its class name", () => {
    render(
      <QueryStripView
        className="query-strip-view"
        model={createModel()}
      />,
    );

    expect(screen.getByTestId("query-strip-view").className).toBe(
      "query-strip-view",
    );
  });

  it("draws the opener and one facet per model", () => {
    render(
      <QueryStripView
        fold={undefined}
        model={createModel()}
      />,
    );

    expect(screen.getByRole("button", { name: "Sort" }).title).toBe(
      "Orders groups",
    );
    expect(screen.getAllByTestId("query-facet")).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: "Sorted by Name, ascending" }),
    ).toBeDefined();
  });

  it("opens the strip's tree from the opener", async () => {
    render(<QueryStripView model={createModel()} />);
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));

    await expect(screen.findByText("Opener row")).resolves.toBeDefined();
  });

  it("opens a facet's tree, and gives a plain facet none", async () => {
    render(<QueryStripView model={createModel()} />);
    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Name, ascending" }),
    );

    await expect(screen.findByText("Pick me")).resolves.toBeDefined();
    expect(
      screen.getAllByRole("button", { name: "Plain options" }),
    ).toHaveLength(1);
  });

  it("draws no ellipsis for a facet that has none", () => {
    render(
      <QueryStripView
        model={{
          ...createModel(),
          facets: [{ key: "fixed", label: "Fixed" }],
        }}
      />,
    );

    expect(screen.queryByTestId("query-facet-ellipsis")).toBeNull();
    expect(screen.getByRole("button", { name: "Fixed" })).toBeDefined();
  });
});
