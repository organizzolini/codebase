import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionEllipsis } from "./query-option-ellipsis";

describe(QueryOptionEllipsis, () => {
  it("applies its class name, and asks to open on a press", () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();

    render(
      <QueryOptionEllipsis
        className="query-option-ellipsis"
        ellipsis={{
          limit: undefined,
          onValueChange: vi.fn<(value: string[]) => void>(),
          picked: [],
          verb: "Filter",
        }}
        node={{ children: [], label: "Even", value: "even" }}
        onOpenChange={onOpenChange}
        open={false}
      />,
    );

    expect(screen.getByTestId("query-option-ellipsis").className).toBe(
      "query-option-ellipsis",
    );

    fireEvent.pointerDown(
      screen.getByRole("button", { name: "Even options" }),
      {
        pointerType: "touch",
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Even options" }));

    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
  });
});
