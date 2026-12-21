import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryFailure } from "./query-failure";

describe(QueryFailure, () => {
  it("applies its class name", () => {
    render(
      <QueryFailure
        className="query-failure"
        error={new Error("Down.")}
      />,
    );

    expect(screen.getByTestId("query-failure").className).toBe("query-failure");
  });

  it("shows the message of a read that failed", () => {
    render(<QueryFailure error={new Error("Down.")} />);

    expect(screen.getByText("The numbers could not be read")).toBeDefined();
    expect(screen.getByText("Down.")).toBeDefined();
    expect(screen.queryByRole("link")).toBeNull();
  });
});
