import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { QueryActions } from "./query-actions";

import type { QueryState } from "../../../../query-bar.types";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const QUERY: QueryState = {
  display: [],
  grouping: { levels: ["color", "shape"] },
  layout: "table",
};

describe(QueryActions, () => {
  beforeEach(() => {
    cleanup();
  });

  it("tells the query a move makes", async () => {
    const onChange = vi.fn<(query: QueryState) => void>();
    render(
      <QueryActions
        at={1}
        className="query-actions"
        index={indexAttributes(SAMPLE_ATTRIBUTES)}
        onChange={onChange}
        query={QUERY}
        strip="group"
        trigger={<button type="button">shape</button>}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "shape" }));

    const menu = await screen.findByRole("menu");

    expect(menu.className).toContain("query-actions");

    fireEvent.click(screen.getByRole("menuitem", { name: "Move left" }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...QUERY,
      grouping: { levels: ["shape", "color"] },
    });
  });

  it("tells which level to collapse or expand", async () => {
    const onCollapseAll = vi.fn<(level: number) => void>();
    const onExpandAll = vi.fn<(level: number) => void>();
    render(
      <QueryActions
        at={1}
        index={indexAttributes(SAMPLE_ATTRIBUTES)}
        onChange={vi.fn<() => void>()}
        onCollapseAll={onCollapseAll}
        onExpandAll={onExpandAll}
        query={QUERY}
        strip="group"
        trigger={<button type="button">shape</button>}
      />,
    );

    for (const name of ["Collapse all", "Expand all"]) {
      fireEvent.click(screen.getByRole("button", { name: "shape" }));
      await screen.findByRole("menu");
      fireEvent.click(screen.getByRole("menuitem", { name }));
    }

    expect(onCollapseAll).toHaveBeenCalledExactlyOnceWith(1);
    expect(onExpandAll).toHaveBeenCalledExactlyOnceWith(1);
  });
});
