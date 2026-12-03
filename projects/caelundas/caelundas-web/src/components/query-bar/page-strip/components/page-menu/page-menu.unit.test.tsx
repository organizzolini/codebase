import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PageMenu } from "./page-menu";

const PAGE = { count: 4, number: 2, size: 25, total: 90 };

function renderMenu(page = PAGE): {
  onPageChange: ReturnType<typeof vi.fn<(page: number) => void>>;
  onSizeChange: ReturnType<typeof vi.fn<(size: number) => void>>;
} {
  const onPageChange = vi.fn<(page: number) => void>();
  const onSizeChange = vi.fn<(size: number) => void>();

  render(
    <PageMenu
      onPageChange={onPageChange}
      onSizeChange={onSizeChange}
      page={page}
    />,
  );

  return { onPageChange, onSizeChange };
}

describe(PageMenu, () => {
  it("applies its class name", () => {
    render(
      <PageMenu
        className="page-menu"
        onPageChange={() => {}}
        onSizeChange={() => {}}
        page={PAGE}
      />,
    );

    expect(screen.getByTestId("page-menu").className).toBe("page-menu");
  });

  it("offers only the larger page sizes, and marks the current one", () => {
    renderMenu({ ...PAGE, size: 250 });

    expect(
      ["100", "250", "500", "1000"].map((name) =>
        screen.getByRole("button", { name }).getAttribute("aria-pressed"),
      ),
    ).toStrictEqual(["false", "true", "false", "false"]);

    for (const name of ["10", "25", "50"]) {
      expect(screen.queryByRole("button", { name })).toBeNull();
    }
  });

  it("changes the page size", () => {
    const { onSizeChange } = renderMenu();

    fireEvent.click(screen.getByRole("button", { name: "100" }));

    expect(onSizeChange).toHaveBeenCalledWith(100);
  });

  it("lists each page with the rows it covers, the last ending where the list does", () => {
    renderMenu();

    expect(screen.getByText("1–25")).toBeDefined();
    expect(screen.getByText("51–75")).toBeDefined();
    expect(screen.getByText("76–90")).toBeDefined();
  });

  it("marks the current page and goes to the one pressed", () => {
    const { onPageChange } = renderMenu();

    expect(
      screen
        .getByRole("button", { name: "Page 2" })
        .getAttribute("aria-current"),
    ).toBe("page");
    expect(
      screen
        .getByRole("button", { name: "Page 1" })
        .hasAttribute("aria-current"),
    ).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Page 4" }));

    expect(onPageChange).toHaveBeenCalledWith(4);
  });
});
