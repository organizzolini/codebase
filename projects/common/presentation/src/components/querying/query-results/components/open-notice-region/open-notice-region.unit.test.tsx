import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OpenNoticeRegion } from "./open-notice-region";

describe(OpenNoticeRegion, () => {
  it("applies its class name", () => {
    render(
      <OpenNoticeRegion
        className="open-notice-region"
        notice={undefined}
      />,
    );

    expect(screen.getByRole("status").className).toBe("open-notice-region");
  });

  it("is always drawn, and redraws each refusal's words to announce them", () => {
    const { rerender } = render(<OpenNoticeRegion notice={undefined} />);
    const region = screen.getByRole("status");

    expect(region.textContent).toBe("");

    rerender(<OpenNoticeRegion notice={{ key: 1, text: "Full." }} />);
    const first = screen.getByText("Full.");
    rerender(<OpenNoticeRegion notice={{ key: 2, text: "Full." }} />);

    expect(screen.getByRole("status")).toBe(region);
    expect(screen.getByText("Full.")).not.toBe(first);
  });
});
