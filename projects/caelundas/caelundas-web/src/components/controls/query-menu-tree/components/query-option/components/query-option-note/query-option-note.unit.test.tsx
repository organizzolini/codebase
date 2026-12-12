import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryOptionNote } from "./query-option-note";

describe(QueryOptionNote, () => {
  it("applies its class name", () => {
    render(
      <QueryOptionNote
        className="query-option-note"
        note="also Benefic"
      />,
    );

    expect(screen.getByTestId("query-option-note").className).toBe(
      "query-option-note",
    );
  });

  it("shows the note", () => {
    render(<QueryOptionNote note="also Benefic" />);

    expect(screen.getByText("also Benefic")).toBeDefined();
  });

  it("draws nothing without a note", () => {
    const { rerender } = render(<QueryOptionNote />);

    expect(screen.queryByTestId("query-option-note")).toBeNull();

    rerender(<QueryOptionNote note="" />);

    expect(screen.queryByTestId("query-option-note")).toBeNull();
  });
});
