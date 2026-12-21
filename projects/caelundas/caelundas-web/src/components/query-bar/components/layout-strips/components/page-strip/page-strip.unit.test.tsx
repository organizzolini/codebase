import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../../../testing/render-with-search";

import { PageStrip } from "./page-strip";

import type { PageStripProperties } from "./page-strip";

const PAGE = { count: 6, limit: 25, page: 2, total: 130 };

async function renderStrip(
  properties: Partial<PageStripProperties> = {},
  search: Readonly<Record<string, unknown>> = {},
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(
    <PageStrip
      layout="table"
      page={PAGE}
      {...properties}
    />,
    search,
  );
}

describe(PageStrip, () => {
  it("is one strip of the opener and a facet of the range between two arrows", async () => {
    await renderStrip();

    const strip = screen.getByRole("group", { name: "Page" });

    expect(
      within(strip)
        .getAllByRole("button")
        .map(
          (button) => button.getAttribute("aria-label") ?? button.textContent,
        ),
    ).toStrictEqual([
      "Page",
      "Previous page",
      "Page 26 to 50 of 130",
      "Next page",
    ]);
  });

  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();
    render(
      <PageStrip
        className="page-strip"
        layout="table"
        page={PAGE}
      />,
      {
        wrapper,
      },
    );
    await screen.findByTestId("page-strip");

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
    await renderStrip({ page: { count: 1, limit: 25, page: 1, total: 0 } });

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

  it("keeps a first page's previous arrow at full strength, aria-disabled and pressing nothing", async () => {
    const { getSearch } = await renderStrip({ page: { ...PAGE, page: 1 } });
    const arrow = screen.getByRole("button", { name: "Previous page" });

    expect(arrow.getAttribute("aria-disabled")).toBe("true");
    expect(arrow.hasAttribute("disabled")).toBe(false);
    expect(arrow.className).toContain("cursor-pointer");

    fireEvent.click(arrow);

    expect(getSearch().page).toBeUndefined();
  });

  it("keeps a last page's next arrow at full strength, aria-disabled and pressing nothing", async () => {
    const { getSearch } = await renderStrip(
      { page: { ...PAGE, page: 6 } },
      { page: 6 },
    );
    const arrow = screen.getByRole("button", { name: "Next page" });

    expect(arrow.getAttribute("aria-disabled")).toBe("true");
    expect(arrow.hasAttribute("disabled")).toBe(false);

    fireEvent.click(arrow);

    expect(getSearch().page).toBe(6);
  });

  it("lists the rows each page covers beside it", async () => {
    await renderStrip();
    fireEvent.click(screen.getByRole("button", { name: "Page" }));

    await expect(screen.findByText("101–125")).resolves.toBeDefined();
  });

  it("opens the same Page menu from the range button, and changes the size", async () => {
    const { getSearch } = await renderStrip();

    fireEvent.click(
      screen.getByRole("button", { name: "Page 26 to 50 of 130" }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "500" }));

    await waitFor(() => {
      expect(getSearch().limit).toBe(500);
    });
  });

  it("goes to a page picked in the Page menu", async () => {
    const { getSearch } = await renderStrip();

    fireEvent.click(screen.getByRole("button", { name: "Page" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /Page 5/u }));

    await waitFor(() => {
      expect(getSearch().page).toBe(5);
    });
  });

  it("keeps the Page menu open after a page is picked, as it always has", async () => {
    await renderStrip();
    fireEvent.click(screen.getByRole("button", { name: "Page" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /Page 5/u }));

    expect(screen.queryByLabelText("Page menu")).not.toBeNull();
  });
});
