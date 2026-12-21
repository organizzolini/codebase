import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DropdownMenu, DropdownMenuContent } from "@codebase/presentation";

import { QueryOptionEllipsisOption } from "./query-option-ellipsis-option";

import type { NodeRelation } from "../../../../../../../../hooks/use-node-menu/use-node-menu.types";
import type { ReactNode } from "react";

function OpenMenu({ children }: { children: ReactNode }): ReactNode {
  return (
    <DropdownMenu open>
      <DropdownMenuContent>{children}</DropdownMenuContent>
    </DropdownMenu>
  );
}

function renderOption(
  properties: Partial<{
    className: string;
    onSelect: (relation: NodeRelation) => void;
    relation: NodeRelation;
    state: "checked" | "indeterminate" | "unchecked";
  }> = {},
): ReactNode {
  return (
    <DropdownMenu open>
      <DropdownMenuContent>
        <QueryOptionEllipsisOption
          onSelect={vi.fn<(relation: NodeRelation) => void>()}
          relation="children"
          state="unchecked"
          verb="Group"
          {...properties}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

describe(QueryOptionEllipsisOption, () => {
  it("applies its class name", () => {
    render(
      <QueryOptionEllipsisOption
        className="query-option-ellipsis-option"
        onSelect={vi.fn<(relation: NodeRelation) => void>()}
        relation="children"
        state="unchecked"
        verb="Group"
      />,
      { wrapper: OpenMenu },
    );

    expect(screen.getByTestId("query-option-ellipsis-option").className).toBe(
      "query-option-ellipsis-option",
    );
  });

  it("is a checkbox item named for what it does with the tags", () => {
    render(renderOption({ relation: "leaves", state: "checked" }));

    expect(
      screen
        .getByRole("menuitemcheckbox", { name: "Group by leaves" })
        .getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("reads mixed when only some of its tags are picked", () => {
    render(renderOption({ state: "indeterminate" }));

    expect(
      screen.getByRole("menuitemcheckbox").getAttribute("aria-checked"),
    ).toBe("mixed");
  });

  it("takes its tags when pressed", () => {
    const onSelect = vi.fn<(relation: NodeRelation) => void>();

    render(renderOption({ onSelect, relation: "descendants" }));
    fireEvent.click(screen.getByRole("menuitemcheckbox"));

    expect(onSelect).toHaveBeenCalledWith("descendants");
  });
});
