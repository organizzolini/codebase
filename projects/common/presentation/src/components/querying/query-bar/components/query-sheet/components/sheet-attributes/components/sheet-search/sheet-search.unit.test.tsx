import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SheetSearch } from "./sheet-search";

const onChange = vi.fn<(query: string) => void>();

const show = (query: string): void => {
  render(
    <SheetSearch
      className="sheet-search"
      label="Search"
      listId="list"
      onChange={onChange}
      onKeyDown={vi.fn<() => void>()}
      query={query}
      reason="Cut."
    />,
  );
};

describe(SheetSearch, () => {
  beforeEach(() => {
    cleanup();
    onChange.mockClear();
  });

  it("applies its class name and empties on Escape", () => {
    show("red");
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });

    expect(onChange).toHaveBeenCalledExactlyOnceWith("");
    expect(screen.getByTestId("sheet-search").className).toBe("sheet-search");
  });

  it("leaves Escape to the sheet while empty", () => {
    show("");
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });

    expect(onChange).not.toHaveBeenCalled();
  });
});
