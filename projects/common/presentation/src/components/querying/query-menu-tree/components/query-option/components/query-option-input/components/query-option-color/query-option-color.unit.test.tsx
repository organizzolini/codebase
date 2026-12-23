import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionColor } from "./query-option-color";

import type { ReactNode } from "react";

describe(QueryOptionColor, () => {
  it("names its trigger and shows the hexadecimal", () => {
    render(
      <QueryOptionColor
        className="query-option-color"
        input={{
          kind: "color",
          onValueChange: vi.fn<(value: string) => void>(),
          value: "#ff0000",
        }}
        name="Tint"
      />,
    );

    expect(screen.getByRole("button", { name: /Tint/ }).textContent).toContain(
      "#FF0000",
    );
    expect(screen.getByTestId("query-option-color").className).toBe(
      "query-option-color",
    );
  });

  it("drops the picked color once the value changes, though it changes back", async () => {
    const draw = (value: string): ReactNode => (
      <QueryOptionColor
        input={{ kind: "color", onValueChange: () => {}, value }}
        name="Tint"
      />
    );
    const { rerender } = render(draw("#ff0000"));
    const trigger = screen.getByRole("button", { name: /Tint/ });

    fireEvent.click(trigger);
    fireEvent.keyDown(await screen.findByRole("slider", { name: /hue/i }), {
      key: "ArrowRight",
    });

    expect(trigger.textContent).not.toContain("#FF0000");

    rerender(draw("#0000ff"));
    rerender(draw("#ff0000"));

    expect(trigger.textContent).toContain("#FF0000");
  });
});
