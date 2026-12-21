import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionControl } from "./query-option-control";

describe(QueryOptionControl, () => {
  it("applies its class name", () => {
    render(
      <QueryOptionControl
        className="query-option-control"
        control={{ isRadio: false, onToggle: undefined, state: "checked" }}
        name="Aries"
      />,
    );

    expect(screen.getByTestId("query-option-control").className).toBe(
      "query-option-control",
    );
  });

  it("draws nothing without a control", () => {
    render(
      <QueryOptionControl
        control={undefined}
        name="Sign"
      />,
    );

    expect(screen.queryByTestId("query-option-control")).toBeNull();
  });

  it("shows a pick's box as the row's own, with no button of its own", () => {
    render(
      <QueryOptionControl
        control={{ isRadio: false, onToggle: undefined, state: "checked" }}
        name="Aries"
      />,
    );

    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.getByTestId("state-box-mark").dataset["state"]).toBe(
      "checked",
    );
  });

  it("makes a parent's box a checkbox that picks that tag alone", () => {
    const onToggle = vi.fn<() => void>();

    render(
      <QueryOptionControl
        control={{ isRadio: false, onToggle, state: "unchecked" }}
        name="Sign"
      />,
    );

    const box = screen.getByRole("checkbox", { name: "Sign" });

    expect(box.getAttribute("aria-checked")).toBe("false");

    fireEvent.click(box);

    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("makes a parent's box a radio in a list picking one", () => {
    render(
      <QueryOptionControl
        control={{
          isRadio: true,
          onToggle: vi.fn<() => void>(),
          state: "checked",
        }}
        name="Sign"
      />,
    );

    expect(
      screen.getByRole("radio", { name: "Sign" }).getAttribute("aria-checked"),
    ).toBe("true");
  });
});
