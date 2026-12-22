import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LevelStatus } from "./level-status";

describe(LevelStatus, () => {
  it("applies its class name", () => {
    render(
      <LevelStatus
        className="level-status"
        onRetry={vi.fn<() => void>()}
        total={0}
      />,
    );

    expect(screen.getByTestId("level-status").className).toBe("level-status");
    expect(screen.getByTestId("level-status").textContent).toBe("No results");
  });

  it("says why it failed before anything else", () => {
    render(
      <LevelStatus
        error={new Error("Down.")}
        onRetry={vi.fn<() => void>()}
        total={undefined}
      />,
    );

    expect(screen.getByText("Down.")).toBeDefined();
    expect(screen.queryByLabelText("Loading")).toBeNull();
  });
});
