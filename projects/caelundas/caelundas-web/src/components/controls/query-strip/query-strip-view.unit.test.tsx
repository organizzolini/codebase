import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

  it("keeps the opener's menu open after a pick by default, for a multi-pick strip", async () => {
    render(<QueryStripView model={createModel()} />);
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));
    fireEvent.click(await screen.findByText("Opener row"));

    expect(screen.queryByLabelText("Sort menu")).not.toBeNull();
  });

  it("closes the opener's menu after a pick when the model says so", async () => {
    const model = { ...createModel(), closeOnPick: true };

    render(<QueryStripView model={model} />);
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));
    fireEvent.click(await screen.findByText("Opener row"));

    await waitFor(() => {
      expect(screen.queryByLabelText("Sort menu")).toBeNull();
    });

    expect(model.menu.onValueChange).toHaveBeenCalledWith(["opener"]);
  });

  it("closes a facet's menu after a pick when the model says so, and keeps it open otherwise", async () => {
    const closing = render(
      <QueryStripView model={{ ...createModel(), closeOnPick: true }} />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Name, ascending" }),
    );
    fireEvent.click(await screen.findByText("Pick me"));

    await waitFor(() => {
      expect(screen.queryByLabelText("Name menu")).toBeNull();
    });

    closing.unmount();
    render(<QueryStripView model={createModel()} />);
    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Name, ascending" }),
    );
    fireEvent.click(await screen.findByText("Pick me"));

    expect(screen.queryByLabelText("Name menu")).not.toBeNull();
  });

  it("draws a facet's segments, each opening its own tree", async () => {
    const model = createModel();
    const tree = {
      items: [{ label: "Value row", value: "value" }],
      onValueChange: vi.fn<(value: string[]) => void>(),
      value: [],
    };

    render(
      <QueryStripView
        model={{
          ...model,
          facets: [
            {
              key: "rule",
              label: "Planet",
              segments: [{ key: "value", label: "Mars", menu: tree }],
            },
          ],
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Mars" }));

    await expect(screen.findByText("Value row")).resolves.toBeDefined();
  });

  it("keeps a pinned facet while folded and counts only the rest", () => {
    const model = createModel();

    render(
      <QueryStripView
        fold={{
          isFolded: true,
          onFold: vi.fn<() => void>(),
          onUnfold: vi.fn<() => void>(),
        }}
        model={{
          ...model,
          facets: [
            { key: "date", label: "Date", pinned: true },
            { key: "plain", label: "Plain" },
          ],
          names: ["Plain"],
        }}
      />,
    );

    expect(screen.getByRole("button", { name: "Date" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Plain" })).toBeNull();
    expect(screen.getByTestId("query-facet-folded-button")).toBeDefined();
  });

  it("joins its extras to the opener", () => {
    render(
      <QueryStripView
        extras={<div aria-label="Navigate" />}
        model={createModel()}
      />,
    );

    expect(screen.getByLabelText("Navigate")).toBeDefined();
  });

  it("closes only the menus that say so, whatever the strip does", async () => {
    const model = createModel();
    const tree = {
      items: [{ label: "Value row", value: "value" }],
      onValueChange: vi.fn<(value: string[]) => void>(),
      value: [],
    };

    render(
      <QueryStripView
        model={{
          ...model,
          facets: [
            {
              closeOnPick: true,
              key: "rule",
              label: "Planet",
              menu: tree,
              segments: [{ key: "value", label: "Mars", menu: tree }],
            },
          ],
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Mars" }));
    fireEvent.click(await screen.findByText("Value row"));

    expect(screen.queryByLabelText("Mars menu")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Planet" }));
    fireEvent.click(await screen.findByText("Value row"));

    await waitFor(() => {
      expect(screen.queryByLabelText("Planet menu")).toBeNull();
    });
  });
});
