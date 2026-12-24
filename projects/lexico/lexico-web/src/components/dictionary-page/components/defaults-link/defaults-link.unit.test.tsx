import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RouterWrapper } from "../../../../../testing/router-wrapper";

import { DefaultsLink } from "./defaults-link";

describe(DefaultsLink, () => {
  it("applies its class name", async () => {
    render(<DefaultsLink className="defaults-link" />, {
      wrapper: RouterWrapper,
    });
    await screen.findByTestId("defaults-link");

    expect(screen.getByTestId("defaults-link").className).toBe("defaults-link");
  });

  it("leads to the page it is on, with no query", async () => {
    render(<DefaultsLink />, { wrapper: RouterWrapper });

    await expect(
      screen.findByRole("link", { name: "Back to the defaults" }),
    ).resolves.toHaveProperty("pathname", "/");
  });
});
