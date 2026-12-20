import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";

import { QueryOptionLink } from "./query-option-link";

import type { QueryMenuRow } from "../../../../hooks/use-query-menu-tree/hooks/use-query-menu-rows/use-query-menu-rows.types";
import type { QueryMenuRowModel } from "../../../../hooks/use-query-menu-tree/use-query-menu-tree.types";

const SEARCH = {
  filter: EMPTY_EVENT_FILTER,
  group: undefined,
  sort: undefined,
} as const;
const ROW: QueryMenuRow = {
  depth: 0,
  isBranch: false,
  isExpanded: false,
  node: {
    description: "Every event",
    label: "All Events",
    value: "all-events",
  },
  parent: undefined,
};
const MODEL: QueryMenuRowModel = {
  control: undefined,
  counts: undefined,
  ellipsis: undefined,
  isPicked: false,
  search: SEARCH,
};

describe(QueryOptionLink, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <QueryOptionLink
        className="query-option-link"
        isHighlighted={false}
        model={MODEL}
        onPress={vi.fn<() => void>()}
        row={ROW}
      />,
      { wrapper },
    );

    expect(screen.getByTestId("query-option-link").className).toBe(
      "query-option-link",
    );
  });

  it("presses on click, keeps search focus on mouse-down, and ignores disabled clicks", async () => {
    const { wrapper } = await createSearchWrapper();
    const onPress = vi.fn<() => void>();
    const { rerender } = render(
      <QueryOptionLink
        model={{ ...MODEL, isPicked: true }}
        onPress={onPress}
        row={ROW}
        isHighlighted
      />,
      { wrapper },
    );

    const link = await screen.findByRole("link", { name: /^All Events/u });

    expect(link.getAttribute("aria-current")).toBe("page");
    expect(fireEvent.mouseDown(link)).toBe(false);

    fireEvent.click(link);

    expect(onPress).toHaveBeenCalledTimes(1);

    rerender(
      <QueryOptionLink
        isHighlighted={false}
        model={MODEL}
        onPress={onPress}
        row={{ ...ROW, node: { ...ROW.node, disabled: true } }}
      />,
    );

    fireEvent.click(screen.getByRole("link", { name: /^All Events/u }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
