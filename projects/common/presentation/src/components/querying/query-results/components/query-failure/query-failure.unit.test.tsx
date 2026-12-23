import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryFailure } from "./query-failure";

describe(QueryFailure, () => {
  it("applies its class name", () => {
    render(
      <QueryFailure
        className="query-failure"
        error={new Error("Down.")}
        title="Unread"
      />,
    );

    expect(screen.getByTestId("query-failure").className).toBe("query-failure");
  });

  it("shows its title and why, offering nothing unasked", () => {
    render(
      <QueryFailure
        error={new Error("Down.")}
        title="Unread"
      />,
    );

    expect(screen.getByText("Unread")).toBeDefined();
    expect(screen.getByText("Down.")).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("offers the application's action and a retry", () => {
    const retry = vi.fn<() => void>();

    render(
      <QueryFailure
        action={<a href="/">Back</a>}
        error={new Error("Down.")}
        onRetry={retry}
        title="Unread"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByRole("link", { name: "Back" })).toBeDefined();
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
