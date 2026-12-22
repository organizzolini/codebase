import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RouterWrapper } from "../../../testing/router-wrapper";

import { RootNotFound } from "./root-not-found";

describe(RootNotFound, () => {
  it("applies its class name", () => {
    render(<RootNotFound className="root-not-found" />, {
      wrapper: RouterWrapper,
    });

    expect(screen.getByTestId("root-not-found").className).toBe(
      "root-not-found",
    );
  });

  it("says the page does not exist", () => {
    render(<RootNotFound />, { wrapper: RouterWrapper });

    expect(screen.getByText("This page does not exist.")).toBeDefined();
  });
});
