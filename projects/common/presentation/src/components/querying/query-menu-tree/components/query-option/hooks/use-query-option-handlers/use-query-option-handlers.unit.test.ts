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

  it("leaves a modified click or Enter on a link to the browser", () => {
    const onPress = vi.fn<QueryOptionTree["onPress"]>();
    const onLink = vi.fn<(isNewTab: boolean) => void>();
    const { result } = renderHook(() =>
      useQueryOptionHandlers(
        {
          depth: 0,
          isBranch: false,
          isExpanded: false,
          key: "one",
          node: { label: "One", value: "one" },
          parent: undefined,
        },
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
        { isLink: true, openMenuFromKey: () => false },
      ),
    );
    render(
      createElement(
        "div",
        { ...result.current, role: "treeitem", tabIndex: 0 },
        createElement(
          "a",
          {
            "data-slot": "query-option-link",
            href: "#one",
            onClick: (event: { ctrlKey: boolean; metaKey: boolean }) => {
              onLink(event.ctrlKey || event.metaKey);
            },
          },
          "One",
        ),
      ),
    );

    for (const key of ["altKey", "ctrlKey", "metaKey", "shiftKey"]) {
      fireEvent.click(screen.getByRole("link"), { [key]: true });
    }
    fireEvent.keyDown(screen.getByRole("treeitem"), {
      ctrlKey: true,
      key: "Enter",
    });
    fireEvent.keyDown(screen.getByRole("treeitem"), {
      key: "Enter",
      metaKey: true,
    });

    expect(onPress).not.toHaveBeenCalled();
    expect(onLink.mock.calls.slice(-2)).toStrictEqual([[true], [true]]);

    fireEvent.keyDown(screen.getByRole("treeitem"), { key: "Enter" });

    expect(onLink).toHaveBeenLastCalledWith(false);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
