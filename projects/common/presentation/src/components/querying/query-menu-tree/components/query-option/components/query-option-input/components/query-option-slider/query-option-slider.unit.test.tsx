import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionSlider } from "./query-option-slider";

describe(QueryOptionSlider, () => {
  it("names the slider, reads its number and writes a step", () => {
    const onValueChange = vi.fn<(value: number) => void>();

    render(
      <QueryOptionSlider
        className="query-option-slider"
        input={{
          kind: "slider",
          maximum: 10,
          minimum: 0,
          onValueChange,
          step: 1,
          unit: "°",
          value: 4,
        }}
        name="Angle"
      />,
    );

    expect(screen.getByText("4°")).toBeDefined();
    expect(screen.getByTestId("query-option-slider").className).toBe(
      "query-option-slider",
    );

    fireEvent.keyDown(screen.getByRole("slider", { hidden: true }), {
      key: "ArrowRight",
    });

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(5);
  });
});
