import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionEllipsisButton } from "./query-option-ellipsis-button";

describe(QueryOptionEllipsisButton, () => {
  it("applies its class name", () => {
    render(
      <QueryOptionEllipsisButton
        className="query-option-ellipsis-button"
        name="Planet"
        verb="Group"
      />,
    );

    expect(
      screen.getByTestId("query-option-ellipsis-button").className,
    ).toContain("query-option-ellipsis-button");
  });

  it("is named by what it does with the tags beneath the tag", () => {
    render(
      <QueryOptionEllipsisButton
        name="Planet"
        verb="Sort"
      />,
    );

    expect(
      screen.getByRole("button", { name: "Sort by tags beneath Planet" }),
    ).toBeDefined();
  });

  it("passes the props a menu trigger gives it", () => {
    const onClick = vi.fn<() => void>();

    render(
      <QueryOptionEllipsisButton
        name="Planet"
        onClick={onClick}
        verb="Group"
      />,
    );
    fireEvent.click(screen.getByRole("button"));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("keeps a pointer press from reaching the row beneath", () => {
    const onPointerDown = vi.fn<() => void>();

    render(
      <div onPointerDown={onPointerDown}>
        <QueryOptionEllipsisButton
          name="Planet"
          verb="Group"
        />
      </div>,
    );
    fireEvent.pointerDown(screen.getByRole("button"));

    expect(onPointerDown).not.toHaveBeenCalled();
  });
});
