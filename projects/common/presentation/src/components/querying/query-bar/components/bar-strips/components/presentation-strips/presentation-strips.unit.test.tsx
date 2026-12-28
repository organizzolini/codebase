import { cleanup, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CATALOG, EMPTY_QUERY } from "../../../../query-bar.fixtures";

import { PresentationStrips } from "./presentation-strips";

describe(PresentationStrips, () => {
  beforeEach(() => {
    cleanup();
  });

  it("draws the layout, display, view and select strips in turn", () => {
    render(
      <PresentationStrips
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
    ).toStrictEqual(["Layout", "Display", "View", "Select"]);
  });

  it("draws the one asked for alone", () => {
    render(
      <PresentationStrips
        catalog={CATALOG}
        onChange={vi.fn<() => void>()}
        only="view"
        value={EMPTY_QUERY}
      />,
    );

    expect(screen.getByTestId("query-strip").getAttribute("aria-label")).toBe(
      "View",
    );
  });
});
