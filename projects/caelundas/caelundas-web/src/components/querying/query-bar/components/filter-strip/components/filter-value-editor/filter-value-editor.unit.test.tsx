import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FilterValueEditor } from "./filter-value-editor";

describe(FilterValueEditor, () => {
  it("applies its class name", () => {
    render(
      <FilterValueEditor
        className="filter-value-editor"
        count={1}
        kind="text"
        label="Text"
        onApply={vi.fn<() => void>()}
        value={null}
      />,
    );

    expect(screen.getByTestId("filter-value-editor").className).toBe(
      "filter-value-editor",
    );
  });

  it("applies the text typed, on Enter or Apply", () => {
    const onApply = vi.fn<(value: unknown) => void>();

    render(
      <FilterValueEditor
        count={1}
        kind="text"
        label="Text"
        onApply={onApply}
        value="moon"
      />,
    );

    const input = screen.getByLabelText("Text");

    fireEvent.change(input, { target: { value: "sun" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onApply).toHaveBeenLastCalledWith("sun");

    fireEvent.change(input, { target: { value: "mars" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onApply).toHaveBeenLastCalledWith("mars");
  });

  it("applies a number as a number, and nothing for a blank one", () => {
    const onApply = vi.fn<(value: unknown) => void>();

    render(
      <FilterValueEditor
        count={1}
        kind="number"
        label="Hour"
        onApply={onApply}
        value={null}
      />,
    );

    const input = screen.getByLabelText("Hour");

    fireEvent.change(input, { target: { value: "22" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onApply).toHaveBeenLastCalledWith(22);

    fireEvent.change(input, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onApply).toHaveBeenLastCalledWith(null);
  });

  it("applies the two ends of a range", () => {
    const onApply = vi.fn<(value: unknown) => void>();

    render(
      <FilterValueEditor
        count={2}
        kind="date"
        label="Date"
        onApply={onApply}
        value={["2026-03-01", "2026-03-31"]}
      />,
    );
    fireEvent.change(screen.getByLabelText("Date from"), {
      target: { value: "2026-03-05" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onApply).toHaveBeenLastCalledWith(["2026-03-05", "2026-03-31"]);
  });

  it("applies a half range as it stands, the missing end empty", () => {
    const onApply = vi.fn<(value: unknown) => void>();

    render(
      <FilterValueEditor
        count={2}
        kind="number"
        label="Hour"
        onApply={onApply}
        value={null}
      />,
    );
    fireEvent.change(screen.getByLabelText("Hour from"), {
      target: { value: "5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onApply).toHaveBeenLastCalledWith([5, null]);
  });
});
