import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LayoutEmpty } from "./layout-empty";

describe(LayoutEmpty, () => {
  it("applies its class name", () => {
    render(
      <LayoutEmpty
        className="layout-empty"
        emptiness={{ kind: "match" }}
        onJump={() => {}}
      />,
    );

    expect(screen.getByTestId("layout-empty").className).toBe("layout-empty");
  });

  it("offers to clear the filters that emptied the period", () => {
    const onClearFilters = vi.fn();

    render(
      <LayoutEmpty
        emptiness={{ kind: "filter" }}
        onClearFilters={onClearFilters}
        onJump={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(onClearFilters).toHaveBeenCalledExactlyOnceWith();
  });

  it("offers nothing to clear when the period is empty of itself", () => {
    render(
      <LayoutEmpty
        emptiness={{ kind: "match" }}
        onClearFilters={() => {}}
        onJump={() => {}}
      />,
    );

    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
  });

  it("is announced politely rather than interrupting", () => {
    render(
      <LayoutEmpty
        emptiness={{ kind: "match" }}
        onJump={() => {}}
      />,
    );

    expect(screen.getByRole("status").textContent).toContain("No events");
  });
});
