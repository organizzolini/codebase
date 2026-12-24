import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LayoutError } from "./layout-error";

describe(LayoutError, () => {
  it("applies its class name", () => {
    render(
      <LayoutError
        className="layout-error"
        error={new Error("The API answered 404")}
        onRetry={() => {}}
      />,
    );

    expect(screen.getByTestId("layout-error").className).toBe("layout-error");
  });

  it("announces the failure, and offers to retry it", () => {
    render(
      <LayoutError
        error={new Error("The API answered 404")}
        onRetry={() => {}}
      />,
    );

    expect(screen.getByText("The API answered 404")).toBeDefined();
    expect(screen.getByRole("alert")).toBeDefined();
    expect(screen.getByRole("button", { name: "Retry" })).toBeDefined();
  });

  it("names a link that cannot be read, with no retry, and leads back", () => {
    render(<LayoutError error="Unrecognized key" />);

    expect(screen.getByText("This link could not be read")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
    expect(
      screen
        .getByRole("link", { name: "Open the calendar" })
        .getAttribute("href"),
    ).toBe("/");
  });
});
