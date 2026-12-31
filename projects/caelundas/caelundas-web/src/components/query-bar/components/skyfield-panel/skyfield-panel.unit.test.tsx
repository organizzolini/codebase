import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../testing/render-with-search";

import { SkyfieldPanel } from "./skyfield-panel";

import type { RenderedSearch } from "../../../../../testing/render-with-search";

/** The panel on a skyfield link. */
async function draw(): Promise<RenderedSearch> {
  return renderWithSearch(<SkyfieldPanel />, {
    layout: "skyfield",
  });
}

describe(SkyfieldPanel, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });

    render(<SkyfieldPanel className="skyfield-panel" />, { wrapper });
    await screen.findByTestId("skyfield-panel");

    expect(screen.getByTestId("skyfield-panel").className).toBe(
      "skyfield-panel",
    );
    expect(
      screen
        .getAllByRole("slider")
        .map((slider) => slider.getAttribute("aria-label")),
    ).toStrictEqual(["Altitude", "Longitude", "Zoom"]);
  });

  it("goes to a preset", async () => {
    const { getSearch } = await draw();
    fireEvent.change(screen.getByRole("combobox", { name: "Presets" }), {
      target: { value: "preset:ecliptic" },
    });

    await waitFor(() => {
      expect(getSearch()["skyfield.vFov"]).toBe(225);
    });
  });

  it("chooses a focus in place of the other rows, then clears it", async () => {
    const { getSearch } = await draw();
    fireEvent.click(screen.getByRole("button", { name: "Focus: Skyfield" }));

    expect(screen.queryByRole("slider")).toBeNull();
    expect(screen.getByTestId("query-menu-list").className).toBe("p-1");

    fireEvent.change(screen.getByRole("combobox", { name: "Focus" }), {
      target: { value: "aries" },
    });
    const [aries] = await screen.findAllByRole("treeitem", { name: /Aries/u });

    if (aries) fireEvent.click(aries);

    await expect(
      screen.findByRole("button", { name: /^Focus: Aries/u }),
    ).resolves.toBeDefined();
    expect(screen.getAllByRole("slider")).toHaveLength(3);

    const focused = Object.values(getSearch()).length;
    fireEvent.click(screen.getByRole("button", { name: /clear/iu }));

    await waitFor(() => {
      expect(Object.values(getSearch()).length).toBeLessThan(focused);
    });
  });

  it("closes the focus choices on Escape, back to their button", async () => {
    await draw();
    const button = screen.getByRole("button", { name: "Focus: Skyfield" });
    fireEvent.click(button);
    fireEvent.keyDown(screen.getByRole("combobox", { name: "Focus" }), {
      key: "Escape",
    });

    expect(screen.getAllByRole("slider")).toHaveLength(3);
    expect(document.activeElement).toBe(button);
  });
});
