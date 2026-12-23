import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionButtons } from "./query-option-buttons";

describe(QueryOptionButtons, () => {
  it("presses the picked choice and calls back with another", () => {
    const onValueChange = vi.fn<(value: string) => void>();

    render(
      <QueryOptionButtons
        className="query-option-buttons"
        input={{
          kind: "buttons",
          label: "Size",
          onValueChange,
          options: [
            { label: "Small", value: "small" },
            {
              icon: <svg data-testid="icon" />,
              label: "Large",
              value: "large",
            },
          ],
          value: "small",
        }}
      />,
    );

    expect(screen.getByRole("group", { name: "Size" })).toBeDefined();
    expect(screen.getByTestId("icon").parentElement?.ariaHidden).toBe("true");
    expect(
      screen
        .getByRole("button", { name: "Small" })
        .getAttribute("aria-pressed"),
    ).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Large" }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("large");
    expect(screen.getByTestId("query-option-buttons").className).toBe(
      "query-option-buttons",
    );
  });
});
