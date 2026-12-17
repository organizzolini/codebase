import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ChartsNotice } from "./charts-notice";

describe(ChartsNotice, () => {
  it("applies its class name", () => {
    render(<ChartsNotice className="charts-notice" />);

    expect(screen.getByTestId("charts-notice").className).toBe("charts-notice");
  });

  it("says there is nothing to chart", () => {
    render(<ChartsNotice />);

    expect(screen.getByText("Nothing to chart")).toBeDefined();
  });
});
