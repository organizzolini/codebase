import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TimeLabelMenu } from "./time-label-menu";

import type { TimeLabelMenuProperties } from "./time-label-menu";

async function openMenu(
  properties: Partial<TimeLabelMenuProperties> = {},
): Promise<void> {
  render(
    <TimeLabelMenu
      current="week"
      onOpenLevel={() => {}}
      {...properties}
    >
      trigger
    </TimeLabelMenu>,
  );
  fireEvent.contextMenu(screen.getByText("trigger"));
  await screen.findAllByRole("menuitem");
}

describe(TimeLabelMenu, () => {
  it("applies its class name", () => {
    render(
      <TimeLabelMenu
        className="time-label-menu"
        current="week"
        onOpenLevel={() => {}}
      />,
    );

    expect(screen.getByTestId("time-label-menu").className).toBe(
      "time-label-menu",
    );
  });

  it("lists the levels it opens, leaving out the current one", async () => {
    await openMenu({ current: "week" });

    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toStrictEqual(["Open day", "Open month", "Open year"]);
  });

  it("draws each level with its period's glyph", async () => {
    await openMenu({ current: "hour" });

    expect(
      screen
        .getAllByRole("menuitem")
        .map(
          (item) =>
            item.querySelector<HTMLElement>("[data-icon]")?.dataset["icon"],
        ),
    ).toStrictEqual([
      "days-icon.svg",
      "weeks-icon.svg",
      "months-icon.svg",
      "years-icon.svg",
    ]);
  });

  it("lists every level it opens for a level it does not open", async () => {
    await openMenu({ current: "hour" });

    expect(screen.getAllByRole("menuitem")).toHaveLength(4);
  });

  it("opens the chosen level", async () => {
    const onOpenLevel = vi.fn<(level: string) => void>();

    await openMenu({ onOpenLevel });
    fireEvent.click(screen.getByRole("menuitem", { name: "Open month" }));

    expect(onOpenLevel).toHaveBeenCalledExactlyOnceWith("month");
  });

  it("names its subject for a screen reader", async () => {
    await openMenu({ subject: "Thursday" });

    expect(
      screen.queryByRole("menuitem", { name: "Open day, Thursday" }),
    ).not.toBeNull();
  });
});
