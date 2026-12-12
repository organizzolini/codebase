import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryOptionCounts } from "./query-option-counts";

describe(QueryOptionCounts, () => {
  it("applies its class name", () => {
    render(
      <QueryOptionCounts
        className="query-option-counts"
        text="3/12"
      />,
    );

    expect(screen.getByTestId("query-option-counts").className).toBe(
      "query-option-counts",
    );
  });

  it("shows the counts, named for a screen reader by what they count", () => {
    render(
      <QueryOptionCounts
        label="3/12 picked beneath"
        text="3/12"
      />,
    );

    expect(screen.getByLabelText("3/12 picked beneath").textContent).toBe(
      "3/12",
    );
  });

  it("names the counts by their own text when nothing else is said", () => {
    render(<QueryOptionCounts text="1-50" />);

    expect(screen.getByLabelText("1-50")).toBeDefined();
  });

  it("draws nothing without counts", () => {
    const { rerender } = render(<QueryOptionCounts />);

    expect(screen.queryByTestId("query-option-counts")).toBeNull();

    rerender(<QueryOptionCounts text="" />);

    expect(screen.queryByTestId("query-option-counts")).toBeNull();
  });
});
