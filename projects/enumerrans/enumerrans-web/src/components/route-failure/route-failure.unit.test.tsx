import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RouteFailure } from "./route-failure";

describe(RouteFailure, () => {
  it("applies its class name", () => {
    render(
      <RouteFailure
        className="route-failure"
        error={new Error("The API is down.")}
        reset={vi.fn<() => void>()}
      />,
    );

    expect(screen.getByTestId("route-failure").className).toBe("route-failure");
  });

  it("heads the failure with an h1", () => {
    render(
      <RouteFailure
        error={new Error("The API is down.")}
        reset={vi.fn<() => void>()}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Something went wrong" }),
    ).toBeDefined();
  });

  it("shows why the read failed", () => {
    render(
      <RouteFailure
        error={new Error("The API is down.")}
        reset={vi.fn<() => void>()}
      />,
    );

    expect(screen.getByText("The API is down.")).toBeDefined();
    expect(screen.getByText("The numbers could not be read")).toBeDefined();
  });
});
