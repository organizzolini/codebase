import { render, screen } from "@testing-library/react";
import { Calendar } from "lucide-react";
import { describe, expect, it } from "vitest";

import { TimeLabelOption } from "./time-label-option";

describe(TimeLabelOption, () => {
  it("applies its class name", () => {
    render(
      <TimeLabelOption
        className="time-label-option"
        Icon={Calendar}
        label="Open day"
      />,
    );

    expect(screen.getByTestId("time-label-option").className).toBe(
      "time-label-option",
    );
  });

  it("names its level beside its icon", () => {
    render(
      <TimeLabelOption
        Icon={Calendar}
        label="Open day"
      />,
    );

    expect(screen.getByTestId("time-label-option").textContent).toBe(
      "Open day",
    );
  });
});
