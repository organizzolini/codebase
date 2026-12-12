import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryMenuSearchBar } from "./query-menu-search-bar";

describe(QueryMenuSearchBar, () => {
  it("applies its class name", () => {
    render(
      <QueryMenuSearchBar
        className="query-menu-search-bar"
        onValueChange={vi.fn<(value: string) => void>()}
        value=""
      />,
    );

    expect(screen.getByTestId("query-menu-search-bar").className).toBe(
      "query-menu-search-bar",
    );
  });

  it("shows the search text under the name it is given", () => {
    render(
      <QueryMenuSearchBar
        label="Search tags"
        onValueChange={vi.fn<(value: string) => void>()}
        value="jup"
      />,
    );

    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Search tags" })
        .value,
    ).toBe("jup");
  });

  it("reports what is typed", () => {
    const onValueChange = vi.fn<(value: string) => void>();

    render(
      <QueryMenuSearchBar
        onValueChange={onValueChange}
        value=""
      />,
    );
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "mars" },
    });

    expect(onValueChange).toHaveBeenCalledWith("mars");
  });

  it("passes on its keys", () => {
    const onKeyDown = vi.fn<() => void>();

    render(
      <QueryMenuSearchBar
        onKeyDown={onKeyDown}
        onValueChange={vi.fn<(value: string) => void>()}
        value=""
      />,
    );
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "ArrowDown" });

    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });
});
