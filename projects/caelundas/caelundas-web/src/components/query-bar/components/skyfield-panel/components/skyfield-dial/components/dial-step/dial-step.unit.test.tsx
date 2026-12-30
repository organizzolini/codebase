import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DialStep } from "./dial-step";

describe(DialStep, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name", () => {
    render(
      <DialStep
        className="dial-step"
        step={undefined}
      />,
    );

    expect(screen.getByTestId("dial-step").className).toBe("dial-step");
    expect(screen.getByRole<HTMLButtonElement>("button").disabled).toBe(true);
  });

  it("takes its step", () => {
    const onPress = vi.fn<() => void>();
    render(<DialStep step={{ key: "next", label: "Pan up", onPress }} />);
    fireEvent.click(screen.getByRole("button", { name: "Pan up" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
