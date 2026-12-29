import { render, screen } from "@testing-library/react";
import { Calendar } from "lucide-react";
import { describe, expect, it } from "vitest";

import { TimeLabelOption } from "./time-label-option";

describe(TimeLabelOption, () => {
  it("applies its class name", () => {
    render(
      <TimeLabelOption
        className="time-label-option"
        icon={<Calendar aria-hidden="true" />}
        label="Open day"
      />,
    );

    expect(screen.getByTestId("time-label-option").className).toBe(
      "time-label-option",
    );
  });

  it("draws the icon it is given", () => {
    render(
      <TimeLabelOption
        icon={<Calendar aria-hidden="true" />}
        label="Open day"
      />,
    );

    expect(
      screen.getByTestId("time-label-option").querySelector("svg"),
    ).not.toBeNull();
  });

  it("names its level beside its icon", () => {
    render(
      <TimeLabelOption
        icon={<Calendar aria-hidden="true" />}
        label="Open day"
      />,
    );

    expect(screen.getByTestId("time-label-option").textContent).toBe(
      "Open day",
    );
  });
});
