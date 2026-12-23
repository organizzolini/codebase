import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LevelStatus } from "./level-status";

describe(LevelStatus, () => {
  it("applies its class name", () => {
    render(
      <LevelStatus
        className="level-status"
        noun="items"
        onRetry={vi.fn<() => void>()}
        total={0}
      />,
    );

    expect(screen.getByTestId("level-status").className).toBe("level-status");
  });

  it("says nothing once the level holds rows", () => {
    const { container } = render(
      <LevelStatus
        noun="items"
        onRetry={vi.fn<() => void>()}
        total={3}
      />,
    );

    expect(container.childElementCount).toBe(0);
  });

  it("names what could not be read, and retries", () => {
    const retry = vi.fn<() => void>();

    render(
      <LevelStatus
        error={new Error("Down.")}
        noun="items"
        onRetry={retry}
        total={undefined}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByText("The items could not be read")).toBeDefined();
    expect(screen.queryByLabelText("Loading")).toBeNull();
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("keeps its title where the application gives none", () => {
    render(
      <LevelStatus
        describeFailure={() => ({
          action: <a href="/">Home</a>,
          title: undefined,
        })}
        error={new Error("Down.")}
        noun="items"
        onRetry={vi.fn<() => void>()}
        total={undefined}
      />,
    );

    expect(screen.getByText("The items could not be read")).toBeDefined();
    expect(screen.getByRole("link", { name: "Home" })).toBeDefined();
  });
});
