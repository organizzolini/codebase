import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TimelineError } from "./timeline-error";

describe(TimelineError, () => {
  it("says what could not be loaded, as an alert", () => {
    render(<TimelineError error={new Error("page lost")} />);

    expect(screen.getByRole("alert").textContent).toBe(
      "Some of the timeline could not be loaded: page lost",
    );
  });

  it("draws nothing when every read answered", () => {
    render(<TimelineError error={null} />);

    expect(screen.queryByRole("alert")).toBeNull();
  });
});
