import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG, EMPTY_QUERY } from "../../query-bar.fixtures";

import { ArrangementStrips } from "./arrangement-strips";

describe(ArrangementStrips, () => {
  it("draws the group, sort and filter strips in turn", () => {
    render(
      <ArrangementStrips
        catalog={CATALOG}
        onChange={vi.fn<() => void>()}
        value={EMPTY_QUERY}
      />,
    );

    expect(
      screen
        .getAllByRole("group")
        .filter((group) => group.dataset["testid"] === "query-strip")
        .map((group) => group.getAttribute("aria-label")),
    ).toStrictEqual(["Group", "Sort", "Filter"]);
  });
});
