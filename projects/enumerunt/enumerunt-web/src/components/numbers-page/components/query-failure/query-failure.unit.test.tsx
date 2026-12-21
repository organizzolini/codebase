import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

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

  it("names what could not be read, and offers a retry when it can", () => {
    const retry = vi.fn<() => void>();

    render(
      <QueryFailure
        error={new Error("Down.")}
        onRetry={retry}
        title="The filters of Parity could not be read"
      />,
    );

    expect(
      screen.getByText("The filters of Parity could not be read"),
    ).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("offers no retry unless asked", () => {
    render(<QueryFailure error={new Error("Down.")} />);

    expect(screen.queryByRole("button")).toBeNull();
  });
});
