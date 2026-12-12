import { fireEvent, render, screen } from "@testing-library/react";
import { Crosshair } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { DropdownMenu, DropdownMenuContent } from "@codebase/presentation";

import { QueryFacetEllipsisOption } from "./query-facet-ellipsis-option";

import type { QueryFacetEllipsisOptionModel } from "../../../../../../../hooks/query-strip/use-query-facet-ellipsis/use-query-facet-ellipsis.types";

function renderOption(
  option: Partial<QueryFacetEllipsisOptionModel> = {},
  className?: string,
): void {
  render(
    <DropdownMenu open>
      <DropdownMenuContent>
        <QueryFacetEllipsisOption
          className={className}
          option={{
            disabled: false,
            Icon: Crosshair,
            key: "only",
            label: "Only",
            onSelect: vi.fn(),
            ...option,
          }}
        />
      </DropdownMenuContent>
    </DropdownMenu>,
  );
}

describe(QueryFacetEllipsisOption, () => {
  it("applies its class name", () => {
    renderOption({}, "query-facet-ellipsis-option");

    expect(
      screen.getByTestId("query-facet-ellipsis-option").className,
    ).toContain("query-facet-ellipsis-option");
  });

  it("shows its label", () => {
    renderOption();

    expect(screen.getByText("Only")).toBeDefined();
  });

  it("does what it is given when pressed", () => {
    const onSelect = vi.fn();

    renderOption({ onSelect });
    fireEvent.click(screen.getByTestId("query-facet-ellipsis-option"));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith();
  });

  it("is disabled when it has nothing to do", () => {
    renderOption({ disabled: true, onSelect: undefined });

    expect(
      screen
        .getByTestId("query-facet-ellipsis-option")
        .getAttribute("aria-disabled"),
    ).toBe("true");
  });
});
