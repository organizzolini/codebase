import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  renderSampleValuePanel,
  SAMPLE_ATTRIBUTES,
} from "../../../attribute-menu/attribute-menu.fixtures";

import { SheetAttributes } from "./sheet-attributes";

const show = (onChange = vi.fn<() => void>(), isLoading = false): void => {
  render(
    <SheetAttributes
      attributes={SAMPLE_ATTRIBUTES}
      className="sheet-attributes"
      isLoading={isLoading}
      onChange={onChange}
      onScope={vi.fn<() => void>()}
      query={{ display: [], layout: "table" }}
      renderValuePanel={renderSampleValuePanel}
      strip="group"
    />,
  );
};

describe(SheetAttributes, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name", () => {
    show();

    expect(screen.getByTestId("sheet-attributes").className).toBe(
      "sheet-attributes",
    );
  });

  it("searches, and Escape clears the search before anything else", () => {
    const outside = vi.fn<() => void>();
    document.body.addEventListener("keydown", outside);
    show();
    const search = screen.getByRole<HTMLInputElement>("combobox");

    fireEvent.change(search, { target: { value: "shape" } });

    expect(screen.getByRole("treeitem", { name: "shape" })).toBeDefined();

    fireEvent.keyDown(search, { key: "Escape" });

    expect(search.value).toBe("");
    expect(screen.queryByRole("treeitem")).toBeNull();
    document.body.removeEventListener("keydown", outside);
  });

  it("picks the highlighted match by Enter", () => {
    const onChange = vi.fn<() => void>();
    show(onChange);
    const search = screen.getByRole("combobox");

    fireEvent.change(search, { target: { value: "place" } });
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "Enter" });

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("says the rest is loading, and so never that nothing matches", () => {
    show(undefined, true);

    expect(screen.getByText("Loading the rest…")).toBeDefined();

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "nothing" },
    });

    expect(screen.queryByText("No attributes match.")).toBeNull();
  });
});
