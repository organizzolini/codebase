import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BoundsForm } from "./bounds-form";

describe(BoundsForm, () => {
  it("applies its class name", () => {
    render(
      <BoundsForm
        boxes={[]}
        className="bounds"
        onApply={() => {}}
      />,
    );

    expect(screen.getByTestId("bounds-form").className).toBe("bounds");
  });

  it.each([
    [{}, 1],
    [{ error: "Wrong." }, 0],
    [{ blocked: "Full." }, 0],
  ])("given %j, applies %i times", (state, times) => {
    const onApply = vi.fn<() => void>();

    render(
      <BoundsForm
        {...state}
        boxes={[]}
        onApply={onApply}
      />,
    );
    fireEvent.submit(screen.getByTestId("bounds-form"));

    expect(onApply).toHaveBeenCalledTimes(times);
  });
});
