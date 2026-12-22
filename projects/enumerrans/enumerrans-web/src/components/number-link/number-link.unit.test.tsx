import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RouterWrapper } from "../../../testing/router-wrapper";

import { NumberLink } from "./number-link";

describe(NumberLink, () => {
  it("applies its class name", () => {
    render(
      <NumberLink
        className="number-link"
        value={6}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("number-link").className).toBe("number-link");
  });

  it("boxes the number in bold, linking to its page", () => {
    render(<NumberLink value={6} />, { wrapper: RouterWrapper });

    const link = screen.getByRole("link", { name: "6" });

    expect(link.getAttribute("href")).toBe("/numbers/6");
    expect(link.className.split(" ")).toStrictEqual(
      expect.arrayContaining(["border", "font-bold", "tabular-nums"]),
    );
  });
});
