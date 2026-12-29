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

  it("draws its icon, hidden from a screen reader", () => {
    render(
      <TimeLabelOption
        icon={<Calendar aria-hidden="true" />}
        label="Open day"
      />,
    );

    expect(
      screen
        .getByTestId("time-label-option")
        .querySelector("svg")
        ?.getAttribute("aria-hidden"),
    ).toBe("true");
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
