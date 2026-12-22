import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RouterWrapper } from "../../../testing/router-wrapper";

import { RouteNotFound } from "./route-not-found";

describe(RouteNotFound, () => {
  it("applies its class name", () => {
    render(
      <RouteNotFound
        className="route-not-found"
        message="Only some numbers have pages."
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("route-not-found").className).toBe(
      "route-not-found",
    );
  });

  it("shows the heading, the message and the way back to the list", () => {
    render(<RouteNotFound message="Only some numbers have pages." />, {
      wrapper: RouterWrapper,
    });

    expect(screen.getByRole("heading", { name: "Not found" })).toBeDefined();
    expect(screen.getByText("Only some numbers have pages.")).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: "Back to the list" })
        .getAttribute("href"),
    ).toBe("/?display=%5B%5D&layout=list");
  });
});
