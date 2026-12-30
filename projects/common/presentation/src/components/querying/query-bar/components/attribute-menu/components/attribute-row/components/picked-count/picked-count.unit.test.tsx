import { cleanup, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { PickedCount } from "./picked-count";

describe(PickedCount, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name", () => {
    render(
      <PickedCount
        beneath={1}
        className="picked-count"
      />,
    );

    expect(screen.getByTestId("picked-count").className).toContain(
      "picked-count",
    );
  });

  it("draws a number alone and says what it counts", () => {
    render(<PickedCount beneath={2} />);

    expect(screen.getByTestId("picked-count").textContent).toBe("2 picked");
    expect(screen.getByText("picked").className).toContain("sr-only");
  });

  it("says an input is set", () => {
    render(<PickedCount beneath="Set" />);

    expect(screen.getByTestId("picked-count").textContent).toBe("Set");
  });

  it("draws nothing when nothing is picked", () => {
    render(<PickedCount beneath={undefined} />);

    expect(screen.queryByTestId("picked-count")).toBeNull();
  });
});
