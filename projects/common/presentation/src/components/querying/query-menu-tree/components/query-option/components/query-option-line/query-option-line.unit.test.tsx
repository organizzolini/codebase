import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionLine } from "./query-option-line";

import type { QueryOptionTree } from "../../../../query-menu-tree.types";

const TREE: QueryOptionTree = {
  active: undefined,
  isBlocked: () => false,
  multiple: true,
  onCheck: vi.fn<QueryOptionTree["onCheck"]>(),
  onFocus: vi.fn<QueryOptionTree["onFocus"]>(),
  onKeyDown: vi.fn<QueryOptionTree["onKeyDown"]>(),
  onPress: vi.fn<QueryOptionTree["onPress"]>(),
  picked: [],
};

describe(QueryOptionLine, () => {
  it("draws a leaf's mark and name under its class name", () => {
    render(
      <QueryOptionLine
        className="query-option-line"
        counts={undefined}
        isBlocked={false}
        labelId="name"
        menu={{
          ellipsis: undefined,
          isOpen: false,
          openFromKey: () => false,
          setOpen: vi.fn<(open: boolean) => void>(),
        }}
        render={undefined}
        row={{
          depth: 0,
          isBranch: false,
          isExpanded: false,
          key: "one",
          node: { label: "One", value: "one" },
          parent: undefined,
        }}
        tree={TREE}
        checked
      />,
    );

    expect(
      screen
        .getByTestId("query-option-line")
        .classList.contains("query-option-line"),
    ).toBe(true);
    expect(screen.getByText("One").id).toBe("name");
    expect(screen.getByTestId("query-option-check")).toHaveProperty(
      "dataset.state",
      "checked",
    );
  });
});
