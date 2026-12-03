import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PageStrip } from "./page-strip";

import type { PageStripProperties } from "./page-strip";

const PAGE = { count: 6, number: 2, size: 25, total: 130 };

function renderStrip(properties: Partial<PageStripProperties> = {}): {
  onPageChange: ReturnType<typeof vi.fn<(page: number) => void>>;
  onSizeChange: ReturnType<typeof vi.fn<(size: number) => void>>;
} {
  const onPageChange = vi.fn<(page: number) => void>();
  const onSizeChange = vi.fn<(size: number) => void>();

  render(
    <PageStrip
      layout="table"
      onPageChange={onPageChange}
      onSizeChange={onSizeChange}
      page={PAGE}
      {...properties}
    />,
  );

  return { onPageChange, onSizeChange };
}

describe(PageStrip, () => {
  it("flags each of its buttons as an item of one wrapping strip", () => {
    renderStrip();

    const strip = screen.getByRole("group", { name: "Page" });

    expect(Object.hasOwn(strip.dataset, "stripButtons")).toBe(true);
    expect(strip.className).toContain("flex-wrap");
    expect(strip.className).toContain("[&>[data-line-start]]:border-l!");
  });

  it("applies its class name", () => {
    render(
      <PageStrip
        className="page-strip"
        layout="table"
        onPageChange={vi.fn<(page: number) => void>()}
        onSizeChange={vi.fn<(size: number) => void>()}
        page={PAGE}
      />,
    );

    expect(screen.getByTestId("page-strip").className).toBe("page-strip");
  });

  it("draws nothing outside the table, the only layout with pages", () => {
    renderStrip({ layout: "timeline" });

    expect(screen.queryByTestId("page-strip")).toBeNull();
  });

  it("draws nothing before the API has answered with a page", () => {
    renderStrip({ page: null });

    expect(screen.queryByTestId("page-strip")).toBeNull();
  });

  it("says which rows show: the first, the last, and out of how many", () => {
    renderStrip();

    const range = screen.getByRole("button", { name: "Page 26 to 50 of 130" });

    expect(range.textContent).toBe("26 to 50 of 130");
  });

  it("starts at 0 for an empty list", () => {
    renderStrip({ page: { count: 1, number: 1, size: 25, total: 0 } });

    expect(screen.getByText("0 to 0 of 0")).toBeDefined();
  });

  it("steps to the page before and the page after", () => {
    const { onPageChange } = renderStrip();

    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    expect(onPageChange).toHaveBeenNthCalledWith(1, 1);
    expect(onPageChange).toHaveBeenNthCalledWith(2, 3);
  });

  it("cannot step before the first page or past the last", () => {
    renderStrip({ page: { ...PAGE, number: 1 } });

    expect(
      screen
        .getByRole("button", { name: "Previous page" })
        .hasAttribute("disabled"),
    ).toBe(true);
  });

  it("cannot step past the last page", () => {
    renderStrip({ page: { ...PAGE, number: 6 } });

    expect(
      screen
        .getByRole("button", { name: "Next page" })
        .hasAttribute("disabled"),
    ).toBe(true);
  });

  it("opens the same Page menu from the range button, and changes the size", async () => {
    const { onSizeChange } = renderStrip();

    fireEvent.click(
      screen.getByRole("button", { name: "Page 26 to 50 of 130" }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "500" }));

    expect(onSizeChange).toHaveBeenCalledWith(500);
  });

  it("goes to a page picked in the Page menu", async () => {
    const { onPageChange } = renderStrip();

    fireEvent.click(screen.getByRole("button", { name: "Page" }));
    fireEvent.click(await screen.findByRole("button", { name: "Page 5" }));

    expect(onPageChange).toHaveBeenCalledWith(5);
  });
});
