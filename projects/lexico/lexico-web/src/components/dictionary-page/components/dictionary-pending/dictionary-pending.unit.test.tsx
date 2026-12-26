import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DictionaryPending } from "./dictionary-pending";

describe(DictionaryPending, () => {
  it("applies its class name", () => {
    render(<DictionaryPending className="dictionary-pending" />);

    expect(screen.getByTestId("dictionary-pending").className).toBe(
      "dictionary-pending",
    );
  });

  it("names the page and shows that it is loading", () => {
    render(<DictionaryPending />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Dictionary",
    );
    expect(screen.getByRole("status", { name: "Loading" })).toBeDefined();
  });
});
