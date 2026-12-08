import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionInput } from "./query-option-input";

describe(QueryOptionInput, () => {
  it("draws nothing without an input", () => {
    render(
      <QueryOptionInput
        input={undefined}
        name="Opacity"
      />,
    );

    expect(screen.queryByTestId("query-option-input")).toBeNull();
  });

  it("applies its class name", () => {
    render(
      <QueryOptionInput
        className="query-option-input"
        input={{
          kind: "buttons",
          label: "Symbols",
          onValueChange: vi.fn<(value: string) => void>(),
          options: [{ label: "Glyphs", value: "glyphs" }],
          value: "glyphs",
        }}
        name="Symbols"
      />,
    );

    expect(screen.getByTestId("query-option-input").className).toBe(
      "query-option-input",
    );
  });

  it("draws a button group that writes the choice picked", () => {
    const onValueChange = vi.fn<(value: string) => void>();

    render(
      <QueryOptionInput
        input={{
          kind: "buttons",
          label: "Symbols",
          onValueChange,
          options: [
            { label: "Glyphs", value: "glyphs" },
            { label: "Emojis", value: "emojis" },
          ],
          value: "glyphs",
        }}
        name="Symbols"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Emojis" }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("emojis");
  });

  describe("slider", () => {
    const input = {
      kind: "slider",
      maximum: 1,
      minimum: 0,
      step: 0.05,
      unit: "",
      value: 0.3,
    } as const;

    it("reads the value out beside the slider, with its unit", () => {
      render(
        <QueryOptionInput
          input={{
            ...input,
            onValueChange: vi.fn<(value: number) => void>(),
            unit: "°",
            value: 0.35,
          }}
          name="Opacity"
        />,
      );

      expect(screen.getByText("0.35°")).toBeDefined();
      expect(
        screen.getByRole("slider", { hidden: true }).getAttribute("min"),
      ).toBe("0");
      expect(
        screen.getByRole("slider", { hidden: true }).getAttribute("max"),
      ).toBe("1");
      expect(
        screen.getByRole("slider", { hidden: true }).getAttribute("step"),
      ).toBe("0.05");
    });

    it("writes a step of the declared range, free of float noise", () => {
      const onValueChange = vi.fn<(value: number) => void>();

      render(
        <QueryOptionInput
          input={{ ...input, onValueChange }}
          name="Opacity"
        />,
      );
      fireEvent.change(screen.getByRole("slider", { hidden: true }), {
        target: { value: "0.35000000000000003" },
      });
      fireEvent.keyUp(screen.getByRole("slider", { hidden: true }), {
        key: "ArrowRight",
      });

      expect(onValueChange).toHaveBeenLastCalledWith(0.35);
    });
  });

  describe("color", () => {
    it("shows the color it holds on its trigger", () => {
      render(
        <QueryOptionInput
          input={{
            kind: "color",
            onValueChange: vi.fn<(value: string) => void>(),
            value: "#1b2a5c",
          }}
          name="Skyfield top color"
        />,
      );

      expect(
        screen.getByRole("button", { name: /Skyfield top color/u }),
      ).toBeDefined();
      expect(screen.getByText("#1B2A5C")).toBeDefined();
    });

    it("writes the hexadecimal typed in its panel in lowercase", () => {
      const onValueChange = vi.fn<(value: string) => void>();

      render(
        <QueryOptionInput
          input={{ kind: "color", onValueChange, value: "#1b2a5c" }}
          name="Skyfield top color"
        />,
      );
      fireEvent.click(
        screen.getByRole("button", { name: /Skyfield top color/u }),
      );

      const field = screen.getByDisplayValue("1B2A5C");

      fireEvent.change(field, { target: { value: "FF0000" } });
      fireEvent.keyDown(field, { key: "Enter" });
      fireEvent.blur(field);

      expect(onValueChange).toHaveBeenLastCalledWith("#ff0000");
    });
  });
});
