import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PanelSelect } from "./panel-select";

const onValueChange = vi.fn<(value: string) => void>();
const OPTIONS = [
  { label: "1h/s", value: "1h" },
  { label: "1d/s", value: "1d" },
];

describe(PanelSelect, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name", () => {
    render(
      <PanelSelect
        className="panel-select"
        label="Speed"
        onValueChange={onValueChange}
        options={OPTIONS}
        value="1d"
      />,
    );

    expect(screen.getByTestId("panel-select").className).toBe("panel-select");
    expect(screen.getAllByRole("option")).toHaveLength(2);

    fireEvent.change(screen.getByRole("combobox", { name: "Speed" }), {
      target: { value: "1h" },
    });

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("1h");
  });

  it("shows its placeholder, which cannot be picked, while nothing is", () => {
    render(
      <PanelSelect
        label="Presets"
        onValueChange={onValueChange}
        options={OPTIONS}
        placeholder="Presets"
        value=""
      />,
    );

    expect(
      screen.getByRole<HTMLOptionElement>("option", { name: "Presets" })
        .disabled,
    ).toBe(true);
  });
});
