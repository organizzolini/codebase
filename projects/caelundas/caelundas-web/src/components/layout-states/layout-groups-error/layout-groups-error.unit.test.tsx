import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LayoutGroupsError } from "./layout-groups-error";

describe(LayoutGroupsError, () => {
  it("applies its class name", () => {
    render(
      <LayoutGroupsError
        className="layout-groups-error"
        error={new Error("page lost")}
        subject="timeline"
      />,
    );

    expect(screen.getByTestId("layout-groups-error").className).toBe(
      "layout-groups-error",
    );
  });

  it("says what could not be loaded, as an alert", () => {
    render(
      <LayoutGroupsError
        error={new Error("page lost")}
        subject="timeline"
      />,
    );

    expect(screen.getByRole("alert").textContent).toBe(
      "Some of the timeline could not be loaded: page lost",
    );
  });

  it("draws nothing when every read answered", () => {
    render(
      <LayoutGroupsError
        error={null}
        subject="timeline"
      />,
    );

    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("offers a retry that reads again what failed", () => {
    const onRetry = vi.fn();

    render(
      <LayoutGroupsError
        error={new Error("page lost")}
        onRetry={onRetry}
        subject="timeline"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("offers no retry when the layout names no handler", () => {
    render(
      <LayoutGroupsError
        error={new Error("page lost")}
        subject="timeline"
      />,
    );

    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
  });
});
