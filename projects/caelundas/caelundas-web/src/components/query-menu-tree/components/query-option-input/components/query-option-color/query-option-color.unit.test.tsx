import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionColor } from "./query-option-color";

describe(QueryOptionColor, () => {
  it("applies its class name", () => {
    render(
      <QueryOptionColor
        className="query-option-color"
        input={{
          kind: "color",
          onValueChange: vi.fn<(value: string) => void>(),
          value: "#ffffff",
        }}
        name="Opacity"
      />,
    );

    expect(screen.getByTestId("query-option-color").className).toBe(
      "query-option-color",
    );
  });
});
