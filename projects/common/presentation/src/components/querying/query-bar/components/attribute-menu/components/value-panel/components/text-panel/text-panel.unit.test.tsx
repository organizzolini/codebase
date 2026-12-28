import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TextPanel } from "./text-panel";

describe(TextPanel, () => {
  it("takes no more characters than the API does", () => {
    render(
      <TextPanel
        label="Title value"
        onApply={() => {}}
        value=""
      />,
    );

    expect(screen.getByRole<HTMLInputElement>("textbox").maxLength).toBe(256);
  });

  it("applies its class name", () => {
    render(
      <TextPanel
        className="text-panel"
        label="Title value"
        onApply={() => {}}
        value=""
      />,
    );

    expect(screen.getByTestId("text-panel").className).toBe("text-panel");
  });

  it("writes only on Enter or Apply", () => {
    const onApply = vi.fn<(value: string) => void>();

    render(
      <TextPanel
        label="Title value"
        onApply={onApply}
        value="am"
      />,
    );
    const input = screen.getByRole<HTMLInputElement>("textbox", {
      name: "Title value",
    });

    fireEvent.change(input, { target: { value: "amāre, a/b" } });

    expect(onApply).not.toHaveBeenCalled();

    fireEvent.submit(input);
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onApply.mock.calls).toStrictEqual([["amāre, a/b"], ["amāre, a/b"]]);
  });
});
