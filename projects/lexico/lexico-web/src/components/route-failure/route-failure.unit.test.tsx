import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ApiError } from "@codebase/presentation";

import { RouterWrapper } from "../../../testing/router-wrapper";

import { RouteFailure } from "./route-failure";

describe(RouteFailure, () => {
  it("applies its class name", () => {
    render(
      <RouteFailure
        className="route-failure"
        error={new Error("unseen")}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("route-failure").className).toBe("route-failure");
  });

  it("says why a read failed, in the words the read chose", () => {
    render(
      <RouteFailure
        error={new ApiError("The library could not answer.", undefined)}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByRole("alert").textContent).toContain(
      "The library could not answer.",
    );
  });

  it("shows only general words for any other error", () => {
    render(<RouteFailure error={new Error("connect localhost:5003")} />, {
      wrapper: RouterWrapper,
    });

    expect(screen.getByRole("alert").textContent).toContain(
      "Something went wrong. Try again in a moment.",
    );
    expect(document.body.textContent).not.toContain("localhost");
  });
});
