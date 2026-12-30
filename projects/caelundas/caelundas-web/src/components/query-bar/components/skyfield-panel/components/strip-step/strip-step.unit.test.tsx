import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { StripStep } from "./strip-step";

describe(StripStep, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name", () => {
    render(
      <StripStep
        className="strip-step"
        step={undefined}
      />,
    );

    expect(screen.getByTestId("strip-step").className).toBe("strip-step");
    expect(screen.getByRole<HTMLButtonElement>("button").disabled).toBe(true);
  });

  it("takes its step", () => {
    const onPress = vi.fn<() => void>();
    render(<StripStep step={{ key: "next", label: "Pan up", onPress }} />);
    fireEvent.click(screen.getByRole("button", { name: "Pan up" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
