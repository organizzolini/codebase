import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../../../testing/render-with-search";

import { LayoutStrip } from "./layout-strip";

import type { LayoutName } from "./hooks/use-layout-parameters/layout-names.types";

async function renderStrip(
  layout: LayoutName,
  search: Readonly<Record<string, unknown>> = {},
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(<LayoutStrip layout={layout} />, {
    layout,
    ...search,
  });
}

describe(LayoutStrip, () => {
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
      <LayoutStrip
        className="layout-strip"
        layout="timeline"
      />,
      {
        wrapper,
      },
    );
    await screen.findByTestId("layout-strip");

    expect(screen.getByTestId("layout-strip").className).toBe("layout-strip");
  });

  it("names the layout shown on a facet beside the Layout button", async () => {
    await renderStrip("timeline");

    expect(screen.getByRole("group", { name: "Layout" }).textContent).toBe(
      "LayoutTimeline",
    );
  });

  it("leads the facet with the icon the layout has in the menu", async () => {
    await renderStrip("timeline");

    expect(
      screen
        .getByRole("button", { name: "Timeline" })
        .querySelector("svg")
        ?.classList.contains("lucide-chart-gantt"),
    ).toBe(true);
  });

  it("leads the button with the layout icon", async () => {
    await renderStrip("timeline");

    expect(
      screen
        .getByRole("button", { name: "Layout" })
        .querySelector("svg")
        ?.classList.contains("lucide-layout-dashboard"),
    ).toBe(true);
  });

  it("opens its tree from the facet as well as the button", async () => {
    await renderStrip("timeline");
    fireEvent.click(screen.getByRole("button", { name: "Timeline" }));

    await expect(screen.findByTestId("query-menu-tree")).resolves.toBeDefined();
  });

  it("draws no ellipsis beside the facet", async () => {
    await renderStrip("table");

    expect(screen.queryByTestId("query-facet-ellipsis")).toBeNull();
  });

  it("lists Calendar, Timeline and Database with their layouts open", async () => {
    await renderStrip("table");
    fireEvent.click(screen.getByRole("button", { name: "Layout" }));

    for (const label of [
      "Calendar",
      "Timeline",
      "Database",
      "Charts",
      "Totals",
      "Year",
    ]) {
      await expect(screen.findByText(label)).resolves.toBeDefined();
    }

    expect(screen.queryByText("Symbols")).toBeNull();
  });

  it("writes a layout picked from the menu to the link", async () => {
    const { getSearch } = await renderStrip("table");

    fireEvent.click(screen.getByRole("button", { name: "Layout" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Charts/u }));

    await waitFor(() => {
      expect(getSearch().layout).toBe("charts");
    });
  });

  it("writes a timeline scale picked beneath the Timeline, showing it first", async () => {
    const { getSearch } = await renderStrip("table");

    fireEvent.click(screen.getByRole("button", { name: "Layout" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Year/u }));

    await waitFor(() => {
      expect(getSearch()["layout.scale"]).toBe("year");
    });

    expect(getSearch().layout).toBe("timeline");
  });

  it("finds a layout by searching for it", async () => {
    const { getSearch } = await renderStrip("calendar-month");

    fireEvent.click(screen.getByRole("button", { name: "Layout" }));
    fireEvent.change(await screen.findByPlaceholderText("Search layouts..."), {
      target: { value: "table" },
    });
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Table/u }));

    await waitFor(() => {
      expect(getSearch().layout).toBe("table");
    });
  });

  it("lists Skyfield at the top level after Database and selects it", async () => {
    const { getSearch } = await renderStrip("table");

    fireEvent.click(screen.getByRole("button", { name: "Layout" }));

    const item = await screen.findByRole("treeitem", { name: /^Skyfield/u });

    expect(item.getAttribute("aria-level")).toBe("1");

    fireEvent.click(item);

    await waitFor(() => {
      expect(getSearch().layout).toBe("skyfield");
    });
  });

  it("keeps the menu open after a layout is picked, as it always has", async () => {
    await renderStrip("table");
    fireEvent.click(screen.getByRole("button", { name: "Layout" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Charts/u }));

    expect(screen.queryByLabelText("Layout menu")).not.toBeNull();
  });
});
