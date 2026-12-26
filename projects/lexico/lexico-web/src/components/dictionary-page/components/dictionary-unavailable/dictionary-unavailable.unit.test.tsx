import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DictionaryUnavailable } from "./dictionary-unavailable";

vi.hoisted(() => {
  vi.resetModules();
});

const { invalidate } = vi.hoisted(() => ({
  invalidate: vi.fn<() => Promise<void>>(),
}));

vi.mock("@tanstack/react-router", () => ({
  useRouter: () => ({ invalidate }),
}));

describe(DictionaryUnavailable, () => {
  it("applies its class name", () => {
    render(<DictionaryUnavailable className="dictionary-unavailable" />);

    expect(screen.getByTestId("dictionary-unavailable").className).toBe(
      "dictionary-unavailable",
    );
  });

  it("says the dictionary is unavailable, and asks again", () => {
    render(<DictionaryUnavailable />);

    expect(
      screen.getByText("The dictionary is unavailable right now."),
    ).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(invalidate).toHaveBeenCalledTimes(1);
  });
});
