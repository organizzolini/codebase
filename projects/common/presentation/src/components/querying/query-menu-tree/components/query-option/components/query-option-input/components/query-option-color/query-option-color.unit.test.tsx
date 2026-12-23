import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionColor } from "./query-option-color";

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
});
