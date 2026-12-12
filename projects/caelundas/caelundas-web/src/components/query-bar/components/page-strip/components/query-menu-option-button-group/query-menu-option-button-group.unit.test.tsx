import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryMenuOptionButtonGroup } from "./query-menu-option-button-group";

const OPTIONS = [
  { label: "Glyphs", value: "glyphs" },
  { label: "Emojis", value: "emojis" },
] as const;

describe(QueryMenuOptionButtonGroup, () => {
  it("applies its class name", () => {
    render(
      <QueryMenuOptionButtonGroup
        className="query-menu-option-button-group"
        label="Symbols"
        onValueChange={vi.fn<(value: string) => void>()}
        options={OPTIONS}
        value="glyphs"
      />,
    );

    expect(screen.getByTestId("query-menu-option-button-group").className).toBe(
      "query-menu-option-button-group",
    );
  });

  it("names the group and draws a button for each choice", () => {
    render(
      <QueryMenuOptionButtonGroup
        label="Symbols"
        onValueChange={vi.fn<(value: string) => void>()}
        options={OPTIONS}
        value="glyphs"
      />,
    );

    expect(
      screen.getAllByRole("button").map((button) => button.textContent),
    ).toStrictEqual(["Glyphs", "Emojis"]);
    expect(screen.getByRole("group", { name: "Symbols" })).toBeDefined();
  });

  it("marks only the picked choice as pressed", () => {
    render(
      <QueryMenuOptionButtonGroup
        label="Symbols"
        onValueChange={vi.fn<(value: string) => void>()}
        options={OPTIONS}
        value="emojis"
      />,
    );

    expect(
      screen
        .getByRole("button", { name: "Emojis" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      screen
        .getByRole("button", { name: "Glyphs" })
        .getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("hands the value of the choice pressed on", () => {
    const onValueChange = vi.fn<(value: string) => void>();

    render(
      <QueryMenuOptionButtonGroup
        label="Symbols"
        onValueChange={onValueChange}
        options={OPTIONS}
        value="glyphs"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Emojis" }));

    expect(onValueChange).toHaveBeenCalledWith("emojis");
  });
});
