import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG, EMPTY_QUERY } from "../../query-bar.fixtures";

import { BarStrips } from "./bar-strips";

describe(BarStrips, () => {
  it("draws the strips asked for, in their order, then a page's own", () => {
    const { container } = render(
      <BarStrips
        catalog={CATALOG}
        onChange={vi.fn<() => void>()}
        renderValuePanel={() => null}
        strips={["view", "sort", "layout"]}
        value={EMPTY_QUERY}
      >
        <i>Own</i>
      </BarStrips>,
    );

    expect(
      screen
        .getAllByRole("group")
        .filter((group) => group.dataset["testid"] === "query-strip")
        .map((group) => group.getAttribute("aria-label")),
    ).toStrictEqual(["View", "Sort", "Layout"]);
    expect(container.lastElementChild?.textContent).toBe("Own");
  });
});
