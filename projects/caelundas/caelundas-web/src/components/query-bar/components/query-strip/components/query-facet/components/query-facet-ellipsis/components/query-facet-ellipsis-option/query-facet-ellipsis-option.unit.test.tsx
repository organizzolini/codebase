import { fireEvent, render, screen } from "@testing-library/react";
import { Crosshair } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { DropdownMenu, DropdownMenuContent } from "@codebase/presentation";

import { QueryFacetEllipsisOption } from "./query-facet-ellipsis-option";

import type { QueryFacetEllipsisOptionModel } from "../../hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type { ReactNode } from "react";

const OPTION: QueryFacetEllipsisOptionModel = {
  disabled: false,
  Icon: Crosshair,
  key: "only",
  label: "Only",
  onSelect: vi.fn(),
};

function OpenMenu({ children }: { children: ReactNode }): ReactNode {
  return (
    <DropdownMenu open>
      <DropdownMenuContent>{children}</DropdownMenuContent>
    </DropdownMenu>
  );
}

function renderOption(
  option: Partial<QueryFacetEllipsisOptionModel> = {},
): void {
  render(<QueryFacetEllipsisOption option={{ ...OPTION, ...option }} />, {
    wrapper: OpenMenu,
  });
}

describe(QueryFacetEllipsisOption, () => {
  it("applies its class name", () => {
    render(
      <QueryFacetEllipsisOption
        className="query-facet-ellipsis-option"
        option={OPTION}
      />,
      { wrapper: OpenMenu },
    );

    expect(screen.getByTestId("query-facet-ellipsis-option").className).toBe(
      "query-facet-ellipsis-option",
    );
  });

  it("shows its label", () => {
    renderOption();

    expect(screen.getByText("Only")).toBeDefined();
  });

  it("does what it is given when pressed", () => {
    const onSelect = vi.fn();

    renderOption({ onSelect });
    fireEvent.click(screen.getByRole("menuitem", { name: "Only" }));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith();
  });

  it("is disabled when it has nothing to do", () => {
    renderOption({ disabled: true, onSelect: undefined });

    expect(
      screen
        .getByRole("menuitem", { name: "Only" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
  });
});
