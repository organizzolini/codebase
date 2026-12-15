import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DropdownMenu } from "@codebase/presentation";

import { QueryOptionEllipsisMenu } from "./query-option-ellipsis-menu";

describe(QueryOptionEllipsisMenu, () => {
  it("applies its class name", () => {
    render(
      <DropdownMenu open>
        <QueryOptionEllipsisMenu className="query-option-ellipsis-menu">
          <span>item</span>
        </QueryOptionEllipsisMenu>
      </DropdownMenu>,
    );

    expect(
      screen.getByTestId("query-option-ellipsis-menu").className,
    ).toContain("query-option-ellipsis-menu");
  });

  it("lists its items", () => {
    render(
      <DropdownMenu open>
        <QueryOptionEllipsisMenu>
          <span>Group by children</span>
        </QueryOptionEllipsisMenu>
      </DropdownMenu>,
    );

    expect(screen.getByText("Group by children")).toBeDefined();
  });

  it("keeps a click from reaching the row beneath", () => {
    const onClick = vi.fn<() => void>();

    render(
      <div
        onClick={onClick}
        role="presentation"
      >
        <DropdownMenu open>
          <QueryOptionEllipsisMenu>
            <span>Group by children</span>
          </QueryOptionEllipsisMenu>
        </DropdownMenu>
      </div>,
    );
    fireEvent.click(screen.getByText("Group by children"));

    expect(onClick).not.toHaveBeenCalled();
  });
});
