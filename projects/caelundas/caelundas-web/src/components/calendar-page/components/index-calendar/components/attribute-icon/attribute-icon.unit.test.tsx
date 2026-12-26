import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AttributeIcon } from "./attribute-icon";

describe(AttributeIcon, () => {
  it("applies its class name", () => {
    render(
      <AttributeIcon
        className="attribute-icon"
        name="moon"
      />,
    );

    expect(screen.getByTestId("attribute-icon").className).toBe(
      "attribute-icon",
    );
  });

  it("draws the lucide icon of the slug", async () => {
    expect.hasAssertions();

    const { container } = render(<AttributeIcon name="moon" />);

    await waitFor(() => {
      expect(container.querySelector("svg")).not.toBeNull();
    });
  });

  it("draws nothing for a slug lucide does not have", () => {
    expect.hasAssertions();

    const { container } = render(<AttributeIcon name="not-an-icon" />);

    expect(container.innerHTML).toBe("");
  });
});
