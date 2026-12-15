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

    expect(screen.getByRole("alert").textContent).toContain("404");
    expect(screen.getByRole("button", { name: "Retry" })).toBeDefined();
  });
});
