import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithSearch } from "../../../../../../testing/render-with-search";

import { PageStrip } from "./page-strip";

import type { PageStripProperties } from "./page-strip";

const PAGE = { count: 6, number: 2, size: 25, total: 130 };

async function renderStrip(
  properties: Partial<PageStripProperties> = {},
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(
    <PageStrip
      layout="table"
      page={PAGE}
      {...properties}
    />,
  );
}

describe(PageStrip, () => {
  it("flags each of its buttons as an item of one wrapping strip", async () => {
    await renderStrip();

    const strip = screen.getByRole("group", { name: "Page" });

    expect(Object.hasOwn(strip.dataset, "stripButtons")).toBe(true);
    expect(strip.className).toContain("flex-wrap");
    expect(strip.className).toContain("[&>[data-line-start]]:border-l!");
  });

  it("applies its class name", async () => {
    await renderWithSearch(
      <PageStrip
        className="page-strip"
        layout="table"
        page={PAGE}
      />,
    );

    expect(screen.getByTestId("page-strip").className).toBe("page-strip");
  });

  it("draws nothing outside the table, the only layout with pages", async () => {
    await renderStrip({ layout: "timeline" });

    expect(screen.queryByTestId("page-strip")).toBeNull();
  });

  it("draws nothing before the API has answered with a page", async () => {
    await renderStrip({ page: null });

    expect(screen.queryByTestId("page-strip")).toBeNull();
  });

  it("says which rows show: the first, the last, and out of how many", async () => {
    await renderStrip();

    const range = screen.getByRole("button", { name: "Page 26 to 50 of 130" });

    expect(range.textContent).toBe("26 to 50 of 130");
  });

  it("starts at 0 for an empty list", async () => {
    await renderStrip({ page: { count: 1, number: 1, size: 25, total: 0 } });

    expect(screen.getByText("0 to 0 of 0")).toBeDefined();
  });

  it("steps to the page before and the page after", async () => {
    const { getSearch } = await renderStrip();

    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));

    await waitFor(() => {
      expect(getSearch().page).toBeUndefined();
    });

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    await waitFor(() => {
      expect(getSearch().page).toBe(3);
    });
  });

  it("cannot step before the first page or past the last", async () => {
    await renderStrip({ page: { ...PAGE, number: 1 } });

    expect(
      screen
        .getByRole("button", { name: "Previous page" })
        .hasAttribute("disabled"),
    ).toBe(true);
  });

  it("cannot step past the last page", async () => {
    await renderStrip({ page: { ...PAGE, number: 6 } });

    expect(
      screen
        .getByRole("button", { name: "Next page" })
        .hasAttribute("disabled"),
    ).toBe(true);
  });

  it("opens the same Page menu from the range button, and changes the size", async () => {
    const { getSearch } = await renderStrip();

    fireEvent.click(
      screen.getByRole("button", { name: "Page 26 to 50 of 130" }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "500" }));

    await waitFor(() => {
      expect(getSearch()["page.size"]).toBe(500);
    });
  });

  it("goes to a page picked in the Page menu", async () => {
    const { getSearch } = await renderStrip();

    fireEvent.click(screen.getByRole("button", { name: "Page" }));
    fireEvent.click(await screen.findByRole("button", { name: "Page 5" }));

    await waitFor(() => {
      expect(getSearch().page).toBe(5);
    });
  });
});
