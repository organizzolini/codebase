import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../attribute-menu/attribute-menu.fixtures";

import { QueryActions } from "./query-actions";

import type { QueryState } from "../../../../query-bar.types";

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
        attributes={SAMPLE_ATTRIBUTES}
        className="query-actions"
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
});
