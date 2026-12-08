import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryButton } from "./query-button";

describe(QueryButton, () => {
  it("applies its class name", () => {
    render(
      <QueryButton
        className="query-button"
        title="Sort"
      />,
    );

    expect(screen.getByTestId("query-button").className).toContain(
      "query-button",
    );
  });

  it("shows its icon and title", () => {
    render(
      <QueryButton
        icon={<svg data-testid="icon" />}
        title="Sort"
      />,
    );

    expect(screen.getByRole("button", { name: "Sort" })).toBeDefined();
    expect(screen.getByTestId("icon")).toBeDefined();
  });

  it("names the hint in its tooltip", () => {
    render(
      <QueryButton
        hint="Order the groups"
        title="Sort"
      />,
    );

    expect(screen.getByTestId("query-button").getAttribute("title")).toBe(
      "Order the groups",
    );
  });

  it("shows a count when given one", () => {
    render(
      <QueryButton
        count={3}
        title="Select"
      />,
    );

    expect(screen.getByTestId("query-button-count").textContent).toBe("3");
  });

  it("shows no count when none is given", () => {
    render(<QueryButton title="Select" />);

    expect(screen.queryByTestId("query-button-count")).toBeNull();
  });

  it("passes presses to its handler", () => {
    const onClick = vi.fn();

    render(
      <QueryButton
        onClick={onClick}
        title="Sort"
      />,
    );
    fireEvent.click(screen.getByTestId("query-button"));

    expect(onClick).toHaveBeenCalledExactlyOnceWith();
  });
});
