import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ChartsNotice } from "./charts-notice";

describe(ChartsNotice, () => {
  it("says there is nothing to chart", () => {
    render(<ChartsNotice />);

    expect(screen.getByText("Nothing to chart")).toBeDefined();
  });

  it("applies its class name", () => {
    const { container } = render(<ChartsNotice className="charts-notice" />);

    expect(container.querySelector(".charts-notice")).not.toBeNull();
  });
});
