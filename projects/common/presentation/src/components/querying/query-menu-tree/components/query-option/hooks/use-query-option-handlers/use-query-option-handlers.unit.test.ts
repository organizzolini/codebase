import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { useQueryOptionHandlers } from "./use-query-option-handlers";

import type { QueryOptionTree } from "../../../../query-menu-tree.types";

describe(useQueryOptionHandlers, () => {
  it("presses its own row on a click", () => {
    const onPress = vi.fn<QueryOptionTree["onPress"]>();
    const row = {
      depth: 0,
      isBranch: false,
      isExpanded: false,
      key: "one",
      node: { label: "One", value: "one" },
      parent: undefined,
    };
    const { result } = renderHook(() =>
      useQueryOptionHandlers(
        row,
        {
          active: undefined,
          isBlocked: () => false,
          multiple: true,
          onCheck: () => {},
          onFocus: () => {},
          onKeyDown: () => {},
          onPress,
          picked: [],
        },
        { isLink: false, openMenuFromKey: () => false },
      ),
    );
    render(
      createElement(
        "div",
        { onClick: result.current.onClick, role: "treeitem" },
        "One",
      ),
    );

    fireEvent.click(screen.getByRole("treeitem"));

    expect(onPress).toHaveBeenCalledExactlyOnceWith(row);
  });
});
