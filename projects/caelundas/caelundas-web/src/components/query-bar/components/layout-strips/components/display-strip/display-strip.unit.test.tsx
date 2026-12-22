import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../../../testing/render-with-search";

import { DisplayStrip } from "./display-strip";

import type { LayoutName } from "../layout-strip/hooks/use-layout-parameters/layout-names.types";

async function openMenu(): Promise<void> {
  fireEvent.click(screen.getByRole("button", { name: "Display" }));
  await screen.findByTestId("query-menu-tree");
}

async function renderStrip(
  layout: LayoutName,
  search: Readonly<Record<string, unknown>> = {},
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(<DisplayStrip layout={layout} />, {
    layout,
    ...search,
  });
}

describe(DisplayStrip, () => {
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
      <DisplayStrip
        className="display-strip"
        layout="table"
      />,
      {
        wrapper,
      },
    );
    await screen.findByTestId("display-strip");

    expect(screen.getByTestId("display-strip").className).toBe("display-strip");
  });

  it("names the symbols drawn on a facet beside the Display button", async () => {
    await renderStrip("table");

    expect(screen.getByRole("group", { name: "Display" }).textContent).toBe(
      "DisplayGlyphs",
    );
  });

  it("lists Symbols, Colors and Skyfield with a button group and a box", async () => {
    await renderStrip("table");
    await openMenu();

    const symbols = screen.getByRole("treeitem", { name: /Symbols/u });
    const colors = screen.getByRole("treeitem", { name: /Colors/u });

    expect(
      within(symbols).getByRole("button", { name: "Emojis" }),
    ).toBeDefined();
    expect(within(colors).getByTestId("query-option-control")).toBeDefined();
    expect(screen.getByRole("treeitem", { name: /Skyfield/u })).toBeDefined();
  });

  it("switches the symbols to emojis from the button group, in the link", async () => {
    const { getSearch } = await renderStrip("table");

    await openMenu();
    fireEvent.click(screen.getByRole("button", { name: "Emojis" }));

    await waitFor(() => {
      expect(getSearch()).toMatchObject({ "layout.symbols": "emojis" });
    });

    expect(screen.getByRole("group", { name: "Display" }).textContent).toBe(
      "DisplayEmojis",
    );
  });

  it("turns the colors off from its box, in the link", async () => {
    const { getSearch } = await renderStrip("table");

    await openMenu();
    fireEvent.click(screen.getByRole("treeitem", { name: /Colors/u }));

    await waitFor(() => {
      expect(getSearch()).toMatchObject({ "layout.colors": false });
    });
  });

  it("opens the Skyfield to its opacity slider, color pickers and figure boxes", async () => {
    await renderStrip("table");
    await openMenu();
    fireEvent.click(screen.getByRole("treeitem", { name: /Skyfield/u }));

    const opacity = await screen.findByRole("treeitem", { name: /Opacity/u });

    expect(
      within(opacity)
        .getByRole("slider", { hidden: true })
        .getAttribute("step"),
    ).toBe("0.05");

    fireEvent.click(screen.getByRole("treeitem", { name: /Background/u }));

    expect(
      within(
        await screen.findByRole("treeitem", { name: /Skyfield top color/u }),
      ).getByTestId("query-option-color"),
    ).toBeDefined();
  });

  it("offers the comparison only on a metric layout", async () => {
    await renderStrip("charts");
    await openMenu();

    expect(
      screen.getByRole("treeitem", { name: /Compare to previous period/u }),
    ).toBeDefined();
  });
});
