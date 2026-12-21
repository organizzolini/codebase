import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LevelPager } from "./level-pager";

describe(LevelPager, () => {
  it("applies its class name", () => {
    render(
      <LevelPager
        className="level-pager"
        onPageChange={vi.fn<(page: number) => void>()}
        page={1}
        size={50}
        total={120}
      />,
    );

    expect(screen.getByTestId("level-pager").className).toBe("level-pager");
  });

  it("renders nothing before the level has been read", () => {
    render(
      <LevelPager
        onPageChange={vi.fn<(page: number) => void>()}
        page={1}
        size={50}
        total={undefined}
      />,
    );

    expect(screen.queryByTestId("level-pager")).toBeNull();
  });

  it("shows the page, the last page and the total", () => {
    render(
      <LevelPager
        onPageChange={vi.fn<(page: number) => void>()}
        page={2}
        size={50}
        total={120}
      />,
    );

    expect(screen.getByText("Page 2 of 3 (120 total)")).toBeDefined();
  });

  it("steps to the page before and after", () => {
    const onPageChange = vi.fn<(page: number) => void>();

    render(
      <LevelPager
        onPageChange={onPageChange}
        page={2}
        size={50}
        total={120}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Previous page of this heading" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Next page of this heading" }),
    );

    expect(onPageChange).toHaveBeenNthCalledWith(1, 1);
    expect(onPageChange).toHaveBeenNthCalledWith(2, 3);
  });

  it("has no page before the first or after the last", () => {
    const { rerender } = render(
      <LevelPager
        onPageChange={vi.fn<(page: number) => void>()}
        page={1}
        size={50}
        total={120}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Previous page of this heading" }),
    ).toHaveProperty("disabled", true);

    rerender(
      <LevelPager
        onPageChange={vi.fn<(page: number) => void>()}
        page={3}
        size={50}
        total={120}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Next page of this heading" }),
    ).toHaveProperty("disabled", true);
  });
});
